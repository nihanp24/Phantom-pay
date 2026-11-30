// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IZKVerifier {
    function verifyWithdrawalProof(
        bytes calldata proof,
        uint256[6] memory publicInputs
    ) external view returns (bool);

    function verifyTransferProof(
        bytes calldata proof,
        uint256[3] memory publicInputs
    ) external view returns (bool);

    function verifyDepositProof(
        bytes calldata proof,
        uint256[2] memory publicInputs
    ) external view returns (bool);
}