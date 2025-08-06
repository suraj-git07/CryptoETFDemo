// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract CryptoETF is Ownable, ReentrancyGuard {
    IERC20 public usdtToken;
    IERC20 public wbtcToken;
    IERC20 public pepeToken;

    uint256 public totalShares;

    uint8 public usdtRatio = 50;
    uint8 public wbtcRatio = 30;
    uint8 public pepeRatio = 20;

    mapping(address => uint256) public shares;

    address public usdtAddress;
    address public wbtcAddress;
    address public pepeAddress;

    event SharesUpdated(address indexed user, uint256 newShares, uint256 totalShares);
    event RatiosUpdated(uint8 usdtRatio, uint8 wbtcRatio, uint8 pepeRatio);
    event AssetReceived(address token, uint256 amount);
    event TokensWithdrawn(address token, uint256 amount, address to);
    event ETHReceived(address from, uint256 amount);

    constructor(address _usdtAddress, address _wbtcAddress, address _pepeAddress) Ownable(msg.sender) {
        usdtAddress = _usdtAddress;
        wbtcAddress = _wbtcAddress;
        pepeAddress = _pepeAddress;

        usdtToken = IERC20(_usdtAddress);
        wbtcToken = IERC20(_wbtcAddress);
        pepeToken = IERC20(_pepeAddress);
    }

    function updateOwner(address newOwner) external onlyOwner {
    require(newOwner != address(0), "New owner cannot be zero address");
    transferOwnership(newOwner);
    }

    function addUserShares(address user, uint256 additionalShares) external onlyOwner {
        shares[user] += additionalShares;
        totalShares += additionalShares;
        emit SharesUpdated(user, shares[user], totalShares);
    }

    function removeUserShares(address user) external onlyOwner {
        require(shares[user] > 0, "Not enough shares");
        totalShares -= shares[user];
        shares[user] = 0;
        emit SharesUpdated(user, shares[user], totalShares);
    }

    function updateRatios(uint8 _usdtRatio, uint8 _wbtcRatio, uint8 _pepeRatio) external onlyOwner {
        require(_usdtRatio + _wbtcRatio + _pepeRatio == 100, "Ratios must sum to 100");
        usdtRatio = _usdtRatio;
        wbtcRatio = _wbtcRatio;
        pepeRatio = _pepeRatio;
        emit RatiosUpdated(_usdtRatio, _wbtcRatio, _pepeRatio);
    }

    function getUserShares(address user) external view returns (uint256) {
        return shares[user];
    }

    function getUSDTBalance() external view returns (uint256) {
        return usdtToken.balanceOf(address(this));
    }

    function getWBTCBalance() external view returns (uint256) {
        return wbtcToken.balanceOf(address(this));
    }

    function getPEPEBalance() external view returns (uint256) {
        return pepeToken.balanceOf(address(this));
    }

    // Withdraw all tokens of a specific ERC20 token to the owner's address
    function withdrawToken(address tokenAddress) external onlyOwner nonReentrant {
        IERC20 token = IERC20(tokenAddress);
        uint256 balance = token.balanceOf(address(this));
        require(balance > 0, "No token balance to withdraw");

        bool success = token.transfer(owner(), balance);
        require(success, "Token transfer failed");

        emit TokensWithdrawn(tokenAddress, balance, owner());
    }

   
}



//0xEc53D2CE72304F587059510408F115475C81562B