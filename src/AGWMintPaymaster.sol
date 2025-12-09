// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Transaction} from "@zksync-contracts-0.0.1/contracts/system-contracts/libraries/TransactionHelper.sol";
import {
    IPaymaster,
    ExecutionResult,
    PAYMASTER_VALIDATION_SUCCESS_MAGIC
} from "@zksync-contracts-0.0.1/contracts/system-contracts/interfaces/IPaymaster.sol";
import {BOOTLOADER_FORMAL_ADDRESS} from "@zksync-contracts-0.0.1/contracts/system-contracts/Constants.sol";
import {Ownable} from "solady-0.1.12/src/auth/Ownable.sol";
import {SafeTransferLib} from "solady-0.1.12/src/utils/ext/zksync/SafeTransferLib.sol";
import {IAGWRegistry} from "./interfaces/IAGWRegistry.sol";
import {StandardCardMint} from "./StandardCardMint.sol";
import "forge-std/console.sol";

contract AGWMintPaymaster is IPaymaster, Ownable {
    using SafeTransferLib for address;
    using SafeTransferLib for address payable;

    error OnlyBootloader();
    error OnlyAGW();
    error WithdrawalFailed();
    error BootloaderCallFailed();
    error MustCallClaimContract();
    error OnlyFreeMint();
    error InvalidSignature();
    error InvalidNonce();
    error SignatureExpired();

    error InvalidApproveTarget();
    error OnlyApproveFunction();

    // EIP-712 相关常量
    bytes32 private constant DOMAIN_TYPEHASH = keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 private constant PAYMASTER_TYPEHASH = keccak256("AddressMessage(address from)");
    
    // approve 函数选择器
    bytes4 private constant APPROVE_SELECTOR = bytes4(keccak256("approve(address,uint256)"));
    
    string public constant NAME = "AGWMintPaymaster";
    string public constant VERSION = "1";
    address public constant signerOwner = 0x27F185D7454A6499CE9D60d28Bf240B41aA4b4A3;

    IAGWRegistry public immutable AGW_REGISTRY = IAGWRegistry(0xd5E3efDA6bB5aB545cc2358796E96D9033496Dda);
    
    mapping(address => bool) public toList;
    
    // 域分隔符
    bytes32 public immutable DOMAIN_SEPARATOR;
    uint public constant chainid  = 2741;

    constructor(address _owner) {
        _initializeOwner(_owner);
        
        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                DOMAIN_TYPEHASH,
                keccak256(bytes(NAME)),
                keccak256(bytes(VERSION)),
                chainid,
                address(this)
            )
        );
    }

    function setList(address[] memory addrs, bool bools) external onlyOwner {
        uint len = addrs.length;
        for(uint i; i < len; i++){
            toList[addrs[i]] = bools;
        }
    }

    function parseApproveData(bytes calldata data) internal pure returns (address spender) {
        assembly {
            spender := shr(96, calldataload(add(data.offset, 16))) // 取32字节数据的后20字节
        }
    }

    function _recover(bytes32 hash, bytes memory signature) internal pure returns (address) {
        // 检查签名长度
        if (signature.length != 65) {
            return address(0);
        }

        bytes32 r;
        bytes32 s;
        uint8 v;

        // 提取签名参数
        assembly {
            r := mload(add(signature, 0x20))
            s := mload(add(signature, 0x40))
            v := byte(0, mload(add(signature, 0x60)))
        }

        return _recover(hash, v, r, s);
    }

    function _recover(bytes32 hash, uint8 v, bytes32 r, bytes32 s) internal pure returns (address) {
        // EIP-2还允许ecrecover()的签名可塑性。移除这种可能性并使签名唯一。
        // https://eips.ethereum.org/EIPS/eip-2
        // https://ethereum.github.io/yellowpaper/paper.pdf 附录F
        if (uint256(s) > 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0) {
            return address(0);
        }

        // 如果签名无效（且不在边界情况），返回零地址
        address signer = ecrecover(hash, v, r, s);
        if (signer == address(0)) {
            return address(0);
        }

        return signer;
    }

    function verifySignature(
        address from,
        bytes memory signature
    ) internal view returns (bool) {    
 
        bytes32 structHash = keccak256(
            abi.encode(
                PAYMASTER_TYPEHASH,
                from
            )
        );
        
        bytes32 hash = keccak256(
            abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash)
        );
        
        address signer = _recover(hash, signature);
        return signer == signerOwner;
    }

    function extractBytes65(bytes calldata data, uint256 start) internal pure returns (bytes calldata) {
        require(data.length >= start + 65, "Not enough data");
        return data[start:start+65];
    }

    function validateAndPayForPaymasterTransaction(bytes32, bytes32, Transaction calldata _transaction)
        external
        payable
        returns (bytes4 magic, bytes memory context)
    {
        if (msg.sender != BOOTLOADER_FORMAL_ADDRESS) {
            revert OnlyBootloader();
        }
     
        address from = address(uint160(_transaction.from));
        address to = address(uint160(_transaction.to));

        // 检查目标地址是否在白名单中
        if (!toList[to]) {
            revert MustCallClaimContract();
        }

        bytes calldata signature = extractBytes65(_transaction.paymasterInput,136);
        if (signature.length < 65) {
            revert InvalidSignature();
        }
    
        bool isValidSignature = verifySignature(from, signature);
        if (!isValidSignature) {
            revert InvalidSignature();
        }

        // 如果交易数据不为空且目标是代币地址，验证是否为approve调用
        // 只允许调用 USDT 的 approve 方法，并且 spender 要在白名单里
        if (_transaction.data.length == 68) {
            bytes4 selector = bytes4(_transaction.data[0:4]);
            if (selector != APPROVE_SELECTOR) {
                revert OnlyApproveFunction();
            }

            address spender = parseApproveData(_transaction.data);
            if (!toList[spender]) {
                revert InvalidApproveTarget();
            }
        }

        context = "";
        magic = PAYMASTER_VALIDATION_SUCCESS_MAGIC;

        uint256 requiredETH = _transaction.gasLimit * _transaction.maxFeePerGas;
        BOOTLOADER_FORMAL_ADDRESS.safeTransferETH(requiredETH);
    }

    /*
     * function postTransaction(postTransaction 是用户交易执行完后由系统调用的回调，提供了一个处理退款、奖励或清算的机会。
     * 当前留空表示暂不处理，但如果未来需要做更复杂的代付策略或奖励机制，可以在这里扩展逻辑。
     */
    function postTransaction(
        bytes calldata _context,              // 在 validate 中返回的 context 数据
        Transaction calldata _transaction,   // 原始交易
        bytes32 _txHash,                     // 交易哈希
        bytes32 _suggestedSignedHash,        // 系统建议的签名哈希（可忽略）
        ExecutionResult _txResult,           // 交易执行结果（成功或失败）
        uint256 _maxRefundedGas              // 系统计算的最大退款 gas 上限
    ) external payable {}

    function getMessageHash(
        address from
    ) external view returns (bytes32) {
        bytes32 structHash = keccak256(
            abi.encode(
                PAYMASTER_TYPEHASH,
                from
            )
        );
        
        return keccak256(
            abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash)
        );
    }

    function withdraw() external onlyOwner {
        msg.sender.safeTransferAllETH();
    }

    receive() external payable {}
} 
