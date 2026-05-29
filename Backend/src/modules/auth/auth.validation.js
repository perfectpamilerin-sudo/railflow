import Joi from "joi";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,72}$/;

const password = Joi.string()
  .min(8)
  .max(72)
  .pattern(passwordRegex, "password")
  .messages({
    "string.pattern.name": "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)",
    "string.min": "Password must be at least 8 characters long",
    "string.max": "Password must be at most 72 characters long",
  })
  .required();

const email = Joi.string()
  .email()
  .lowercase()
  .max(255)
  .required()
  .messages({
    "string.email": "Please provide a valid email address",
  });

const phone = Joi.string()
  .pattern(/^\+?[1-9]\d{1,14}$/, "phone")
  .required()
  .messages({
    "string.pattern.name": "Phone must be a valid E.164 format (e.g., +14155550142)",
  });

const country = Joi.string()
  .length(2)
  .uppercase()
  .required()
  .messages({
    "string.length": "Country must be a 2-letter ISO country code",
  });

export const signupSchema = Joi.object({
  body: Joi.object({
    fullName: Joi.string()
      .min(2)
      .max(120)
      .required()
      .messages({
        "string.min": "Full name must be at least 2 characters",
        "string.max": "Full name must be at most 120 characters",
      }),
    email,
    password,
    phone,
    country,
  })
    .required()
    .unknown(false),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});

export const loginSchema = Joi.object({
  body: Joi.object({
    email,
    password: Joi.string().required(),
  })
    .required()
    .unknown(false),
  params: Joi.object().default({}),
  query: Joi.object().default({}),
});
