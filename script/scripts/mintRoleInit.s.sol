// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {IntheMoment} from "../../src/IntheMoment.sol";
import "forge-std/console.sol";

contract DeployInit is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        
        // 获取已部署的NFT合约地址
        address nftAddress = 0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6;
        IntheMoment nft = IntheMoment(nftAddress);
        
        // 定义要授权的地址
        address mintRoleRecipient1 = 0x3145670404041553E173c19c287286711aa716cf;
        address mintRoleRecipient2 = 0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e;
        
        // 获取角色权限值
        uint256 minterRole = nft.MINTER_ROLE();
        uint256 vrfCallbackRole = nft.VRF_CALLBACK_ROLE();
        
        console.log("Starting role assignment...");
        console.log("MINTER_ROLE:", minterRole);
        console.log("VRF_CALLBACK_ROLE:", vrfCallbackRole);
        
        // 为第一个地址分配MINTER_ROLE权限
        console.log("Granting MINTER_ROLE to:", mintRoleRecipient1);
        nft.grantRoles(mintRoleRecipient1, minterRole);
        
        // 为第二个地址分配MINTER_ROLE和VRF_CALLBACK_ROLE权限
        console.log("Granting MINTER_ROLE and VRF_CALLBACK_ROLE to:", mintRoleRecipient2);
        nft.grantRoles(mintRoleRecipient2, minterRole);
        nft.grantRoles(mintRoleRecipient2, vrfCallbackRole);
        
        vm.stopBroadcast();
        
        // 验证权限分配结果
        console.log("Role assignment completed!");
        console.log("Address", mintRoleRecipient1, "has MINTER_ROLE:", nft.hasAllRoles(mintRoleRecipient1, minterRole));
        console.log("Address", mintRoleRecipient2, "has MINTER_ROLE:", nft.hasAllRoles(mintRoleRecipient2, minterRole));
        console.log("Address", mintRoleRecipient2, "has VRF_CALLBACK_ROLE:", nft.hasAllRoles(mintRoleRecipient2, vrfCallbackRole));
    }
}
