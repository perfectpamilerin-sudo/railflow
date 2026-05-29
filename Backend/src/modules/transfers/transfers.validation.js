import Joi from "joi";

export const createTransferSchema = Joi.object({
  body: Joi.object({
    quoteId: Joi.string().uuid().required(),
    recipientId: Joi.string().uuid().required(),
    purpose: Joi.string().valid("family_support", "education", "rent", "medical", "business", "other").default("family_support"),
    note: Joi.string().max(240).allow(""),
  }).required(),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});

export const transferParamsSchema = Joi.object({
  body: Joi.object().default({}),
  params: Joi.object({
    transferId: Joi.string().uuid().required(),
  }).required(),
  query: Joi.object().default({}),
});
