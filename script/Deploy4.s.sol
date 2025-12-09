// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {MockVRF} from "../test/mocks/MockVRF.sol";
import "forge-std/console.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
contract Deploy is Script {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
        IntheMoment token = IntheMoment(0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6);
        MockVRF mockVRF = new MockVRF();
        console.log(address(mockVRF));
        address usdt = 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD;
        address usdc = 0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1;
          RandomCardMint randomCardMint = new RandomCardMint(0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6, address(mockVRF), deployer);
            address[] memory tokens = new address[](2);
        tokens[0] = usdt;
        tokens[1] = usdc;

        randomCardMint.setTokens(tokens,true);
          console.log(address(randomCardMint));
          uint256 mintRole = token.MINTER_ROLE();
        uint256 vrfCallbackRole = token.VRF_CALLBACK_ROLE();
        token.grantRoles(address(randomCardMint), mintRole);
        token.grantRoles(address(randomCardMint), vrfCallbackRole);
        vm.stopBroadcast();
    }
}
