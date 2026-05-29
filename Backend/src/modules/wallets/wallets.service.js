import crypto from "node:crypto";

import { walletsRepository } from "../../repositories/wallets.repository.js";

export const walletsService = {
  async listBalances(userId) {
    const wallets = await walletsRepository.listByUserId(userId);

    return wallets.map((wallet) => ({
      id: wallet.id,
      currency: wallet.currency,
      availableBalance: wallet.availableBalance,
      lockedBalance: wallet.lockedBalance,
      totalBalance: Number((wallet.availableBalance + wallet.lockedBalance).toFixed(2)),
      updatedAt: wallet.updatedAt,
    }));
  },

  async listLedger(userId) {
    return walletsRepository.listLedger(userId);
  },

  async fundWallet(userId, payload) {
    const referenceId = crypto.randomUUID();
    const { wallet, entry } = await walletsRepository.adjustBalance({
      userId,
      currency: payload.currency,
      amount: payload.amount,
      type: "credit",
      referenceType: "wallet_funding",
      referenceId,
      description: `Wallet funded via ${payload.provider}`,
    });

    return {
      referenceId,
      provider: payload.provider,
      wallet: {
        id: wallet.id,
        currency: wallet.currency,
        availableBalance: wallet.availableBalance,
        lockedBalance: wallet.lockedBalance,
      },
      ledgerEntry: entry,
    };
  },
};
