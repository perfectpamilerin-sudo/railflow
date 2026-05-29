import { complianceService } from "./compliance.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";

export const complianceController = {
  async getKycStatus(req, res) {
    const status = await complianceService.getKycStatus(req.user.id);
    sendSuccess(res, status, "KYC status fetched successfully");
  },

  async screenTransfer(req, res) {
    const result = await complianceService.screenTransfer(req.body);
    sendSuccess(res, result, "Transfer screened successfully");
  },
};
