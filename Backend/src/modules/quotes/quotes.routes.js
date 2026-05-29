import { Router } from "express";

import { quotesController } from "./quotes.controller.js";
import { createQuoteSchema } from "./quotes.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const quotesRouter = Router();

quotesRouter.use(authenticate);

quotesRouter.post("/", validate(createQuoteSchema), asyncHandler(quotesController.create));
