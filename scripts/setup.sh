#!/bin/bash
# 📄 scripts/setup.sh

echo "╔══════════════════════════════════════════╗"
echo "║         🔮 PHANTOM PAY SETUP 🔮          ║"
echo "╠══════════════════════════════════════════╣"
echo "║  Ultra-Secure NFC Payment Platform       ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

# Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install Node.js 20+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ required. Found: $(node -v)"
    exit 1
fi
echo "✅ Node.js $(node -v)"

# Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Install Docker Desktop"
    exit 1
fi
echo "✅ Docker $(docker --version | cut -d' ' -f3)"

# Git
if ! command -v git &> /dev/null; then
    echo "❌ Git not found"
    exit 1
fi
echo "✅ Git $(git --version | cut -d' ' -f3)"

echo ""
echo "📦 Installing dependencies..."

# Root dependencies
npm install

# Contracts
echo "  → contracts/"
cd contracts && npm install && cd ..

# Backend
echo "  → backend/"
cd backend && npm install && cd ..

# Shared libraries
echo "  → shared/"
cd shared/crypto-lib && npm install && cd ../..
cd shared/types && npm install && cd ../..
cd shared/constants && npm install && cd ../..

echo ""
echo "🔧 Setting up environment..."

# Create .env from example if not exists
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env from template"
else
    echo "✅ .env already exists"
fi

echo ""
echo "🐳 Starting Docker services..."
docker-compose up -d postgres redis

# Wait for postgres
echo "  ⏳ Waiting for PostgreSQL..."
sleep 5

echo ""
echo "📝 Compiling contracts..."
cd contracts && npx hardhat compile && cd ..

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║           ✅ SETUP COMPLETE!              ║"
echo "╠══════════════════════════════════════════╣"
echo "║                                          ║"
echo "║  Next steps:                             ║"
echo "║                                          ║"
echo "║  1. make dev        (start backend)      ║"
echo "║  2. make test       (run tests)          ║"
echo "║  3. make deploy-local (deploy contracts) ║"
echo "║                                          ║"
echo "╚══════════════════════════════════════════╝"