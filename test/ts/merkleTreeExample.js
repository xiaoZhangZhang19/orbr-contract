const MerkleTreeManager = require('./merkleTreeManager');

// 使用示例
async function example() {
    console.log('=== Merkle Tree Manager Example ===\n');

    try {
        // 1. 创建MerkleTreeManager实例
        const merkleManager = new MerkleTreeManager();
        
        // 2. 从JSON文件构建默克尔树
        console.log('1. Building Merkle Tree from JSON...');
        const rootHash = merkleManager.buildMerkleTree('./1.json');
        console.log(`Root Hash: ${rootHash}\n`);
        
        // 3. 保存默克尔树到文件
        console.log('2. Saving Merkle Tree to file...');
        const savedData = merkleManager.saveMerkleTreeToFile('./merkle_tree.json');
        console.log(`Saved ${savedData.leaves.length} leaves to file\n`);
        
        // 4. 根据索引查询证明
        console.log('3. Getting proof by index...');
        const proofByIndex = merkleManager.getProofByIndex(0);
        console.log('Proof for index 0:', {
            leafIndex: proofByIndex.leafIndex,
            leaf: proofByIndex.leaf,
            proof: proofByIndex.proof,
            originalData: proofByIndex.originalData
        });
        console.log('\n');
        
        // 5. 验证证明
        console.log('4. Verifying proof...');
        const isValid = merkleManager.verifyProof(
            proofByIndex.leaf,
            proofByIndex.proof,
            merkleManager.getRoot()
        );
        console.log(`Proof is valid: ${isValid}\n`);
        
        // 6. 从文件加载默克尔树（演示持久化）
        console.log('5. Loading Merkle Tree from file...');
        const newMerkleManager = new MerkleTreeManager();
        const loadedData = newMerkleManager.loadMerkleTreeFromFile('./merkle_tree.json');
        console.log(`Loaded tree with root: ${loadedData.root}\n`);
        
        // 7. 根据identifier查询证明
        const allLeaves = newMerkleManager.getAllLeaves();
        if (allLeaves.length > 0) {
            console.log('6. Getting proof by identifier...');
            const firstIdentifier = allLeaves[0].originalData.identifier;
            const proofByIdentifier = newMerkleManager.getProofByIdentifier(firstIdentifier);
            console.log(`Proof for identifier ${firstIdentifier}:`, {
                leafIndex: proofByIdentifier.leafIndex,
                leaf: proofByIdentifier.leaf,
                proof: proofByIdentifier.proof
            });
            console.log('\n');
        }
        
        // 8. 查找满足条件的叶子节点
        console.log('7. Finding leaves by conditions...');
        const foundLeaves = newMerkleManager.findLeaves({
            // 可以根据你的数据结构添加条件
            // 例如: startIndex: "0"
        });
        console.log(`Found ${foundLeaves.length} leaves matching conditions\n`);
        
        // 9. 获取所有叶子节点信息
        console.log('8. All leaves summary:');
        console.log(`Total leaves: ${allLeaves.length}`);
        allLeaves.slice(0, 3).forEach((leaf, index) => {
            console.log(`Leaf ${index}: ${leaf.hash} (identifier: ${leaf.originalData.identifier})`);
        });
        if (allLeaves.length > 3) {
            console.log(`... and ${allLeaves.length - 3} more`);
        }
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// 查询特定证明的函数
function getProofForSpecificLeaf(identifier) {
    try {
        const merkleManager = new MerkleTreeManager();
        merkleManager.loadMerkleTreeFromFile('./merkle_tree.json');
        
        const proof = merkleManager.getProofByIdentifier(identifier);
        console.log(`Proof for ${identifier}:`, proof);
        return proof;
    } catch (error) {
        console.error(`Error getting proof for ${identifier}:`, error.message);
        return null;
    }
}

// 验证外部证明的函数
function verifyExternalProof(leafHash, proof, root) {
    try {
        const merkleManager = new MerkleTreeManager();
        merkleManager.loadMerkleTreeFromFile('./merkle_tree.json');
        
        const isValid = merkleManager.verifyProof(leafHash, proof, root);
        console.log(`External proof verification: ${isValid}`);
        return isValid;
    } catch (error) {
        console.error('Error verifying external proof:', error.message);
        return false;
    }
}

// 如果直接运行此文件，执行示例
if (require.main === module) {
    example();
}

module.exports = {
    example,
    getProofForSpecificLeaf,
    verifyExternalProof
}; 