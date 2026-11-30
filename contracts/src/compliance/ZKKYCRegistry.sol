// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ZKKYCRegistry
 * @notice Stores ZK-KYC proofs — prove you're verified WITHOUT revealing identity
 * @dev Users verify once → get a proof → use it everywhere
 *      We NEVER store personal data. Only proof hashes.
 */
contract ZKKYCRegistry is Ownable {
    // ============ Types ============
    enum KYCTier { NONE, BASIC, VERIFIED, PREMIUM }

    struct KYCRecord {
        bytes32 proofHash;        // Hash of the ZK-KYC proof
        KYCTier tier;             // Verification level
        uint256 issuedAt;         // When it was issued
        uint256 expiresAt;        // When it expires
        address verifier;         // Who verified (trusted verifier)
        bool isRevoked;           // Can be revoked if needed
    }

    // ============ State ============

    /// @notice Maps commitment hash to KYC record
    /// We use commitment hash NOT user address to maintain privacy
    mapping(bytes32 => KYCRecord) public kycRecords;

    /// @notice Trusted verifiers who can issue KYC proofs
    mapping(address => bool) public trustedVerifiers;

    /// @notice Tier limits (daily transaction limit in wei)
    mapping(KYCTier => uint256) public tierLimits;

    // ============ Events ============
    event KYCProofRegistered(bytes32 indexed commitmentHash, KYCTier tier, uint256 expiresAt);
    event KYCProofRevoked(bytes32 indexed commitmentHash);
    event VerifierAdded(address indexed verifier);
    event VerifierRemoved(address indexed verifier);

    // ============ Constructor ============
    constructor() Ownable(msg.sender) {
        // Set default tier limits
        tierLimits[KYCTier.BASIC] = 0.5 ether;       // ~$500
        tierLimits[KYCTier.VERIFIED] = 5 ether;      // ~$5,000
        tierLimits[KYCTier.PREMIUM] = 50 ether;      // ~$50,000
    }

    // ============ Core Functions ============

    /**
     * @notice Register a ZK-KYC proof
     * @param commitmentHash Hash linking to user's privacy commitment
     * @param proofHash Hash of the ZK-KYC proof
     * @param tier Verification level
     * @param validDays How many days the proof is valid
     */
    function registerKYCProof(
        bytes32 commitmentHash,
        bytes32 proofHash,
        KYCTier tier,
        uint256 validDays
    ) external {
        require(trustedVerifiers[msg.sender], "Not a trusted verifier");
        require(commitmentHash != bytes32(0), "Invalid commitment");
        require(proofHash != bytes32(0), "Invalid proof");
        require(tier != KYCTier.NONE, "Invalid tier");

        kycRecords[commitmentHash] = KYCRecord({
            proofHash: proofHash,
            tier: tier,
            issuedAt: block.timestamp,
            expiresAt: block.timestamp + (validDays * 1 days),
            verifier: msg.sender,
            isRevoked: false
        });

        emit KYCProofRegistered(commitmentHash, tier, block.timestamp + (validDays * 1 days));
    }

    /**
     * @notice Check if a commitment has valid KYC
     * @param commitmentHash The commitment to check
     * @return tier The KYC tier (NONE if not verified)
     */
    function getKYCTier(bytes32 commitmentHash) external view returns (KYCTier) {
        KYCRecord memory record = kycRecords[commitmentHash];

        if (record.proofHash == bytes32(0)) return KYCTier.NONE;
        if (record.isRevoked) return KYCTier.NONE;
        if (block.timestamp > record.expiresAt) return KYCTier.NONE;

        return record.tier;
    }

    /**
     * @notice Get the daily limit for a commitment based on KYC tier
     */
    function getDailyLimit(bytes32 commitmentHash) external view returns (uint256) {
        KYCRecord memory record = kycRecords[commitmentHash];

        if (record.proofHash == bytes32(0)) return 0;
        if (record.isRevoked) return 0;
        if (block.timestamp > record.expiresAt) return 0;

        return tierLimits[record.tier];
    }

    /**
     * @notice Revoke a KYC proof
     */
    function revokeKYCProof(bytes32 commitmentHash) external {
        require(trustedVerifiers[msg.sender], "Not a trusted verifier");
        kycRecords[commitmentHash].isRevoked = true;
        emit KYCProofRevoked(commitmentHash);
    }

    // ============ Admin ============

    function addVerifier(address verifier) external onlyOwner {
        trustedVerifiers[verifier] = true;
        emit VerifierAdded(verifier);
    }

    function removeVerifier(address verifier) external onlyOwner {
        trustedVerifiers[verifier] = false;
        emit VerifierRemoved(verifier);
    }

    function updateTierLimit(KYCTier tier, uint256 limit) external onlyOwner {
        tierLimits[tier] = limit;
    }
}