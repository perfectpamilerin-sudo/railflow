import { v4 as uuid } from "uuid";

import { query, withTransaction } from "../config/db.js";
import { memoryStore, timestamps, touch } from "../db/memoryStore.js";
import {
  transferEventFromRow,
  transferFromRow,
  useDatabase,
} from "./repository.helpers.js";

const getTimeline = async (transferId) => {
  const result = await query(
    `
      SELECT *
      FROM transfer_events
      WHERE transfer_id = $1
      ORDER BY created_at ASC
    `,
    [transferId],
  );

  return result.rows.map(transferEventFromRow);
};

export const transfersRepository = {
  async listAll() {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM transfers
          ORDER BY created_at DESC
        `,
      );

      return result.rows.map((row) => transferFromRow(row));
    }

    return [...memoryStore.transfers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async create(data) {
    if (useDatabase) {
      return withTransaction(async (client) => {
        const result = await client.query(
          `
            INSERT INTO transfers (
              reference,
              user_id,
              quote_id,
              recipient_id,
              amount,
              from_currency,
              to_currency,
              recipient_amount,
              route_id,
              route_name,
              fees,
              purpose,
              note,
              status,
              eta_minutes,
              settlement
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, $13, $14, $15, $16::jsonb)
            RETURNING *
          `,
          [
            data.reference || `RF-${Date.now()}`,
            data.userId,
            data.quoteId,
            data.recipientId,
            data.amount,
            data.fromCurrency,
            data.toCurrency,
            data.recipientAmount,
            data.routeId,
            data.routeName,
            JSON.stringify(data.fees || {}),
            data.purpose,
            data.note || "",
            data.status || "processing",
            data.etaMinutes || 10,
            JSON.stringify(data.settlement || {}),
          ],
        );

        const transfer = transferFromRow(result.rows[0]);
        const timeline = [];

        for (const event of data.timeline || []) {
          const eventResult = await client.query(
            `
              INSERT INTO transfer_events (transfer_id, status, title, description, metadata, created_at)
              VALUES ($1, $2, $3, $4, $5::jsonb, $6)
              RETURNING *
            `,
            [
              transfer.id,
              event.status,
              event.title,
              event.description || null,
              JSON.stringify(event.metadata || {}),
              event.createdAt || new Date().toISOString(),
            ],
          );

          timeline.push(transferEventFromRow(eventResult.rows[0]));
        }

        return {
          ...transfer,
          timeline,
        };
      });
    }

    const transfer = {
      id: uuid(),
      reference: `RF-${Date.now()}`,
      status: "processing",
      timeline: [],
      ...data,
      ...timestamps(),
    };

    memoryStore.transfers.push(transfer);
    return transfer;
  },

  async listByUserId(userId) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM transfers
          WHERE user_id = $1
          ORDER BY created_at DESC
        `,
        [userId],
      );

      return result.rows.map((row) => transferFromRow(row));
    }

    return memoryStore.transfers
      .filter((transfer) => transfer.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findByIdForUser(id, userId) {
    if (useDatabase) {
      const result = await query(
        "SELECT * FROM transfers WHERE id = $1 AND user_id = $2 LIMIT 1",
        [id, userId],
      );

      const transfer = transferFromRow(result.rows[0]);
      if (!transfer) return null;

      return {
        ...transfer,
        timeline: await getTimeline(transfer.id),
      };
    }

    return memoryStore.transfers.find((transfer) => transfer.id === id && transfer.userId === userId) || null;
  },

  async update(id, data) {
    if (useDatabase) {
      const fieldMap = {
        status: "status",
        settlement: "settlement",
        etaMinutes: "eta_minutes",
      };
      const entries = Object.entries(data).filter(([key]) => fieldMap[key]);

      if (entries.length === 0) {
        const result = await query("SELECT * FROM transfers WHERE id = $1 LIMIT 1", [id]);
        return transferFromRow(result.rows[0]);
      }

      const assignments = entries.map(([key], index) => {
        const column = fieldMap[key];
        return key === "settlement"
          ? `${column} = $${index + 2}::jsonb`
          : `${column} = $${index + 2}`;
      });
      const values = entries.map(([key, value]) => (key === "settlement" ? JSON.stringify(value) : value));
      const result = await query(
        `
          UPDATE transfers
          SET ${assignments.join(", ")}, updated_at = NOW()
          WHERE id = $1
          RETURNING *
        `,
        [id, ...values],
      );

      return transferFromRow(result.rows[0]);
    }

    const transfer = memoryStore.transfers.find((item) => item.id === id);
    if (!transfer) return null;

    Object.assign(transfer, data);
    return touch(transfer);
  },
};
