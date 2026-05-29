import { v4 as uuid } from "uuid";

export const morphService = {
  async createMockSettlement({ amount, currency }) {
    return {
      network: "morph",
      asset: currency === "USDC" ? "USDC" : "USDC",
      amount,
      status: "confirmed",
      txHash: `0x${uuid().replaceAll("-", "")}`,
      confirmations: 24,
      settledAt: new Date().toISOString(),
    };
  },
};
