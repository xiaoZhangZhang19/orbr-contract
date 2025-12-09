// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ITokenRenderer} from "./interfaces/ITokenRenderer.sol";
import {LibString} from "solady-0.1.12/src/utils/LibString.sol";

import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
contract BasicTokenRenderer is Ownable,ITokenRenderer {
    using LibString for uint256;

    string public baseURI;
    event BaseURIUpdated(string oldURI, string newURI);

    constructor(string memory _baseURI) {
        baseURI = _baseURI;
         _initializeOwner(msg.sender);
    }

    function setBaseURI(string memory url) public onlyOwner{
        string memory oldURI = baseURI;
        baseURI = url;
        emit BaseURIUpdated(oldURI, url);
    }

    function tokenURI(uint256 tokenId) external view returns (string memory) {
        return string.concat(baseURI, tokenId.toString());
    }
}
