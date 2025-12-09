// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {StandardCardMint} from "../src/StandardCardMint.sol";
import "forge-std/console.sol";

contract DeployMint is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);

        // 注意：你需要提供实际的token、vrf和owner地址
        // RandomCardMint构造函数需要: (address _token, address _vrf, address _owner)
        address tokenAddress = 0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6;
        // 自己部署的vrf合约地址
        address vrfAddress = 0x92ec9Ba78914faa2CD46513039f400a7931016F4;
        
        RandomCardMint randomCardMint = new RandomCardMint(tokenAddress, vrfAddress, deployer);
        
        // StandardCardMint构造函数需要: (address _token, address _owner)
        StandardCardMint standardCardMint = new StandardCardMint(tokenAddress, deployer);
        
        vm.stopBroadcast();
        
        // 输出部署的合约地址
        console.log("RandomCardMint deployed at:", address(randomCardMint));
        console.log("StandardCardMint deployed at:", address(standardCardMint));
    }
}