// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract TestWBTC is ERC20, Ownable, ERC20Permit {
    constructor()
        ERC20("TestWBTC", "TWBTC")
        Ownable(msg.sender)
        ERC20Permit("TestWBTC")
    {
        _mint(msg.sender, 100_000_000 * 10 ** decimals());
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    function sendToken(address to, uint256 amount) external onlyOwner {
        _transfer(msg.sender, to, amount);
    }
}


//0x36Cb00c7e4ef6d94E110911e477E4698897B3779