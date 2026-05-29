import { quotesRepository } from "../../repositories/quotes.repository.js";
import { recipientsRepository } from "../../repositories/recipients.repository.js";
import { transfersRepository } from "../../repositories/transfers.repository.js";
import { walletsRepository } from "../../repositories/wallets.repository.js";
import { morphService } from "../../services/morph/morph.service.js";
import { auditService } from "../../utils/auditService.js";
import { HttpError } from "../../utils/httpError.js";

const timelineItem = (status, title, description) => ({
  status,
  title,
  description,
  createdAt: new Date().toISOString(),
});

export const transfersService = {
  async list(userId) {
    return transfersRepository.listByUserId(userId);
  },

  async get(userId, transferId) {
    const transfer = await transfersRepository.findByIdForUser(transferId, userId);
    if (!transfer) {
      throw new HttpError(404, "Transfer not found", "TRANSFER_NOT_FOUND");
    }

    return transfer;
  },

  async create(userId, payload) {
    const quote = await quotesRepository.findByIdForUser(payload.quoteId, userId);
    if (!quote) {
      throw new HttpError(404, "Quote not found", "QUOTE_NOT_FOUND");
    }

    if (new Date(quote.expiresAt) < new Date()) {
      throw new HttpError(400, "Quote has expired", "QUOTE_EXPIRED");
    }

    const recipient = await recipientsRepository.findByIdForUser(payload.recipientId, userId);
    if (!recipient) {
      throw new HttpError(404, "Recipient not found", "RECIPIENT_NOT_FOUND");
    }

    const wallet = await walletsRepository.findByCurrency(userId, quote.fromCurrency);
    if (!wallet || wallet.availableBalance < quote.amount) {
      throw new HttpError(400, "Insufficient wallet balance", "INSUFFICIENT_BALANCE");
    }

    const settlement = await morphService.createMockSettlement({
      amount: quote.amount,
      currency: quote.fromCurrency,
    });

    const transfer = await transfersRepository.create({
      userId,
      quoteId: quote.id,
      recipientId: recipient.id,
      amount: quote.amount,
      fromCurrency: quote.fromCurrency,
      toCurrency: quote.toCurrency,
      recipientAmount: quote.recipientAmount,
      routeId: quote.routeId,
      routeName: quote.routeName,
      fees: quote.fees,
      purpose: payload.purpose,
      note: payload.note || "",
      settlement,
      timeline: [
        timelineItem("created", "Transfer created", "RailFlow received your transfer instruction."),
        timelineItem("settled", "Stablecoin settled", "Funds settled on Morph test settlement rail."),
        timelineItem("payout_processing", "Payout processing", "Local payout partner is preparing recipient delivery."),
      ],
      status: "payout_processing",
      etaMinutes: quote.routeComparison.find((route) => route.id === quote.routeId)?.settlementMinutes || 10,
    });

    await walletsRepository.adjustBalance({
      userId,
      currency: quote.fromCurrency,
      amount: -quote.amount,
      type: "debit",
      referenceType: "transfer",
      referenceId: transfer.id,
      description: `Transfer to ${recipient.fullName}`,
    });

    // Audit log transfer creation
    await auditService.log(userId, "create_transfer", "transfer", transfer.id, {
      amount: quote.amount,
      fromCurrency: quote.fromCurrency,
      toCurrency: quote.toCurrency,
      recipientId: recipient.id,
      recipientCountry: recipient.country,
      route: quote.routeName,
    });

    return transfer;
  },
};
