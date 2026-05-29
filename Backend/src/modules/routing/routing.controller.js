import { routingService } from "./routing.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";

export const routingController = {
  async compare(req, res) {
    const result = await routingService.compare(req.body);
    sendSuccess(res, result, "Payment rails compared successfully");
  },
};
