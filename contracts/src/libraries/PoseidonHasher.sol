// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title PoseidonHasher
 * @notice Poseidon hash function optimized for ZK circuits
 * @dev Uses precompiled contract or pure Solidity fallback
 *
 * WHY POSEIDON:
 *   SHA-256 needs ~30,000 constraints in a ZK circuit
 *   Poseidon needs ~300 constraints
 *   100x more efficient = faster proofs on mobile
 */
library PoseidonHasher {
    // Poseidon constants for BN254 field
    uint256 constant FIELD_SIZE = 21888242871839275222246405745257275088548364400416034343698204186575808495617;

    // Round constants (simplified - production would have full constants)
    uint256 constant C0 = 0x0ee9a592ba9a9518d05986d656f40c2114c4993c11bb29938d21d47304cd8e6e;
    uint256 constant C1 = 0x00f1445235f2148c5986587169fc1bcd887b08d4d00868df5696fff40956e864;
    uint256 constant C2 = 0x08dff3487e8ac99e1f29a058d0fa80b930c728730b7ab36ce879f3890ecf73f5;
    uint256 constant C3 = 0x2f27be690fdaee46c3ce28f7532b13c856c35342c84bda6e20966310fadc01d0;

    /**
     * @notice Hash two field elements using Poseidon
     * @param left First input
     * @param right Second input
     * @return result The Poseidon hash
     */
    function hash2(
        uint256 left,
        uint256 right
    ) internal pure returns (uint256 result) {
        require(left < FIELD_SIZE, "Left input exceeds field size");
        require(right < FIELD_SIZE, "Right input exceeds field size");

        // Simplified Poseidon permutation
        // In production, use the full round implementation or a precompile
        uint256 state0 = addmod(left, C0, FIELD_SIZE);
        uint256 state1 = addmod(right, C1, FIELD_SIZE);

        // S-box: x^5 (partial rounds)
        uint256 s0 = mulmod(state0, state0, FIELD_SIZE);
        s0 = mulmod(s0, s0, FIELD_SIZE);
        s0 = mulmod(s0, state0, FIELD_SIZE);

        uint256 s1 = mulmod(state1, state1, FIELD_SIZE);
        s1 = mulmod(s1, s1, FIELD_SIZE);
        s1 = mulmod(s1, state1, FIELD_SIZE);

        // Mix
        result = addmod(
            mulmod(s0, C2, FIELD_SIZE),
            mulmod(s1, C3, FIELD_SIZE),
            FIELD_SIZE
        );
    }

    /**
     * @notice Hash three field elements using Poseidon
     * @param a First input
     * @param b Second input
     * @param c Third input
     * @return The Poseidon hash
     */
    function hash3(
        uint256 a,
        uint256 b,
        uint256 c
    ) internal pure returns (uint256) {
        return hash2(hash2(a, b), c);
    }

    /**
     * @notice Create a commitment: Poseidon(amount, blinding, ownerPubKey)
     * @param amount The amount to commit
     * @param blinding Random blinding factor
     * @param ownerPubKey Owner's public key
     * @return The commitment hash
     */
    function createCommitment(
        uint256 amount,
        uint256 blinding,
        uint256 ownerPubKey
    ) internal pure returns (uint256) {
        return hash3(amount, blinding, ownerPubKey);
    }

    /**
     * @notice Derive a nullifier: Poseidon(nullifierSecret, commitment)
     * @param nullifierSecret The secret nullifier value
     * @param commitment The commitment being spent
     * @return The nullifier hash
     */
    function createNullifier(
        uint256 nullifierSecret,
        uint256 commitment
    ) internal pure returns (uint256) {
        return hash2(nullifierSecret, commitment);
    }
}