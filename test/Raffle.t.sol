// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {MockVRF} from "./mocks/MockVRF.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../src/Structs.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {Raffle} from "../src/Raffle.sol";
import "forge-std/console.sol";
contract RaffleTest is Test {
    IntheMoment public nft;
    RandomCardMint public randomCardMint;
    MockVRF public vrf;
    Raffle public raffle;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    BasicTokenRenderer public renderer;
    address public owner = makeAddr("owner");



    function setUp() public {
        vm.deal(alice, 1 ether);
        vrf = new MockVRF();
        raffle = new Raffle(address(vrf),owner);
    }

    function test_requestDrawing() public {

        _setupRole();
        vm.prank(alice);
        raffle.requestDrawing(0x392680cbdd1773bf3f09117ef0f01f1109522d2d4fa24d792eb6960c4c33d011,30,1,1);
        vrf.fulfillRandomRequests(1);
        (,, uint256 field3,,,) = raffle.raffleData(1);
        console.log(field3);
        bytes32[] memory data = new bytes32[](2);
        data[0] = 0x12d1d82a32b7ffbb35041537097b57411389b2c6a0a67561179b02c735489a0e;
        data[1] = 0xa00c28d549cdd14970620bec432e130ef9c752428c1dac14cf1e10502d2ef3ea;
        raffle.proveWinner(1,11,20,0x64e7ee32b553f3820c53b73ccfc9edb8b1e1b9273e396c67469a04ed786b3be6,data);
          (,,,, bytes32 field5,) = raffle.raffleData(1);
        console.logBytes32(field5);



    }

        function _setupRole() internal {
        uint256 minterRole = raffle.REQUEST_ROLE();
        vm.prank(owner);
        raffle.grantRoles(alice, minterRole);
    }

}
