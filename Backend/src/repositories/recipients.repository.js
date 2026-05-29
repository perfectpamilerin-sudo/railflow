import { v4 as uuid } from "uuid";

import { query } from "../config/db.js";
import { memoryStore, timestamps, touch } from "../db/memoryStore.js";
import { recipientFromRow, useDatabase } from "./repository.helpers.js";

export const recipientsRepository = {
  async listByUserId(userId) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM recipients
          WHERE user_id = $1 AND status != 'deleted'
          ORDER BY created_at DESC
        `,
        [userId],
      );

      return result.rows.map(recipientFromRow);
    }

    return memoryStore.recipients.filter((recipient) => recipient.userId === userId && recipient.status !== "deleted");
  },

  async findByIdForUser(id, userId) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM recipients
          WHERE id = $1 AND user_id = $2 AND status != 'deleted'
          LIMIT 1
        `,
        [id, userId],
      );

      return recipientFromRow(result.rows[0]);
    }

    return memoryStore.recipients.find(
      (recipient) => recipient.id === id && recipient.userId === userId && recipient.status !== "deleted",
    ) || null;
  },

  async create(data) {
    if (useDatabase) {
      const result = await query(
        `
          INSERT INTO recipients (
            user_id,
            full_name,
            country,
            currency,
            payout_method,
            bank_name,
            account_number_last4,
            mobile_money_provider,
            wallet_address
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING *
        `,
        [
          data.userId,
          data.fullName,
          data.country,
          data.currency,
          data.payoutMethod,
          data.bankName || null,
          data.accountNumberLast4 || null,
          data.mobileMoneyProvider || null,
          data.walletAddress || null,
        ],
      );

      return recipientFromRow(result.rows[0]);
    }

    const recipient = {
      id: uuid(),
      status: "active",
      ...data,
      ...timestamps(),
    };

    memoryStore.recipients.push(recipient);
    return recipient;
  },

  async update(id, userId, data) {
    if (useDatabase) {
      const fieldMap = {
        fullName: "full_name",
        country: "country",
        currency: "currency",
        payoutMethod: "payout_method",
        bankName: "bank_name",
        accountNumberLast4: "account_number_last4",
        mobileMoneyProvider: "mobile_money_provider",
        walletAddress: "wallet_address",
        status: "status",
      };
      const entries = Object.entries(data).filter(([key]) => fieldMap[key]);

      if (entries.length === 0) return this.findByIdForUser(id, userId);

      const assignments = entries.map(([key], index) => `${fieldMap[key]} = $${index + 3}`);
      const values = entries.map(([, value]) => value);
      const result = await query(
        `
          UPDATE recipients
          SET ${assignments.join(", ")}, updated_at = NOW()
          WHERE id = $1 AND user_id = $2 AND status != 'deleted'
          RETURNING *
        `,
        [id, userId, ...values],
      );

      return recipientFromRow(result.rows[0]);
    }

    const recipient = await this.findByIdForUser(id, userId);
    if (!recipient) return null;

    Object.assign(recipient, data);
    return touch(recipient);
  },

  async softDelete(id, userId) {
    if (useDatabase) {
      const result = await query(
        `
          UPDATE recipients
          SET status = 'deleted', updated_at = NOW()
          WHERE id = $1 AND user_id = $2 AND status != 'deleted'
          RETURNING *
        `,
        [id, userId],
      );

      return recipientFromRow(result.rows[0]);
    }

    const recipient = await this.findByIdForUser(id, userId);
    if (!recipient) return null;

    recipient.status = "deleted";
    return touch(recipient);
  },
};
