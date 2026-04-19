import "dotenv/config";
import { Pool } from "pg";
import fs from "fs";
import path from "path";

/**
 * Splits a SQL file into individual statements, correctly handling
 * dollar-quoted strings (e.g. $$ ... $$) so we don't split inside them.
 */
function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = "";
  let inDollarQuote = false;
  let dollarTag = "";
  let i = 0;

  while (i < sql.length) {
    // Check for dollar-quote start/end
    if (!inDollarQuote) {
      const dollarMatch = sql.slice(i).match(/^(\$[^$]*\$)/);
      if (dollarMatch) {
        dollarTag = dollarMatch[1];
        inDollarQuote = true;
        current += dollarTag;
        i += dollarTag.length;
        continue;
      }
    } else {
      if (sql.slice(i).startsWith(dollarTag)) {
        current += dollarTag;
        i += dollarTag.length;
        inDollarQuote = false;
        dollarTag = "";
        continue;
      }
    }

    const ch = sql[i];

    if (ch === ";" && !inDollarQuote) {
      const stmt = current.trim();
      if (stmt) {
        // Strip comment-only statements
        const withoutComments = stmt.replace(/--[^\n]*/g, "").trim();
        if (withoutComments) {
          statements.push(stmt);
        }
      }
      current = "";
    } else {
      current += ch;
    }
    i++;
  }

  // Handle trailing statement without semicolon
  const trailing = current.trim();
  if (trailing) {
    const withoutComments = trailing.replace(/--[^\n]*/g, "").trim();
    if (withoutComments) {
      statements.push(trailing);
    }
  }

  return statements;
}

async function run() {
  const rawDbUrl = process.env.DATABASE_URL || "";
  let connectionString = rawDbUrl;
  try {
    const u = new URL(rawDbUrl);
    u.search = "";
    connectionString = u.toString();
  } catch {
    console.error("Invalid database URL");
    process.exitCode = 1;
    return;
  }

  const pool = new Pool({
    connectionString,
    ssl: connectionString.includes("supabase.co")
      ? { rejectUnauthorized: false }
      : process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: true }
        : { rejectUnauthorized: false },
  });

  const client = await pool.connect();
  let failed = false;

  try {
    const dir = path.resolve("migrations");
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const sql = fs.readFileSync(path.join(dir, file), "utf8");
      console.log(`\nRunning migration: ${file}`);
      const statements = splitSqlStatements(sql);

      for (const stmt of statements) {
        await client.query(stmt);
      }
      console.log(`  ✅ ${file} applied`);
    }

    console.log("\n✅ All migrations applied successfully.");
  } catch (err) {
    console.error("\n❌ Migration failed:", err);
    failed = true;
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

run();
