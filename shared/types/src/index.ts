// ============ WALLET TYPES ============

export interface PhantomWallet {
  id: string;
  address: string;
  stealthMetaAddress: string;
  encryptedMnemonic: string;
  createdAt: Date;
}

export interface ShieldedBalance {
  total: string;
  available: string;
  pending: string;
  currency: string;
  lastUpdated: Date;
}

export interface EncryptedNote {
  commitment: string;
  encryptedData: Buffer;
  nullifier: string;
  leafIndex: number;
  merkleRoot: string;
}

// ============ PAYMENT TYPES ============

export interface PaymentRequest {
  amount: string;
  currency: string;
  recipientStealthAddress?: string;
  memo?: string;
  securityLevel: SecurityLevel;
}

export interface PaymentResult {
  success: boolean;
  transactionHash?: string;
  commitmentHash?: string;
  nullifierHash?: string;
  proofGenTimeMs?: number;
  totalTimeMs?: number;
  error?: string;
}

export enum SecurityLevel {
  STANDARD = 'standard',
  HIGH = 'high',
  PARANOID = 'paranoid',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SHIELDING = 'shielding',
  SHIELDED = 'shielded',
  TRANSFERRING = 'transferring',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
}

// ============ NFC TYPES ============

export enum NFCState {
  IDLE = 'idle',
  DISCOVERING = 'discovering',
  HANDSHAKING = 'handshaking',
  AUTHENTICATING = 'authenticating',
  GENERATING_PROOF = 'generating_proof',
  TRANSMITTING = 'transmitting',
  CONFIRMING = 'confirming',
  COMPLETE = 'complete',
  ERROR = 'error',
}

export interface NFCSession {
  id: string;
  state: NFCState;
  peerDeviceId?: string;
  isAuthenticated: boolean;
  distanceVerified: boolean;
  createdAt: number;
  expiresAt: number;
}

export interface NFCPaymentPayload {
  amount: string;
  senderCommitment: string;
  receiverStealthAddress: string;
  zkProof: string;
  encryptedNote: string;
  nonce: string;
  timestamp: number;
}

// ============ FIAT TYPES ============

export enum FiatProvider {
  STRIPE = 'stripe',
  RAMP = 'ramp',
  MOONPAY = 'moonpay',
}

export interface AddMoneyRequest {
  amount: string;
  currency: string;
  provider: FiatProvider;
  paymentMethodId?: string;
}

export interface CashOutRequest {
  amount: string;
  currency: string;
  bankAccountId: string;
}

export enum FiatTransactionStatus {
  INITIATED = 'initiated',
  PROCESSING = 'processing',
  CRYPTO_PURCHASED = 'crypto_purchased',
  SHIELDING = 'shielding',
  COMPLETE = 'complete',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export interface FiatTransaction {
  id: string;
  type: 'onramp' | 'offramp';
  amount: string;
  currency: string;
  status: FiatTransactionStatus;
  provider: FiatProvider;
  createdAt: Date;
  updatedAt: Date;
}

// ============ COMPLIANCE TYPES ============

export interface ZKKYCProof {
  proof: string;
  publicSignals: string[];
  verifierAddress: string;
  issuedAt: Date;
  expiresAt: Date;
  tier: KYCTier;
}

export enum KYCTier {
  BASIC = 'basic',         // $500/day limit
  VERIFIED = 'verified',   // $5,000/day limit
  PREMIUM = 'premium',     // $50,000/day limit
}

// ============ BLOCKCHAIN TYPES ============

export interface ContractAddresses {
  phantomVault: string;
  zkVerifier: string;
  merkleTree: string;
  nullifierRegistry: string;
  stealthTransfer: string;
  fiatBridge: string;
  zkKYCRegistry: string;
}

export interface ZKProof {
  proof: {
    a: [string, string];
    b: [[string, string], [string, string]];
    c: [string, string];
  };
  publicSignals: string[];
}

// ============ CRYPTO TYPES ============

export interface KeyPair {
  publicKey: Buffer;
  privateKey: Buffer;
}

export interface EncryptedPayload {
  ciphertext: Buffer;
  nonce: Buffer;
  tag: Buffer;
}

export interface StealthAddress {
  address: string;
  ephemeralPublicKey: string;
  viewTag: string;
}