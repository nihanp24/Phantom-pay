// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "../libraries/PoseidonHasher.sol";

/**
 * @title MerkleTreeAccumulator
 * @notice Incremental Merkle tree for storing deposit commitments
 * @dev Each deposit adds a leaf. ZK proofs prove membership without revealing which leaf.
 *
 * HOW IT WORKS (like a 10-year-old explanation):
 *   Imagine a tournament bracket with billions of slots.
 *   Each deposit fills one slot.
 *   To prove you made a deposit, you show the "path"
 *   from your slot to the top — but nobody knows
 *   WHICH slot is yours.
 *
 * CAPACITY: 2^32 = 4,294,967,296 deposits
 */
contract MerkleTreeAccumulator {
    // ============ Constants ============
    uint32 public constant LEVELS = 32;

    // ============ State ============

    /// @notice Current number of leaves inserted
    uint256 public nextIndex;

    /// @notice Current root of the Merkle tree
    bytes32 public currentRoot;

    /// @notice Filled subtrees at each level (for incremental insertion)
    bytes32[32] public filledSubtrees;

    /// @notice Pre-computed zero values for each level
    bytes32[32] public zeros;

    /// @notice Historical roots (for async proof verification)
    mapping(bytes32 => bool) public knownRoots;
    bytes32[100] public rootHistory;
    uint256 public currentRootIndex;
    uint256 public constant ROOT_HISTORY_SIZE = 100;

    // ============ Events ============
    event LeafInserted(bytes32 indexed leaf, uint256 leafIndex, bytes32 newRoot);

    // ============ Errors ============
    error MerkleTreeFull();
    error LeafTooLarge();

    // ============ Constructor ============
    constructor() {
        // Initialize zero values for each level
        // zeros[0] = hash of empty leaf
        // zeros[i] = hash(zeros[i-1], zeros[i-1])
        bytes32 currentZero = bytes32(0);

        for (uint32 i = 0; i < LEVELS; i++) {
            zeros[i] = currentZero;
            filledSubtrees[i] = currentZero;

            currentZero = _hashPair(currentZero, currentZero);
        }

        currentRoot = currentZero;
        knownRoots[currentRoot] = true;
        rootHistory[0] = currentRoot;
    }

    // ============ Core Functions ============

    /**
     * @notice Insert a new leaf (commitment) into the tree
     * @param leaf The commitment hash to insert
     * @return index The index where the leaf was inserted
     */
    function insert(bytes32 leaf) external returns (uint256 index) {
        uint256 _nextIndex = nextIndex;

        if (_nextIndex >= uint256(2) ** LEVELS) {
            revert MerkleTreeFull();
        }

        uint256 currentIndex = _nextIndex;
        bytes32 currentLevelHash = leaf;
        bytes32 left;
        bytes32 right;

        for (uint32 i = 0; i < LEVELS; i++) {
            if (currentIndex % 2 == 0) {
                // Current hash goes on the left
                left = currentLevelHash;
                right = zeros[i];
                filledSubtrees[i] = currentLevelHash;
            } else {
                // Current hash goes on the right
                left = filledSubtrees[i];
                right = currentLevelHash;
            }

            currentLevelHash = _hashPair(left, right);
            currentIndex /= 2;
        }

        // Update root
        currentRoot = currentLevelHash;

        // Store in root history
        uint256 newRootIndex = (currentRootIndex + 1) % ROOT_HISTORY_SIZE;
        rootHistory[newRootIndex] = currentRoot;
        currentRootIndex = newRootIndex;
        knownRoots[currentRoot] = true;

        // Increment leaf count
        nextIndex = _nextIndex + 1;

        emit LeafInserted(leaf, _nextIndex, currentRoot);

        return _nextIndex;
    }

    // ============ View Functions ============

    /**
     * @notice Check if a root is known (current or historical)
     * @param root The root to check
     * @return Whether the root is known
     */
    function isKnownRoot(bytes32 root) public view returns (bool) {
        if (root == bytes32(0)) return false;
        if (root == currentRoot) return true;
        return knownRoots[root];
    }

    /**
     * @notice Get the current root
     * @return The current Merkle root
     */
    function getRoot() external view returns (bytes32) {
        return currentRoot;
    }

    /**
     * @notice Get the next available leaf index
     * @return The next index
     */
    function getNextIndex() external view returns (uint256) {
        return nextIndex;
    }

    // ============ Internal ============

    /**
     * @notice Hash two nodes together using Poseidon
     */
    function _hashPair(
        bytes32 left,
        bytes32 right
    ) internal pure returns (bytes32) {
        return bytes32(
            PoseidonHasher.hash2(uint256(left), uint256(right))
        );
    }
}