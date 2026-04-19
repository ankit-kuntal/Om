import "dotenv/config";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const client = await pool.connect();

const stmts = [
  `create table if not exists "user" (
    id text primary key,
    name text null,
    email text unique not null,
    "emailVerified" boolean default false not null,
    image text null,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
  )`,
  `create table if not exists session (
    id text primary key,
    "expiresAt" timestamptz not null,
    token text unique not null,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now(),
    "ipAddress" text null,
    "userAgent" text null,
    "userId" text not null references "user"(id) on delete cascade
  )`,
  `create index if not exists idx_session_userId on session("userId")`,
  `create index if not exists idx_session_token on session(token)`,
  `create table if not exists account (
    id text primary key,
    "accountId" text null,
    "providerId" text null,
    "userId" text not null references "user"(id) on delete cascade,
    "accessToken" text null,
    "refreshToken" text null,
    "idToken" text null,
    "accessTokenExpiresAt" timestamptz null,
    "refreshTokenExpiresAt" timestamptz null,
    scope text null,
    password text null,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
  )`,
  `create index if not exists idx_account_userId on account("userId")`,
  `create table if not exists verification (
    id text primary key,
    identifier text not null,
    value text not null,
    "expiresAt" timestamptz not null,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
  )`,
];

let allOk = true;
for (const s of stmts) {
  try {
    await client.query(s);
    console.log("OK:", s.trim().slice(0, 60));
  } catch (e) {
    console.error("FAIL:", e.message, "\n  stmt:", s.trim().slice(0, 60));
    allOk = false;
  }
}

client.release();
await pool.end();
process.exit(allOk ? 0 : 1);
