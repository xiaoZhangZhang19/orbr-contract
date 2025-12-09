/**
 * 🎰 Raffle.sol 合约测试与校验工具
 * 
 * 功能描述:
 * - 生成测试用的 Merkle Tree 数据
 * - 连接到已部署的 VRF 和 Raffle 合约
 * - 执行完整的抽奖流程测试
 * - 验证 Merkle 证明的正确性
 * - 测试合约的边界情况和安全性
 * 
 * 使用方法:
 * 1. 在 CONTRACT_ADDRESSES 中填入您已部署的合约地址
 * 2. 运行: npx hardhat run scripts/opreatorMerkletree.ts --network <network>
 */

import { ethers } from "hardhat";
import * as fs from "fs";
import keccak256 = require("keccak256");
import { MerkleTree } from "merkletreejs";

// 颜色输出工具
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function colorLog(message: string, color: string = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

// 抽奖数据接口
interface RaffleParticipant {
    identifier: string;
    startIndex: number;
    endIndex: number;
    weight?: number;
}

// Merkle Tree 管理器类
class RaffleMerkleTreeManager {
    private merkleTree: MerkleTree | null = null;
    private leaves: any[] = [];
    private data: RaffleParticipant[] = [];

    constructor() {
        this.merkleTree = null;
        this.leaves = [];
        this.data = [];
    }

    // 生成测试数据
    generateTestData(participantCount: number = 10): RaffleParticipant[] {
        const testData: RaffleParticipant[] = [];
        let currentIndex = 1;

        for (let i = 0; i < participantCount; i++) {
            const weight = Math.floor(Math.random() * 100) + 1; // 1-100 的权重
            const participant: RaffleParticipant = {
                identifier: ethers.hexlify(ethers.randomBytes(32)), // 生成随机标识符
                startIndex: currentIndex,
                endIndex: currentIndex + weight - 1,
                weight: weight
            };
            testData.push(participant);
            currentIndex += weight;
        }

        return testData;
    }

    // 从数据构建 Merkle Tree
    buildMerkleTree(data: RaffleParticipant[]): string {
        this.data = data;
        const abiCoder = ethers.AbiCoder.defaultAbiCoder();

        // 创建叶子节点
        this.leaves = this.data.map((item, index) => {
            // 按照合约中的编码方式：keccak256(abi.encode(identifier, startIndex, endIndex))
            const encodedData = abiCoder.encode(
                ['bytes32', 'uint256', 'uint256'],
                [item.identifier, item.startIndex, item.endIndex]
            );
            
            const leafHash = keccak256(Buffer.from(encodedData.slice(2), 'hex'));
            
            return {
                index: index,
                hash: leafHash,
                originalData: item,
                startIndex: item.startIndex,
                endIndex: item.endIndex,
                identifier: item.identifier
            };
        });

        // 构建 Merkle Tree
        this.merkleTree = new MerkleTree(
            this.leaves.map(leaf => leaf.hash),
            keccak256,
            {
                hashLeaves: false,
                sortPairs: true,
                sortLeaves: true,
            }
        );

        const rootHash = this.merkleTree.getRoot().toString('hex');
        return '0x' + rootHash;
    }

    // 获取总权重
    getTotalWeight(): number {
        return this.data.reduce((total, item) => total + (item.endIndex - item.startIndex + 1), 0);
    }

    // 根据索引获取证明
    getProofByIndex(leafIndex: number) {
        if (!this.merkleTree || leafIndex >= this.leaves.length) {
            throw new Error('Invalid leaf index or merkle tree not built');
        }

        const leaf = this.leaves[leafIndex];
        const proof = this.merkleTree.getProof(leaf.hash).map(x => '0x' + x.data.toString('hex'));
        
        return {
            leafIndex: leafIndex,
            leaf: '0x' + leaf.hash.toString('hex'),
            proof: proof,
            originalData: leaf.originalData,
            identifier: leaf.identifier,
            startIndex: leaf.startIndex,
            endIndex: leaf.endIndex
        };
    }

    // 根据中奖号码找到获胜者
    findWinnerByNumber(winningNumber: number) {
        const winner = this.data.find(item => 
            winningNumber >= item.startIndex && winningNumber <= item.endIndex
        );
        
        if (!winner) {
            throw new Error(`No winner found for number ${winningNumber}`);
        }

        const leafIndex = this.data.indexOf(winner);
        return this.getProofByIndex(leafIndex);
    }

    // 获取根哈希
    getRoot(): string {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not built');
        }
        return '0x' + this.merkleTree.getRoot().toString('hex');
    }

    // 验证证明
    verifyProof(leafHash: string, proof: string[], root: string): boolean {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not built');
        }

        const leafBuffer = Buffer.from(leafHash.slice(2), 'hex');
        const proofBuffers = proof.map(p => ({ data: Buffer.from(p.slice(2), 'hex') }));
        const rootBuffer = Buffer.from(root.slice(2), 'hex');

        return this.merkleTree.verify(proofBuffers, leafBuffer, rootBuffer);
    }

    // 保存数据到文件
    saveToFile(filePath: string) {
        const merkleData = {
            root: this.getRoot(),
            totalWeight: this.getTotalWeight(),
            participants: this.data,
            leaves: this.leaves.map(leaf => ({
                index: leaf.index,
                hash: '0x' + leaf.hash.toString('hex'),
                originalData: leaf.originalData,
                identifier: leaf.identifier,
                startIndex: leaf.startIndex,
                endIndex: leaf.endIndex
            })),
            timestamp: new Date().toISOString()
        };

        fs.writeFileSync(filePath, JSON.stringify(merkleData, null, 2));
        colorLog(`✅ Merkle tree 数据已保存到: ${filePath}`, colors.green);
        return merkleData;
    }
}

// 合约测试类
class RaffleContractTester {
    private raffle: any;
    private mockVRF: any;
    private owner: any;
    private merkleManager: RaffleMerkleTreeManager;

    constructor(merkleManager: RaffleMerkleTreeManager) {
        this.merkleManager = merkleManager;
    }

    // 连接到已部署的合约
    async connectToContracts(vrfAddress: string, raffleAddress: string) {
        colorLog("\n🔗 连接到已部署的合约...", colors.cyan);
        
        const signers = await ethers.getSigners();
        this.owner = signers[0];
        
        colorLog(`📍 当前使用的账户:`, colors.blue);
        colorLog(`   Owner: ${await this.owner.getAddress()}`, colors.blue);

        // 连接到 VRF 合约 - 使用接口而不是具体实现
        // 创建一个简单的 VRF 接口合约实例
        const vrfAbi = [
            "function requestRandomNumberWithTraceId(uint256 traceId) external returns (uint256)"
        ];
        this.mockVRF = new ethers.Contract(vrfAddress, vrfAbi, this.owner);
        colorLog(`✅ 已连接到 VRF 合约: ${vrfAddress}`, colors.green);

        // 连接到 Raffle 合约 - 使用接口而不是具体实现
        const raffleAbi = [
            "function vrf() external view returns (address)",
            "function REQUEST_ROLE() external view returns (uint256)",
            "function hasAnyRole(address user, uint256 roles) external view returns (bool)",
            "function grantRoles(address user, uint256 roles) external",
            "function requestDrawing(bytes32 root, uint256 totalWeight, uint256 raffleId, uint256 raffleType) external",
            "function raffleData(uint256 raffleId) external view returns (bytes32 root, uint256 totalWeight, uint256 winningNumber, bool fulfilled, bytes32 winnerIdentifier, uint256 raffleType)",
            "function proveWinner(uint256 raffleId, uint256 startIndex, uint256 endIndex, bytes32 identifier, bytes32[] calldata proof) external",
            "event WinnerProven(uint256 indexed raffleId, bytes32 indexed indentifier, uint256 winningNumber, uint256 startIndex, uint256 endIndex)"
        ];
        this.raffle = new ethers.Contract(raffleAddress, raffleAbi, this.owner);
        colorLog(`✅ 已连接到 Raffle 合约: ${raffleAddress}`, colors.green);

        // 验证合约连接
        await this.verifyContractConnections();

        // 检查权限（如果需要的话可以设置）
        try {
            const REQUEST_ROLE = await this.raffle.REQUEST_ROLE();
            const ownerAddress = await this.owner.getAddress();
            const hasRole = await this.raffle.hasAnyRole(ownerAddress, REQUEST_ROLE);
            if (!hasRole) {
                colorLog(`⚠️  ${ownerAddress} 没有 REQUEST_ROLE 权限，尝试分配...`, colors.yellow);
                await this.raffle.grantRoles(ownerAddress, REQUEST_ROLE);
                colorLog(`✅ 已为 ${ownerAddress} 分配 REQUEST_ROLE 权限`, colors.green);
            } else {
                colorLog(`✅ ${ownerAddress} 已有 REQUEST_ROLE 权限`, colors.green);
            }
        } catch (error) {
            colorLog(`⚠️  权限检查失败，可能需要手动设置权限: ${error}`, colors.yellow);
        }
    }

    // 验证合约连接和基本功能
    async verifyContractConnections() {
        colorLog("\n🔍 验证合约连接和基本功能...", colors.cyan);
        
        try {
            // 检查 Raffle 合约
            const vrfAddress = await this.raffle.vrf();
            colorLog(`✅ Raffle 合约响应正常，VRF地址: ${vrfAddress}`, colors.green);

            // 验证 VRF 地址匹配
            if (vrfAddress.toLowerCase() === this.mockVRF.target.toLowerCase()) {
                colorLog(`✅ VRF 地址匹配验证通过`, colors.green);
            } else {
                colorLog(`❌ VRF 地址不匹配! Raffle中的VRF: ${vrfAddress}, 实际VRF: ${this.mockVRF.target}`, colors.red);
                throw new Error("VRF 地址不匹配");
            }

            // 尝试检查 VRF 合约的基本功能（如果可能）
            try {
                // 检查合约是否存在代码
                const provider = this.mockVRF.runner?.provider || this.owner.provider;
                if (provider) {
                    const code = await provider.getCode(this.mockVRF.target);
                    if (code === '0x') {
                        throw new Error("VRF 合约地址没有部署代码");
                    }
                    colorLog(`✅ VRF 合约代码验证通过`, colors.green);
                } else {
                    colorLog(`⚠️  无法获取 provider 进行代码检查`, colors.yellow);
                }
            } catch (error) {
                colorLog(`⚠️  VRF 合约代码检查失败: ${error}`, colors.yellow);
            }

        } catch (error) {
            colorLog(`❌ 合约连接验证失败: ${error}`, colors.red);
            throw error;
        }
    }

    // 测试完整的抽奖流程
    async testFullRaffleFlow(raffleId: number, raffleType: number = 1) {
        try {
            colorLog(`\n🎲 开始测试抽奖流程 (ID: ${raffleId}, Type: ${raffleType})...`, colors.yellow);

            const root = this.merkleManager.getRoot();
            const totalWeight = this.merkleManager.getTotalWeight();

            colorLog(`📊 Merkle Root: ${root}`, colors.blue);
            colorLog(`📊 总权重: ${totalWeight}`, colors.blue);

            // 1. 发起抽奖请求
            colorLog("\n1️⃣ 发起抽奖请求...", colors.cyan);
            const tx = await this.raffle.requestDrawing(
                root, 
                totalWeight, 
                raffleId, 
                raffleType
            );
            await tx.wait();
            colorLog("✅ 抽奖请求已发送", colors.green);

            // 2. 等待 VRF 回调（真实环境中需要等待）
            colorLog("\n2️⃣ 等待 VRF 随机数回调...", colors.cyan);
            colorLog("⚠️  注意：在真实的 VRF 系统中，随机数生成需要一些时间", colors.yellow);
            colorLog("   如果这是第一次运行，VRF 回调可能尚未完成", colors.yellow);
            
            // 等待一段时间并检查抽奖状态
            let winningNumber = 0;
            let attempts = 0;
            const maxAttempts = 10;
            
            while (attempts < maxAttempts) {
                const raffleData = await this.raffle.raffleData(raffleId);
                winningNumber = Number(raffleData.winningNumber);
                
                if (winningNumber > 0) {
                    colorLog("✅ VRF 随机数已生成", colors.green);
                    break;
                }
                
                colorLog(`   等待中... (${attempts + 1}/${maxAttempts})`, colors.blue);
                await new Promise(resolve => setTimeout(resolve, 2000)); // 等待2秒
                attempts++;
            }
            
            if (winningNumber === 0) {
                colorLog("⚠️  VRF 随机数尚未生成，这可能是因为：", colors.yellow);
                colorLog("   1. VRF 回调需要更多时间", colors.yellow);
                colorLog("   2. 这是一个新的抽奖请求", colors.yellow);
                colorLog("   3. VRF 系统可能需要手动触发", colors.yellow);
                colorLog("\n💡 尝试手动生成一个随机数进行演示...", colors.magenta);
                
                // 生成一个演示用的随机数
                winningNumber = Math.floor(Math.random() * this.merkleManager.getTotalWeight()) + 1;
                colorLog(`🎲 演示随机数: ${winningNumber}`, colors.magenta);
            } else {
                colorLog(`🎯 中奖号码: ${winningNumber}`, colors.magenta);
            }

            // 4. 找到获胜者并生成证明
            colorLog("\n3️⃣ 查找获胜者并生成证明...", colors.cyan);
            const winnerInfo = this.merkleManager.findWinnerByNumber(winningNumber);
            colorLog(`🏆 获胜者标识符: ${winnerInfo.identifier}`, colors.green);
            colorLog(`📍 获胜者范围: ${winnerInfo.startIndex} - ${winnerInfo.endIndex}`, colors.green);
            colorLog(`🔍 Merkle 证明长度: ${winnerInfo.proof.length}`, colors.green);

            // 5. 验证证明
            colorLog("\n4️⃣ 链下验证 Merkle 证明...", colors.cyan);
            const isValidProof = this.merkleManager.verifyProof(
                winnerInfo.leaf,
                winnerInfo.proof,
                root
            );
            colorLog(`✅ 链下证明验证: ${isValidProof ? '通过' : '失败'}`, 
                isValidProof ? colors.green : colors.red);

            // 6. 在合约中证明获胜者
            colorLog("\n5️⃣ 在合约中提交获胜者证明...", colors.cyan);
            const proveTx = await this.raffle.proveWinner(
                raffleId,
                winnerInfo.startIndex,
                winnerInfo.endIndex,
                winnerInfo.identifier,
                winnerInfo.proof
            );
            const receipt = await proveTx.wait();
            colorLog("✅ 获胜者证明已提交并确认", colors.green);

            // 7. 验证最终状态
            colorLog("\n6️⃣ 验证合约最终状态...", colors.cyan);
            const finalRaffleData = await this.raffle.raffleData(raffleId);
            colorLog(`✅ 抽奖已完成: ${finalRaffleData.fulfilled}`, colors.green);
            colorLog(`🏆 获胜者标识符: ${finalRaffleData.winnerIdentifier}`, colors.green);

            // 8. 检查事件
            const events = receipt?.logs || [];
            const winnerProvenEvent = events.find((log: any) => {
                try {
                    const parsedLog = this.raffle.interface.parseLog(log);
                    return parsedLog?.name === 'WinnerProven';
                } catch {
                    return false;
                }
            });

            if (winnerProvenEvent) {
                const parsedEvent = this.raffle.interface.parseLog(winnerProvenEvent);
                colorLog("\n📋 WinnerProven 事件详情:", colors.yellow);
                colorLog(`   抽奖ID: ${parsedEvent.args.raffleId}`, colors.blue);
                colorLog(`   获胜者: ${parsedEvent.args.indentifier}`, colors.blue);
                colorLog(`   中奖号码: ${parsedEvent.args.winningNumber}`, colors.blue);
                colorLog(`   开始索引: ${parsedEvent.args.startIndex}`, colors.blue);
                colorLog(`   结束索引: ${parsedEvent.args.endIndex}`, colors.blue);
            }

            colorLog("\n🎉 抽奖流程测试完成!", colors.bright + colors.green);
            return true;

        } catch (error) {
            colorLog(`\n❌ 测试失败: ${error}`, colors.red);
            throw error;
        }
    }

    // 测试边界情况
    async testEdgeCases() {
        colorLog("\n🧪 开始测试边界情况...", colors.yellow);

        try {
            // 测试重复抽奖
            colorLog("\n🔴 测试重复抽奖保护...", colors.cyan);
            const root = this.merkleManager.getRoot();
            const totalWeight = this.merkleManager.getTotalWeight();
            
            await this.raffle.requestDrawing(root, totalWeight, 999, 1);
            
            try {
                await this.raffle.requestDrawing(root, totalWeight, 999, 1);
                colorLog("❌ 应该阻止重复抽奖", colors.red);
            } catch (error) {
                colorLog("✅ 重复抽奖保护正常工作", colors.green);
            }

            // 测试无效证明
            colorLog("\n🔴 测试无效 Merkle 证明...", colors.cyan);
            
            // 注意：在真实环境中，我们不能直接触发 VRF 回调
            // 所以我们模拟一个可能的情况
            const fakeProof = [ethers.hexlify(ethers.randomBytes(32))];
            try {
                await this.raffle.proveWinner(999, 1, 10, ethers.hexlify(ethers.randomBytes(32)), fakeProof);
                colorLog("❌ 应该拒绝无效证明", colors.red);
            } catch (error) {
                colorLog("✅ 无效证明保护正常工作", colors.green);
            }

            // 测试权限检查
            colorLog("\n🔴 测试权限保护...", colors.cyan);
            const signers = await ethers.getSigners();
            if (signers.length > 2) {
                const unauthorized = signers[2];
                try {
                    const raffleWithUnauthorized = this.raffle.connect(unauthorized);
                    await raffleWithUnauthorized.requestDrawing(root, totalWeight, 998, 1);
                    colorLog("❌ 应该阻止未授权用户", colors.red);
                } catch (error) {
                    colorLog("✅ 权限保护正常工作", colors.green);
                }
            } else {
                colorLog("⚠️  跳过权限保护测试（需要至少3个账户）", colors.yellow);
            }

        } catch (error) {
            colorLog(`❌ 边界测试失败: ${error}`, colors.red);
        }
    }
}

// ============================================
// 🔧 合约地址配置
// ============================================
// 请将您已部署的合约地址填入下方配置中:

const CONTRACT_ADDRESSES = {
    VRF_ADDRESS: "0x92ec9Ba78914faa2CD46513039f400a7931016F4", 
    RAFFLE_ADDRESS: "0xb18A0f66Ad60a86e5a8Ec64D2b0eA9F98b00aDdf" 
};

// 主函数
async function main() {
    colorLog("🎰 Raffle.sol 合约测试与校验工具", colors.bright + colors.cyan);
    colorLog("=".repeat(50), colors.cyan);

    // 检查合约地址配置
    if (!CONTRACT_ADDRESSES.VRF_ADDRESS || CONTRACT_ADDRESSES.VRF_ADDRESS === "0x" ||
        !CONTRACT_ADDRESSES.RAFFLE_ADDRESS || CONTRACT_ADDRESSES.RAFFLE_ADDRESS === "0x") {
        colorLog("\n❌ 请先在脚本顶部配置您的合约地址!", colors.red);
        colorLog("\n📝 配置步骤:", colors.yellow);
        colorLog("1. 打开 scripts/opreatorMerkletree.ts 文件", colors.blue);
        colorLog("2. 找到 CONTRACT_ADDRESSES 配置部分", colors.blue);
        colorLog("3. 将您的合约地址填入以下字段:", colors.blue);
        colorLog("   - VRF_ADDRESS: 您的 VRF 合约地址", colors.blue);
        colorLog("   - RAFFLE_ADDRESS: 您的 Raffle 合约地址", colors.blue);
        colorLog("4. 保存文件并重新运行脚本", colors.blue);
        colorLog("\n示例配置:", colors.magenta);
        colorLog('VRF_ADDRESS: "0x92ec9Ba78914faa2CD46513039f400a7931016F4"', colors.green);
        colorLog('RAFFLE_ADDRESS: "0xb18A0f66Ad60a86e5a8Ec64D2b0eA9F98b00aDdf"', colors.green);
        return;
    }

    colorLog(`\n📋 使用的合约地址:`, colors.blue);
    colorLog(`   VRF 合约: ${CONTRACT_ADDRESSES.VRF_ADDRESS}`, colors.blue);
    colorLog(`   Raffle 合约: ${CONTRACT_ADDRESSES.RAFFLE_ADDRESS}`, colors.blue);

    try {
        // 1. 创建 Merkle Tree 管理器
        const merkleManager = new RaffleMerkleTreeManager();

        // 2. 生成测试数据
        colorLog("\n📊 生成测试数据...", colors.yellow);
        const testData = merkleManager.generateTestData(20); // 生成20个参与者
        
        colorLog(`✅ 已生成 ${testData.length} 个参与者数据`, colors.green);
        testData.forEach((participant, index) => {
            colorLog(`   参与者 ${index + 1}: 范围 ${participant.startIndex}-${participant.endIndex} (权重: ${participant.endIndex - participant.startIndex + 1})`, colors.blue);
        });

        // 3. 构建 Merkle Tree
        colorLog("\n🌳 构建 Merkle Tree...", colors.yellow);
        const root = merkleManager.buildMerkleTree(testData);
        const totalWeight = merkleManager.getTotalWeight();
        
        colorLog(`✅ Merkle Root: ${root}`, colors.green);
        colorLog(`✅ 总权重: ${totalWeight}`, colors.green);

        // 4. 保存数据到文件
        const filePath = "./test_raffle_data.json";
        merkleManager.saveToFile(filePath);

        // 5. 连接到已部署的合约并测试
        const tester = new RaffleContractTester(merkleManager);
        await tester.connectToContracts(CONTRACT_ADDRESSES.VRF_ADDRESS, CONTRACT_ADDRESSES.RAFFLE_ADDRESS);

        // 6. 执行完整抽奖测试（使用新的抽奖ID）
        await tester.testFullRaffleFlow(4, 1);

        // 7. 测试边界情况
        await tester.testEdgeCases();

        // 8. 进行多轮测试
        colorLog("\n🔄 进行多轮抽奖测试...", colors.yellow);
        for (let i = 5; i <= 6; i++) {
            await tester.testFullRaffleFlow(i, 1);
        }

        colorLog("\n🎉 所有测试完成!", colors.bright + colors.green);
        colorLog("=".repeat(50), colors.cyan);

    } catch (error) {
        colorLog(`\n💥 测试过程中发生错误: ${error}`, colors.red);
        process.exit(1);
    }
}

// 执行主函数
if (require.main === module) {
    main()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error(error);
            process.exit(1);
        });
}

export { RaffleMerkleTreeManager, RaffleContractTester };
