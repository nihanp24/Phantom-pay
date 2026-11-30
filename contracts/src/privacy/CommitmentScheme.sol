// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "../libraries/PoseidonHasher.sol";

/**
 * @title CommitmentScheme
 * @notice Pedersen-like commitment scheme using Poseidon hash
 * @dev commitment = Poseidon(amount, blinding, ownerPubKey)
 *      This hides the amount and owner while allowing ZK proofs
 */
contract CommitmentScheme {
    using PoseidonHasher for uint256;

    uint256 public constant FIELD_SIZE = 21888242871839275222246405745257275088548364400416034343698204186575808495617;

    /**
     * @notice Verify a commitment is well-formed
     * @param commitment The commitment to verify
     * @return Whether it's a valid field element
     */
    function verifyCommitment(bytes32 commitment) external pure returns (bool) {
        uint256 value = uint256(commitment);
        return value != 0 && value < FIELD_SIZE;
    }

    /**
     * @notice Compute a commitment from inputs
     * @param amount The amount
     * @param blinding Random blinding factor
     * @param ownerPubKey Owner's public key
     * @return The commitment hash
     */
    function computeCommitment(
        uint256 amount,
        uint256 blinding,
        uint256 ownerPubKey
    ) external pure returns (bytes32) {
        require(amount < FIELD_SIZE, "Amount exceeds field");
        require(blinding < FIELD_SIZE, "Blinding exceeds field");
        require(ownerPubKey < FIELD_SIZE, "PubKey exceeds field");

        return bytes32(PoseidonHasher.createCommitment(amount, blinding, ownerPubKey));
    }

    /**
     * @notice Compute a nullifier from inputs
     * @param secret The nullifier secret
     * @param commitment The commitment being spent
     * @return The nullifier hash
     */
    function computeNullifier(
        uint256 secret,
        uint256 commitment
    ) external pure returns (bytes32) {
        require(secret < FIELD_SIZE, "Secret exceeds field");
        require(commitment < FIELD_SIZE, "Commitment exceeds field");

        return bytes32(PoseidonHasher.createNullifier(secret, commitment));
    }
}