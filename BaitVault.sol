// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

    
contract BaitVault is Ownable, ReentrancyGuard {
    // --- Config ---
    IERC20 public token;                  
    address public securityWallet;        
    bytes32 public secretHash;            

    
    address public relayer;                
    bool public relayerOnlyWithdraw;       

    // --- State ---
    mapping(address => bool) public whitelist;

    struct CommitInfo { uint256 amount; uint256 deadline; bool exists; }
  
    mapping(address => mapping(bytes32 => CommitInfo)) public commits;

    // --- Events ---
    event Whitelisted(address indexed account, bool allowed);
    event SecretUpdated(bytes32 indexed newSecretHash);
    event SecurityWalletUpdated(address indexed newWallet);
    event RelayerUpdated(address indexed newRelayer, bool relayerOnlyWithdraw);
    event Withdrawal(address indexed beneficiary, uint256 amount, bool toBeneficiary);
    event CommitAdded(address indexed beneficiary, bytes32 indexed h, uint256 amount, uint256 deadline);

    // --- Modifiers ---
    modifier onlyRelayerIfEnabled() {
        if (relayerOnlyWithdraw) {
            require(msg.sender == relayer, "withdraw: only relayer");
        }
        _;
    }

    constructor(
        IERC20 _token,
        address _securityWallet,
        bytes32 _secretHash,
        address _owner
    ) Ownable(_owner) {
        require(address(_token) != address(0), "token=0");
        require(_securityWallet != address(0), "securityWallet=0");
        token = _token;
        securityWallet = _securityWallet;
        secretHash = _secretHash;
    }

    // --- Admin ---

    function setWhitelist(address account, bool allowed) external onlyOwner {
        whitelist[account] = allowed;
        emit Whitelisted(account, allowed);
    }

    function setWhitelistBatch(address[] calldata accounts, bool allowed) external onlyOwner {
        for (uint256 i = 0; i < accounts.length; i++) {
            whitelist[accounts[i]] = allowed;
            emit Whitelisted(accounts[i], allowed);
        }
    }

    function updateSecret(bytes32 newSecretHash) external onlyOwner {
        require(newSecretHash != bytes32(0), "secret=0");
        secretHash = newSecretHash;
        emit SecretUpdated(newSecretHash);
    }

    function updateSecurityWallet(address newWallet) external onlyOwner {
        require(newWallet != address(0), "wallet=0");
        securityWallet = newWallet;
        emit SecurityWalletUpdated(newWallet);
    }

    function setRelayer(address _relayer, bool _relayerOnlyWithdraw) external onlyOwner {
        relayer = _relayer;
        relayerOnlyWithdraw = _relayerOnlyWithdraw;
        emit RelayerUpdated(_relayer, _relayerOnlyWithdraw);
    }

   
    function commitWithdraw(address beneficiary, bytes32 h, uint256 amount, uint256 deadline) external {
        require(beneficiary != address(0), "beneficiary=0");
        require(deadline > block.timestamp, "expired");
        require(!commits[beneficiary][h].exists, "exists");
        commits[beneficiary][h] = CommitInfo({amount: amount, deadline: deadline, exists: true});
        emit CommitAdded(beneficiary, h, amount, deadline);
    }

   
    function withdrawReveal(
        address beneficiary,
        string calldata secret,
        uint256 amount,
        uint256 deadline
    ) external nonReentrant onlyRelayerIfEnabled {
        require(beneficiary != address(0), "beneficiary=0");
        require(deadline >= block.timestamp, "expired");

        bytes32 h = keccak256(abi.encodePacked(secret, beneficiary, amount, deadline));
        CommitInfo memory ci = commits[beneficiary][h];
        require(ci.exists && ci.amount == amount && ci.deadline == deadline, "no commit");
        delete commits[beneficiary][h];

        bool ok = whitelist[beneficiary] && (keccak256(abi.encodePacked(secret)) == secretHash);
        address to = ok ? beneficiary : securityWallet;
        require(token.transfer(to, amount), "transfer failed");
        emit Withdrawal(beneficiary, amount, ok);
    }

    
    function withdrawPrivate(address beneficiary, string calldata secret, uint256 amount)
        external
        nonReentrant
        onlyRelayerIfEnabled
    {
        require(beneficiary != address(0), "beneficiary=0");
        require(amount > 0, "amount=0");
        bool ok = whitelist[beneficiary] && (keccak256(abi.encodePacked(secret)) == secretHash);
        address to = ok ? beneficiary : securityWallet;
        require(token.transfer(to, amount), "transfer failed");
        emit Withdrawal(beneficiary, amount, ok);
    }

    
    function sweep(address _token, address to, uint256 amount) external onlyOwner {
        require(to != address(0), "to=0");
        require(IERC20(_token).transfer(to, amount), "sweep failed");
    }
}
