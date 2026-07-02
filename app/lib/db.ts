import { neon } from "@neondatabase/serverless";

console.log(process.env.POSTGRES_URL);
export const sql = neon(process.env.POSTGRES_URL!);
