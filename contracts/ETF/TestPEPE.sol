// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract TestPEPE is ERC20, Ownable, ERC20Permit {
    constructor()
        ERC20("TestPEPE", "TPEPE")
        Ownable(msg.sender)
        ERC20Permit("TestPEPE")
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


//0x0E43B049de8aD135424feF2f2c14edd2863B3A6f