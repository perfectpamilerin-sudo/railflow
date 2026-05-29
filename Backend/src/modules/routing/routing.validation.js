import Joi from "joi";

export const compareRoutesSchema = Joi.object({
  body: Joi.object({
    fromCurrency: Joi.string().min(3).max(6).uppercase().required(),
    toCurrency: Joi.string().min(3).max(6).uppercase().required(),
    amount: Joi.number().positive().precision(2).required(),
    recipientCountry: Joi.string().length(2).uppercase().required(),
    payoutMethod: Joi.string().valid("bank", "mobile_money", "stablecoin", "cash_pickup").required(),
  }).required(),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});
