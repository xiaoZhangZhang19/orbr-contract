// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {StandardCardMint} from "../src/StandardCardMint.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {AGWMintPaymaster} from "../src/AGWMintPaymaster.sol";
import {CardSetter} from "./lib/CardSetter.sol";
import {ClaimSetter} from "./lib/ClaimSetter.sol";

import "forge-std/console.sol";
contract Deploy is Script, CardSetter, ClaimSetter {
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);

        address vrf = block.chainid == 2741
            ? 0xBDC8B6eb1840215A22fC1134046f595b7D42C2DE
            : 0xC04ae87CDd258994614f7fFB8506e69B7Fd8CF1D;

        // address vrf = 0xff82f0f34b245A4e84026b70Cd0f79BACfA9c811;
        string memory baseURI = block.chainid == 2741 ? "https://data.gatenft.io/zh/gatewaytogreatness/" : "https://data.gatenft.io/zh/gatewaytogreatness/";
        address usdt = 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD;
        address usdc = 0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1;
        address[] memory tokens = new address[](2);
        tokens[0] = usdt;
        tokens[1] = usdc;
        BasicTokenRenderer tokenRenderer = new BasicTokenRenderer(baseURI);
        console.log(address(tokenRenderer));
        IntheMoment token = new IntheMoment(deployer, address(tokenRenderer));
          console.log(address(token));
        RandomCardMint randomCardMint = new RandomCardMint(address(token), vrf, deployer);
   
        randomCardMint.setTokens(tokens,true);
          console.log(address(randomCardMint));

        StandardCardMint standardCardMint = new StandardCardMint(address(token), deployer);
          standardCardMint.setTokens(tokens,true);
          console.log(address(standardCardMint));
        // AGWMintPaymaster agwMintPaymaster = new AGWMintPaymaster(address(standardCardMint), deployer);

        // (bool success,) = address(agwMintPaymaster).call{value: 0.001 ether}("");
        // require(success, "Failed to send ETH to AGWMintPaymaster");

        uint256 mintRole = token.MINTER_ROLE();
        uint256 vrfCallbackRole = token.VRF_CALLBACK_ROLE();

        token.grantRoles(address(randomCardMint), mintRole);
        token.grantRoles(address(standardCardMint), mintRole);
        token.grantRoles(address(randomCardMint), vrfCallbackRole);
        // token.grantRoles(0xb0300480B11e8124b379A1C4D71107b75629C990, mintRole);
        // token.grantRoles(0x8a8c1eaF5810060bd19F2DE61c9DE8e126f60adf, mintRole);
        // setPackZero(randomCardMint);
        // setClaimZero(standardCardMint);
        // standardCardMint.claimFree(1);
        // randomCardMint.mintCards(1, 1);

        vm.stopBroadcast();
    }
}
