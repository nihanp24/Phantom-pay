// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IPhantomVault {
    event Deposit(
        bytes32 indexed commitment,
        uint256 leafIndex,
        uint256 timestamp,
        bytes encryptedNote
    );

    event Withdrawal(
        address indexed recipient,
        bytes32 nullifierHash,
        address indexed relayer,
        uint256 fee
    );

    event PrivateTransfer(
        bytes32 nullifierHash,
        bytes32 newCommitment,
        bytes encryptedNote
    );

    function deposit(
        bytes32 commitment,
        bytes calldata encryptedNote
    ) external payable;

    function withdraw(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        address payable recipient,
        address payable relayer,
        uint256 fee,
        uint256 refund
    ) external;

    function privateTransfer(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        bytes32 newCommitment,
        bytes calldata encryptedNote
    ) external;

    function isKnownRoot(bytes32 root) external view returns (bool);
    function isSpent(bytes32 nullifierHash) external view returns (bool);
    function getLastRoot() external view returns (bytes32);
}