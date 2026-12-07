import "dotenv/config";
import pg from "pg";
import { createApp } from "./app.js";

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;
const port = Number(process.env.PORT ?? 3000);

if (!connectionString) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env and configure it.");
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

const pool = new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});
const app = createApp({ pool });

try {
  await pool.query("SELECT 1");
  const server = app.listen(port, () => {
    console.log(`Portfolio server listening on port ${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      server.close(async (error) => {
        if (error) {
          console.error("Server shutdown failed:", error);
          process.exitCode = 1;
        }
        await pool.end();
      });
    });
  }
} catch (error) {
  console.error("Could not connect to the database:", error);
  await pool.end();
  process.exitCode = 1;
}
