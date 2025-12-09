// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {CardSetter} from "./lib/CardSetter.sol";

contract SetCards is Script, CardSetter {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);

        RandomCardMint randomCardMint = RandomCardMint(0x336DD48d66C949974701120964634B4089801Ece);
        IntheMoment token = IntheMoment(address(randomCardMint.token()));
        token.grantRoles(address(randomCardMint), token.MINTER_ROLE());

        setPackZero(randomCardMint);

        vm.stopBroadcast();
    }
}
