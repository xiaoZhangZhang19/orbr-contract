// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

struct MintRequest {
    uint8 cardId;
    uint192 tokenId;
    bool fulfilled;
}

struct Card {
    uint64 silverTokenId;
    uint64 goldTokenId;
    uint64 goldThreshold;
}

struct ClaimWindow {
    uint48 priceUSD; //2.8M usdt
    uint80 priceETH; //120w eth
    uint32 freeStart;
    uint32 freeEnd;
    uint32 paidStart;
    uint32 paidEnd;
}
