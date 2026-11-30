import { registerAs } from '@nestjs/config';

export default registerAs('blockchain', () => ({
  rpcUrl: process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545',
  chainId: parseInt(process.env.CHAIN_ID || '31337', 10),
  contracts: {
    phantomVault: process.env.PHANTOM_VAULT_ADDRESS || '',
    zkVerifier: process.env.ZK_VERIFIER_ADDRESS || '',
    merkleTree: process.env.MERKLE_TREE_ADDRESS || '',
    nullifierRegistry: process.env.NULLIFIER_REGISTRY_ADDRESS || '',
    stealthTransfer: process.env.STEALTH_TRANSFER_ADDRESS || '',
    fiatBridge: process.env.FIAT_BRIDGE_ADDRESS || '',
  },
}));