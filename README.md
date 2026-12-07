# Abenezer's portfolio

The static website lives in `frontend/`. The Node.js/Express backend serves that folder and accepts contact-form submissions at `POST /api/contact`; submissions are stored in PostgreSQL.

## Run locally

1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to the pooled PostgreSQL connection string used by the app. Set `DATABASE_URL_UNPOOLED` to the direct connection string for migrations.
4. Run `npm run db:migrate` once to create the `contact_messages` table.
5. Run `npm run dev` and open `http://localhost:3000`.

The contact API validates input, limits requests, and does not expose a public endpoint for reading stored messages. Keep `.env` private.

Run the backend tests with `npm test`.
