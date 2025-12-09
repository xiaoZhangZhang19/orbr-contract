// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../src/Structs.sol";
import "forge-std/console.sol";
contract InitCardsScript is Script {
    function run() public {
        // 获取部署者私钥
        //     uint256 privateKey = vm.envUint("PRIVATE_KEY");
        // vm.startBroadcast(privateKey);
        // address deployer = vm.addr(privateKey);
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);
        address deployer = vm.addr(deployerPrivateKey);
        console.log(deployer);
        // 获取已部署的合约地址
        address usdt = 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD;
        address randomCardMint = vm.envAddress("RandomCardMint");
        RandomCardMint contract1 = RandomCardMint(randomCardMint);
        try contract1.mintCards(1, 1,deployer,usdt) {
            console.log("mintCards success");
        } catch Error(string memory reason) {
            console.log(" mintCards fail:", reason);
        } catch {
            console.log(" mintCards error");
        }
        vm.stopBroadcast();
    }
} 