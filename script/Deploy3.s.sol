// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {MockVRF} from "../test/mocks/MockVRF.sol";
import "forge-std/console.sol";
import {Raffle} from "../src/Raffle.sol";
contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
        MockVRF mockVRF = new MockVRF();
        console.log(address(mockVRF));
        Raffle raffle = new Raffle(address(mockVRF), deployer);
        console.log(address(raffle));
        vm.stopBroadcast();
    }
}
