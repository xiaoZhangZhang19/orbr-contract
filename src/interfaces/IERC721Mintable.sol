// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC721Mintable {
    function mint(address to, uint96 tokenType) external returns (uint256);
    function updateTokenType(uint256 tokenId, uint96 tokenType) external;
}
