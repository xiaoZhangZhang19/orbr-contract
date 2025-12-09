// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {AGWMintPaymaster} from "../../src/AGWMintPaymaster.sol";

/**
 * @title AGWMintPaymaster部署脚本
 * @dev 部署AGWMintPaymaster合约并配置白名单地址
 * @notice 使用命令: forge script script/DeployPaymaster.s.sol --broadcast --zksync
 */
contract DeployPaymaster is Script {
    
    // ==================== 合约地址常量 ====================
    address constant WALLET_ADDRESS = 0x03b2349fb8e6D6d13fa399880cE79750721E99D5;

    function run() external {
        // 获取部署者私钥
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        console.log("deployer address:", deployer);

        vm.startBroadcast(deployerPrivateKey);
        AGWMintPaymaster paymaster = new AGWMintPaymaster(WALLET_ADDRESS);
        console.log("paymaster address:", address(paymaster));
        
        vm.stopBroadcast();
    }

}
