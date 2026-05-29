import { Router } from "express";

import { walletsController } from "./wallets.controller.js";
import { fundWalletSchema } from "./wallets.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const walletsRouter = Router();

walletsRouter.use(authenticate);

walletsRouter.get("/", asyncHandler(walletsController.listBalances));
walletsRouter.get("/ledger", asyncHandler(walletsController.listLedger));
walletsRouter.post("/fund", validate(fundWalletSchema), asyncHandler(walletsController.fundWallet));
