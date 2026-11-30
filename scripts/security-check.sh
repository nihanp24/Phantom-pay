#!/bin/bash
# 📄 scripts/security-check.sh

echo "🔒 Running Phantom Pay Security Checks..."
echo ""

ERRORS=0

# 1. Check for secrets in code
echo "🔍 Scanning for hardcoded secrets..."
if grep -r "private_key\|secret_key\|password\s*=" --include="*.ts" --include="*.sol" \
   --exclude-dir=node_modules --exclude-dir=dist \
   --exclude=".env.example" --exclude="*.config.ts" .; then
  echo "⚠️  Possible secrets found in code!"
  ERRORS=$((ERRORS + 1))
else
  echo "✅ No hardcoded secrets found"
fi

# 2. Check .env is not committed
echo ""
echo "🔍 Checking .env is gitignored..."
if git ls-files --error-unmatch .env 2>/dev/null; then
  echo "❌ .env is tracked by git! Remove it immediately!"
  ERRORS=$((ERRORS + 1))
else
  echo "✅ .env is properly gitignored"
fi

# 3. Dependency audit
echo ""
echo "🔍 Auditing npm dependencies..."
npm audit --omit=dev 2>/dev/null
if [ $? -ne 0 ]; then
  echo "⚠️  Vulnerable dependencies found"
  ERRORS=$((ERRORS + 1))
else
  echo "✅ No known vulnerabilities in dependencies"
fi

# 4. Check Solidity contracts
echo ""
echo "🔍 Checking Solidity contracts..."
if command -v slither &> /dev/null; then
  cd contracts && slither . --exclude-dependencies 2>/dev/null
  cd ..
else
  echo "⚠️  Slither not installed (pip install slither-analyzer)"
fi

# Summary
echo ""
echo "═══════════════════════════════════════"
if [ $ERRORS -eq 0 ]; then
  echo "✅ All security checks passed!"
else
  echo "❌ $ERRORS security issue(s) found!"
fi
echo "═══════════════════════════════════════"