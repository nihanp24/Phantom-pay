# 📄 Makefile

.PHONY: setup dev build test clean deploy-testnet

# ============ FIRST TIME SETUP ============
setup:
	@echo "🔮 Setting up Phantom Pay..."
	@bash scripts/setup.sh

# ============ DEVELOPMENT ============
dev:
	@echo "🚀 Starting development environment..."
	docker-compose up -d
	cd backend && npm run start:dev

dev-all:
	@echo "🚀 Starting everything..."
	docker-compose up -d
	npx turbo run dev

stop:
	@echo "🛑 Stopping services..."
	docker-compose down

# ============ BUILD ============
build:
	npx turbo run build

build-contracts:
	cd contracts && npx hardhat compile

build-circuits:
	@echo "⚡ Compiling ZK circuits..."
	bash scripts/compile-circuits.sh

build-backend:
	cd backend && npm run build

# ============ TEST ============
test:
	npx turbo run test

test-contracts:
	cd contracts && npx hardhat test

test-backend:
	cd backend && npm run test

test-security:
	cd backend && npm run test:security

# ============ DEPLOY ============
deploy-testnet:
	cd contracts && npx hardhat run scripts/deploy-testnet.ts --network sepolia

deploy-local:
	cd contracts && npx hardhat run scripts/deploy.ts --network localhost

# ============ SECURITY ============
security-check:
	@echo "🔒 Running security checks..."
	bash scripts/security-check.sh

audit-contracts:
	cd contracts && npx hardhat check
	cd contracts && slither .

# ============ CLEAN ============
clean:
	npx turbo run clean
	docker-compose down -v
	rm -rf node_modules
	@echo "🧹 Cleaned!"

# ============ DATABASE ============
db-migrate:
	cd backend && npm run migration:run

db-reset:
	cd backend && npm run migration:revert
	cd backend && npm run migration:run

# ============ UTILITIES ============
generate-keys:
	@echo "🔑 Generating development keys..."
	bash scripts/generate-keys.sh

logs:
	docker-compose logs -f

status:
	docker-compose ps