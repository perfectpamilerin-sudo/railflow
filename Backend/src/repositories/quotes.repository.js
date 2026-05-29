import { v4 as uuid } from "uuid";

import { query } from "../config/db.js";
import { memoryStore, timestamps } from "../db/memoryStore.js";
import { quoteFromRow, useDatabase } from "./repository.helpers.js";

export const quotesRepository = {
  async create(data) {
    if (useDatabase) {
      const result = await query(
        `
          INSERT INTO quotes (
            user_id,
            from_currency,
            to_currency,
            amount,
            recipient_country,
            payout_method,
            rate,
            provider,
            route_id,
            route_name,
            route_comparison,
            fees,
            recipient_amount,
            expires_at
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14)
          RETURNING *
        `,
        [
          data.userId,
          data.fromCurrency,
          data.toCurrency,
          data.amount,
          data.recipientCountry,
          data.payoutMethod,
          data.rate,
          data.provider,
          data.routeId,
          data.routeName,
          JSON.stringify(data.routeComparison || []),
          JSON.stringify(data.fees || {}),
          data.recipientAmount,
          data.expiresAt,
        ],
      );

      return quoteFromRow(result.rows[0]);
    }

    const quote = {
      id: uuid(),
      status: "active",
      ...data,
      ...timestamps(),
    };

    memoryStore.quotes.push(quote);
    return quote;
  },

  async findByIdForUser(id, userId) {
    if (useDatabase) {
      const result = await query(
        "SELECT * FROM quotes WHERE id = $1 AND user_id = $2 LIMIT 1",
        [id, userId],
      );

      return quoteFromRow(result.rows[0]);
    }

    return memoryStore.quotes.find((quote) => quote.id === id && quote.userId === userId) || null;
  },
};
