import { Router } from "express";

import { routingController } from "./routing.controller.js";
import { compareRoutesSchema } from "./routing.validation.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const routesRouter = Router();

routesRouter.use(authenticate);

routesRouter.post("/compare", validate(compareRoutesSchema), asyncHandler(routingController.compare));
