// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {MerkleProofLib} from "solady-0.1.12/src/utils/MerkleProofLib.sol";
import {IVRFSystem} from "./interfaces/IVRFSystem.sol";
import {IVRFSystemCallback} from "./interfaces/IVRFSystemCallback.sol";
import {OwnableRoles} from "solady-0.1.12/src/auth/OwnableRoles.sol";
struct RaffleData {
    bytes32 root;
    uint256 totalWeight;
    uint256 winningNumber;
    bool fulfilled;
    bytes32 winnerIdentifier;
    uint256 raffleType;
}

contract Raffle is IVRFSystemCallback,OwnableRoles {
    IVRFSystem public immutable vrf;

    error OnlyVrf();
    error AlreadyFulfilled();
    error AlreadyIndentifier();
    error OldNotFulfilled();
    error NotFulfilled();
    error AlreadyWon();
    error InvalidWinner();
    error TotalWeightMustBeGreaterThanZero();
    error InvalidRequestId();
    error InvalidProof();
    error InvalidMerkleRoot();

    event WinnerProven(
        uint256 indexed raffleId,
        bytes32 indexed indentifier,
        uint256 winningNumber,
        uint256 startIndex,
        uint256 endIndex
    );
    uint256 public constant REQUEST_ROLE = _ROLE_0;
    constructor(address _vrf,address owner) {
        _initializeOwner(owner);
        vrf = IVRFSystem(_vrf);
    }

    mapping(uint256 => RaffleData) public raffleData;
    mapping(uint256 requestId => uint256 raffleId) public raffleIdByRequestId;
    mapping(uint256 => bytes32[]) public winRecord;

    function requestDrawing(bytes32 root, uint256 totalWeight,uint raffleId,uint raffleType) external onlyRoles(REQUEST_ROLE){
        require(root != bytes32(0), InvalidMerkleRoot());       // 确保Merkle树根不为零值
        require(totalWeight > 0, TotalWeightMustBeGreaterThanZero());

        uint256 requestId = vrf.requestRandomNumberWithTraceId(uint256(root));
        uint oldRaffleId;
        if(raffleId > 1){
            oldRaffleId = raffleId - 1;
            if (!raffleData[oldRaffleId].fulfilled) {
                revert OldNotFulfilled();
            }
        }

        RaffleData storage raffle = raffleData[raffleId];
          if (raffle.fulfilled) {
            revert AlreadyFulfilled();
        }

        raffleData[raffleId] = RaffleData({
            root: root,
            totalWeight: totalWeight,
            // 先默认为0，在vrf回调中赋值
            winningNumber: 0,
            fulfilled: false,
            // 先默认为0，在proveWinner中赋值
            winnerIdentifier: bytes32(0),
            raffleType: raffleType
        });

        raffleIdByRequestId[requestId] = raffleId;
    }

    function randomNumberCallback(uint256 requestId, uint256 randomNumber) external {
        require(msg.sender == address(vrf), OnlyVrf());

        uint256 raffleId = raffleIdByRequestId[requestId];
        if (raffleId == 0) {
            revert InvalidRequestId();
        }

        RaffleData storage raffle = raffleData[raffleId];
        if (raffle.fulfilled) {
            revert AlreadyFulfilled();
        }
        raffle.winningNumber = randomNumber % raffle.totalWeight + 1;
    }

    function proveWinner(
        uint256 raffleId,
        uint256 startIndex,
        uint256 endIndex,
        bytes32 identifier,
        bytes32[] calldata proof
    ) external {
        bytes32 leaf = keccak256(abi.encode(identifier, startIndex, endIndex));

        RaffleData storage raffle = raffleData[raffleId];
        if(raffleId>1){
          bytes32[] memory list =  winRecord[raffle.raffleType];
          uint len = list.length;
          for(uint i;i<len;i++){
            if(list[i] == identifier){
                revert AlreadyIndentifier();
            }
          }
        }

        require(raffle.winnerIdentifier == bytes32(0), AlreadyWon());

        uint256 winningNumber = raffle.winningNumber;
        require(winningNumber >= startIndex && winningNumber <= endIndex, InvalidWinner());
        require(MerkleProofLib.verifyCalldata(proof, raffle.root, leaf), InvalidProof());

        raffle.winnerIdentifier = identifier;
        winRecord[raffle.raffleType].push(identifier);
        raffle.fulfilled = true;
        emit WinnerProven(raffleId, identifier, winningNumber, startIndex, endIndex);
    }
}
