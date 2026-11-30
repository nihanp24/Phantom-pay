// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IFiatBridge {
    event FiatDeposit(
        bytes32 indexed depositId,
        bytes32 commitment,
        uint256 amount,
        uint256 timestamp
    );

    event FiatWithdrawal(
        bytes32 indexed withdrawalId,
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );

    function processFiatDeposit(
        bytes32 depositId,
        bytes32 commitment,
        bytes calldata encryptedNote
    ) external payable;

    function processFiatWithdrawal(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        bytes32 withdrawalId,
        address payable recipient,
        uint256 amount
    ) external;
}