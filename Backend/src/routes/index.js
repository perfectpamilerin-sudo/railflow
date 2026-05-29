import { Router } from "express";

import { authRouter } from "../modules/auth/auth.routes.js";
import { usersRouter } from "../modules/users/users.routes.js";
import { recipientsRouter } from "../modules/recipients/recipients.routes.js";
import { walletsRouter } from "../modules/wallets/wallets.routes.js";
import { quotesRouter } from "../modules/quotes/quotes.routes.js";
import { routesRouter } from "../modules/routing/routing.routes.js";
import { transfersRouter } from "../modules/transfers/transfers.routes.js";
import { complianceRouter } from "../modules/compliance/compliance.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/recipients", recipientsRouter);
apiRouter.use("/wallets", walletsRouter);
apiRouter.use("/quotes", quotesRouter);
apiRouter.use("/routing", routesRouter);
apiRouter.use("/transfers", transfersRouter);
apiRouter.use("/compliance", complianceRouter);
apiRouter.use("/admin", adminRouter);
