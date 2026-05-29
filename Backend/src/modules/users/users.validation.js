import Joi from "joi";

export const updateProfileSchema = Joi.object({
  body: Joi.object({
    fullName: Joi.string().min(2).max(120),
    phone: Joi.string().min(7).max(32),
    country: Joi.string().length(2).uppercase(),
  }).min(1).required(),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});
