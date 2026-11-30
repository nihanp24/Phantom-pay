// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IStealthTransfer {
    event StealthPayment(
        address indexed schemeId,
        address stealthAddress,
        bytes ephemeralPubKey,
        bytes viewTag
    );

    event StealthMetaAddressRegistered(
        address indexed registrant,
        bytes stealthMetaAddress
    );

    function registerStealthMetaAddress(
        bytes calldata stealthMetaAddress
    ) external;

    function announcePayment(
        address stealthAddress,
        bytes calldata ephemeralPubKey,
        bytes calldata viewTag
    ) external;

    function getStealthMetaAddress(
        address user
    ) external view returns (bytes memory);
}