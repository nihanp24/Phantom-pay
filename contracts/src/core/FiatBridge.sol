// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "../interfaces/IFiatBridge.sol";
import "../interfaces/IPhantomVault.sol";

/**
 * @title FiatBridge
 * @notice Connects fiat on/off ramps to the privacy pool
 * @dev Authorized operators process fiat deposits/withdrawals
 *
 * FLOW:
 *   ON-RAMP:  User pays $100 via Stripe → Operator buys ETH →
 *             Operator calls processFiatDeposit → Money enters privacy pool
 *
 *   OFF-RAMP: User creates ZK withdrawal → Operator converts ETH to fiat →
 *             Money arrives in user's bank
 */
contract FiatBridge is IFiatBridge, Ownable, ReentrancyGuard {
    // ============ State ============

    /// @notice The PhantomVault contract
    IPhantomVault public vault;

    /// @notice Authorized operators who can process fiat transactions
    mapping(address => bool) public operators;

    /// @notice Processed deposit IDs (prevent duplicates)
    mapping(bytes32 => bool) public processedDeposits;

    /// @notice Processed withdrawal IDs
    mapping(bytes32 => bool) public processedWithdrawals;

    /// @notice Daily limits tracking
    mapping(address => uint256) public dailyVolume;
    mapping(address => uint256) public lastResetDay;

    uint256 public constant DAILY_LIMIT = 50000 ether; // ~$50K equivalent

    // ============ Errors ============
    error NotOperator();
    error DepositAlreadyProcessed();
    error WithdrawalAlreadyProcessed();
    error DailyLimitExceeded();
    error InvalidAmount();

    // ============ Constructor ============
    constructor(address _vault) Ownable(msg.sender) {
        vault = IPhantomVault(_vault);
    }

    // ============ Modifiers ============
    modifier onlyOperator() {
        if (!operators[msg.sender]) revert NotOperator();
        _;
    }

    // ============ ON-RAMP ============

    /**
     * @notice Process a fiat deposit into the privacy pool
     * @param depositId Unique ID from the fiat payment processor
     * @param commitment The privacy commitment for the deposit
     * @param encryptedNote Encrypted note for the depositor
     */
    function processFiatDeposit(
        bytes32 depositId,
        bytes32 commitment,
        bytes calldata encryptedNote
    ) external payable override onlyOperator nonReentrant {
        if (processedDeposits[depositId]) {
            revert DepositAlreadyProcessed();
        }
        if (msg.value == 0) {
            revert InvalidAmount();
        }

        // Check daily limit
        _checkDailyLimit(msg.sender, msg.value);

        // Mark as processed
        processedDeposits[depositId] = true;

        // Deposit into PhantomVault
        // This creates the commitment in the Merkle tree
        vault.deposit{value: msg.value}(commitment, encryptedNote);

        emit FiatDeposit(depositId, commitment, msg.value, block.timestamp);
    }

    // ============ OFF-RAMP ============

    /**
     * @notice Process a fiat withdrawal from the privacy pool
     * @param proof ZK proof of note ownership
     * @param root Merkle root
     * @param nullifierHash Nullifier to prevent double-spend
     * @param withdrawalId Unique ID for fiat processing
     * @param recipient Where to send the ETH (operator's conversion address)
     * @param amount Amount to withdraw
     */
    function processFiatWithdrawal(
        bytes calldata proof,
        bytes32 root,
        bytes32 nullifierHash,
        bytes32 withdrawalId,
        address payable recipient,
        uint256 amount
    ) external override onlyOperator nonReentrant {
        if (processedWithdrawals[withdrawalId]) {
            revert WithdrawalAlreadyProcessed();
        }

        // Check daily limit
        _checkDailyLimit(msg.sender, amount);

        // Mark as processed
        processedWithdrawals[withdrawalId] = true;

        // Process withdrawal through vault
        vault.withdraw(
            proof,
            root,
            nullifierHash,
            recipient,
            payable(address(0)), // No relayer for fiat withdrawals
            0,                    // No relayer fee
            amount
        );

        emit FiatWithdrawal(withdrawalId, recipient, amount, block.timestamp);
    }

    // ============ Daily Limits ============

    function _checkDailyLimit(address operator, uint256 amount) internal {
        uint256 today = block.timestamp / 1 days;

        if (lastResetDay[operator] != today) {
            dailyVolume[operator] = 0;
            lastResetDay[operator] = today;
        }

        dailyVolume[operator] += amount;

        if (dailyVolume[operator] > DAILY_LIMIT) {
            revert DailyLimitExceeded();
        }
    }

    // ============ Admin ============

    function addOperator(address operator) external onlyOwner {
        operators[operator] = true;
    }

    function removeOperator(address operator) external onlyOwner {
        operators[operator] = false;
    }

    function updateVault(address newVault) external onlyOwner {
        vault = IPhantomVault(newVault);
    }

    // Accept ETH
    receive() external payable {}
}