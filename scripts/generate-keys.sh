#!/bin/bash
# 📄 scripts/generate-keys.sh

echo "🔑 Generating development keys for Phantom Pay..."
echo ""

# Generate JWT secret
JWT_SECRET=$(openssl rand -hex 32)
echo "JWT_SECRET=$JWT_SECRET"

# Generate encryption key (32 bytes for AES-256)
ENCRYPTION_KEY=$(openssl rand -hex 16)
echo "ENCRYPTION_KEY=$ENCRYPTION_KEY"

# Generate a development wallet private key
DEV_WALLET_KEY=$(openssl rand -hex 32)
echo "DEV_WALLET_PRIVATE_KEY=0x$DEV_WALLET_KEY"

echo ""
echo "✅ Keys generated. Add these to your .env file."
echo "⚠️  NEVER use these in production. Generate fresh keys."