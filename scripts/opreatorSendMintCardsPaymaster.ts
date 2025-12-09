import { ethers, zkUpgrades } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
import { signTypedData, SignTypedDataVersion } from "@metamask/eth-sig-util";
// import { Provider, Wallet } from "zksync-ethers"; // 备用导入方式
import { getApprovalBasedPaymasterInput, getGeneralPaymasterInput, getPaymasterParams } from "zksync-ethers/build/paymaster-utils";

dotenv.config();
const hre = require("hardhat");

async function main() {
  console.log(`Running deploy script... 👨‍🍳`);
  
  // 从环境变量获取私钥
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }

  // 注释掉的代码：之前使用主网Provider的配置
  //   const provider = new Provider("https://api.mainnet.abs.xyz"); // zkSync 主网
  //   const wallet = new Wallet(key, provider);
  //   console.log("wallet:", wallet.address);
  //   const deployer = new Deployer(hre, wallet);
  
  // 获取Hardhat配置的签名者
  const [owner,owner1] = await hre.ethers.getSigners();

  // 定义合约ABI - mintCards函数用于随机卡片铸造
  var abi = [
    {
      "type": "function",
      "name": "mintCards",
      "inputs": [
        {
          "name": "cardId",            // 卡片ID
          "type": "uint8",
          "internalType": "uint8"
        },
        {
          "name": "amount",            // 铸造数量
          "type": "uint256",
          "internalType": "uint256"
        },
        {
          "name": "to",                // 接收者地址
          "type": "address",
          "internalType": "address"
        },
        {
          "name": "payToken",          // 支付代币地址
          "type": "address",
          "internalType": "address"
        }
      ],
      "outputs": [],
      "stateMutability": "payable"
    }
  ]

  // 注释掉的代码：直接调用合约函数的示例
  //  var contract = new ethers.Contract("0x699B240eF088B4A718e1E184bc93CA723C116ac9",abi,owner);
  // var txs = await contract.mintCards(7, 1, "0x03b2349fb8e6D6d13fa399880cE79750721E99D5", "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD");
  // await txs.wait();

  // return;

  // 创建ZKSync主网的Provider实例
  const provider = new Provider("https://api.mainnet.abs.xyz");
  
  // 使用私钥创建钱包实例
  const wallet = new Wallet(process.env.PRIVATE_KEY, provider);
  
  // 设置代付器类型为"General"（通用型代付器）
  const type = "General"; // 使用通用流程的代付器

  // 创建代付器参数对象
  // 代付器地址：使用部署完成后的AGWMintPaymaster地址
  const paymasterParams = getPaymasterParams(
    "0x37ab7dC3fc20505bF6404a2912d2884a091ae7b8",  // 代付器合约地址（新部署的AGWMintPaymaster）
    {
      type,  // 代付器类型
      innerInput: getGeneralPaymasterInput({
        type,
        // 传递给代付器的额外信息（十六进制编码）
        // 这里是一个签名数据，用于验证代付授权
        innerInput: "0x577315eb5c39a0b439c07ae14da1dc9815d2e43f3288fbf1c1b074cb326f595e21531707ddf23e7684c83e7e2c2b8be643cefdf998bdc80397ad14045c933bc81c", 
      })
    }
  );
  
  // 打印代付器参数，用于调试
  console.log(paymasterParams)

  // 构造mintCards交易数据
  // mintCards(uint8 cardId, uint256 amount, address to, address payToken)
  // 需要计算mintCards函数的选择器
  const mintCardsSelector = ethers.id("mintCards(uint8,uint256,address,address)").slice(0, 10);
  
  const cardId = 9;                                                     // 卡片ID
  const amount = 1;                                                     // 铸造数量
  const to = "0x03b2349fb8e6D6d13fa399880cE79750721E99D5";              // 接收者地址
  const payToken = "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD";        // 支付代币地址（USDT）
  
  // 编码mintCards函数调用
  const mintCardsData = ethers.concat([
    mintCardsSelector, // mintCards函数选择器
    ethers.zeroPadValue(ethers.toBeHex(cardId), 32),     // cardId，填充到32字节
    ethers.zeroPadValue(ethers.toBeHex(amount), 32),     // amount，填充到32字节
    ethers.zeroPadValue(to, 32),                         // to地址，填充到32字节
    ethers.zeroPadValue(payToken, 32)                    // payToken地址，填充到32字节
  ]);

  console.log("=== MintCards交易信息 ===");
  console.log("目标合约:", "0x699B240eF088B4A718e1E184bc93CA723C116ac9 (RandomCardMint)");
  console.log("卡片ID:", cardId);
  console.log("铸造数量:", amount);
  console.log("接收者:", to);
  console.log("支付代币:", payToken, "(USDT)");
  console.log("函数选择器:", mintCardsSelector);
  console.log("交易数据:", mintCardsData);

  // 发送交易，使用代付器支付gas费
  const tx = await wallet.sendTransaction({
    to: "0x860D1ACEa082c4B71133ECFF85c77c44fdD9fde5", // 目标地址：RandomCardMint合约地址
    data: mintCardsData, // 交易数据：mintCards函数调用
    customData: {
      paymasterParams, // 重要：在customData中提供代付器参数
    }
  })

  // 等待交易确认并获取结果
  const res = await tx.wait();
  console.log("Transaction completed:", res);

}

// 执行主函数并处理错误
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
