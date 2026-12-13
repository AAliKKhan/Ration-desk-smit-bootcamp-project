import { Pool, type PoolClient } from "@neondatabase/serverless";
import { DB_DOWN_MESSAGE } from "./db-map";

let pool: Pool | null = null;

export type DbClient = PoolClient;

function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(DB_DOWN_MESSAGE);
  }
  if (!pool) {
    pool = new Pool({ connectionString: url });
  }
  return pool;
}

export async function withDatabase<T>(work: (client: DbClient) => Promise<T>): Promise<T> {
  let client: DbClient | null = null;
  try {
    client = await getPool().connect();
    return await work(client);
  } catch (error) {
    const wrapped = new Error(DB_DOWN_MESSAGE);
    (wrapped as Error & { cause?: unknown }).cause = error;
    throw wrapped;
  } finally {
    client?.release();
  }
}

export async function withTransaction<T>(work: (client: DbClient) => Promise<T>): Promise<T> {
  return withDatabase(async (client) => {
    await client.query("BEGIN");
    try {
      const result = await work(client);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}
