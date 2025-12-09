// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IVRFSystemCallback} from "./interfaces/IVRFSystemCallback.sol";
import {IVRFSystem} from "./interfaces/IVRFSystem.sol";
import {IERC721Mintable} from "./interfaces/IERC721Mintable.sol";
import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
import {EnumerableSetLib} from "solady-0.1.12/src/utils/EnumerableSetLib.sol";
import {MintRequest, Card, ClaimWindow} from "./Structs.sol";
import {SafeTransferLib} from "solady-0.1.12/src/utils/ext/zksync/SafeTransferLib.sol";
import {ReentrancyGuard} from "solady-0.1.12/src/utils/ReentrancyGuard.sol";

import {IERC20} from "./interfaces/IERC20.sol";
contract RandomCardMint is Ownable, IVRFSystemCallback, ReentrancyGuard {
    using EnumerableSetLib for EnumerableSetLib.Uint8Set;
    using SafeTransferLib for address;

    error AlreadyFulfilled();
    error CardNotActive();
    error CardNotSet();
    error IncorrectPayment();
    error IndexOutOfBounds();
    error OnlyVrf();
    error ExceededMaximumNumber();
    error InvalidToken();

    event CardMintRequested(uint256 indexed tokenId, address indexed to, uint256 requestId);
    event CardMintFulfilled(uint256 indexed tokenId, uint256 indexed tokenType, uint256 requestId);
    
    address public constant ETH_ADDRESS = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
    address public constant fundAddress = 0x37587A260FBaa3344e0B9Fdbeae2d165007eF914;
    IVRFSystem public immutable vrf;
    IERC721Mintable public immutable token;
    EnumerableSetLib.Uint8Set private _usedCardIds;
    mapping(address => bool) public tokenMapping;
    mapping(uint256 requestId => MintRequest request) private _requests;
    mapping(uint8 cardId => Card card) public _cards;
    mapping(uint8 cardId => ClaimWindow window) public _claimWindows;
    uint public mintAmountMax = 100;
    
    constructor(address _token, address _vrf, address _owner) {
        token = IERC721Mintable(_token);
        vrf = IVRFSystem(_vrf);
        _initializeOwner(_owner);
        tokenMapping[ETH_ADDRESS] = true;
    }

    function mintCards(uint8 cardId, uint amount, address to, address payToken) public payable {
        mintCardTo(cardId, to, amount, payToken);
    }

    function mintCard(uint8 cardId, address to, address payToken) public payable {
        mintCardTo(cardId, to, 1, payToken);
    }

    function mintCardTo(uint8 cardId, address to, uint amount, address payToken) public payable nonReentrant {
        ClaimWindow memory window = _claimWindows[cardId];
        require(amount <= mintAmountMax, ExceededMaximumNumber());
        require(tokenMapping[payToken], InvalidToken());
        require(window.paidStart <= block.timestamp && window.paidEnd >= block.timestamp, CardNotActive()); 
        
        uint256 unitPrice;
        if (payToken == ETH_ADDRESS) {
            require(window.priceETH > 0, CardNotSet());
            unitPrice = window.priceETH;
        } else {
            require(window.priceUSD > 0, CardNotSet());
            unitPrice = window.priceUSD;
        }
        
        uint256 totalPrice = unitPrice * amount;
        if (payToken == ETH_ADDRESS) {
            require(msg.value == totalPrice, IncorrectPayment());
        } else {
            require(msg.value == 0, IncorrectPayment()); 
            require(IERC20(payToken).balanceOf(msg.sender) >= totalPrice, IncorrectPayment()); 
            payToken.safeTransferFrom(msg.sender, address(this), totalPrice);
        }
        for(uint i; i < amount; i++){
            uint256 requestId = vrf.requestRandomNumberWithTraceId(0);
            uint256 tokenId = token.mint(to, 0);
            _requests[requestId] = MintRequest({cardId: cardId, tokenId: uint192(tokenId), fulfilled: false});
            emit CardMintRequested(cardId, to, requestId);
        }
    }

    function randomNumberCallback(uint256 requestId, uint256 randomNumber) external nonReentrant {
        if (msg.sender != address(vrf)) {
            revert OnlyVrf();
        }

        MintRequest memory request = _requests[requestId];
        require(request.fulfilled == false, AlreadyFulfilled());

        _requests[requestId].fulfilled = true;

        // Get a new random number to ensure true randomness; PoP VRF drand returns the same number for all requests within 3 seconds
        uint256 newRandomNumber = uint256(
            keccak256(abi.encodePacked(request.tokenId, blockhash(block.number - (requestId % 256)), randomNumber))
        ) % 10000;

        Card memory card = _cards[request.cardId];
        uint96 tokenType = _getTokenId(newRandomNumber, card);

        token.updateTokenType(request.tokenId, tokenType);

        emit CardMintFulfilled(request.tokenId, tokenType, requestId);
    }

    function setCard(uint8 cardId, Card memory card, ClaimWindow memory window) public onlyOwner {
        _usedCardIds.add(cardId);
        _cards[cardId] = card;
        _claimWindows[cardId] = window;
    }

    function withdraw() public onlyOwner {
        fundAddress.safeTransferAllETH();
    }

    function withdrawErc20(address tokenX) public onlyOwner {
        tokenX.safeTransfer(fundAddress, IERC20(tokenX).balanceOf(address(this)));
    }

    function setMintAmountMax(uint amount) public onlyOwner{
        mintAmountMax = amount;
    }

    function setTokens(address[] calldata tokens, bool bools) public onlyOwner{
       for(uint i; i < tokens.length; i++){
        tokenMapping[tokens[i]] = bools;
       }
    }

    function getPrice(uint8 cardId, address payToken) external view returns (uint256) {
        ClaimWindow memory window = _claimWindows[cardId];
        if (payToken == ETH_ADDRESS) {
            return window.priceETH;
        } else {
            return window.priceUSD;
        }
    }
    
    // 向后兼容的函数，默认返回ETH价格
    function getPrice(uint8 cardId) external view returns (uint256) {
        return _claimWindows[cardId].priceETH;
    }

    function getActiveTimes(uint8 cardId) external view returns (uint256 startTime, uint256 endTime) {
        startTime = _claimWindows[cardId].paidStart;
        endTime = _claimWindows[cardId].paidEnd;
    }

    /**
     * @notice Check if a card is active
     * @param cardId The card ID
     * @return true if the card is active, false otherwise
     */
    function isActive(uint8 cardId) external view returns (bool) {
        return _claimWindows[cardId].paidStart <= block.timestamp && _claimWindows[cardId].paidEnd >= block.timestamp;
    }

    /**
     * @notice Get the current active cards
     * @dev This function iterates the claim windows array and checks if the current time is between the start and end time of the claim window.
     * Inefficient as it iterates over the entire array, for offchain view only.
     * @return cardIds The current active cards
     */
    function getCurrentActiveCards() external view returns (uint8[] memory cardIds) {
        uint256 length = _usedCardIds.length();
        return getCurrentActiveCards(0, length);
    }

    /**
     * @notice Get the current active cards
     * @dev This function iterates the claim windows array and checks if the current time is between the start and end time of the claim window.
     * Inefficient as it iterates over the entire array, for offchain view only.
     * @param startIndex The start index of the search
     * @param searchSize The size of the search
     * @return cardIds The current active cards
     */
    function getCurrentActiveCards(uint256 startIndex, uint256 searchSize)
        public
        view
        returns (uint8[] memory cardIds)
    {
        uint256 length = _usedCardIds.length();
        if (startIndex >= length) {
            revert IndexOutOfBounds();
        }
        if (startIndex + searchSize > length) {
            searchSize = length - startIndex;
        }
        uint8[] memory matches = new uint8[](searchSize);
        uint256 found;

        for (uint256 i = startIndex; i < startIndex + searchSize; i++) {
            uint8 cardId = _usedCardIds.at(i);
            if (_claimWindows[cardId].paidStart <= block.timestamp && _claimWindows[cardId].paidEnd >= block.timestamp)
            {
                matches[i - startIndex] = cardId;
                ++found;
            }
        }

        cardIds = new uint8[](found);
        for (uint256 i = 0; i < found; i++) {
            cardIds[i] = matches[i];
        }
    }

    function _getTokenId(uint256 randomNumber, Card memory card) private pure returns (uint96) {
        if (randomNumber >= card.goldThreshold) {
            return card.goldTokenId;
        } else {
            return card.silverTokenId;
        }
    }

    function _getAmounts() private pure returns (uint256[] memory amounts) {
        amounts = new uint256[](2);
        for (uint256 i = 0; i < amounts.length; i++) {
            amounts[i] = 1;
        }
    }
}
