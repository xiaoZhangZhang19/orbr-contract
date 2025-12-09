// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import "forge-std/console.sol";

// 导入合约接口
interface ITokenMapping {
    function setTokens(address[] calldata tokens, bool bools) external;
    function tokenMapping(address token) external view returns (bool);
}

/**
 * 设置代币映射脚本
 * 功能：将指定的代币地址添加到RandomCardMint和StandardCardMint合约的tokenMapping中
 */
contract SetTokens is Script {
    // 合约地址（需要根据实际部署地址修改）
    address constant RANDOM_CARD_MINT = 0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e;
    address constant STANDARD_CARD_MINT = 0x3145670404041553E173c19c287286711aa716cf;
    
    // 要添加到tokenMapping的代币地址
    address constant TOKEN_1 = 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD;
    address constant TOKEN_2 = 0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1;

    function run() external {
        // 获取部署者私钥
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        
        console.log("start set tokens...");
        console.log("RandomCardMint address:", RANDOM_CARD_MINT);
        console.log("StandardCardMint address:", STANDARD_CARD_MINT);
        console.log("token1 address:", TOKEN_1);
        console.log("token2 address:", TOKEN_2);

        vm.startBroadcast(privateKey);

        // 创建代币地址数组
        address[] memory tokens = new address[](2);
        tokens[0] = TOKEN_1;
        tokens[1] = TOKEN_2;

        // 设置RandomCardMint合约的tokenMapping
        console.log("set RandomCardMint tokenMapping...");
        ITokenMapping randomCardMint = ITokenMapping(RANDOM_CARD_MINT);
        randomCardMint.setTokens(tokens, true);
        console.log("RandomCardMint tokenMapping set done");

        // 设置StandardCardMint合约的tokenMapping
        console.log("set StandardCardMint tokenMapping...");
        ITokenMapping standardCardMint = ITokenMapping(STANDARD_CARD_MINT);
        standardCardMint.setTokens(tokens, true);
        console.log("StandardCardMint tokenMapping set done");

        vm.stopBroadcast();

        // 验证设置是否成功
        console.log("verify set result:");
        console.log("RandomCardMint - TOKEN_1 mapping status:", randomCardMint.tokenMapping(TOKEN_1));
        console.log("RandomCardMint - TOKEN_2 mapping status:", randomCardMint.tokenMapping(TOKEN_2));
        console.log("StandardCardMint - TOKEN_1 mapping status:", standardCardMint.tokenMapping(TOKEN_1));
        console.log("StandardCardMint - TOKEN_2 mapping status:", standardCardMint.tokenMapping(TOKEN_2));
        
        console.log("set tokens script done!");
    }
} 