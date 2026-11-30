// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NullifierRegistry
 * @notice Tracks spent nullifiers to prevent double-spending
 * @dev When you spend a private note, you reveal its nullifier.
 *      The nullifier is derived from your secret, so only YOU can create it.
 *      But once revealed, nobody (including you) can spend that note again.
 *
 * ANALOGY:
 *   Think of it like a movie ticket with a tear-off stub.
 *   You can only tear the stub once.
 *   Once torn, the ticket can't be used again.
 *   But the stub doesn't reveal WHO bought the ticket.
 */
contract NullifierRegistry is Ownable {
    // ============ State ============

    /// @notice Maps nullifier hash to whether it has been used
    mapping(bytes32 => bool) public nullifiers;

    /// @notice Total number of nullifiers registered
    uint256 public totalNullifiers;

    /// @notice Addresses authorized to register nullifiers (PhantomVault)
    mapping(address => bool) public authorizedCallers;

    // ============ Events ============
    event NullifierRegistered(bytes32 indexed nullifierHash, uint256 timestamp);
    event CallerAuthorized(address indexed caller);
    event CallerRevoked(address indexed caller);

    // ============ Errors ============
    error NullifierAlreadySpent();
    error NotAuthorized();
    error ZeroNullifier();

    // ============ Constructor ============
    constructor() Ownable(msg.sender) {}

    // ============ Modifiers ============
    modifier onlyAuthorized() {
        if (!authorizedCallers[msg.sender]) {
            revert NotAuthorized();
        }
        _;
    }

    // ============ Core Functions ============

    /**
     * @notice Register a nullifier as spent
     * @param nullifierHash The nullifier hash to register
     */
    function register(bytes32 nullifierHash) external onlyAuthorized {
        if (nullifierHash == bytes32(0)) {
            revert ZeroNullifier();
        }
        if (nullifiers[nullifierHash]) {
            revert NullifierAlreadySpent();
        }

        nullifiers[nullifierHash] = true;
        totalNullifiers++;

        emit NullifierRegistered(nullifierHash, block.timestamp);
    }

    /**
     * @notice Check if a nullifier has been spent
     * @param nullifierHash The nullifier to check
     * @return Whether the nullifier has been used
     */
    function isRegistered(bytes32 nullifierHash) external view returns (bool) {
        return nullifiers[nullifierHash];
    }

    // ============ Admin Functions ============

    /**
     * @notice Authorize an address to register nullifiers
     * @param caller The address to authorize (typically PhantomVault)
     */
    function authorizeCaller(address caller) external onlyOwner {
        authorizedCallers[caller] = true;
        emit CallerAuthorized(caller);
    }

    /**
     * @notice Revoke authorization from an address
     * @param caller The address to revoke
     */
    function revokeCaller(address caller) external onlyOwner {
        authorizedCallers[caller] = false;
        emit CallerRevoked(caller);
    }
}