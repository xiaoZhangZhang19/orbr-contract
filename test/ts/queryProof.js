#!/usr/bin/env node

const MerkleTreeManager = require('./merkleTreeManager');
const fs = require('fs');

// CLI工具 - 查询默克尔树证明
class ProofQueryTool {
    constructor(merkleTreeFilePath = './merkle_tree.json') {
        this.merkleTreeFilePath = merkleTreeFilePath;
        this.merkleManager = new MerkleTreeManager();
    }

    // 加载默克尔树
    loadMerkleTree() {
        if (!fs.existsSync(this.merkleTreeFilePath)) {
            throw new Error(`Merkle tree file not found: ${this.merkleTreeFilePath}`);
        }
        return this.merkleManager.loadMerkleTreeFromFile(this.merkleTreeFilePath);
    }

    // 根据索引查询证明
    queryByIndex(index) {
        this.loadMerkleTree();
        const proof = this.merkleManager.getProofByIndex(parseInt(index));
        return this.formatProofOutput(proof);
    }

    // 根据identifier查询证明
    queryByIdentifier(identifier) {
        this.loadMerkleTree();
        const proof = this.merkleManager.getProofByIdentifier(identifier);
        return this.formatProofOutput(proof);
    }

    // 验证证明
    verifyProof(leafHash, proofArray, rootHash) {
        this.loadMerkleTree();
        const isValid = this.merkleManager.verifyProof(leafHash, proofArray, rootHash);
        return {
            isValid,
            leafHash,
            proof: proofArray,
            root: rootHash
        };
    }

    // 列出所有叶子节点
    listAllLeaves() {
        this.loadMerkleTree();
        const leaves = this.merkleManager.getAllLeaves();
        return leaves.map(leaf => ({
            index: leaf.index,
            hash: leaf.hash,
            identifier: leaf.originalData.identifier,
            startIndex: leaf.startIndex,
            endIndex: leaf.endIndex
        }));
    }

    // 格式化输出
    formatProofOutput(proofData) {
        return {
            success: true,
            data: {
                leafIndex: proofData.leafIndex,
                leafHash: proofData.leaf,
                proof: proofData.proof,
                originalData: proofData.originalData,
                identifierHash: proofData.identifierHash,
                root: this.merkleManager.getRoot()
            },
            proofString: JSON.stringify(proofData.proof, null, 2),
            summary: {
                identifier: proofData.originalData.identifier,
                range: `${proofData.startIndex}-${proofData.endIndex}`,
                proofLength: proofData.proof.length
            }
        };
    }

    // 显示帮助信息
    showHelp() {
        console.log(`
默克尔树证明查询工具

用法:
  node queryProof.js <command> [参数]

命令:
  list                     - 列出所有叶子节点
  index <索引>             - 根据索引查询证明
  identifier <标识符>      - 根据identifier查询证明
  verify <叶子哈希> <证明数组> <根哈希> - 验证证明
  help                     - 显示此帮助信息

示例:
  node queryProof.js list
  node queryProof.js index 0
  node queryProof.js identifier 0xBDC8B6eb1840215A22fC1134046f595b7D42C2DE
  node queryProof.js verify 0x12d1d82... '["0x1b7f8e0a...", "0xa00c28d5..."]' 0x392680cb...

注意: 证明数组需要用单引号包围的JSON格式
`);
    }
}

// CLI处理
function main() {
    const args = process.argv.slice(2);
    const tool = new ProofQueryTool();

    if (args.length === 0) {
        tool.showHelp();
        return;
    }

    try {
        const command = args[0].toLowerCase();

        switch (command) {
            case 'list':
                const leaves = tool.listAllLeaves();
                console.log('\n=== 所有叶子节点 ===');
                leaves.forEach(leaf => {
                    console.log(`索引 ${leaf.index}: ${leaf.identifier} (${leaf.startIndex}-${leaf.endIndex})`);
                    console.log(`  哈希: ${leaf.hash}`);
                });
                console.log(`\n总计: ${leaves.length} 个叶子节点`);
                break;

            case 'index':
                if (args.length < 2) {
                    console.error('错误: 请提供索引参数');
                    console.log('用法: node queryProof.js index <索引>');
                    return;
                }
                const indexResult = tool.queryByIndex(args[1]);
                console.log('\n=== 按索引查询证明 ===');
                console.log(`索引: ${indexResult.data.leafIndex}`);
                console.log(`标识符: ${indexResult.summary.identifier}`);
                console.log(`范围: ${indexResult.summary.range}`);
                console.log(`叶子哈希: ${indexResult.data.leafHash}`);
                console.log(`默克尔根: ${indexResult.data.root}`);
                console.log(`证明长度: ${indexResult.summary.proofLength}`);
                console.log(`证明:`);
                console.log(indexResult.proofString);
                break;

            case 'identifier':
                if (args.length < 2) {
                    console.error('错误: 请提供identifier参数');
                    console.log('用法: node queryProof.js identifier <标识符>');
                    return;
                }
                const identifierResult = tool.queryByIdentifier(args[1]);
                console.log('\n=== 按标识符查询证明 ===');
                console.log(`索引: ${identifierResult.data.leafIndex}`);
                console.log(`标识符: ${identifierResult.summary.identifier}`);
                console.log(`范围: ${identifierResult.summary.range}`);
                console.log(`叶子哈希: ${identifierResult.data.leafHash}`);
                console.log(`默克尔根: ${identifierResult.data.root}`);
                console.log(`证明长度: ${identifierResult.summary.proofLength}`);
                console.log(`证明:`);
                console.log(identifierResult.proofString);
                break;

            case 'verify':
                if (args.length < 4) {
                    console.error('错误: 请提供叶子哈希、证明数组和根哈希参数');
                    console.log('用法: node queryProof.js verify <叶子哈希> <证明数组> <根哈希>');
                    return;
                }
                const leafHash = args[1];
                const proofArray = JSON.parse(args[2]);
                const rootHash = args[3];
                const verifyResult = tool.verifyProof(leafHash, proofArray, rootHash);
                console.log('\n=== 证明验证结果 ===');
                console.log(`验证结果: ${verifyResult.isValid ? '✅ 有效' : '❌ 无效'}`);
                console.log(`叶子哈希: ${verifyResult.leafHash}`);
                console.log(`根哈希: ${verifyResult.root}`);
                console.log(`证明长度: ${verifyResult.proof.length}`);
                break;

            case 'help':
                tool.showHelp();
                break;

            default:
                console.error(`未知命令: ${command}`);
                tool.showHelp();
        }

    } catch (error) {
        console.error('错误:', error.message);
        console.log('\n使用 "node queryProof.js help" 查看帮助信息');
    }
}

// 如果直接运行此文件，执行CLI
if (require.main === module) {
    main();
}

module.exports = ProofQueryTool; 