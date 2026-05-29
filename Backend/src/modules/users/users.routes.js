import { Router } from "express";

import { usersController } from "./users.controller.js";
import { updateProfileSchema } from "./users.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get("/me", asyncHandler(usersController.getMe));
usersRouter.patch("/me", validate(updateProfileSchema), asyncHandler(usersController.updateMe));
