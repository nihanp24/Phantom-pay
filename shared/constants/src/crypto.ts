export const CRYPTO = {
  // Key sizes
  AES_KEY_SIZE: 32,           // 256 bits
  CHACHA_KEY_SIZE: 32,        // 256 bits
  X25519_KEY_SIZE: 32,        // 256 bits
  ED25519_KEY_SIZE: 32,       // 256 bits
  
  // Nonce sizes
  AES_GCM_NONCE_SIZE: 12,
  CHACHA_NONCE_SIZE: 12,
  
  // Hash output sizes
  BLAKE3_OUTPUT_SIZE: 32,
  POSEIDON_OUTPUT_SIZE: 32,
  
  // Argon2 parameters
  ARGON2_MEMORY_COST: 65536,  // 64 MB
  ARGON2_TIME_COST: 3,
  ARGON2_PARALLELISM: 4,
  
  // NFC protocol
  NFC_SESSION_TIMEOUT_MS: 30000,
  NFC_MAX_DISTANCE_CM: 10,
  NFC_PROTOCOL_VERSION: 1,
  
  // Key derivation
  KDF_CONTEXT: 'phantom-pay-v1',
  
  // Merkle tree
  MERKLE_TREE_LEVELS: 32,
  
  // Field size (BN254)
  FIELD_SIZE: '21888242871839275222246405745257275088548364400416034343698204186575808495617',
} as const;