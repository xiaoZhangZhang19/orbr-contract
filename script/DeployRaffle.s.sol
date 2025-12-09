// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {Raffle} from "../src/Raffle.sol";
import "forge-std/console.sol";
contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
        Raffle raffle = new Raffle(0x92ec9Ba78914faa2CD46513039f400a7931016F4, deployer);
        console.log(address(raffle));
        vm.stopBroadcast();
    }
}
