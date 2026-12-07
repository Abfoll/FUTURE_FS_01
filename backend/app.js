import express from "express";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "node:url";

const frontendDirectory = fileURLToPath(new URL("../frontend/", import.meta.url));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createApp({ pool }) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", async (req, res, next) => {
    try {
      await pool.query("SELECT 1");
      res.json({ status: "ok" });
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/contact",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 5,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, res) => {
        res.status(429).json({ error: "Too many messages. Please try again later." });
      },
    }),
    async (req, res, next) => {
      try {
        const { name, email, message } = req.body ?? {};
        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmail = typeof email === "string" ? email.trim() : "";
        const cleanMessage = typeof message === "string" ? message.trim() : "";

        if (
          !cleanName ||
          cleanName.length > 100 ||
          !emailPattern.test(cleanEmail) ||
          cleanEmail.length > 254 ||
          !cleanMessage ||
          cleanMessage.length > 4000
        ) {
          res.status(400).json({ error: "Enter a valid name, email, and message." });
          return;
        }

        await pool.query(
          "INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)",
          [cleanName, cleanEmail, cleanMessage],
        );
        res.status(201).json({ message: "Thanks — your message has been received." });
      } catch (error) {
        next(error);
      }
    },
  );

  app.use(express.static(frontendDirectory));

  app.use((error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    console.error("Request failed:", error);
    if (error.type === "entity.parse.failed") {
      res.status(400).json({ error: "Request body must be valid JSON." });
      return;
    }
    if (error.type === "entity.too.large") {
      res.status(413).json({ error: "Request body is too large." });
      return;
    }
    res.status(500).json({ error: "Unable to process your request right now." });
  });

  return app;
}
