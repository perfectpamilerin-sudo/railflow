import { transfersService } from "./transfers.service.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";

export const transfersController = {
  async list(req, res) {
    const transfers = await transfersService.list(req.user.id);
    sendSuccess(res, transfers, "Transfers fetched successfully");
  },

  async create(req, res) {
    const transfer = await transfersService.create(req.user.id, req.body);
    sendCreated(res, transfer, "Transfer created successfully");
  },

  async get(req, res) {
    const transfer = await transfersService.get(req.user.id, req.params.transferId);
    sendSuccess(res, transfer, "Transfer fetched successfully");
  },
};
