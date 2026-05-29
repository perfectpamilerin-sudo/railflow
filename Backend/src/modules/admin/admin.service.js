import { usersRepository } from "../../repositories/users.repository.js";
import { transfersRepository } from "../../repositories/transfers.repository.js";
import { auditService } from "../../utils/auditService.js";

export const adminService = {
  async getOverview() {
    const users = await usersRepository.list();
    const transfers = await transfersRepository.listAll();
    const totalVolume = transfers.reduce((sum, transfer) => sum + transfer.amount, 0);

    return {
      users: {
        total: users.length,
        active: users.filter((user) => user.status === "active").length,
        pendingKyc: users.filter((user) => user.kycStatus === "pending").length,
      },
      transfers: {
        total: transfers.length,
        totalVolume: Number(totalVolume.toFixed(2)),
        processing: transfers.filter((transfer) => transfer.status === "payout_processing").length,
        completed: transfers.filter((transfer) => transfer.status === "paid_out").length,
      },
    };
  },

  async listUsers() {
    const users = await usersRepository.list();
    return users.map(usersRepository.publicUser);
  },

  async listTransfers() {
    return transfersRepository.listAll();
  },

  async getAuditLogs(limit = 500) {
    return auditService.listAll(limit);
  },

  async getUserAuditLogs(userId, limit = 100) {
    return auditService.listByUser(userId, limit);
  },
};
