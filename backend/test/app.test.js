import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../app.js";

async function withServer(pool, run) {
  const server = createApp({ pool }).listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    server.close();
    await once(server, "close");
  }
}

test("contact requests are validated and saved using parameterized SQL", async () => {
  const queries = [];
  const pool = {
    async query(sql, values) {
      queries.push({ sql, values });
      return { rowCount: 1 };
    },
  };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "  Ada Example ",
        email: " ada@example.com ",
        message: " Hello from the portfolio. ",
      }),
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { message: "Thanks — your message has been received." });
    assert.equal(queries.length, 1);
    assert.match(queries[0].sql, /VALUES \(\$1, \$2, \$3\)/);
    assert.deepEqual(queries[0].values, ["Ada Example", "ada@example.com", "Hello from the portfolio."]);
  });
});

test("invalid contact requests are rejected without querying the database", async () => {
  let queried = false;
  const pool = {
    async query() {
      queried = true;
    },
  };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Ada", email: "not-an-email", message: "Hello" }),
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "Enter a valid name, email, and message." });
    assert.equal(queried, false);
  });
});

test("database failures return an error instead of a success response", async () => {
  const pool = {
    async query() {
      throw new Error("database unavailable");
    },
  };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Ada", email: "ada@example.com", message: "Hello" }),
    });

    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "Unable to process your request right now." });
  });
});

test("the backend serves the frontend from the frontend directory", async () => {
  await withServer({ query: async () => ({}) }, async (baseUrl) => {
    const response = await fetch(baseUrl);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Abenezer Teketel Estifanos/);
  });
});
