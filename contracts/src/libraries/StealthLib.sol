// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title StealthLib
 * @notice Math helpers for stealth address generation
 */
library StealthLib {
    /**
     * @notice Generate a view tag from shared secret
     * @param sharedSecret The ECDH shared secret
     * @return The first byte as view tag (for fast scanning)
     */
    function generateViewTag(
        bytes memory sharedSecret
    ) internal pure returns (bytes1) {
        return sharedSecret[0];
    }

    /**
     * @notice Check if a view tag matches
     * @param expected The expected view tag
     * @param actual The actual view tag
     * @return Whether they match
     */
    function matchesViewTag(
        bytes1 expected,
        bytes1 actual
    ) internal pure returns (bool) {
        return expected == actual;
    }
}