import { Client, type QueryResult, type QueryResultRow } from "pg";

/**
 * Runs a single query on a short-lived connection that is always closed,
 * so the number of open connections stays predictable.
 */
export async function query<T extends QueryResultRow>(
  text: string,
  values?: unknown[],
): Promise<QueryResult<T>> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = new Client({ connectionString });
  await client.connect();
  try {
    return await client.query<T>(text, values);
  } finally {
    await client.end();
  }
}
