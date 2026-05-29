import { logger } from "../utils/logger.js";

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    logger.error(err);
  } else {
    logger.warn(err.message);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message: statusCode === 500 ? "Internal server error" : err.message,
      code: err.code || "SERVER_ERROR",
    },
  });
};
