// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MockTransferValidator {
    error Blocked();

    bool public blockEnabled;

    function blockTransfers(bool shouldBlock) public {
        blockEnabled = shouldBlock;
    }

    function validateTransfer(address, address, address, uint256) external view {
        if (blockEnabled) {
            revert Blocked();
        }
    }
}
