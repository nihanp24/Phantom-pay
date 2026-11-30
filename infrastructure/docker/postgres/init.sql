-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create phantom_pay database schema
-- NOTE: All sensitive data is encrypted at application level
-- Database encryption is a second layer of defense

-- Users (minimal data — we use ZK-KYC so no personal info stored)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id_hash VARCHAR(128) NOT NULL UNIQUE,    -- Hashed device ID
    zkkyc_proof_hash VARCHAR(128),                   -- Hash of ZK-KYC proof
    kyc_tier VARCHAR(20) DEFAULT 'basic',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Wallets (encrypted — keys never stored in plaintext)
CREATE TABLE IF NOT EXISTS wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    encrypted_address TEXT NOT NULL,                  -- Encrypted wallet address
    stealth_meta_address TEXT NOT NULL,               -- Stealth meta-address
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Encrypted Notes (the core of the privacy system)
CREATE TABLE IF NOT EXISTS encrypted_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    commitment_hash VARCHAR(128) NOT NULL UNIQUE,     -- Public commitment
    encrypted_note TEXT NOT NULL,                      -- Encrypted note data
    leaf_index INTEGER NOT NULL,                       -- Merkle tree position
    merkle_root VARCHAR(128) NOT NULL,
    is_spent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions (minimal metadata — amounts and parties are hidden in ZK)
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    type VARCHAR(20) NOT NULL,                        -- deposit/withdraw/transfer
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    tx_hash VARCHAR(128),                             -- Blockchain TX hash
    nullifier_hash VARCHAR(128),                      -- Spent nullifier
    commitment_hash VARCHAR(128),                     -- New commitment
    encrypted_amount TEXT,                             -- Encrypted amount (only user can read)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fiat Transactions (on-ramp/off-ramp tracking)
CREATE TABLE IF NOT EXISTS fiat_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES wallets(id),
    type VARCHAR(10) NOT NULL,                        -- onramp/offramp
    provider VARCHAR(20) NOT NULL,                    -- stripe/ramp/moonpay
    fiat_amount DECIMAL(18,2) NOT NULL,
    fiat_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    crypto_amount DECIMAL(36,18),
    status VARCHAR(20) NOT NULL DEFAULT 'initiated',
    provider_tx_id VARCHAR(255),
    shield_tx_hash VARCHAR(128),                      -- Privacy pool deposit TX
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bank Accounts (encrypted)
CREATE TABLE IF NOT EXISTS bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    encrypted_details TEXT NOT NULL,                   -- Encrypted bank info
    provider VARCHAR(20) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Device Trust Registry
CREATE TABLE IF NOT EXISTS trusted_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    device_fingerprint_hash VARCHAR(128) NOT NULL,
    device_name_encrypted TEXT,
    last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions (encrypted, short-lived)
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    device_id UUID NOT NULL REFERENCES trusted_devices(id),
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Compliance Proofs (ZK-KYC proofs on record)
CREATE TABLE IF NOT EXISTS compliance_proofs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    proof_type VARCHAR(30) NOT NULL,
    proof_hash VARCHAR(128) NOT NULL,
    verifier_address VARCHAR(42),
    issued_at TIMESTAMP WITH TIME ZONE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_wallets_user ON wallets(user_id);
CREATE INDEX idx_notes_wallet ON encrypted_notes(wallet_id);
CREATE INDEX idx_notes_commitment ON encrypted_notes(commitment_hash);
CREATE INDEX idx_notes_unspent ON encrypted_notes(wallet_id, is_spent) WHERE NOT is_spent;
CREATE INDEX idx_transactions_wallet ON transactions(wallet_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_fiat_transactions_wallet ON fiat_transactions(wallet_id);
CREATE INDEX idx_sessions_token ON sessions(token_hash);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at);
CREATE INDEX idx_devices_user ON trusted_devices(user_id);

-- Auto-cleanup expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;