import pg from "pg";
import { env } from "./env.js";

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
});

export const query = (text, params) => pool.query(text, params);

export const isDatabaseConfigured = () => Boolean(env.databaseUrl);

export const checkDatabaseConnection = async () => {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      configured: false,
      message: "DATABASE_URL is not configured; using in-memory persistence.",
    };
  }

  const startedAt = Date.now();
  const result = await query("SELECT NOW() AS now");

  return {
    ok: true,
    configured: true,
    latencyMs: Date.now() - startedAt,
    serverTime: result.rows[0].now,
  };
};

export const withTransaction = async (callback) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
