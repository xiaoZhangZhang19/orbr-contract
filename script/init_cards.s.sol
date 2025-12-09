// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../src/Structs.sol";

contract InitCardsScript is Script {
    function run() public {
        // 获取部署者私钥
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // 获取已部署的合约地址
        address randomCardMint = vm.envAddress("StandardMint");
        RandomCardMint contract1 = RandomCardMint(randomCardMint);

        // 设置特定开始时间（可从环境变量修改）
        uint32 startTime = uint32(vm.envUint("EVENT_START_TIME"));
        
        // 窗口1：第一天
        uint32 window1Start = startTime;
        uint32 window1End = window1Start + 1 days;
        
        // 窗口2：第二天
        uint32 window2Start = window1End;
        uint32 window2End = window2Start + 1 days;
        
        // 窗口3：第三天
        uint32 window3Start = window2End;
        uint32 window3End = window3Start + 1 days;
        
        // 窗口4：第四天（4天）
        uint32 window4Start = window3End;
        uint32 window4End = window4Start + 4 days;

        // 随机铸造和付费铸造的价格
        uint80 mintPrice = uint80(0.000000001 ether);

        // 初始化窗口1的卡片（卡片1和2）
        _initializeCard(contract1, 1, 100, 200, 5000, window1Start, window1End, mintPrice);
        _initializeCard(contract1, 2, 101, 201, 5000, window1Start, window1End, mintPrice);

        // 初始化窗口2的卡片（卡片3和4）
        _initializeCard(contract1, 3, 102, 202, 5000, window2Start, window2End, mintPrice);
        _initializeCard(contract1, 4, 103, 203, 5000, window2Start, window2End, mintPrice);

        // 初始化窗口3的卡片（卡片5和6）
        _initializeCard(contract1, 5, 104, 204, 5000, window3Start, window3End, mintPrice);
        _initializeCard(contract1, 6, 105, 205, 5000, window3Start, window3End, mintPrice);

        // 初始化窗口4的所有卡片（付费铸造）
        _initializeCard(contract1, 1, 100, 200, 5000, window4Start, window4End, mintPrice);
        _initializeCard(contract1, 2, 101, 201, 5000, window4Start, window4End, mintPrice);
        _initializeCard(contract1, 3, 102, 202, 5000, window4Start, window4End, mintPrice);
        _initializeCard(contract1, 4, 103, 203, 5000, window4Start, window4End, mintPrice);
        _initializeCard(contract1, 5, 104, 204, 5000, window4Start, window4End, mintPrice);
        _initializeCard(contract1, 6, 105, 205, 5000, window4Start, window4End, mintPrice);

        vm.stopBroadcast();
    }

    /**
     * @notice 初始化单个卡片
     * @param contract1 随机卡片铸造合约
     * @param cardId 卡片ID
     * @param silverTokenId 银色代币ID
     * @param goldTokenId 金色代币ID
     * @param goldThreshold 金色代币阈值
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param price 铸造价格
     */
    function _initializeCard(
        RandomCardMint contract1,
        uint8 cardId,
        uint64 silverTokenId,
        uint64 goldTokenId,
        uint64 goldThreshold,
        uint32 startTime,
        uint32 endTime,
        uint80 price
    ) internal {
        Card memory card = Card({
            silverTokenId: silverTokenId,
            goldTokenId: goldTokenId,
            goldThreshold: goldThreshold
        });

        ClaimWindow memory window = ClaimWindow({
            priceUSD: 0,
            priceETH: price,
            freeStart: startTime,
            freeEnd: endTime,
            paidStart: startTime,
            paidEnd: endTime
        });

        contract1.setCard(cardId, card, window);
    }
} 