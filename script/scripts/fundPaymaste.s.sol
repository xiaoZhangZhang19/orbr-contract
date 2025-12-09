// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import "forge-std/console.sol";

contract FundPaymaster is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        address paymaster = 0xf477491c2FB21127E429C51A353A821CE49dC9E0;
        vm.startBroadcast(privateKey);
        (bool success, ) = paymaster.call{value: 0.005 ether}("");
        require(success, "Failed to fund paymaster");
        vm.stopBroadcast();
    }
}
