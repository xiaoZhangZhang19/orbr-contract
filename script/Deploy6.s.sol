// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {MockVRF} from "../test/mocks/MockVRF.sol";
import "forge-std/console.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {AGWMintPaymaster} from "../src/AGWMintPaymaster.sol";
import "forge-std/console.sol";
contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
       AGWMintPaymaster agwMintPaymaster = new AGWMintPaymaster(deployer);

        vm.stopBroadcast();
    }
}
