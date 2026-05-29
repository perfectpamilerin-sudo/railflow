import { fxService } from "../../services/fx/fx.service.js";
import { routingService } from "../routing/routing.service.js";
import { quotesRepository } from "../../repositories/quotes.repository.js";
import { HttpError } from "../../utils/httpError.js";

export const quotesService = {
  async create(userId, payload) {
    const fx = await fxService.getRate(payload);
    if (!fx) {
      throw new HttpError(400, "Unsupported currency pair", "UNSUPPORTED_CURRENCY_PAIR");
    }

    const routing = await routingService.compare({ amount: payload.amount });
    const route = routing.recommended;
    const sourceAmountAfterFees = payload.amount - route.totalFee;
    const recipientAmount = Number((sourceAmountAfterFees * fx.rate).toFixed(2));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    return quotesRepository.create({
      userId,
      ...payload,
      rate: fx.rate,
      provider: fx.provider,
      routeId: route.id,
      routeName: route.name,
      fees: {
        routeFee: route.totalFee,
        platformFee: Number((payload.amount * 0.002).toFixed(2)),
        estimatedTotal: Number((route.totalFee + payload.amount * 0.002).toFixed(2)),
      },
      recipientAmount,
      expiresAt,
      routeComparison: routing.routes,
    });
  },
};
