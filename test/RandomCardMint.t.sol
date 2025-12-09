// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {MockVRF} from "./mocks/MockVRF.sol";
import {RandomCardMint} from "../src/RandomCardMint.sol";
import {Card, ClaimWindow} from "../src/Structs.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {ERC20} from "./mocks/ERC20.sol";
import "forge-std/console.sol";
contract RandomCardMintTest is Test {
    IntheMoment public nft;
    RandomCardMint public randomCardMint;
    MockVRF public vrf;
    ERC20 public usdtToken;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    BasicTokenRenderer public renderer;
    address public owner = makeAddr("owner");
    address public fundAddress = 0x37587A260FBaa3344e0B9Fdbeae2d165007eF914;
    address public constant ETH_ADDRESS = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
    
    function setUp() public {
        vm.deal(alice, 100 ether); // 增加ETH余额用于测试
        vm.deal(bob, 100 ether);
        renderer = new BasicTokenRenderer("http://test.com/");
        nft = new IntheMoment(owner, address(renderer));
        vrf = new MockVRF();
        usdtToken = new ERC20("usdt","usdt",18,10**25);
        usdtToken.transfer(alice, 10**24);
        randomCardMint = new RandomCardMint(address(nft), address(vrf), address(this));
        address[] memory tokens = new address[](1);
        tokens[0] = address(usdtToken);
        randomCardMint.setTokens(tokens,true);
    }

    function test_ownerCanSetCard() public {
        randomCardMint.setCard(
            1,
            Card({silverTokenId: 1, goldTokenId: 2, goldThreshold: 7000}),
            ClaimWindow({priceUSD: 5000000, priceETH: 4000000000000000, paidStart: 100, paidEnd: 200, freeStart: 0, freeEnd: 0})
        );

        assertEq(randomCardMint.getPrice(1), 4000000000000000); // 默认返回ETH价格
        assertEq(randomCardMint.getPrice(1, ETH_ADDRESS), 4000000000000000);
        assertEq(randomCardMint.getPrice(1, address(usdtToken)), 5000000);
        (uint256 startTime, uint256 endTime) = randomCardMint.getActiveTimes(1);
        assertEq(startTime, 100);
        assertEq(endTime, 200);
    }

    function test_mint() public {
        test_ownerCanSetCard();
        vm.warp(101);
        vm.prank(alice);
         _setupMinter();
         vm.prank(alice);
         usdtToken.approve(address(randomCardMint),type(uint256).max);
         vm.prank(alice);
        randomCardMint.mintCard(1,alice,address(usdtToken));

        assertEq(nft.balanceOf(alice), 1);
        assertEq(nft.ownerOf(1), alice);
        assertEq(nft.getTokenType(1), 0);
        vm.prank(alice);
        _setupCallBackRole();
        vm.prank(alice);
        vrf.fulfillRandomRequests(1);

        uint256 tokenType = nft.getTokenType(1);
        assertTrue(tokenType == 2 || tokenType == 1);
    }

    // 新增：ETH支付单个卡片铸造测试
    function test_mintCardWithETH() public {
        test_ownerCanSetCard();
        vm.warp(101);
        _setupMinter();
        _setupCallBackRole();
        
        uint256 aliceBalanceBefore = alice.balance;
        uint256 contractBalanceBefore = address(randomCardMint).balance;
        
        vm.prank(alice);
        randomCardMint.mintCard{value: 4000000000000000}(1, alice, ETH_ADDRESS);

        assertEq(nft.balanceOf(alice), 1);
        assertEq(nft.ownerOf(1), alice);
        assertEq(nft.getTokenType(1), 0);
        
        // 检查ETH余额变化
        assertEq(alice.balance, aliceBalanceBefore - 4000000000000000);
        assertEq(address(randomCardMint).balance, contractBalanceBefore + 4000000000000000);
        
        vrf.fulfillRandomRequests(1);
        uint256 tokenType = nft.getTokenType(1);
        assertTrue(tokenType == 2 || tokenType == 1);
    }

    // 新增：ETH支付时多付款应该失败
    function test_mintCardWithETHOverpayment() public {
        test_ownerCanSetCard();
        vm.warp(101);
        _setupMinter();
        _setupCallBackRole();
        
        // 支付过多ETH应该失败
        vm.prank(alice);
        vm.expectRevert(RandomCardMint.IncorrectPayment.selector);
        randomCardMint.mintCard{value: 6000000000000000}(1, alice, ETH_ADDRESS);
    }

    // 新增：ETH支付不足测试
    function test_mintCardWithInsufficientETH() public {
        test_ownerCanSetCard();
        vm.warp(101);
        _setupMinter();
        
        vm.prank(alice);
        vm.expectRevert(RandomCardMint.IncorrectPayment.selector);
        randomCardMint.mintCard{value: 1000000000000000}(1, alice, ETH_ADDRESS);
    }

    // 新增：ETH支付多个卡片铸造测试
    function test_mintCardsWithETH() public {
        // 重新设置alice的余额，确保足够的ETH
        vm.deal(alice, 100 ether);
        
        randomCardMint.setCard(
            1,
            Card({silverTokenId: 1, goldTokenId: 2, goldThreshold: 7000}),
            ClaimWindow({priceUSD: 5000000, priceETH: 4000000000000000, paidStart: 100, paidEnd: 200, freeStart: 0, freeEnd: 0})
        );
        
        vm.warp(101);
        _setupMinter();
        _setupCallBackRole();
        
        uint256 aliceBalanceBefore = alice.balance;
        uint256 mintAmount = 3;
        uint256 totalPrice = 4000000000000000 * mintAmount;
        
        vm.prank(alice);
        randomCardMint.mintCards{value: totalPrice}(1, mintAmount, alice, ETH_ADDRESS);

        assertEq(nft.balanceOf(alice), mintAmount);
        assertEq(alice.balance, aliceBalanceBefore - totalPrice);
        assertEq(address(randomCardMint).balance, totalPrice);
        
        // 履行所有随机请求
        vm.roll(100);
        vrf.fulfillRandomRequests(mintAmount);
        
        // 检查所有代币都有正确的类型
        for(uint i = 1; i <= mintAmount; i++) {
            uint256 tokenType = nft.getTokenType(i);
            assertTrue(tokenType == 2 || tokenType == 1);
        }
    }

    // 新增：同时发送ETH和使用ERC20代币应该失败
    function test_cannotSendETHWithERC20Payment() public {
        test_ownerCanSetCard();
        vm.warp(101);
        _setupMinter();
        
        vm.prank(alice);
        usdtToken.approve(address(randomCardMint), type(uint256).max);
        
        vm.prank(alice);
        vm.expectRevert(RandomCardMint.IncorrectPayment.selector);
        randomCardMint.mintCard{value: 1 ether}(1, alice, address(usdtToken));
    }

    // 新增：ETH支付的提取测试
    function test_withdrawETH() public {
        // 重新设置alice的余额，确保足够的ETH
        vm.deal(alice, 100 ether);
        
        randomCardMint.setCard(
            1,
            Card({silverTokenId: 1, goldTokenId: 2, goldThreshold: 7000}),
            ClaimWindow({priceUSD: 5000000, priceETH: 4000000000000000, paidStart: 100, paidEnd: 200, freeStart: 0, freeEnd: 0})
        );
        
        vm.warp(101);
        _setupMinter();
        _setupCallBackRole();
        
        // 使用ETH铸造一些卡片
        vm.prank(alice);
        randomCardMint.mintCards{value: 12000000000000000}(1, 3, alice, ETH_ADDRESS);
        
        assertEq(address(randomCardMint).balance, 12000000000000000);
        
        uint256 fundAddressBalanceBefore = fundAddress.balance;
        
        // 提取ETH
        randomCardMint.withdraw();
        
        // 检查ETH是否正确转移到fundAddress
        assertEq(address(randomCardMint).balance, 0);
        assertEq(fundAddress.balance, fundAddressBalanceBefore + 12000000000000000);
    }

     function test_mints() public {
        test_ownerCanSetCard();
        vm.warp(101);
        vm.prank(alice);
         _setupMinter();
         vm.prank(alice);
       
        _setupCallBackRole();
        vm.prank(alice);
        usdtToken.approve(address(randomCardMint), type(uint256).max);
         vm.prank(alice);
        randomCardMint.mintCards(1,100,alice,address(usdtToken));
        vm.roll(100);
        vrf.fulfillRandomRequests(100);

          uint256 tokenType1 = nft.getTokenType(1);
        assertTrue(tokenType1 == 2 || tokenType1 == 1);

            uint256 tokenType2 = nft.getTokenType(2);
        assertTrue(tokenType2 == 2 || tokenType2 == 1);

    }

    function test_withdraw() public {
        test_ownerCanSetCard();
        vm.warp(101);
        vm.prank(alice);
         _setupMinter();
         vm.prank(alice);
       
        _setupCallBackRole();
          console.log(usdtToken.balanceOf(fundAddress));
        vm.prank(alice);
        usdtToken.approve(address(randomCardMint), type(uint256).max);
        vm.prank(alice);
        randomCardMint.mintCards(1,100,alice,address(usdtToken));
        vm.roll(100);
        vrf.fulfillRandomRequests(100);

          uint256 tokenType1 = nft.getTokenType(1);
        assertTrue(tokenType1 == 2 || tokenType1 == 1);

            uint256 tokenType2 = nft.getTokenType(2);
        assertTrue(tokenType2 == 2 || tokenType2 == 1);
        randomCardMint.withdrawErc20(address(usdtToken));
    console.log(usdtToken.balanceOf(fundAddress));
    }

     function _setupMinter() internal {
        uint256 minterRole = nft.MINTER_ROLE();
        vm.prank(owner);
        nft.grantRoles(address(randomCardMint), minterRole);
    }

      function _setupCallBackRole() internal {
        uint256 vRF_CALLBACK_ROLE = nft.VRF_CALLBACK_ROLE();
        vm.prank(owner);
        nft.grantRoles(address(randomCardMint), vRF_CALLBACK_ROLE);
    }
}
