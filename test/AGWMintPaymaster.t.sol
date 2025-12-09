// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {MockVRF} from "./mocks/MockVRF.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../src/Structs.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {AGWMintPaymaster} from "../src/AGWMintPaymaster.sol";
import {Transaction} from "@zksync-contracts-0.0.1/contracts/system-contracts/libraries/TransactionHelper.sol";
import "forge-std/console.sol";
contract AGWMintPaymasterTest is Test {
    IntheMoment public nft;
    RandomCardMint public randomCardMint;
    MockVRF public vrf;
    AGWMintPaymaster public aGWMintPaymaster;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    BasicTokenRenderer public renderer;
    address public owner = makeAddr("owner");



    function setUp() public {
        vm.deal(alice, 1 ether);
        vrf = new MockVRF();
        aGWMintPaymaster = new AGWMintPaymaster(owner);
        vm.deal(address(aGWMintPaymaster), 1 ether);
        console.log(address(aGWMintPaymaster));
    }

    function test_validateAndPayForPaymasterTransaction() public {


    
        vm.prank(owner);
        Transaction memory wa; 
        address[] memory adrs = new address[](1);
        adrs[0] = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;
        aGWMintPaymaster.setList(adrs,true);
        vm.prank(alice);
        wa.to = uint256(uint160(0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266));
        wa.from = uint256(uint160(0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266));
        wa.paymasterInput = hex'8c5a3445000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000a48c5a344500000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000041d208cb937837219e101e3d3d6fcf862a3f2d3b450fc5d72283e2e48bd983f1cb7c18d1928c47d516982b9ef5f9c5a958eb8ff6b35bb1d940b81d82162ed4d8621b';
        aGWMintPaymaster.validateAndPayForPaymasterTransaction(bytes32(""),bytes32(""),wa);
    



    }


}
