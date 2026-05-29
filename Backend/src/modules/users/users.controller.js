import { usersService } from "./users.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";

export const usersController = {
  async getMe(req, res) {
    const user = await usersService.getProfile(req.user.id);
    sendSuccess(res, user, "Profile fetched successfully");
  },

  async updateMe(req, res) {
    const user = await usersService.updateProfile(req.user.id, req.body);
    sendSuccess(res, user, "Profile updated successfully");
  },
};
