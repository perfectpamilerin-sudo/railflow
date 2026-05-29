import { Router } from "express";

import { adminController } from "./admin.controller.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorizeRoles } from "../../middlewares/authorize.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const adminRouter = Router();

adminRouter.use(authenticate, authorizeRoles("admin"));

adminRouter.get("/overview", asyncHandler(adminController.overview));
adminRouter.get("/users", asyncHandler(adminController.listUsers));
adminRouter.get("/transfers", asyncHandler(adminController.listTransfers));
adminRouter.get("/audit-logs", asyncHandler(adminController.getAuditLogs));
adminRouter.get("/audit-logs/:userId", asyncHandler(adminController.getUserAuditLogs));
