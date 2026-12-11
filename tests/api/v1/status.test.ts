import { Client } from "pg";
import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");
const databaseUrl = inject("databaseUrl");

async function getStatus() {
  const res = await fetch(`${baseUrl}/api/v1/status`);
  return { res, body: await res.json() };
}

describe("GET /api/v1/status", () => {
  it("returns 200 with a fresh updated_at timestamp", async () => {
    const before = Date.now();
    const { res, body } = await getStatus();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(new Date(body.updated_at).toISOString()).toBe(body.updated_at);
    expect(new Date(body.updated_at).getTime()).toBeGreaterThanOrEqual(
      before - 1000,
    );
    expect(new Date(body.updated_at).getTime()).toBeLessThanOrEqual(
      Date.now() + 1000,
    );
  });

  it("reports the real database version and max connections", async () => {
    const { body } = await getStatus();
    const { version, max_connections } = body.dependencies.database;

    expect(version).toBe("19.0");
    expect(max_connections).toBeTypeOf("number");

    const client = new Client({ connectionString: databaseUrl });
    await client.connect();
    try {
      const { rows } = await client.query("SHOW max_connections");
      expect(max_connections).toBe(Number(rows[0].max_connections));
    } finally {
      await client.end();
    }
  });

  it("counts open connections from the real database", async () => {
    const baseline = (await getStatus()).body.dependencies.database
      .opened_connections;
    expect(baseline).toBeGreaterThanOrEqual(1);

    const extra = new Client({ connectionString: databaseUrl });
    await extra.connect();
    try {
      const withExtra = (await getStatus()).body.dependencies.database
        .opened_connections;
      expect(withExtra).toBe(baseline + 1);
    } finally {
      await extra.end();
    }
  });
});
