import { v4 as uuid } from "uuid";
import { query } from "../config/db.js";
import { memoryStore, timestamps } from "../db/memoryStore.js";
import { useDatabase } from "../repositories/repository.helpers.js";
import { logger } from "./logger.js";

export const auditService = {
  async log(userId, action, entityType, entityId, metadata = {}) {
    try {
      const logEntry = {
        id: uuid(),
        userId,
        action,
        entityType,
        entityId,
        metadata,
        ipAddress: metadata.ipAddress || null,
        userAgent: metadata.userAgent || null,
        status: "completed",
        createdAt: new Date().toISOString(),
      };

      if (useDatabase) {
        await query(
          `
            INSERT INTO audit_logs (id, user_id, actor_type, action, entity_type, entity_id, metadata, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          `,
          [
            logEntry.id,
            userId,
            "user",
            action,
            entityType,
            entityId,
            JSON.stringify(metadata),
            logEntry.createdAt,
          ],
        );
      } else {
        memoryStore.auditLogs.push(logEntry);
      }

      logger.debug(`Audit: ${action} ${entityType} ${entityId} by user ${userId}`);
    } catch (error) {
      logger.error("Audit logging failed:", error.message);
      // Don't throw - audit logging shouldn't break the request
    }
  },

  async listByUser(userId, limit = 100) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT * FROM audit_logs 
          WHERE user_id = $1 
          ORDER BY created_at DESC 
          LIMIT $2
        `,
        [userId, limit],
      );
      return result.rows;
    }

    return memoryStore.auditLogs
      .filter(log => log.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },

  async listAll(limit = 500) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT * FROM audit_logs 
          ORDER BY created_at DESC 
          LIMIT $1
        `,
        [limit],
      );
      return result.rows;
    }

    return memoryStore.auditLogs
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },
};
