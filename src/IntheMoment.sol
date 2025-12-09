// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {ITokenRenderer} from "./interfaces/ITokenRenderer.sol";
import {ERC721} from "solady-0.1.12/src/tokens/ext/zksync/ERC721.sol";
import {ICreatorToken} from "./interfaces/ICreatorToken.sol";
import {ITransferValidator} from "./interfaces/ITransferValidator.sol";
import {OwnableRoles} from "solady-0.1.12/src/auth/OwnableRoles.sol";
import {IERC4906} from "./interfaces/IERC4906.sol";
import {ERC2981} from "solady-0.1.12/src/tokens/ERC2981.sol";
import {LibMap} from "solady-0.1.12/src/utils/LibMap.sol";

contract IntheMoment is OwnableRoles, ERC721, ERC2981, ICreatorToken, IERC4906 {
    using LibMap for LibMap.Uint32Map;

    uint256 public constant MINTER_ROLE = _ROLE_0;
    uint256 public constant VRF_CALLBACK_ROLE = _ROLE_1;

    ITokenRenderer public renderer;
    ITransferValidator private _transferValidator;

    uint256 private _tokenIndex;
    LibMap.Uint32Map private _tokenTypeCounts;

    constructor(address owner, address _renderer) {
        _initializeOwner(owner);
        renderer = ITokenRenderer(_renderer);
        // default 721c transfer validator
        _transferValidator = ITransferValidator(0x3203c3f64312AF9344e42EF8Aa45B97C9DFE4594);
        emit TransferValidatorUpdated(address(0), address(_transferValidator));
        _setDefaultRoyalty(owner, 500);
    }

    function mint(address to, uint96 tokenType) external onlyRoles(MINTER_ROLE) returns (uint256) {
        uint256 tokenId = ++_tokenIndex;
        _mint(to, tokenId);
        _setTokenType(tokenId, uint96(tokenType), true);
        return tokenId;
    }

    function updateTokenType(uint256 tokenId, uint96 tokenType) external onlyRoles(VRF_CALLBACK_ROLE) {
        _setTokenType(tokenId, tokenType, false);
        emit MetadataUpdate(tokenId);
    }

    function setTransferValidator(address validator) external onlyOwner {
        emit TransferValidatorUpdated(address(_transferValidator), validator);
        _transferValidator = ITransferValidator(validator);
    }

    function setRenderer(address _renderer) external onlyOwner {
        renderer = ITokenRenderer(_renderer);
        // emit event to trigger metadata update for all tokens
        emit BatchMetadataUpdate(0, type(uint256).max);
    }

    function setDefaultRoyalty(address receiver, uint96 feeNumerator) external onlyOwner {
        _setDefaultRoyalty(receiver, feeNumerator);
    }

    function getTransferValidator() external view returns (address) {
        return address(_transferValidator);
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIndex;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (!_exists(tokenId)) {
            revert TokenDoesNotExist();
        }
        uint96 tokenType = getTokenType(tokenId);
        return renderer.tokenURI(tokenType);
    }

    function getTransferValidationFunction() external pure returns (bytes4 functionSignature, bool isViewFunction) {
        return (
            0xcaee23ea, // validateTransfer(address,address,address,uint256)
            true
        );
    }

    function name() public pure override returns (string memory) {
        return "In the Moment";
    }

    function symbol() public pure override returns (string memory) {
        return "ITM";
    }

    function tokenTypeCount(uint256 tokenType) public view returns (uint32) {
        return _tokenTypeCounts.get(tokenType);
    }

    function getTokenType(uint256 tokenId) public view returns (uint96) {
        return _getExtraData(tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC2981, ERC721) returns (bool) {
        return interfaceId == type(IERC4906).interfaceId || ERC2981.supportsInterface(interfaceId)
            || ERC721.supportsInterface(interfaceId);
    }

    function _setTokenType(uint256 tokenId, uint96 tokenType, bool isMint) internal {
        if (!isMint) {
            uint96 existingTokenType = _getExtraData(tokenId);
            _tokenTypeCounts.set(existingTokenType, tokenTypeCount(existingTokenType) - 1);
        }
        _setExtraData(tokenId, tokenType);
        _tokenTypeCounts.set(tokenType, tokenTypeCount(tokenType) + 1);
    }

    function _beforeTokenTransfer(address from, address to, uint256 id) internal view override {
        if (from != address(0)) {
            if (to != address(0)) {
                if (address(_transferValidator) != address(0)) {
                    _transferValidator.validateTransfer(msg.sender, from, to, id);
                }
            }
        }
    }
}
