// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {MockVRF} from "../test/mocks/MockVRF.sol";
import "forge-std/console.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import "forge-std/console.sol";
contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
        IntheMoment token = IntheMoment(0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6);
       console.log(token.getTokenType(1));
        vm.stopBroadcast();
    }
}
