// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {BlockTimeContract} from "../src/BlockTimeContract.sol";


contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);

        BlockTimeContract blockTimeContract = new BlockTimeContract();
        vm.stopBroadcast();
    }
}
