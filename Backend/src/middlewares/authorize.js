import { HttpError } from "../utils/httpError.js";

export const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new HttpError(401, "Authentication is required", "AUTH_REQUIRED"));
  }

  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, "You do not have permission to access this resource", "FORBIDDEN"));
  }

  return next();
};
