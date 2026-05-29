import { usersRepository } from "../../repositories/users.repository.js";
import { HttpError } from "../../utils/httpError.js";

export const usersService = {
  async getProfile(userId) {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new HttpError(404, "User not found", "USER_NOT_FOUND");
    }

    return usersRepository.publicUser(user);
  },

  async updateProfile(userId, data) {
    const user = await usersRepository.update(userId, data);
    if (!user) {
      throw new HttpError(404, "User not found", "USER_NOT_FOUND");
    }

    return usersRepository.publicUser(user);
  },
};
