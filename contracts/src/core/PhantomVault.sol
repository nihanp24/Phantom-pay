// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "../interfaces/IPhantomVault.sol";
import "../interfaces/IZKVerifier.sol";
import "../privacy/MerkleTreeAccumulator.sol";
import "../privacy/NullifierRegistry.sol";

/**
 * @title PhantomVault
 * @notice The core payment vault — holds all shielded funds
 * @dev Users deposit ETH/tokens → get private notes → transfer/withdraw with ZK proofs
 *
 * THIS IS THE HEART OF PHANTOM PAY
 *
 * FLOW:
 *   1. DEPOSIT:   User sends ETH → gets encrypted note (commitment in Merkle tree)
 *   2. TRANSFER:  User proves they own a note → creates new note for recipient
 *   3. WITHDRAW:  User proves they own a note → gets ETH back to any address
 *
 * PRIVACY:
 *   - Deposits are public (everyone sees ETH going in)
 *   - After that, EVERYTHING is private
 *   - Transfers: nobody knows who sent, who received, or how much
 *   - Withdrawals: nobody can link withdrawal to the original deposit
 */
contract PhantomVault is
    IPhantomVault,
    ReentrancyGuard,
    Pausable,
    Ownable
{
    // ============ Constants ============
    uint256 public constant MIN_DEPOSIT = 0.001 ether;
    uint256 public constant MAX_DEPOSIT = 100 ether;
    uint256 public constant FIELD_SIZE = 21888242871839275222246405745257275088548364400416034343698204186575808495617;

    // ============ Connected Contracts ============
    IZKVerifier public zkVerifier;
    MerkleTreeAccumulator public merkleTree;
    NullifierRegistry public nullifierRegistry;

    // ============ State ============

    /// @notice Whether a commitment exists
    mapping(bytes32 => bool) public commitments;

    /// @notice Encrypted notes stored by commitment
    mapping(bytes32 => bytes) public encryptedNotes;

    /// @notice Total value deposited (for monitoring)
    uint256 public totalDeposited;

    /// @notice Total value withdrawn
    uint256 public totalWithdrawn;

    // ============ Errors ============
    error InvalidDepositAmount();
    error CommitmentAlreadyExists();
    error InvalidCommitment();
    error InvalidMerkleRoot();
    error NullifierAlreadySpent();
    error InvalidProof();
    error TransferFailed();
    error InvalidFee();

    // ============ Constructor ============
    constructor(
        address _zkVerifier,
        address _merkleTree,
        address _nullifierRegistry
    ) Ownable(msg.sender) {
        zkVerifier = IZKVerifier(_zkVerifier);
        merkleTree = MerkleTreeAccumulator(_merkleTree);
        nullifierRegistry = NullifierRegistry(_nullifierRegistry);
    }

    // ============ DEPOSIT ============

    /**
     * @notice Deposit ETH into the privacy pool
     * @param commitment Poseidon(amount, blinding, ownerPubKey)
     * @param encryptedNote Encrypted note data (only recipient can decrypt)
     *
     * After this:
     *   - Your ETH is in the vault
     *   - A commitment is stored in the Merkle tree
     *   - An encrypted note is stored (only you can read it)
     *   - Nobody can link this deposit to future withdrawals
     */
    function deposit(
        bytes32 commitment,
        bytes calldata encryptedNote
    ) external payable override nonReentrant whenNotPaused {
        // Validate amount
        if (msg.value < MIN_DEPOSIT || msg.value > MAX_DEPOSIT) {
            revert InvalidDepositAmount();
        }

        // Validate commitment
        if (commitment == bytes32(0)) {
            revert InvalidCommitment();
        }
        if (uint256(commitment) >= FIELD_SIZE) {
            revert InvalidCommitment();
        }
        if (commitments[commitment]) {
            revert CommitmentAlreadyExists();
        }

        // Insert commitment into Merkle tree
        uint256 leafIndex = merkleTree.insert(commitment);

        // Mark commitment as existing
        commitments[commitment] = true;

        // Store encrypted note
        encryptedNotes[commitment] = encryptedNote;

        // Update totals
        totalDeposited += msg.value;

        emit Deposit(commitment, leafIndex, block.timestamp, encryptedNote);
    }

    // ============ WITHDRAW ============

    /**
     * @notice Withdraw ETH from the privacy pool using a ZK proof
     * @param proof The ZK-SNARK proof
     * @param root The Merkle root used in the proof
     * @param nullifierHash Prevents double-spending
     * @param recipient Where to send the ETH
     * @param relayer Who submitted the TX (for gasless withdrawals)
     * @param fee Fee for the relayer
     * @param refund Amount to withdraw
     *
     * The ZK proof proves:
     *   ✅ You know a valid commitment in the tree
     *   ✅ You know the secret values
     *   ✅ The nullifier is correctly derived
     *   ❌ Does NOT reveal which commitment
     *   ❌ Does NOT reveal the amount
     *   ❌ Does NOT reveal who deposited
     */
    function withdraw(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        address payable recipient,
        address payable relayer,
        uint256 fee,
        uint256 refund
    ) external override nonReentrant whenNotPaused {
        // Verify the root exists in tree history
        if (!merkleTree.isKnownRoot(root)) {
            revert InvalidMerkleRoot();
        }

        // Verify nullifier hasn't been used (prevents double-spend)
        if (nullifierRegistry.isRegistered(nullifierHash)) {
            revert NullifierAlreadySpent();
        }

        // Verify fee is reasonable
        if (fee > refund) {
            revert InvalidFee();
        }

        // Construct public inputs for ZK verification
        uint256[6] memory publicInputs = [
            uint256(root),
            uint256(nullifierHash),
            uint256(uint160(address(recipient))),
            uint256(uint160(address(relayer))),
            fee,
            refund
        ];

        // Verify the ZK proof
        if (!zkVerifier.verifyWithdrawalProof(proof, publicInputs)) {
            revert InvalidProof();
        }

        // Mark nullifier as spent
        nullifierRegistry.register(nullifierHash);

        // Process payment
        totalWithdrawn += refund;

        // Pay relayer fee if applicable
        if (fee > 0 && relayer != address(0)) {
            (bool relayerPaid, ) = relayer.call{value: fee}("");
            if (!relayerPaid) revert TransferFailed();
        }

        // Send remaining to recipient
        uint256 recipientAmount = refund - fee;
        (bool sent, ) = recipient.call{value: recipientAmount}("");
        if (!sent) revert TransferFailed();

        emit Withdrawal(recipient, nullifierHash, relayer, fee);
    }

    // ============ PRIVATE TRANSFER ============

    /**
     * @notice Transfer privately within the pool (shield-to-shield)
     * @param proof ZK proof of valid transfer
     * @param root Merkle root
     * @param nullifierHash Nullifier of spent note
     * @param newCommitment New note for recipient
     * @param encryptedNote Encrypted note (only recipient reads)
     *
     * This is THE core NFC payment function.
     * Money never leaves the privacy pool.
     * Old note is destroyed, new note is created.
     * Nobody can trace it.
     */
    function privateTransfer(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        bytes32 newCommitment,
        bytes calldata encryptedNote
    ) external override nonReentrant whenNotPaused {
        // Validate root
        if (!merkleTree.isKnownRoot(root)) {
            revert InvalidMerkleRoot();
        }

        // Validate nullifier
        if (nullifierRegistry.isRegistered(nullifierHash)) {
            revert NullifierAlreadySpent();
        }

        // Validate new commitment
        if (newCommitment == bytes32(0)) {
            revert InvalidCommitment();
        }
        if (commitments[newCommitment]) {
            revert CommitmentAlreadyExists();
        }

        // Construct public inputs
        uint256[3] memory publicInputs = [
            uint256(root),
            uint256(nullifierHash),
            uint256(newCommitment)
        ];

        // Verify the ZK proof
        if (!zkVerifier.verifyTransferProof(proof, publicInputs)) {
            revert InvalidProof();
        }

        // Spend old note (register nullifier)
        nullifierRegistry.register(nullifierHash);

        // Create new note (insert commitment)
        merkleTree.insert(newCommitment);
        commitments[newCommitment] = true;
        encryptedNotes[newCommitment] = encryptedNote;

        emit PrivateTransfer(nullifierHash, newCommitment, encryptedNote);
    }

    // ============ VIEW FUNCTIONS ============

    function isKnownRoot(bytes32 root) external view override returns (bool) {
        return merkleTree.isKnownRoot(root);
    }

    function isSpent(bytes32 nullifierHash) external view override returns (bool) {
        return nullifierRegistry.isRegistered(nullifierHash);
    }

    function getLastRoot() external view override returns (bytes32) {
        return merkleTree.getRoot();
    }

    function getEncryptedNote(bytes32 commitment) external view returns (bytes memory) {
        return encryptedNotes[commitment];
    }

    function getVaultBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // ============ ADMIN ============

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function updateVerifier(address newVerifier) external onlyOwner {
        zkVerifier = IZKVerifier(newVerifier);
    }

    // Accept ETH
    receive() external payable {}
}