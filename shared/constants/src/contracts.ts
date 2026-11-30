export const CONTRACT_NAMES = {
  PHANTOM_VAULT: 'PhantomVault',
  ZK_VERIFIER: 'ZKVerifier',
  MERKLE_TREE: 'MerkleTreeAccumulator',
  NULLIFIER_REGISTRY: 'NullifierRegistry',
  STEALTH_TRANSFER: 'StealthTransfer',
  FIAT_BRIDGE: 'FiatBridge',
  ZK_KYC_REGISTRY: 'ZKKYCRegistry',
  POSEIDON_HASHER: 'PoseidonHasher',
  PHANTOM_TOKEN: 'PhantomToken',
} as const;

export const LIMITS = {
  MIN_DEPOSIT: '0.001',      // ETH
  MAX_DEPOSIT: '100',        // ETH
  
  // Fiat limits by KYC tier (USD)
  FIAT_DAILY_BASIC: 500,
  FIAT_DAILY_VERIFIED: 5000,
  FIAT_DAILY_PREMIUM: 50000,
  
  // NFC limits
  NFC_MAX_AMOUNT: '10000',   // USD per tap
  
  // Root history
  ROOT_HISTORY_SIZE: 100,
} as const;