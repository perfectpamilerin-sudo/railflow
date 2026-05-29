import { Router } from "express";

import { authController } from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.validation.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate } from "../../middlewares/validate.js";

export const authRouter = Router();

authRouter.post("/signup", validate(signupSchema), asyncHandler(authController.signup));
authRouter.post("/login", validate(loginSchema), asyncHandler(authController.login));
authRouter.post("/logout", asyncHandler(authController.logout));
