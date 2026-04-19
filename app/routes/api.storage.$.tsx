import { auth } from "~/lib/auth.server";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname.endsWith("/api/storage") && request.method === "GET") {
    // Resolve user via Better Auth server API — never do an HTTP fetch to ourselves (causes ECONNREFUSED)
    let userId: string | null = null;
    try {
      // @ts-ignore
      const session = await auth.api?.getSession?.({ headers: request.headers });
      userId = session?.user?.id ?? session?.session?.userId ?? null;
    } catch {
      // session fetch failed
    }

    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // @ts-ignore
    const { Pool } = await import("pg");
    const rawDbUrl = process.env.DATABASE_URL || "";
    let connectionString = rawDbUrl;
    try {
      const u = new URL(rawDbUrl);
      u.search = "";
      connectionString = u.toString();
    } catch {
      console.error("Invalid database URL");
    }

    const pool = new Pool({
      connectionString,
      ssl: connectionString.includes("supabase.co")
        ? { rejectUnauthorized: false }
        : process.env.NODE_ENV === "production"
          ? { rejectUnauthorized: true }
          : { rejectUnauthorized: false },
    });

    let usedBytes = 0;
    try {
      const res = await pool.query<{ total_storage_bytes: string | number }>(
        `select total_storage_bytes from user_storage where user_id = $1 limit 1`,
        [userId]
      );
      if (res.rows.length > 0) {
        const val = res.rows[0].total_storage_bytes;
        usedBytes = typeof val === "string" ? parseInt(val, 10) : Number(val || 0);
        if (!Number.isFinite(usedBytes) || usedBytes < 0) usedBytes = 0;
      }
    } finally {
      await pool.end().catch(() => {});
    }

    const limitBytes = 2 * 1024 * 1024 * 1024; // 2GB default

    return new Response(JSON.stringify({ usedBytes, limitBytes }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response("Not Found", { status: 404 });
}

export async function action() {
  return new Response("Method Not Allowed", { status: 405 });
}
