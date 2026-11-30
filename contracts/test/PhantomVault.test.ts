import { expect } from "chai";
import { ethers } from "hardhat";

describe("PhantomVault", function () {
  let vault: any;
  let merkleTree: any;
  let nullifierRegistry: any;
  let zkVerifier: any;
  let owner: any;
  let user1: any;
  let user2: any;

  // Helper: generate a valid commitment (must be less than FIELD_SIZE)
  function validCommitment(seed: string): string {
    // Take first 31 bytes of hash to ensure it's less than FIELD_SIZE
    const hash = ethers.keccak256(ethers.toUtf8Bytes(seed));
    // Set first byte to 0x00 to guarantee value < FIELD_SIZE
    return "0x00" + hash.slice(4);
  }

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const ZKVerifier = await ethers.getContractFactory("ZKVerifier");
    zkVerifier = await ZKVerifier.deploy();

    const MerkleTree = await ethers.getContractFactory("MerkleTreeAccumulator");
    merkleTree = await MerkleTree.deploy();

    const NullifierRegistry = await ethers.getContractFactory("NullifierRegistry");
    nullifierRegistry = await NullifierRegistry.deploy();

    const PhantomVault = await ethers.getContractFactory("PhantomVault");
    vault = await PhantomVault.deploy(
      await zkVerifier.getAddress(),
      await merkleTree.getAddress(),
      await nullifierRegistry.getAddress()
    );

    await nullifierRegistry.authorizeCaller(await vault.getAddress());
  });

  describe("Deployment", function () {
    it("Should deploy all contracts", async function () {
      expect(await vault.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await merkleTree.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await nullifierRegistry.getAddress()).to.not.equal(ethers.ZeroAddress);
      expect(await zkVerifier.getAddress()).to.not.equal(ethers.ZeroAddress);
    });

    it("Should set correct owner", async function () {
      expect(await vault.owner()).to.equal(owner.address);
    });

    it("Should have zero balance initially", async function () {
      expect(await vault.getVaultBalance()).to.equal(0);
    });
  });

  describe("Deposits", function () {
    it("Should accept a valid deposit", async function () {
      const commitment = validCommitment("test-1");
      const encryptedNote = ethers.toUtf8Bytes("encrypted-note-data");
      const depositAmount = ethers.parseEther("1.0");

      await expect(
        vault.connect(user1).deposit(commitment, encryptedNote, {
          value: depositAmount,
        })
      ).to.emit(vault, "Deposit");

      expect(await vault.getVaultBalance()).to.equal(depositAmount);
      expect(await vault.commitments(commitment)).to.be.true;
      expect(await vault.totalDeposited()).to.equal(depositAmount);
    });

    it("Should reject deposit below minimum", async function () {
      const commitment = validCommitment("test-2");
      const encryptedNote = ethers.toUtf8Bytes("note");

      await expect(
        vault.connect(user1).deposit(commitment, encryptedNote, {
          value: ethers.parseEther("0.0001"),
        })
      ).to.be.revertedWithCustomError(vault, "InvalidDepositAmount");
    });

    it("Should reject deposit above maximum", async function () {
      const commitment = validCommitment("test-3");
      const encryptedNote = ethers.toUtf8Bytes("note");

      await expect(
        vault.connect(user1).deposit(commitment, encryptedNote, {
          value: ethers.parseEther("200"),
        })
      ).to.be.revertedWithCustomError(vault, "InvalidDepositAmount");
    });

    it("Should reject duplicate commitment", async function () {
      const commitment = validCommitment("test-4");
      const encryptedNote = ethers.toUtf8Bytes("note");
      const amount = ethers.parseEther("1.0");

      await vault.connect(user1).deposit(commitment, encryptedNote, { value: amount });

      await expect(
        vault.connect(user1).deposit(commitment, encryptedNote, { value: amount })
      ).to.be.revertedWithCustomError(vault, "CommitmentAlreadyExists");
    });

    it("Should reject zero commitment", async function () {
      const encryptedNote = ethers.toUtf8Bytes("note");

      await expect(
        vault.connect(user1).deposit(ethers.ZeroHash, encryptedNote, {
          value: ethers.parseEther("1.0"),
        })
      ).to.be.revertedWithCustomError(vault, "InvalidCommitment");
    });

    it("Should store encrypted note", async function () {
      const commitment = validCommitment("test-5");
      const noteData = "super-secret-encrypted-note";
      const encryptedNote = ethers.toUtf8Bytes(noteData);

      await vault.connect(user1).deposit(commitment, encryptedNote, {
        value: ethers.parseEther("1.0"),
      });

      const storedNote = await vault.getEncryptedNote(commitment);
      expect(ethers.toUtf8String(storedNote)).to.equal(noteData);
    });

    it("Should handle multiple deposits", async function () {
      for (let i = 0; i < 5; i++) {
        const commitment = validCommitment(`multi-deposit-${i}`);
        const note = ethers.toUtf8Bytes(`note-${i}`);

        await vault.connect(user1).deposit(commitment, note, {
          value: ethers.parseEther("1.0"),
        });
      }

      expect(await vault.getVaultBalance()).to.equal(ethers.parseEther("5.0"));
      expect(await vault.totalDeposited()).to.equal(ethers.parseEther("5.0"));
    });
  });

  describe("Merkle Tree", function () {
    it("Should update root after deposit", async function () {
      const rootBefore = await merkleTree.getRoot();

      const commitment = validCommitment("merkle-test");
      await vault.connect(user1).deposit(
        commitment,
        ethers.toUtf8Bytes("note"),
        { value: ethers.parseEther("1.0") }
      );

      const rootAfter = await merkleTree.getRoot();
      expect(rootAfter).to.not.equal(rootBefore);
    });

    it("Should track known roots", async function () {
      const commitment = validCommitment("root-test");
      await vault.connect(user1).deposit(
        commitment,
        ethers.toUtf8Bytes("note"),
        { value: ethers.parseEther("1.0") }
      );

      const currentRoot = await merkleTree.getRoot();
      expect(await merkleTree.isKnownRoot(currentRoot)).to.be.true;
    });

    it("Should increment leaf index", async function () {
      expect(await merkleTree.getNextIndex()).to.equal(0);

      const commitment = validCommitment("index-test");
      await vault.connect(user1).deposit(
        commitment,
        ethers.toUtf8Bytes("note"),
        { value: ethers.parseEther("1.0") }
      );

      expect(await merkleTree.getNextIndex()).to.equal(1);
    });
  });

  describe("Nullifier Registry", function () {
    it("Should start with no nullifiers", async function () {
      expect(await nullifierRegistry.totalNullifiers()).to.equal(0);
    });

    it("Should reject unauthorized callers", async function () {
      const nullifier = validCommitment("test-nullifier");

      await expect(
        nullifierRegistry.connect(user1).register(nullifier)
      ).to.be.revertedWithCustomError(nullifierRegistry, "NotAuthorized");
    });

    it("Should allow authorized callers", async function () {
      const vaultAddress = await vault.getAddress();
      expect(await nullifierRegistry.authorizedCallers(vaultAddress)).to.be.true;
    });
  });

  describe("Admin Functions", function () {
    it("Should pause and unpause", async function () {
      await vault.pause();

      const commitment = validCommitment("pause-test");
      await expect(
        vault.connect(user1).deposit(
          commitment,
          ethers.toUtf8Bytes("note"),
          { value: ethers.parseEther("1.0") }
        )
      ).to.be.revertedWithCustomError(vault, "EnforcedPause");

      await vault.unpause();

      await vault.connect(user1).deposit(
        commitment,
        ethers.toUtf8Bytes("note"),
        { value: ethers.parseEther("1.0") }
      );
    });

    it("Should only allow owner to pause", async function () {
      await expect(
        vault.connect(user1).pause()
      ).to.be.revertedWithCustomError(vault, "OwnableUnauthorizedAccount");
    });
  });
});