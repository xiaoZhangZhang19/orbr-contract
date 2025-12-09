// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {Test} from "forge-std/Test.sol";
import {StandardCardMint} from "../src/StandardCardMint.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {ERC20} from "./mocks/ERC20.sol";
import "forge-std/console.sol";
contract StandardCardMintTest is Test {
    IntheMoment public nft;
    StandardCardMint public standardCardMint;
    ERC20 public usdtToken;
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    BasicTokenRenderer public renderer;
    address public owner = makeAddr("owner");
    address public fundAddress = 0x37587A260FBaa3344e0B9Fdbeae2d165007eF914;
    address public constant ETH_ADDRESS = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
    
    function setUp() public {
        vm.deal(alice, 20 ether); // 增加ETH余额用于测试
        vm.deal(bob, 20 ether);
        renderer = new BasicTokenRenderer("http://test.com/");
        nft = new IntheMoment(owner, address(renderer));
        usdtToken = new ERC20("usdt","usdt",18,10**25);
        usdtToken.transfer(alice, 10**24);
        standardCardMint = new StandardCardMint(address(nft), address(this));
        address[] memory tokens = new address[](1);
        tokens[0] = address(usdtToken);
        standardCardMint.setTokens(tokens,true);
        _setupMinter();
    }

    function _setupMinter() internal {
        uint256 minterRole = nft.MINTER_ROLE();
        vm.prank(owner);
        nft.grantRoles(address(standardCardMint), minterRole);
    }

    function testFuzz_onlyOwnerCanSetClaimWindow(address other) public {
        vm.assume(other != standardCardMint.owner());
        vm.prank(other);
        vm.expectRevert(Ownable.Unauthorized.selector);
        standardCardMint.setClaimWindow(1, 0, 0, 1, type(uint32).max, 0, 0);
    }

    function test_ownerCanSetClaimWindow() public {
        standardCardMint.setClaimWindow(1, 0, 0, 1, type(uint32).max, 0, 0);
    }

    function test_canClaimFree() public {
        standardCardMint.setClaimWindow(1, 0, 0, 1, type(uint32).max, 0, 0);
        vm.prank(alice);
        standardCardMint.claimFree(1);

        assertEq(nft.balanceOf(alice), 1);
        assertEq(nft.getTokenType(1), 1);
        assertTrue(standardCardMint.hasClaimed(alice, 1));
    }

    function test_canMintPaid() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.prank(alice);
        vm.warp(101);
        usdtToken.approve(address(standardCardMint), type(uint256).max);
        vm.prank(alice);
        standardCardMint.mintPaid(alice,uint96(1),2,address(usdtToken));

        assertEq(nft.balanceOf(alice), 2);
        assertEq(nft.getTokenType(1), 1);
    }

    // 新增：ETH支付铸造测试
    function test_mintPaidWithETH() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        uint256 aliceBalanceBefore = alice.balance;
        uint256 contractBalanceBefore = address(standardCardMint).balance;
        uint256 mintAmount = 2;
        uint256 totalPrice = 4000000000000000 * mintAmount;
        
        vm.prank(alice);
        standardCardMint.mintPaid{value: totalPrice}(alice, uint96(1), mintAmount, ETH_ADDRESS);

        assertEq(nft.balanceOf(alice), mintAmount);
        assertEq(nft.getTokenType(1), 1);
        assertEq(nft.getTokenType(2), 1);
        
        // 检查ETH余额变化
        assertEq(alice.balance, aliceBalanceBefore - totalPrice);
        assertEq(address(standardCardMint).balance, contractBalanceBefore + totalPrice);
    }

    // 新增：ETH支付时多付款应该失败
    function test_mintPaidWithETHOverpayment() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        uint256 mintAmount = 1;
        uint256 paidPrice = 5000000000000000; // 多付1000000000000000 wei
        
        vm.prank(alice);
        vm.expectRevert(StandardCardMint.IncorrectPayment.selector);
        standardCardMint.mintPaid{value: paidPrice}(alice, uint96(1), mintAmount, ETH_ADDRESS);
    }

    // 新增：ETH支付不足测试
    function test_mintPaidWithInsufficientETH() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        vm.prank(alice);
        vm.expectRevert(StandardCardMint.IncorrectPayment.selector);
        standardCardMint.mintPaid{value: 3000000000000000}(alice, uint96(1), 1, ETH_ADDRESS);
    }

    // 新增：同时发送ETH和使用ERC20代币应该失败
    function test_cannotSendETHWithERC20Payment() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        vm.prank(alice);
        usdtToken.approve(address(standardCardMint), type(uint256).max);
        
        vm.prank(alice);
        vm.expectRevert(StandardCardMint.IncorrectPayment.selector);
        standardCardMint.mintPaid{value: 4000000000000000}(alice, uint96(1), 1, address(usdtToken));
    }

    // 新增：大量ETH支付铸造测试
    function test_mintPaidWithETHLargeAmount() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        uint256 aliceBalanceBefore = alice.balance;
        uint256 mintAmount = 10;
        uint256 totalPrice = 4000000000000000 * mintAmount;
        
        vm.prank(alice);
        standardCardMint.mintPaid{value: totalPrice}(alice, uint96(1), mintAmount, ETH_ADDRESS);

        assertEq(nft.balanceOf(alice), mintAmount);
        
        // 检查所有代币都有正确的类型
        for(uint i = 1; i <= mintAmount; i++) {
            assertEq(nft.getTokenType(i), 1);
        }
        
        assertEq(alice.balance, aliceBalanceBefore - totalPrice);
        assertEq(address(standardCardMint).balance, totalPrice);
    }

    // 新增：ETH支付的提取测试
    function test_withdrawETH() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        // 使用ETH铸造一些卡片 (5个NFT)
        vm.prank(alice);
        standardCardMint.mintPaid{value: 20000000000000000}(alice, uint96(1), 5, ETH_ADDRESS);
        
        assertEq(address(standardCardMint).balance, 20000000000000000);
        
        uint256 fundAddressBalanceBefore = fundAddress.balance;
        
        // 提取ETH
        standardCardMint.withdraw();
        
        // 检查ETH是否正确转移到fundAddress
        assertEq(address(standardCardMint).balance, 0);
        assertEq(fundAddress.balance, fundAddressBalanceBefore + 20000000000000000);
    }

    // 新增：不同用户使用ETH支付测试
    function test_multipleUsersWithETH() public {
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.warp(101);
        
        // Alice使用ETH支付 (3个NFT)
        vm.prank(alice);
        standardCardMint.mintPaid{value: 12000000000000000}(alice, uint96(1), 3, ETH_ADDRESS);
        
        // Bob也使用ETH支付 (2个NFT)
        vm.prank(bob);
        standardCardMint.mintPaid{value: 8000000000000000}(bob, uint96(1), 2, ETH_ADDRESS);
        
        assertEq(nft.balanceOf(alice), 3);
        assertEq(nft.balanceOf(bob), 2);
        assertEq(address(standardCardMint).balance, 20000000000000000);
    }

    function test_withdraw() public {
         console.log(usdtToken.balanceOf(fundAddress));
        standardCardMint.setClaimWindow(1, 5000000, 4000000000000000, 1, type(uint32).max, 100, 200);
        vm.prank(alice);
        vm.warp(101);
        usdtToken.approve(address(standardCardMint), type(uint256).max);
        vm.prank(alice);
        standardCardMint.mintPaid(alice,uint96(1),2,address(usdtToken));

        assertEq(nft.balanceOf(alice), 2);
        assertEq(nft.getTokenType(1), 1);
        standardCardMint.withdrawErc20(address(usdtToken));
         console.log(usdtToken.balanceOf(fundAddress));
      }

        function test_cannotIfNotActive() public {
        standardCardMint.setClaimWindow(1, 0, 0, 100, type(uint32).max, 0, 0);
        vm.warp(1);
        vm.prank(alice);
        vm.expectRevert(StandardCardMint.ClaimNotActive.selector);
        standardCardMint.claimFree(1);
    }

    function test_cannotClaimFreeIfAlreadyClaimed() public {
        standardCardMint.setClaimWindow(1, 0, 0, 1, type(uint32).max, 0, 0);
        vm.prank(alice);
        standardCardMint.claimFree(1);
        vm.prank(alice);
        vm.expectRevert(StandardCardMint.AlreadyClaimed.selector);
        standardCardMint.claimFree(1);
    }
}
