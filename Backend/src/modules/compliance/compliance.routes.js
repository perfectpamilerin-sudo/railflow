import { Router } from "express";

import { complianceController } from "./compliance.controller.js";
import { screenTransferSchema } from "./compliance.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const complianceRouter = Router();

complianceRouter.use(authenticate);

complianceRouter.get("/kyc-status", asyncHandler(complianceController.getKycStatus));
complianceRouter.post("/screen-transfer", validate(screenTransferSchema), asyncHandler(complianceController.screenTransfer));
