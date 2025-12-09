// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {RandomCardMint} from "../../src/RandomCardMint.sol";
import {StandardCardMint} from "../../src/StandardCardMint.sol";
import {AGWMintPaymaster} from "../../src/AGWMintPaymaster.sol";
import {IntheMoment} from "../../src/IntheMoment.sol";

import "forge-std/console.sol";

/**
 * 完整项目部署脚本
 * 
 * 支持网络：
 * - Abstract Mainnet (Chain ID: 2741)
 * - Abstract Testnet (Chain ID: 11124)
 *
 * 设置所有权限和配置:
 * 1. RandomCardMint/StandardCardMint 的 payToken 配置 (USDT/USDC)
 * 2. AGWMintPaymaster 白名单设置
 * 3. 设置mint权限
 *
 * 使用方法:
 * forge script script/DeployAll/DeployComplete.s.sol:DeployComplete --rpc-url https://api.mainnet.abs.xyz --zksync --broadcast --force
 */
contract DeployComplete is Script {
    
    // ============================================
    // 网络配置
    // ============================================
    
    struct NetworkConfig {
        address vrf;
        address token; // 已部署的 IntheMoment 合约地址
        uint256 chainId;
        address usdt;
        address usdc;
    }
    
    function getNetworkConfig() internal view returns (NetworkConfig memory config) {
        uint256 chainId = block.chainid;
        
        if (chainId == 2741) {
            // Abstract Mainnet
            config = NetworkConfig({
                vrf: 0xBDC8B6eb1840215A22fC1134046f595b7D42C2DE,
                token: 0xA22F3F9154b0f0e6b3266661E86645D00633EC2d, // 需要替换为实际的 IntheMoment 合约地址
                chainId: chainId,
                usdt: 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD,
                usdc: 0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1
            });
        } else if (chainId == 11124) {
            // Abstract Testnet
            config = NetworkConfig({
                vrf: 0xC04ae87CDd258994614f7fFB8506e69B7Fd8CF1D,
                token: 0xA22F3F9154b0f0e6b3266661E86645D00633EC2d, // 需要替换为实际的 IntheMoment 合约地址
                chainId: chainId,
                usdt: 0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD,  // 官方暂无USDT地址
                usdc: 0xe4C7fBB0a626ed208021ccabA6Be1566905E2dFc
            });
        } else {
            // 默认配置（其他网络）
            revert("Unsupported network. Only Abstract Mainnet (2741) and Abstract Testnet (11124) are supported.");
        }
    }
    
    // ============================================
    // 主部署函数
    // ============================================
    
    function run() external {
        uint256 privateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(privateKey);
        address deployer = vm.addr(privateKey);
        
        NetworkConfig memory config = getNetworkConfig();
        
        console.log("Deployer Address:", deployer);
        console.log("Network ID:", config.chainId);
        console.log("VRF Address:", config.vrf);
        console.log("Token Address:", config.token);
        
        console.log("Step 1: Deploying Minting Contracts...");
        // Deploy random card mint contract
        console.log("   Deploying RandomCardMint...");
        RandomCardMint randomCardMint = new RandomCardMint(config.token, config.vrf, deployer);
        console.log("   RandomCardMint deployed at:", address(randomCardMint));
        
        // Deploy standard card mint contract
        console.log("   Deploying StandardCardMint...");
        StandardCardMint standardCardMint = new StandardCardMint(config.token, deployer);
        console.log("   StandardCardMint deployed at:", address(standardCardMint));
        
        console.log("Step 2: Deploying Payment System...");
        // Deploy paymaster contract
        console.log("   Deploying AGWMintPaymaster...");
        AGWMintPaymaster agwMintPaymaster = new AGWMintPaymaster(deployer);
        console.log("   AGWMintPaymaster deployed at:", address(agwMintPaymaster));
        
        // ============================================
        // 权限设置和配置
        // ============================================
        
        console.log("Step 3: Setting up Configurations...");

        // 直接使用角色常量值
        uint256 minterRole = 1; // _ROLE_0 = 1
        uint256 vrfCallbackRole = 2; // _ROLE_1 = 2

        // inthemoment 角色设置
        console.log("   Setting up IntheMoment contract...");
        IntheMoment token = IntheMoment(config.token);
        
        // 检查当前地址是否有权限
        address tokenOwner = token.owner();
        console.log("   IntheMoment contract owner:", tokenOwner);
        console.log("   Current deployer:", deployer);
        
        if (tokenOwner == deployer) {
            token.grantRoles(address(standardCardMint), minterRole);
            token.grantRoles(address(randomCardMint), minterRole);
            token.grantRoles(address(randomCardMint), vrfCallbackRole);
            console.log("   Granted MINTER_ROLE to StandardCardMint and RandomCardMint");
            console.log("   Granted VRF_CALLBACK_ROLE to RandomCardMint");
        } else {
            console.log("     Warning: Deployer is not the owner of IntheMoment contract");
            console.log("     Role assignment skipped - needs to be done manually by contract owner");
        }
        
        // RandomCardMint 和 StandardCardMint payToken 设置
        console.log("   Setting payTokens for minting contracts...");
        
        address[] memory payTokens = new address[](2);
        payTokens[0] = config.usdt;
        payTokens[1] = config.usdc;
        
        // 设置 RandomCardMint 支持的代币
        randomCardMint.setTokens(payTokens, true);
        console.log("   Set USDT/USDC as payTokens for RandomCardMint");
        
        // 设置 StandardCardMint 支持的代币
        standardCardMint.setTokens(payTokens, true);
        console.log("   Set USDT/USDC as payTokens for StandardCardMint");
        
        // AGWMintPaymaster 白名单设置
        console.log("   Setting AGWMintPaymaster whitelist...");
        
        address[] memory whitelistAddresses = new address[](4);
        whitelistAddresses[0] = config.usdt;
        whitelistAddresses[1] = config.usdc;
        whitelistAddresses[2] = address(standardCardMint);
        whitelistAddresses[3] = address(randomCardMint);
        
        agwMintPaymaster.setList(whitelistAddresses, true);
        console.log("   Added USDT, USDC, StandardCardMint, RandomCardMint to paymaster whitelist");
        
        // ============================================
        // 验证设置
        // ============================================
        
        console.log("Step 4: Verifying Configurations...");
        
        if (tokenOwner == deployer) {
            console.log("   Verifying IntheMoment roles:");
            console.log("     StandardCardMint MINTER_ROLE:", token.hasAnyRole(address(standardCardMint), minterRole));
            console.log("     RandomCardMint MINTER_ROLE:", token.hasAnyRole(address(randomCardMint), minterRole));
            console.log("     RandomCardMint VRF_CALLBACK_ROLE:", token.hasAnyRole(address(randomCardMint), vrfCallbackRole));
        } else {
            console.log("   IntheMoment role verification skipped (roles not assigned)");
        }

        // 验证 payToken 设置
        console.log("   Verifying payToken settings:");
        console.log("     RandomCardMint USDT support:", randomCardMint.tokenMapping(config.usdt));
        console.log("     RandomCardMint USDC support:", randomCardMint.tokenMapping(config.usdc));
        console.log("     StandardCardMint USDT support:", standardCardMint.tokenMapping(config.usdt));
        console.log("     StandardCardMint USDC support:", standardCardMint.tokenMapping(config.usdc));
        
        // 验证 Paymaster 白名单
        console.log("   Verifying Paymaster whitelist:");
        console.log("     USDT whitelist:", agwMintPaymaster.toList(config.usdt));
        console.log("     USDC whitelist:", agwMintPaymaster.toList(config.usdc));
        console.log("     StandardCardMint whitelist:", agwMintPaymaster.toList(address(standardCardMint)));
        console.log("     RandomCardMint whitelist:", agwMintPaymaster.toList(address(randomCardMint)));

        console.log("============================================================");
        console.log("Deployment Complete! Contract Address Summary:");
        console.log("============================================================");
        console.log("RandomCardMint:       ", address(randomCardMint));
        console.log("StandardCardMint:     ", address(standardCardMint));
        console.log("AGWMintPaymaster:     ", address(agwMintPaymaster));
        console.log("=== Network Information ===");
        console.log("Network ID:", config.chainId);
        console.log("VRF Address:", config.vrf);
        console.log("Token Address:", config.token);
        console.log("USDT Address:", config.usdt);
        console.log("USDC Address:", config.usdc);
        console.log("Block Number:", block.number);
        console.log("Timestamp:", block.timestamp);
        
        vm.stopBroadcast();
    }
} 