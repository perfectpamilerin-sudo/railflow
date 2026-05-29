import { Router } from "express";

import { transfersController } from "./transfers.controller.js";
import { createTransferSchema, transferParamsSchema } from "./transfers.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const transfersRouter = Router();

transfersRouter.use(authenticate);

transfersRouter.get("/", asyncHandler(transfersController.list));
transfersRouter.post("/", validate(createTransferSchema), asyncHandler(transfersController.create));
transfersRouter.get("/:transferId", validate(transferParamsSchema), asyncHandler(transfersController.get));
