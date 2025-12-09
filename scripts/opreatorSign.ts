import { ethers, zkUpgrades } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
import { signTypedData, SignTypedDataVersion } from "@metamask/eth-sig-util";

dotenv.config();
const hre = require("hardhat");
async function main() {
  console.log(`Running deploy script... 👨‍🍳`);
  
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }

  const provider = new Provider("https://api.mainnet.abs.xyz"); // zkSync 测试网
  const wallet = new Wallet(key, provider);
  console.log("wallet:", wallet.address);
  const deployer = new Deployer(hre, wallet);
const [owner,owner1] = await hre.ethers.getSigners();


async function signAddressDemo() {
    // EIP712类型定义
    const typedData: any = {
        types: {
            EIP712Domain: [
                { name: 'name', type: 'string' },
                { name: 'version', type: 'string' },
                { name: 'chainId', type: 'uint256' },
                { name: 'verifyingContract', type: 'address' }
            ],
            AddressMessage: [
                { name: 'from', type: 'address' }
            ]
        },
        domain: {
            name: 'AGWMintPaymaster',
            version: '1',
            chainId: 2741, 
            verifyingContract: '0x37ab7dC3fc20505bF6404a2912d2884a091ae7b8' // 你的合约地址
        },
        primaryType: 'AddressMessage',
        message: {
            from: '0x03b2349fb8e6D6d13fa399880cE79750721E99D5' // 目标地址
        }
    };

    // 私钥 (示例用，实际使用时要保密)
    const privateKeyHex = Buffer.from("xxx", 'hex');

    // 进行EIP712签名
    const signature = signTypedData({
        privateKey: privateKeyHex, 
        data: typedData, 
        version: SignTypedDataVersion.V4
    });

    console.log("完整签名:", signature);

    // 解析签名为 r, s, v 格式
    const r = '0x' + signature.substring(2).substring(0, 64);
    const s = '0x' + signature.substring(2).substring(64, 128);
    const v = '0x' + signature.substring(2).substring(128, 130);

    console.log("签名参数:");
    console.log("r:", r);
    console.log("s:", s);
    console.log("v:", v);

    // 返回签名数据，用于合约调用
    return {
        recipient: typedData.message.recipient,
        signature: {
            v: parseInt(v, 16),
            r: r,
            s: s
        },
        fullSignature: signature
    };
}


await signAddressDemo();


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });