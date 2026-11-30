// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PhantomToken
 * @notice Wrapped token for use in the privacy pool
 * @dev Users can wrap stablecoins (USDC) into PhantomTokens
 *      which can then be deposited into the privacy pool.
 *      For development/testing, this is a simple mintable ERC20.
 */
contract PhantomToken is ERC20, Ownable {
    mapping(address => bool) public minters;

    error NotMinter();

    constructor() ERC20("Phantom Token", "PHTM") Ownable(msg.sender) {
        minters[msg.sender] = true;
    }

    modifier onlyMinter() {
        if (!minters[msg.sender]) revert NotMinter();
        _;
    }

    /**
     * @notice Mint tokens (for testing / fiat bridge)
     */
    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }

    /**
     * @notice Burn tokens (for withdrawals)
     */
    function burn(address from, uint256 amount) external onlyMinter {
        _burn(from, amount);
    }

    /**
     * @notice Add a minter
     */
    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
    }

    /**
     * @notice Remove a minter
     */
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
    }
}