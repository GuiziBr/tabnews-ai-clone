import { query } from "@/infra/database";

type DatabaseStatus = {
  version: string;
  max_connections: number;
  opened_connections: number;
};

export async function GET() {
  try {
    const { rows } = await query<DatabaseStatus>(`
      SELECT
        split_part(current_setting('server_version'), ' ', 1) AS version,
        current_setting('max_connections')::int AS max_connections,
        (
          SELECT count(*)::int
          FROM pg_stat_activity
          WHERE datname = current_database()
        ) AS opened_connections
    `);

    return Response.json(
      {
        updated_at: new Date().toISOString(),
        // DELIBERATE BUG (CI demo): reports the wrong database version.
        dependencies: { database: { ...rows[0], version: "18.0" } },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/v1/status failed:", error);
    return Response.json(
      { error: "Database unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
