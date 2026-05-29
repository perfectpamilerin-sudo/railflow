import { adminService } from "./admin.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";

export const adminController = {
  async overview(_req, res) {
    const overview = await adminService.getOverview();
    sendSuccess(res, overview, "Admin overview fetched successfully");
  },

  async listUsers(_req, res) {
    const users = await adminService.listUsers();
    sendSuccess(res, users, "Users fetched successfully");
  },

  async listTransfers(_req, res) {
    const transfers = await adminService.listTransfers();
    sendSuccess(res, transfers, "Transfers fetched successfully");
  },

  async getAuditLogs(req, res) {
    const limit = Math.min(Number(req.query.limit) || 500, 1000);
    const logs = await adminService.getAuditLogs(limit);
    sendSuccess(res, logs, "Audit logs fetched successfully");
  },

  async getUserAuditLogs(req, res) {
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const logs = await adminService.getUserAuditLogs(req.params.userId, limit);
    sendSuccess(res, logs, "User audit logs fetched successfully");
  },
};
