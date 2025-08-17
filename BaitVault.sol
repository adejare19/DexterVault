// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BaitVault is Ownable {
    IERC20 public token;               // ERC20 token this vault accepts
    bytes32 private secretHash;        // hashed secret code
    address public securityWallet;     // where stolen attempts are sent
    mapping(address => bool) public whitelist;

    constructor() Ownable(msg.sender) {
        token = IERC20(0xFba1bc0E3d54D71Ba55da7C03c7f63D4641921B1); // your token
        secretHash = 0x0a949a9cda868eecbc97200031117025ac29a05f09f447cfc572b59232f604e0; // your secret hash
        securityWallet = 0x53e96C2bf6453Dc0F7d9e43D4B3AF93Aa1Bd1921;   // your security wallet
    }

    // deposit tokens into the vault
    function deposit(uint256 amount) external {
        require(amount > 0, "amount must be > 0");
        token.transferFrom(msg.sender, address(this), amount);
    }

    // withdraw if whitelisted + correct secret
    function withdraw(uint256 amount, string memory secret) external {
        require(amount > 0, "amount must be > 0");

        if (whitelist[msg.sender] && keccak256(abi.encodePacked(secret)) == secretHash) {
            // legit withdraw
            token.transfer(msg.sender, amount);
        } else {
            // trap sprung! redirect to security wallet
            token.transfer(securityWallet, amount);
        }
    }

    // owner can whitelist addresses
    function whitelistUser(address user, bool status) external onlyOwner {
        whitelist[user] = status;
    }

    // update secret (hashed)
    function updateSecret(bytes32 newSecretHash) external onlyOwner {
        secretHash = newSecretHash;
    }

    // emergency drain by owner
    function emergencyDrain() external onlyOwner {
        uint256 balance = token.balanceOf(address(this));
        token.transfer(owner(), balance);
    }
}

