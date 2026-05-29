import Joi from "joi";

export const fundWalletSchema = Joi.object({
  body: Joi.object({
    currency: Joi.string().min(3).max(6).uppercase().required(),
    amount: Joi.number().positive().precision(2).required(),
    provider: Joi.string().valid("mock_card", "mock_bank", "mock_stablecoin").default("mock_card"),
  }).required(),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});
