import { recipientsRepository } from "../../repositories/recipients.repository.js";
import { auditService } from "../../utils/auditService.js";
import { HttpError } from "../../utils/httpError.js";

const normalizeRecipient = (payload) => {
  const accountNumber = payload.accountNumber || "";

  return {
    ...payload,
    accountNumberLast4: accountNumber ? accountNumber.slice(-4) : payload.accountNumberLast4 || null,
  };
};

export const recipientsService = {
  async list(userId) {
    return recipientsRepository.listByUserId(userId);
  },

  async get(userId, recipientId) {
    const recipient = await recipientsRepository.findByIdForUser(recipientId, userId);
    if (!recipient) {
      throw new HttpError(404, "Recipient not found", "RECIPIENT_NOT_FOUND");
    }

    return recipient;
  },

  async create(userId, payload) {
    const recipient = await recipientsRepository.create({
      userId,
      ...normalizeRecipient(payload),
    });

    // Audit log recipient creation
    await auditService.log(userId, "create_recipient", "recipient", recipient.id, {
      country: recipient.country,
      currency: recipient.currency,
      payoutMethod: recipient.payoutMethod,
    });

    return recipient;
  },

  async update(userId, recipientId, payload) {
    const recipient = await recipientsRepository.update(recipientId, userId, normalizeRecipient(payload));
    if (!recipient) {
      throw new HttpError(404, "Recipient not found", "RECIPIENT_NOT_FOUND");
    }

    // Audit log recipient update
    await auditService.log(userId, "update_recipient", "recipient", recipientId, {
      changes: payload,
    });

    return recipient;
  },

  async remove(userId, recipientId) {
    const recipient = await recipientsRepository.softDelete(recipientId, userId);
    if (!recipient) {
      throw new HttpError(404, "Recipient not found", "RECIPIENT_NOT_FOUND");
    }

    // Audit log recipient deletion
    await auditService.log(userId, "delete_recipient", "recipient", recipientId, {
      recipientName: recipient.fullName,
    });

    return recipient;
  },
};
