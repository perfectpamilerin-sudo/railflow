import { Router } from "express";

import { recipientsController } from "./recipients.controller.js";
import {
  createRecipientSchema,
  recipientParamsSchema,
  updateRecipientSchema,
} from "./recipients.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const recipientsRouter = Router();

recipientsRouter.use(authenticate);

recipientsRouter.get("/", asyncHandler(recipientsController.list));
recipientsRouter.post("/", validate(createRecipientSchema), asyncHandler(recipientsController.create));
recipientsRouter.get("/:recipientId", validate(recipientParamsSchema), asyncHandler(recipientsController.get));
recipientsRouter.patch("/:recipientId", validate(updateRecipientSchema), asyncHandler(recipientsController.update));
recipientsRouter.delete("/:recipientId", validate(recipientParamsSchema), asyncHandler(recipientsController.remove));
