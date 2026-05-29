import { walletsService } from "./wallets.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";

export const walletsController = {
  async listBalances(req, res) {
    const wallets = await walletsService.listBalances(req.user.id);
    sendSuccess(res, wallets, "Wallet balances fetched successfully");
  },

  async listLedger(req, res) {
    const ledger = await walletsService.listLedger(req.user.id);
    sendSuccess(res, ledger, "Wallet ledger fetched successfully");
  },

  async fundWallet(req, res) {
    const result = await walletsService.fundWallet(req.user.id, req.body);
    sendSuccess(res, result, "Wallet funded successfully", 201);
  },
};
