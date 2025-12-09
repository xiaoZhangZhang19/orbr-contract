// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {IntheMoment} from "../src/IntheMoment.sol";
import {BasicTokenRenderer} from "../src/BasicTokenRenderer.sol";
import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
import {MockTransferValidator} from "./mocks/MockTransferValidator.sol";
import {ICreatorToken} from "../src/interfaces/ICreatorToken.sol";
import {ERC721} from "solady-0.1.12/src/tokens/ext/zksync/ERC721.sol";

contract IntheMomentTest is Test {
    IntheMoment public sut;
    BasicTokenRenderer public renderer;
    MockTransferValidator public transferValidator;

    address public owner = makeAddr("owner");
    address public minter = makeAddr("minter");

    function setUp() public {
        renderer = new BasicTokenRenderer("http://test.com/");
        sut = new IntheMoment(owner, address(renderer));
        transferValidator = new MockTransferValidator();
    }

    function test_name() public view {
        assertEq(sut.name(), "In the Moment");
    }

    function test_symbol() public view {
        assertEq(sut.symbol(), "ITM");
    }

    function test_owner() public view {
        assertEq(sut.owner(), owner);
    }

    function test_renderer() public view {
        assertEq(address(sut.renderer()), address(renderer));
    }

    function test_tokenURI() public {
        test_minterCanMint();
        assertEq(sut.tokenURI(1), "http://test.com/1");
    }

    function test_tokenURI_reverts() public {
        vm.expectRevert(ERC721.TokenDoesNotExist.selector);
        sut.tokenURI(0);
    }

    function test_ownerCanSetTransferValidator() public {
        address oldValidator = sut.getTransferValidator();
        vm.expectEmit();
        emit ICreatorToken.TransferValidatorUpdated(oldValidator, address(transferValidator));
        _setupTransferValidator();
        assertEq(address(sut.getTransferValidator()), address(transferValidator));
    }

    function test_ownerCanSetRoles() public {
        _setupMinter();
        assertTrue(sut.hasAllRoles(minter, sut.MINTER_ROLE()));
    }

    function test_minterCanMint() public {
        _setupMinter();
        vm.prank(minter);
        sut.mint(owner, 1);
        assertEq(sut.balanceOf(owner), 1);
    }

    function test_transferValidatorDoesNotBlockMint() public {
        _setupMinter();
        _setupTransferValidator();
        transferValidator.blockTransfers(true);
        vm.prank(minter);
        sut.mint(owner, 1);
        assertEq(sut.balanceOf(owner), 1);
    }

    function test_transferValidatorBlocksTransfer() public {
        _setupMinter();
        _setupTransferValidator();
        transferValidator.blockTransfers(true);
        vm.prank(minter);
        sut.mint(owner, 1);
        vm.prank(owner);
        vm.expectRevert(MockTransferValidator.Blocked.selector);
        sut.safeTransferFrom(owner, minter, 1);
    }

    function testFuzz_mint_reverts(uint96 tokenId) public {
        vm.expectRevert(Ownable.Unauthorized.selector);
        sut.mint(owner, tokenId);
    }

    function _setupTransferValidator() internal {
        vm.prank(owner);
        sut.setTransferValidator(address(transferValidator));
    }

    function _setupMinter() internal {
        uint256 minterRole = sut.MINTER_ROLE();
        vm.prank(owner);
        sut.grantRoles(minter, minterRole);
    }
}
