import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

const now = () => new Date().toISOString();

const demoUserId = uuid();
const demoAdminId = uuid();
const demoRecipientId = uuid();

export const memoryStore = {
  users: [
    {
      id: demoUserId,
      fullName: "James Davidson",
      email: "james@example.com",
      passwordHash: bcrypt.hashSync("Password123!", 10),
      phone: "+14155550142",
      country: "US",
      role: "user",
      status: "active",
      kycStatus: "verified",
      dailyLimit: 50000,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: demoAdminId,
      fullName: "RailFlow Admin",
      email: "admin@railflow.com",
      passwordHash: bcrypt.hashSync("Admin123!", 10),
      phone: "+10000000000",
      country: "US",
      role: "admin",
      status: "active",
      kycStatus: "verified",
      dailyLimit: 1000000,
      createdAt: now(),
      updatedAt: now(),
    },
  ],
  recipients: [
    {
      id: demoRecipientId,
      userId: demoUserId,
      fullName: "Amara Okonkwo",
      country: "NG",
      currency: "NGN",
      payoutMethod: "bank",
      bankName: "GTBank",
      accountNumberLast4: "4521",
      mobileMoneyProvider: null,
      walletAddress: null,
      status: "active",
      createdAt: now(),
      updatedAt: now(),
    },
  ],
  wallets: [
    {
      id: uuid(),
      userId: demoUserId,
      currency: "USD",
      availableBalance: 5000,
      lockedBalance: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: uuid(),
      userId: demoUserId,
      currency: "GBP",
      availableBalance: 1500,
      lockedBalance: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: uuid(),
      userId: demoUserId,
      currency: "USDC",
      availableBalance: 2500,
      lockedBalance: 0,
      createdAt: now(),
      updatedAt: now(),
    },
  ],
  ledgerEntries: [],
  quotes: [],
  transfers: [],
  auditLogs: [],
};

export const timestamps = () => ({
  createdAt: now(),
  updatedAt: now(),
});

export const touch = (record) => {
  record.updatedAt = now();
  return record;
};
