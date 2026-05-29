import { env } from "../config/env.js";

export const useDatabase = Boolean(env.databaseUrl);

export const toNumber = (value) => Number(value || 0);

export const toIso = (value) => (value instanceof Date ? value.toISOString() : value);

export const userFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    passwordHash: row.password_hash,
    phone: row.phone,
    country: row.country,
    role: row.role,
    status: row.status,
    kycStatus: row.kyc_status,
    dailyLimit: toNumber(row.daily_limit),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

export const recipientFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    country: row.country,
    currency: row.currency,
    payoutMethod: row.payout_method,
    bankName: row.bank_name,
    accountNumberLast4: row.account_number_last4,
    mobileMoneyProvider: row.mobile_money_provider,
    walletAddress: row.wallet_address,
    status: row.status,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

export const walletFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    userId: row.user_id,
    currency: row.currency,
    availableBalance: toNumber(row.available_balance),
    lockedBalance: toNumber(row.locked_balance),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

export const ledgerFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    userId: row.user_id,
    walletId: row.wallet_id,
    currency: row.currency,
    amount: toNumber(row.amount),
    balanceAfter: toNumber(row.balance_after),
    type: row.type,
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    description: row.description,
    createdAt: toIso(row.created_at),
  };
};

export const quoteFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    userId: row.user_id,
    fromCurrency: row.from_currency,
    toCurrency: row.to_currency,
    amount: toNumber(row.amount),
    recipientCountry: row.recipient_country,
    payoutMethod: row.payout_method,
    rate: toNumber(row.rate),
    provider: row.provider,
    routeId: row.route_id,
    routeName: row.route_name,
    routeComparison: row.route_comparison || [],
    fees: row.fees || {},
    recipientAmount: toNumber(row.recipient_amount),
    status: row.status,
    expiresAt: toIso(row.expires_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

export const transferFromRow = (row, timeline = []) => {
  if (!row) return null;

  return {
    id: row.id,
    reference: row.reference,
    userId: row.user_id,
    quoteId: row.quote_id,
    recipientId: row.recipient_id,
    amount: toNumber(row.amount),
    fromCurrency: row.from_currency,
    toCurrency: row.to_currency,
    recipientAmount: toNumber(row.recipient_amount),
    routeId: row.route_id,
    routeName: row.route_name,
    fees: row.fees || {},
    purpose: row.purpose,
    note: row.note || "",
    status: row.status,
    etaMinutes: row.eta_minutes,
    settlement: row.settlement || {},
    timeline,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

export const transferEventFromRow = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    transferId: row.transfer_id,
    status: row.status,
    title: row.title,
    description: row.description,
    metadata: row.metadata || {},
    createdAt: toIso(row.created_at),
  };
};
