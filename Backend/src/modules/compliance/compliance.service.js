import { usersRepository } from "../../repositories/users.repository.js";
import { transfersRepository } from "../../repositories/transfers.repository.js";

export const complianceService = {
  async getKycStatus(userId) {
    const user = await usersRepository.findById(userId);
    const transfers = await transfersRepository.listByUserId(userId);
    const sentToday = transfers
      .filter((transfer) => transfer.createdAt.slice(0, 10) === new Date().toISOString().slice(0, 10))
      .reduce((sum, transfer) => sum + transfer.amount, 0);

    return {
      status: user.kycStatus,
      level: user.kycStatus === "verified" ? 2 : 1,
      dailyLimit: user.dailyLimit,
      sentToday: Number(sentToday.toFixed(2)),
      remainingToday: Number(Math.max(user.dailyLimit - sentToday, 0).toFixed(2)),
      requirements: user.kycStatus === "verified"
        ? []
        : ["Government ID", "Proof of address", "Selfie verification"],
    };
  },

  async screenTransfer({ amount, recipientCountry, payoutMethod }) {
    const riskSignals = [];

    if (amount > 5000) riskSignals.push("High-value transfer");
    if (payoutMethod === "cash_pickup") riskSignals.push("Cash pickup requires enhanced monitoring");
    if (["IR", "KP", "SY"].includes(recipientCountry)) riskSignals.push("Restricted destination");

    return {
      decision: riskSignals.length > 0 ? "review" : "approve",
      riskScore: Math.min(riskSignals.length * 35, 100),
      riskSignals,
    };
  },
};
