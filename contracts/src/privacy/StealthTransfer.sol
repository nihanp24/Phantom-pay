// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "../interfaces/IStealthTransfer.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StealthTransfer
 * @notice Manages stealth addresses for unlinkable payments
 * @dev Every payment uses a fresh one-time address.
 *      Even if you pay the same person 100 times,
 *      all 100 addresses are different and unlinkable.
 *
 * HOW IT WORKS:
 *   1. Receiver publishes a "stealth meta-address" (like a master key)
 *   2. Sender uses it to generate a one-time stealth address
 *   3. Payment goes to the stealth address
 *   4. Only the receiver can detect and claim the payment
 *   5. Nobody else can link the payment to the receiver
 */
contract StealthTransfer is IStealthTransfer, Ownable {
    // ============ State ============

    /// @notice Maps user address to their stealth meta-address
    mapping(address => bytes) public stealthMetaAddresses;

    /// @notice Stealth payment announcements
    struct Announcement {
        address stealthAddress;
        bytes ephemeralPubKey;
        bytes viewTag;
        uint256 timestamp;
    }

    /// @notice All announcements (receivers scan this list)
    Announcement[] public announcements;

    /// @notice Total number of announcements
    uint256 public totalAnnouncements;

    // ============ Constructor ============
    constructor() Ownable(msg.sender) {}

    // ============ Core Functions ============

    /**
     * @notice Register your stealth meta-address
     * @param stealthMetaAddress Your stealth meta-address (spending + viewing keys)
     *
     * This is like publishing your "mail slot" —
     * anyone can drop mail in, but only you can open it.
     */
    function registerStealthMetaAddress(
        bytes calldata stealthMetaAddress
    ) external override {
        require(stealthMetaAddress.length > 0, "Empty meta-address");

        stealthMetaAddresses[msg.sender] = stealthMetaAddress;

        emit StealthMetaAddressRegistered(msg.sender, stealthMetaAddress);
    }

    /**
     * @notice Announce a stealth payment
     * @param stealthAddress The one-time address where funds were sent
     * @param ephemeralPubKey The sender's ephemeral public key
     * @param viewTag A short tag to help the receiver find their payments faster
     *
     * The receiver scans announcements using their viewing key.
     * The viewTag speeds this up — they only need to fully check
     * announcements where the viewTag matches.
     */
    function announcePayment(
        address stealthAddress,
        bytes calldata ephemeralPubKey,
        bytes calldata viewTag
    ) external override {
        require(stealthAddress != address(0), "Invalid stealth address");
        require(ephemeralPubKey.length > 0, "Empty ephemeral key");

        announcements.push(Announcement({
            stealthAddress: stealthAddress,
            ephemeralPubKey: ephemeralPubKey,
            viewTag: viewTag,
            timestamp: block.timestamp
        }));

        totalAnnouncements++;

        emit StealthPayment(
            address(this),
            stealthAddress,
            ephemeralPubKey,
            viewTag
        );
    }

    // ============ View Functions ============

    function getStealthMetaAddress(
        address user
    ) external view override returns (bytes memory) {
        return stealthMetaAddresses[user];
    }

    function getAnnouncementsCount() external view returns (uint256) {
        return announcements.length;
    }

    /**
     * @notice Get a batch of announcements (for scanning)
     * @param fromIndex Start index
     * @param count Number to return
     */
    function getAnnouncementsBatch(
        uint256 fromIndex,
        uint256 count
    ) external view returns (Announcement[] memory) {
        uint256 end = fromIndex + count;
        if (end > announcements.length) {
            end = announcements.length;
        }

        uint256 resultCount = end - fromIndex;
        Announcement[] memory result = new Announcement[](resultCount);

        for (uint256 i = 0; i < resultCount; i++) {
            result[i] = announcements[fromIndex + i];
        }

        return result;
    }
}