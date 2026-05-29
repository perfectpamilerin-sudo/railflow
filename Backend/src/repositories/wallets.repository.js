import { v4 as uuid } from "uuid";

import { query, withTransaction } from "../config/db.js";
import { memoryStore, timestamps, touch } from "../db/memoryStore.js";
import { ledgerFromRow, useDatabase, walletFromRow } from "./repository.helpers.js";

export const walletsRepository = {
  async listByUserId(userId) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM wallets
          WHERE user_id = $1
          ORDER BY currency ASC
        `,
        [userId],
      );

      return result.rows.map(walletFromRow);
    }

    return memoryStore.wallets.filter((wallet) => wallet.userId === userId);
  },

  async findByCurrency(userId, currency) {
    if (useDatabase) {
      const result = await query(
        "SELECT * FROM wallets WHERE user_id = $1 AND currency = $2 LIMIT 1",
        [userId, currency],
      );

      return walletFromRow(result.rows[0]);
    }

    return memoryStore.wallets.find((wallet) => wallet.userId === userId && wallet.currency === currency) || null;
  },

  async createWallet(userId, currency) {
    if (useDatabase) {
      const result = await query(
        `
          INSERT INTO wallets (user_id, currency)
          VALUES ($1, $2)
          ON CONFLICT (user_id, currency) DO NOTHING
          RETURNING *
        `,
        [userId, currency],
      );

      return walletFromRow(result.rows[0]) || this.findByCurrency(userId, currency);
    }

    const wallet = {
      id: uuid(),
      userId,
      currency,
      availableBalance: 0,
      lockedBalance: 0,
      ...timestamps(),
    };

    memoryStore.wallets.push(wallet);
    return wallet;
  },

  async upsertWallet(userId, currency) {
    return (await this.findByCurrency(userId, currency)) || this.createWallet(userId, currency);
  },

  async adjustBalance({ userId, currency, amount, type, referenceType, referenceId, description }) {
    if (useDatabase) {
      return withTransaction(async (client) => {
        const upsertResult = await client.query(
          `
            INSERT INTO wallets (user_id, currency)
            VALUES ($1, $2)
            ON CONFLICT (user_id, currency) DO UPDATE SET updated_at = wallets.updated_at
            RETURNING *
          `,
          [userId, currency],
        );

        const currentWallet = walletFromRow(upsertResult.rows[0]);
        const nextBalance = Number((currentWallet.availableBalance + amount).toFixed(2));

        if (nextBalance < 0) {
          throw new Error("Wallet balance cannot be negative");
        }

        const walletResult = await client.query(
          `
            UPDATE wallets
            SET available_balance = $3, updated_at = NOW()
            WHERE user_id = $1 AND currency = $2
            RETURNING *
          `,
          [userId, currency, nextBalance],
        );

        const wallet = walletFromRow(walletResult.rows[0]);
        const ledgerResult = await client.query(
          `
            INSERT INTO wallet_ledger (
              user_id,
              wallet_id,
              currency,
              amount,
              balance_after,
              type,
              reference_type,
              reference_id,
              description
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
          `,
          [
            userId,
            wallet.id,
            currency,
            Number(amount.toFixed(2)),
            wallet.availableBalance,
            type,
            referenceType,
            referenceId || null,
            description || null,
          ],
        );

        return {
          wallet,
          entry: ledgerFromRow(ledgerResult.rows[0]),
        };
      });
    }

    const wallet = await this.upsertWallet(userId, currency);
    const nextBalance = Number((wallet.availableBalance + amount).toFixed(2));

    wallet.availableBalance = nextBalance;
    touch(wallet);

    const entry = {
      id: uuid(),
      userId,
      walletId: wallet.id,
      currency,
      amount: Number(amount.toFixed(2)),
      balanceAfter: nextBalance,
      type,
      referenceType,
      referenceId,
      description,
      createdAt: new Date().toISOString(),
    };

    memoryStore.ledgerEntries.push(entry);
    return { wallet, entry };
  },

  async listLedger(userId) {
    if (useDatabase) {
      const result = await query(
        `
          SELECT *
          FROM wallet_ledger
          WHERE user_id = $1
          ORDER BY created_at DESC
        `,
        [userId],
      );

      return result.rows.map(ledgerFromRow);
    }

    return memoryStore.ledgerEntries
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
};
