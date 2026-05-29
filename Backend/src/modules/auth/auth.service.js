import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { env } from "../../config/env.js";
import { usersRepository } from "../../repositories/users.repository.js";
import { walletsRepository } from "../../repositories/wallets.repository.js";
import { auditService } from "../../utils/auditService.js";
import { HttpError } from "../../utils/httpError.js";

const signToken = (user) => jwt.sign(
  {
    sub: user.id,
    role: user.role,
  },
  env.jwtSecret,
  { expiresIn: env.jwtExpiresIn },
);

export const authService = {
  async signup(payload) {
    const existingUser = await usersRepository.findByEmail(payload.email);
    if (existingUser) {
      throw new HttpError(409, "An account with this email already exists", "EMAIL_EXISTS");
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await usersRepository.create({
      fullName: payload.fullName,
      email: payload.email,
      passwordHash,
      phone: payload.phone,
      country: payload.country,
    });

    await Promise.all([
      walletsRepository.createWallet(user.id, "USD"),
      walletsRepository.createWallet(user.id, "USDC"),
    ]);

    // Audit log signup
    await auditService.log(user.id, "signup", "user", user.id, {
      email: payload.email,
      country: payload.country,
    });

    return {
      user: usersRepository.publicUser(user),
      token: signToken(user),
    };
  },

  async login(payload) {
    const user = await usersRepository.findByEmail(payload.email);
    if (!user) {
      throw new HttpError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(payload.password, user.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    // Audit log login
    await auditService.log(user.id, "login", "user", user.id, {
      email: payload.email,
    });

    return {
      user: usersRepository.publicUser(user),
      token: signToken(user),
    };
  },
};
