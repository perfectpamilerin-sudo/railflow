import { checkDatabaseConnection, pool } from "../config/db.js";
import { logger } from "../utils/logger.js";

const run = async () => {
  const result = await checkDatabaseConnection();

  if (!result.ok) {
    logger.warn(result.message);
    process.exitCode = 1;
    return;
  }

  logger.info(`Database connection ok (${result.latencyMs}ms)`);
  logger.info(`Database server time: ${result.serverTime.toISOString()}`);
};

run()
  .catch((error) => {
    logger.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
