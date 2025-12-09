// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;



contract BlockTimeContract {

    function getBlockTime() public view returns (uint256) {
        return block.timestamp;
    }
}