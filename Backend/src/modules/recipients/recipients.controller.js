import { recipientsService } from "./recipients.service.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";

export const recipientsController = {
  async list(req, res) {
    const recipients = await recipientsService.list(req.user.id);
    sendSuccess(res, recipients, "Recipients fetched successfully");
  },

  async get(req, res) {
    const recipient = await recipientsService.get(req.user.id, req.params.recipientId);
    sendSuccess(res, recipient, "Recipient fetched successfully");
  },

  async create(req, res) {
    const recipient = await recipientsService.create(req.user.id, req.body);
    sendCreated(res, recipient, "Recipient created successfully");
  },

  async update(req, res) {
    const recipient = await recipientsService.update(req.user.id, req.params.recipientId, req.body);
    sendSuccess(res, recipient, "Recipient updated successfully");
  },

  async remove(req, res) {
    await recipientsService.remove(req.user.id, req.params.recipientId);
    sendSuccess(res, null, "Recipient deleted successfully");
  },
};
