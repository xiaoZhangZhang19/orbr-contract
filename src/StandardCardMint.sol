// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC721Mintable} from "./interfaces/IERC721Mintable.sol";
import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
import {LibBitmap} from "solady-0.1.12/src/utils/LibBitmap.sol";
import {ClaimWindow} from "./Structs.sol";
import {SafeTransferLib} from "solady-0.1.12/src/utils/ext/zksync/SafeTransferLib.sol";
import {ReentrancyGuard} from "solady-0.1.12/src/utils/ReentrancyGuard.sol";

import {IERC20} from "./interfaces/IERC20.sol";
contract StandardCardMint is Ownable, ReentrancyGuard {
    using LibBitmap for LibBitmap.Bitmap;
    using SafeTransferLib for address;

    error ClaimNotActive();
    error AlreadyClaimed();
    error InvalidAmount();
    error InvalidTime();
    error InvalidToken();
    error IncorrectPayment();
    
    event Claimed(address indexed account, uint256 indexed id);
    event Purchased(address indexed account, uint256 indexed id);
    
    address public constant ETH_ADDRESS = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
    address public constant fundAddress = 0x37587A260FBaa3344e0B9Fdbeae2d165007eF914;
    
    mapping(address => bool) public tokenMapping;
    IERC721Mintable public immutable token;
    mapping(uint256 => ClaimWindow) public claimWindows;
    mapping(address => LibBitmap.Bitmap) private _claimedFree;

    constructor(address _token, address _owner) {
        token = IERC721Mintable(_token);
        _initializeOwner(_owner);
        tokenMapping[ETH_ADDRESS] = true;
    }

    function setClaimWindow(
        uint256 id,
        uint48 priceUSD,
        uint80 priceETH,
        uint32 freeStart,
        uint32 freeEnd,
        uint32 paidStart,
        uint32 paidEnd
    ) public onlyOwner {
        claimWindows[id] = ClaimWindow({
            priceUSD: priceUSD,
            priceETH: priceETH,
            freeStart: freeStart,
            freeEnd: freeEnd,
            paidStart: paidStart,
            paidEnd: paidEnd
        });
    }

    function claimFree(uint96 id) public nonReentrant {
        ClaimWindow memory window = claimWindows[id];

        require(window.freeStart <= block.timestamp && window.freeEnd >= block.timestamp, ClaimNotActive());
        require(_claimedFree[msg.sender].get(id) == false, AlreadyClaimed());

        _claimedFree[msg.sender].set(id);
        token.mint(msg.sender, id);

        emit Claimed(msg.sender, id);
    }

    function mintPaid(address to, uint96 id, uint amount, address payToken) public payable nonReentrant {
        uint256 quantity = amount;
        ClaimWindow memory window = claimWindows[id];
        require(tokenMapping[payToken], InvalidToken());
        require(window.paidStart <= block.timestamp && window.paidEnd >= block.timestamp, ClaimNotActive());
        
        uint256 unitPrice;
        if (payToken == ETH_ADDRESS) {
            require(window.priceETH > 0, InvalidAmount());
            unitPrice = window.priceETH;
        } else {
            require(window.priceUSD > 0, InvalidAmount());
            unitPrice = window.priceUSD;
        }
        
        uint256 totalPrice = unitPrice * quantity;

        if (payToken == ETH_ADDRESS) {
            require(msg.value == totalPrice, IncorrectPayment()); 
        } else {
            require(msg.value == 0, IncorrectPayment()); 
            require(IERC20(payToken).balanceOf(msg.sender) >= totalPrice, InvalidAmount());
            payToken.safeTransferFrom(msg.sender, address(this), totalPrice);
        }
        for(uint i; i < amount; i++){
            token.mint(to, id);
            emit Purchased(to, id);
        }
    }

    function withdraw() public onlyOwner {
        fundAddress.safeTransferAllETH();
    }

    function withdrawErc20(address tokenX) public onlyOwner {
        tokenX.safeTransfer(fundAddress, IERC20(tokenX).balanceOf(address(this)));
    }

    function setTokens(address[] calldata tokens, bool bools) public onlyOwner{
       for(uint i; i < tokens.length; i++){
        tokenMapping[tokens[i]] = bools;
       }
    }

    function hasClaimed(address account, uint256 id) public view returns (bool) {
        return _claimedFree[account].get(id);
    }
}
