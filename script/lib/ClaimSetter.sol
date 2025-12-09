// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {StandardCardMint} from "../../src/StandardCardMint.sol";

contract ClaimSetter {
    function setClaimZero(StandardCardMint standardCardMint) internal {
        standardCardMint.setClaimWindow(1, 0, 0, 1, type(uint32).max, 0, 0);
        standardCardMint.setClaimWindow(101, 0, 0.000001 ether, 0, 0, uint32(block.timestamp), uint32(block.timestamp+10 days));
    }

}
