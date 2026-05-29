import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { usersRepository } from "../repositories/users.repository.js";
import { tokenBlacklistService } from "../utils/tokenBlacklistService.js";
import { HttpError } from "../utils/httpError.js";

export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new HttpError(401, "Authentication token is required", "AUTH_REQUIRED");
    }

    // Check if token is blacklisted (logged out)
    if (tokenBlacklistService.isBlacklisted(token)) {
      throw new HttpError(401, "Token has been revoked", "TOKEN_REVOKED");
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await usersRepository.findById(payload.sub);

    if (!user || user.status !== "active") {
      throw new HttpError(401, "Invalid authentication token", "INVALID_TOKEN");
    }

    req.user = user;
    req.token = token;
    return next();
  } catch (error) {
    if (error instanceof HttpError) return next(error);
    return next(new HttpError(401, "Invalid authentication token", "INVALID_TOKEN"));
  }
};
