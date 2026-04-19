import { URL } from "url";
const rawDbUrl = "postgresql://postgres.iksjorqjvzvjeqkvzbyh:ankitkuntal@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true";
const u = new URL(rawDbUrl);
u.search = "";
console.log(u.toString());
