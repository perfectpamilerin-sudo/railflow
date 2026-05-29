CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS schema_migrations (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL UNIQUE,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone VARCHAR(32) NOT NULL,
  country CHAR(2) NOT NULL,
  role VARCHAR(24) NOT NULL DEFAULT 'user',
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  kyc_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  daily_limit NUMERIC(18, 2) NOT NULL DEFAULT 1000.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT users_role_check CHECK (role IN ('user', 'admin')),
  CONSTRAINT users_status_check CHECK (status IN ('active', 'suspended', 'closed')),
  CONSTRAINT users_kyc_status_check CHECK (kyc_status IN ('pending', 'in_review', 'verified', 'rejected'))
);

CREATE TABLE IF NOT EXISTS kyc_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  government_id_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  proof_of_address_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  selfie_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  source_of_funds_status VARCHAR(24) NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT kyc_level_check CHECK (level BETWEEN 1 AND 3),
  CONSTRAINT kyc_status_check CHECK (status IN ('pending', 'in_review', 'verified', 'rejected'))
);

CREATE TABLE IF NOT EXISTS recipients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(120) NOT NULL,
  country CHAR(2) NOT NULL,
  currency VARCHAR(6) NOT NULL,
  payout_method VARCHAR(32) NOT NULL,
  bank_name VARCHAR(120),
  account_number_last4 VARCHAR(8),
  mobile_money_provider VARCHAR(120),
  wallet_address VARCHAR(160),
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT recipients_payout_method_check CHECK (payout_method IN ('bank', 'mobile_money', 'stablecoin', 'cash_pickup')),
  CONSTRAINT recipients_status_check CHECK (status IN ('active', 'deleted'))
);

CREATE TABLE IF NOT EXISTS wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  currency VARCHAR(6) NOT NULL,
  available_balance NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
  locked_balance NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, currency),
  CONSTRAINT wallets_available_balance_check CHECK (available_balance >= 0),
  CONSTRAINT wallets_locked_balance_check CHECK (locked_balance >= 0)
);

CREATE TABLE IF NOT EXISTS wallet_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  currency VARCHAR(6) NOT NULL,
  amount NUMERIC(18, 2) NOT NULL,
  balance_after NUMERIC(18, 2) NOT NULL,
  type VARCHAR(24) NOT NULL,
  reference_type VARCHAR(48) NOT NULL,
  reference_id UUID,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT wallet_ledger_type_check CHECK (type IN ('credit', 'debit', 'lock', 'unlock', 'adjustment'))
);

CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_currency VARCHAR(6) NOT NULL,
  to_currency VARCHAR(6) NOT NULL,
  amount NUMERIC(18, 2) NOT NULL,
  recipient_country CHAR(2) NOT NULL,
  payout_method VARCHAR(32) NOT NULL,
  rate NUMERIC(18, 8) NOT NULL,
  provider VARCHAR(80) NOT NULL,
  route_id VARCHAR(64) NOT NULL,
  route_name VARCHAR(120) NOT NULL,
  route_comparison JSONB NOT NULL DEFAULT '[]'::jsonb,
  fees JSONB NOT NULL DEFAULT '{}'::jsonb,
  recipient_amount NUMERIC(18, 2) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT quotes_amount_check CHECK (amount > 0),
  CONSTRAINT quotes_payout_method_check CHECK (payout_method IN ('bank', 'mobile_money', 'stablecoin', 'cash_pickup')),
  CONSTRAINT quotes_status_check CHECK (status IN ('active', 'used', 'expired', 'cancelled'))
);

CREATE TABLE IF NOT EXISTS transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference VARCHAR(40) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE RESTRICT,
  recipient_id UUID NOT NULL REFERENCES recipients(id) ON DELETE RESTRICT,
  amount NUMERIC(18, 2) NOT NULL,
  from_currency VARCHAR(6) NOT NULL,
  to_currency VARCHAR(6) NOT NULL,
  recipient_amount NUMERIC(18, 2) NOT NULL,
  route_id VARCHAR(64) NOT NULL,
  route_name VARCHAR(120) NOT NULL,
  fees JSONB NOT NULL DEFAULT '{}'::jsonb,
  purpose VARCHAR(48) NOT NULL DEFAULT 'family_support',
  note TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'processing',
  eta_minutes INTEGER NOT NULL DEFAULT 10,
  settlement JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT transfers_amount_check CHECK (amount > 0),
  CONSTRAINT transfers_status_check CHECK (status IN ('created', 'processing', 'settled', 'payout_processing', 'paid_out', 'failed', 'cancelled'))
);

CREATE TABLE IF NOT EXISTS transfer_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transfer_id UUID NOT NULL REFERENCES transfers(id) ON DELETE CASCADE,
  status VARCHAR(48) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_type VARCHAR(24) NOT NULL DEFAULT 'user',
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80),
  entity_id UUID,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_recipients_user_id ON recipients(user_id);
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_ledger_user_id ON wallet_ledger(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_user_id ON quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_transfers_user_id ON transfers(user_id);
CREATE INDEX IF NOT EXISTS idx_transfers_reference ON transfers(reference);
CREATE INDEX IF NOT EXISTS idx_transfer_events_transfer_id ON transfer_events(transfer_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
