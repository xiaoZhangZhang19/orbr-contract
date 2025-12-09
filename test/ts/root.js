const ethers = require("ethers");
const keccak256 = require("keccak256");
const {MerkleTree} = require("merkletreejs");
require("util").inspect.defaultOptions.depth = 10;
const fs = require('fs');

class MerkleTreeManager {
    constructor() {
        this.merkleTree = null;
        this.leaves = [];
        this.data = [];
    }

    // 从JSON数据构建默克尔树
    buildMerkleTree(dataPath) {
        const types = ['bytes32', 'uint256', 'uint256'];
        
        // 读取 JSON 文件
        this.data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        
        // 初始化 AbiCoder
        const abiCoder = new ethers.AbiCoder();
        
        // 存储叶子节点的哈希值
        this.leaves = this.data.map((item, index) => {
            // 对 identifier 进行 keccak256 哈希
            const identifierHash = keccak256(Buffer.from(item.identifier.slice(2), 'hex'));
            
            console.log(`identifierHash ${index}:`, identifierHash.toString("hex"));
            const startIndex = ethers.getBigInt(item.startIndex);
            const endIndex = ethers.getBigInt(item.endIndex);
            
            // 编码数据
            const encodedData = abiCoder.encode(types, [identifierHash, startIndex, endIndex]);
            
            // 计算叶子哈希值
            const leafHash = keccak256(Buffer.from(encodedData.slice(2), 'hex'));
            
            return {
                index: index,
                hash: leafHash,
                originalData: item,
                identifierHash: identifierHash,
                startIndex: startIndex.toString(),
                endIndex: endIndex.toString()
            };
        });
        
        console.log("Total leaves:", this.leaves.length);
        
        // 构建默克尔树
        this.merkleTree = new MerkleTree(
            this.leaves.map(leaf => leaf.hash),
            keccak256,
            {
                hashLeaves: false, // 叶子节点已经被哈希
                sortPairs: true,   // 排序叶子节点以获得确定性输出
                sortLeaves: true,
            }
        );
        
        // 获取默克尔根
        const rootHash = this.merkleTree.getRoot().toString('hex');
        console.log('Merkle Root:', '0x' + rootHash);
        
        return rootHash;
    }

    // 保存默克尔树到文件
    saveMerkleTreeToFile(filePath) {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not built yet. Call buildMerkleTree first.');
        }

        const merkleData = {
            root: '0x' + this.merkleTree.getRoot().toString('hex'),
            leaves: this.leaves.map(leaf => ({
                index: leaf.index,
                hash: '0x' + leaf.hash.toString('hex'),
                originalData: leaf.originalData,
                identifierHash: '0x' + leaf.identifierHash.toString('hex'),
                startIndex: leaf.startIndex,
                endIndex: leaf.endIndex
            })),
            tree: this.merkleTree.getLayersFlat().map(layer => '0x' + layer.toString('hex')),
            timestamp: new Date().toISOString()
        };

        fs.writeFileSync(filePath, JSON.stringify(merkleData, null, 2));
        console.log(`Merkle tree saved to ${filePath}`);
        return merkleData;
    }

    // 从文件加载默克尔树
    loadMerkleTreeFromFile(filePath) {
        if (!fs.existsSync(filePath)) {
            throw new Error(`File ${filePath} does not exist`);
        }

        const merkleData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // 重建叶子节点
        this.leaves = merkleData.leaves.map(leaf => ({
            index: leaf.index,
            hash: Buffer.from(leaf.hash.slice(2), 'hex'),
            originalData: leaf.originalData,
            identifierHash: Buffer.from(leaf.identifierHash.slice(2), 'hex'),
            startIndex: leaf.startIndex,
            endIndex: leaf.endIndex
        }));

        // 重建默克尔树
        this.merkleTree = new MerkleTree(
            this.leaves.map(leaf => leaf.hash),
            keccak256,
            {
                hashLeaves: false,
                sortPairs: true,
                sortLeaves: true,
            }
        );

        console.log(`Merkle tree loaded from ${filePath}`);
        console.log('Loaded Root:', merkleData.root);
        return merkleData;
    }

    // 根据索引查询叶子节点的证明
    getProofByIndex(leafIndex) {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not loaded. Call buildMerkleTree or loadMerkleTreeFromFile first.');
        }

        if (leafIndex < 0 || leafIndex >= this.leaves.length) {
            throw new Error(`Invalid leaf index. Must be between 0 and ${this.leaves.length - 1}`);
        }

        const leaf = this.leaves[leafIndex];
        const proof = this.merkleTree.getProof(leaf.hash).map(x => '0x' + x.data.toString('hex'));
        
        return {
            leafIndex: leafIndex,
            leaf: '0x' + leaf.hash.toString('hex'),
            proof: proof,
            originalData: leaf.originalData,
            identifierHash: '0x' + leaf.identifierHash.toString('hex'),
            startIndex: leaf.startIndex,
            endIndex: leaf.endIndex
        };
    }

    // 根据identifier查询叶子节点的证明
    getProofByIdentifier(identifier) {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not loaded. Call buildMerkleTree or loadMerkleTreeFromFile first.');
        }

        const leafIndex = this.leaves.findIndex(leaf => 
            leaf.originalData.identifier.toLowerCase() === identifier.toLowerCase()
        );

        if (leafIndex === -1) {
            throw new Error(`Identifier ${identifier} not found in merkle tree`);
        }

        return this.getProofByIndex(leafIndex);
    }

    // 验证证明
    verifyProof(leafHash, proof, root) {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not loaded. Call buildMerkleTree or loadMerkleTreeFromFile first.');
        }

        const leafBuffer = Buffer.from(leafHash.slice(2), 'hex');
        const proofBuffers = proof.map(p => ({ data: Buffer.from(p.slice(2), 'hex') }));
        const rootBuffer = Buffer.from(root.slice(2), 'hex');

        return this.merkleTree.verify(proofBuffers, leafBuffer, rootBuffer);
    }

    // 获取默克尔根
    getRoot() {
        if (!this.merkleTree) {
            throw new Error('Merkle tree not loaded. Call buildMerkleTree or loadMerkleTreeFromFile first.');
        }
        return '0x' + this.merkleTree.getRoot().toString('hex');
    }

    // 获取所有叶子节点信息
    getAllLeaves() {
        return this.leaves.map(leaf => ({
            index: leaf.index,
            hash: '0x' + leaf.hash.toString('hex'),
            originalData: leaf.originalData,
            identifierHash: '0x' + leaf.identifierHash.toString('hex'),
            startIndex: leaf.startIndex,
            endIndex: leaf.endIndex
        }));
    }
}

describe("rootTest", function () {
    describe("rootTest", function () {
        it("rootTest", async function () {
            const merkleManager = new MerkleTreeManager();
            
            // 构建默克尔树
            const rootHash = merkleManager.buildMerkleTree('./test/ts/1.json');
            
            // 保存默克尔树到文件
            const merkleData = merkleManager.saveMerkleTreeToFile('./test/ts/merkle_tree.json');
            
            // 验证所有叶子节点
            const leaves = merkleManager.getAllLeaves();
            leaves.forEach((leaf, index) => {
                const proofData = merkleManager.getProofByIndex(index);
                console.log(`Proof for leaf ${index}:`, proofData.proof);
                
                // 验证证明
                const isValid = merkleManager.verifyProof(
                    proofData.leaf,
                    proofData.proof,
                    merkleManager.getRoot()
                );
                console.log(`Is Valid for leaf ${index}:`, isValid);
            });
        });

        it("should load merkle tree and query proofs", async function () {
            const merkleManager = new MerkleTreeManager();
            
            // 从文件加载默克尔树
            const merkleData = merkleManager.loadMerkleTreeFromFile('./test/ts/merkle_tree.json');
            
            // 根据索引查询证明
            const proofByIndex = merkleManager.getProofByIndex(0);
            console.log('Proof by index 0:', proofByIndex);
            
            // 根据identifier查询证明（假设第一个数据项的identifier）
            const firstLeaf = merkleManager.getAllLeaves()[0];
            if (firstLeaf && firstLeaf.originalData.identifier) {
                const proofByIdentifier = merkleManager.getProofByIdentifier(firstLeaf.originalData.identifier);
                console.log('Proof by identifier:', proofByIdentifier);
            }
        });
    });
});
