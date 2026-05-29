import Joi from "joi";

const payoutMethod = Joi.string().valid("bank", "mobile_money", "stablecoin", "cash_pickup");

const recipientBody = {
  fullName: Joi.string().min(2).max(120),
  country: Joi.string().length(2).uppercase(),
  currency: Joi.string().min(3).max(6).uppercase(),
  payoutMethod,
  bankName: Joi.string().max(120).allow(null, ""),
  accountNumber: Joi.string().min(4).max(32).allow(null, ""),
  mobileMoneyProvider: Joi.string().max(120).allow(null, ""),
  walletAddress: Joi.string().max(120).allow(null, ""),
};

export const createRecipientSchema = Joi.object({
  body: Joi.object({
    ...recipientBody,
    fullName: recipientBody.fullName.required(),
    country: recipientBody.country.required(),
    currency: recipientBody.currency.required(),
    payoutMethod: recipientBody.payoutMethod.required(),
  }).required(),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});

export const updateRecipientSchema = Joi.object({
  body: Joi.object(recipientBody).min(1).required(),
  params: Joi.object({
    recipientId: Joi.string().uuid().required(),
  }).required(),
  query: Joi.object().default({}),
});

export const recipientParamsSchema = Joi.object({
  body: Joi.object().default({}),
  params: Joi.object({
    recipientId: Joi.string().uuid().required(),
  }).required(),
  query: Joi.object().default({}),
});
