// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import {ERC721} from "solady-0.1.12/src/tokens/ext/zksync/ERC721.sol";
import {IERC721Mintable} from "../../src/interfaces/IERC721Mintable.sol";

contract MockERC721 is ERC721, IERC721Mintable {
    uint256 private _tokenId;
    mapping(uint256 => uint256) private _tokenTypes;

    function name() public pure override returns (string memory) {
        return "MockERC721";
    }

    function symbol() public pure override returns (string memory) {
        return "MOCK";
    }

    function tokenURI(uint256) public pure override returns (string memory) {
        return "https://example.com/token";
    }

    function mint(address to, uint96 tokenType) public returns (uint256) {
        uint256 tokenId = _tokenId++;
        _mint(to, tokenId);
        _tokenTypes[tokenId] = tokenType;
        return tokenId;
    }

    function getTokenType(uint256 tokenId) public view returns (uint256) {
        return _tokenTypes[tokenId];
    }

    function updateTokenType(uint256 tokenId, uint96 tokenType) public {
        _tokenTypes[tokenId] = tokenType;
    }
}
