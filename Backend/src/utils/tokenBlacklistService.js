import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

// In-memory blacklist (for production, use Redis)
const tokenBlacklist = new Set();

export const tokenBlacklistService = {
  /**
   * Add a token to the blacklist (on logout)
   */
  blacklist(token) {
    try {
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        logger.warn("Invalid token structure, cannot blacklist");
        return;
      }
      tokenBlacklist.add(token);
      logger.info(`Token blacklisted for user ${decoded.sub}`);

      // Clean up expired tokens periodically (every hour)
      if (tokenBlacklist.size % 100 === 0) {
        this.cleanupExpiredTokens();
      }
    } catch (error) {
      logger.error("Error blacklisting token:", error.message);
    }
  },

  /**
   * Check if a token is blacklisted
   */
  isBlacklisted(token) {
    return tokenBlacklist.has(token);
  },

  /**
   * Remove expired tokens from blacklist (to prevent memory leak)
   */
  cleanupExpiredTokens() {
    const now = Math.floor(Date.now() / 1000);
    let removed = 0;

    for (const token of tokenBlacklist) {
      try {
        const decoded = jwt.decode(token);
        if (decoded && decoded.exp && decoded.exp < now) {
          tokenBlacklist.delete(token);
          removed++;
        }
      } catch (error) {
        tokenBlacklist.delete(token);
        removed++;
      }
    }

    if (removed > 0) {
      logger.debug(`Cleaned up ${removed} expired tokens from blacklist`);
    }
  },

  /**
   * Clear all blacklisted tokens (for testing/debugging)
   */
  clear() {
    tokenBlacklist.clear();
    logger.info("Token blacklist cleared");
  },

  /**
   * Get statistics
   */
  stats() {
    return {
      blacklistedTokenCount: tokenBlacklist.size,
    };
  },
};
