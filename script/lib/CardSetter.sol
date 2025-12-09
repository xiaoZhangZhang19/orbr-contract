// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {RandomCardMint} from "../../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../../src/Structs.sol";

contract CardSetter {
    function setPackZero(RandomCardMint randomCardMint) internal {
        randomCardMint.setCard(
            1,
            Card({silverTokenId: 7, goldTokenId: 13, goldThreshold: 7000}),
            ClaimWindow({priceUSD: 0, priceETH: 0.000000001 ether, freeStart: 1, freeEnd: type(uint32).max, paidStart: uint32(block.timestamp), paidEnd: uint32(block.timestamp+10 days)})
        );
    }
}
