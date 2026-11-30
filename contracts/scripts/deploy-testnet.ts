import { ethers } from "hardhat";

async function main() {
  console.log("");
  console.log("╔══════════════════════════════════════════╗");
  console.log("║   🔮 DEPLOYING TO TESTNET 🔮             ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");

  if (balance === BigInt(0)) {
    console.log("");
    console.log("❌ No ETH! Get testnet ETH from:");
    console.log("   Sepolia: https://sepoliafaucet.com");
    console.log("   Base Sepolia: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet");
    return;
  }

  console.log("");
  console.log("Deploying contracts...");

  // Deploy ZKVerifier
  console.log("1/6 ZKVerifier...");
  const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
  const zkVerifier = await ZKVerifier.deploy();
  await zkVerifier.waitForDeployment();
  console.log("    ✅", await zkVerifier.getAddress());

  // Deploy MerkleTree
  console.log("2/6 MerkleTree...");
  const MerkleTree = await ethers.getContractFactory("MerkleTreeAccumulator");
  const merkleTree = await MerkleTree.deploy();
  await merkleTree.waitForDeployment();
  console.log("    ✅", await merkleTree.getAddress());

  // Deploy NullifierRegistry
  console.log("3/6 NullifierRegistry...");
  const NullifierRegistry = await ethers.getContractFactory("NullifierRegistry");
  const nullifierRegistry = await NullifierRegistry.deploy();
  await nullifierRegistry.waitForDeployment();
  console.log("    ✅", await nullifierRegistry.getAddress());

  // Deploy PhantomVault
  console.log("4/6 PhantomVault...");
  const PhantomVault = await ethers.getContractFactory("PhantomVault");
  const vault = await PhantomVault.deploy(
    await zkVerifier.getAddress(),
    await merkleTree.getAddress(),
    await nullifierRegistry.getAddress()
  );
  await vault.waitForDeployment();
  console.log("    ✅", await vault.getAddress());

  // Deploy StealthTransfer
  console.log("5/6 StealthTransfer...");
  const StealthTransfer = await ethers.getContractFactory("StealthTransfer");
  const stealth = await StealthTransfer.deploy();
  await stealth.waitForDeployment();
  console.log("    ✅", await stealth.getAddress());

  // Deploy ZKKYCRegistry
  console.log("6/6 ZKKYCRegistry...");
  const ZKKYCRegistry = await ethers.getContractFactory("ZKKYCRegistry");
  const kyc = await ZKKYCRegistry.deploy();
  await kyc.waitForDeployment();
  console.log("    ✅", await kyc.getAddress());

  // Setup permissions
  console.log("");
  console.log("Setting permissions...");
  const tx = await nullifierRegistry.authorizeCaller(await vault.getAddress());
  await tx.wait();
  console.log("    ✅ Vault authorized on NullifierRegistry");

  // Print summary
  console.log("");
  console.log("╔══════════════════════════════════════════╗");
  console.log("║        ✅ TESTNET DEPLOYMENT DONE!        ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("");
  console.log("Add to your .env:");
  console.log(`PHANTOM_VAULT_ADDRESS=${await vault.getAddress()}`);
  console.log(`ZK_VERIFIER_ADDRESS=${await zkVerifier.getAddress()}`);
  console.log(`MERKLE_TREE_ADDRESS=${await merkleTree.getAddress()}`);
  console.log(`NULLIFIER_REGISTRY_ADDRESS=${await nullifierRegistry.getAddress()}`);
  console.log(`STEALTH_TRANSFER_ADDRESS=${await stealth.getAddress()}`);
  console.log(`ZK_KYC_REGISTRY_ADDRESS=${await kyc.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});