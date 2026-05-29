import { quotesService } from "./quotes.service.js";
import { sendCreated } from "../../utils/apiResponse.js";

export const quotesController = {
  async create(req, res) {
    const quote = await quotesService.create(req.user.id, req.body);
    sendCreated(res, quote, "Quote created successfully");
  },
};
