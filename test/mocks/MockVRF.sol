// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
import {IVRFSystemCallback} from "../../src/interfaces/IVRFSystemCallback.sol";
import {IVRFSystem} from "../../src/interfaces/IVRFSystem.sol";
import "forge-std/console.sol";
contract MockVRF is IVRFSystem {


    uint256 public _requestId;
    mapping(uint256 => address) private _requesters;
    mapping(uint256 => uint256) private _fulfillments;
    uint256[] public _pendingRequests;

    error AlreadyFulfilled();

    constructor() {
    }

    function requestRandomNumberWithTraceId(uint256) external returns (uint256) {
        uint256 requestId = ++_requestId;
        _requesters[requestId] = msg.sender;
        _pendingRequests.push(requestId);
        return requestId;
    }

    function pendingRequestsLength() public view returns (uint256) {
        return _pendingRequests.length;
    }

    function fulfillRandomRequests(uint256 count) public {
        uint256 length = _pendingRequests.length;
        if (count > length) {
            count = length;
        }
        uint end = _pendingRequests.length - count;
        for (uint256 i = _pendingRequests.length ; i > end; i--) {
            fulfillRandomRequest(_pendingRequests[i-1]);
            _pendingRequests.pop();
        }
    }

    function fulfillRandomRequest(uint256 requestId) public {
        if (_fulfillments[requestId] != 0) {
            revert AlreadyFulfilled();
        }
        uint256 randomNumber =
            uint256(keccak256(abi.encodePacked(requestId, blockhash(block.number - (requestId % 256)))));
        _fulfillments[requestId] = randomNumber;
        IVRFSystemCallback(_requesters[requestId]).randomNumberCallback(requestId, randomNumber);
    }
}
