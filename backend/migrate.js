import "dotenv/config";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Set DATABASE_URL_UNPOOLED (preferred) or DATABASE_URL before migrating.");
}
if (!process.env.DATABASE_URL_UNPOOLED && new URL(connectionString).hostname.includes("-pooler")) {
  throw new Error("Migrations require a direct database URL; set DATABASE_URL_UNPOOLED.");
}

const migrationPath = fileURLToPath(new URL("./migrations/001_contact_messages.sql", import.meta.url));
const migration = await readFile(migrationPath, "utf8");
const client = new Client({ connectionString });

try {
  await client.connect();
  await client.query(migration);
  console.log("Contact messages migration applied.");
} finally {
  await client.end();
}
