import { ethers } from "hardhat";

async function main() {
  console.log("");
  console.log("╔══════════════════════════════════════════╗");
  console.log("║   🔮 PHANTOM PAY CONTRACT DEPLOYMENT 🔮  ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log("║   Deploying to local blockchain...       ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");
  console.log("");

  // ============ 1. Deploy ZK Verifier ============
  console.log("1/6 Deploying ZKVerifier...");
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const zkVerifier = await ZKVerifier.deploy();
  await zkVerifier.waitForDeployment();
  const zkVerifierAddress = await zkVerifier.getAddress();
  console.log("    ✅ ZKVerifier:", zkVerifierAddress);

  // ============ 2. Deploy Merkle Tree ============
  console.log("2/6 Deploying MerkleTreeAccumulator...");
  const MerkleTree = await ethers.getContractFactory("MerkleTreeAccumulator");
  const merkleTree = await MerkleTree.deploy();
  await merkleTree.waitForDeployment();
  const merkleTreeAddress = await merkleTree.getAddress();
  console.log("    ✅ MerkleTree:", merkleTreeAddress);

  // ============ 3. Deploy Nullifier Registry ============
  console.log("3/6 Deploying NullifierRegistry...");
  const NullifierRegistry = await ethers.getContractFactory("NullifierRegistry");
  const nullifierRegistry = await NullifierRegistry.deploy();
  await nullifierRegistry.waitForDeployment();
  const nullifierRegistryAddress = await nullifierRegistry.getAddress();
  console.log("    ✅ NullifierRegistry:", nullifierRegistryAddress);

  // ============ 4. Deploy Phantom Vault ============
  console.log("4/6 Deploying PhantomVault...");
  const PhantomVault = await ethers.getContractFactory("PhantomVault");
  const phantomVault = await PhantomVault.deploy(
    zkVerifierAddress,
    merkleTreeAddress,
    nullifierRegistryAddress
  );
  await phantomVault.waitForDeployment();
  const phantomVaultAddress = await phantomVault.getAddress();
  console.log("    ✅ PhantomVault:", phantomVaultAddress);

  // ============ 5. Deploy Stealth Transfer ============
  console.log("5/6 Deploying StealthTransfer...");
  const StealthTransfer = await ethers.getContractFactory("StealthTransfer");
  const stealthTransfer = await StealthTransfer.deploy();
  await stealthTransfer.waitForDeployment();
  const stealthTransferAddress = await stealthTransfer.getAddress();
  console.log("    ✅ StealthTransfer:", stealthTransferAddress);

  // ============ 6. Deploy ZK-KYC Registry ============
  console.log("6/6 Deploying ZKKYCRegistry...");
  const ZKKYCRegistry = await ethers.getContractFactory("ZKKYCRegistry");
  const zkKYCRegistry = await ZKKYCRegistry.deploy();
  await zkKYCRegistry.waitForDeployment();
  const zkKYCRegistryAddress = await zkKYCRegistry.getAddress();
  console.log("    ✅ ZKKYCRegistry:", zkKYCRegistryAddress);

  // ============ Setup Permissions ============
  console.log("");
  console.log("Setting up permissions...");

  // Authorize PhantomVault to register nullifiers
  await nullifierRegistry.authorizeCaller(phantomVaultAddress);
  console.log("    ✅ PhantomVault authorized on NullifierRegistry");

  // ============ Summary ============
  console.log("");
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║              ✅ DEPLOYMENT COMPLETE!                     ║");
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log(`║  ZKVerifier:         ${zkVerifierAddress}  ║`);
  console.log(`║  MerkleTree:         ${merkleTreeAddress}  ║`);
  console.log(`║  NullifierRegistry:  ${nullifierRegistryAddress}  ║`);
  console.log(`║  PhantomVault:       ${phantomVaultAddress}  ║`);
  console.log(`║  StealthTransfer:    ${stealthTransferAddress}  ║`);
  console.log(`║  ZKKYCRegistry:      ${zkKYCRegistryAddress}  ║`);
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("Add these to your .env file:");
  console.log(`PHANTOM_VAULT_ADDRESS=${phantomVaultAddress}`);
  console.log(`ZK_VERIFIER_ADDRESS=${zkVerifierAddress}`);
  console.log(`MERKLE_TREE_ADDRESS=${merkleTreeAddress}`);
  console.log(`NULLIFIER_REGISTRY_ADDRESS=${nullifierRegistryAddress}`);
  console.log(`STEALTH_TRANSFER_ADDRESS=${stealthTransferAddress}`);
  console.log(`ZK_KYC_REGISTRY_ADDRESS=${zkKYCRegistryAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});