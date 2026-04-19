import { Client } from "pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL || "";

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

client.connect()
  .then(() => {
    console.log("SUCCESS! Connected to Supabase!");
    return client.query("SELECT NOW()");
  })
  .then(res => {
    console.log("Query result:", res.rows[0]);
    process.exit(0);
  })
  .catch(err => {
    console.error("CONNECTION FAILED:", err.message);
    process.exit(1);
  });
