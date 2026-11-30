// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface INullifierRegistry {
    event NullifierRegistered(bytes32 indexed nullifierHash);

    function register(bytes32 nullifierHash) external;
    function isRegistered(bytes32 nullifierHash) external view returns (bool);
}