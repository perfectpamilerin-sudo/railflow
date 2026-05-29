import { authService } from "./auth.service.js";
import { tokenBlacklistService } from "../../utils/tokenBlacklistService.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";

export const authController = {
  async signup(req, res) {
    const result = await authService.signup(req.body);
    sendCreated(res, result, "Account created successfully");
  },

  async login(req, res) {
    const result = await authService.login(req.body);
    sendSuccess(res, result, "Logged in successfully");
  },

  async logout(req, res) {
    if (req.token) {
      tokenBlacklistService.blacklist(req.token);
    }
    sendSuccess(res, null, "Logged out successfully");
  },
};
