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

  // 定义合约ABI - mintPaid函数用于付费铸造NFT
  var abi = [
    {
      "type": "function",
      "name": "mintPaid",
      "inputs": [
        {
          "name": "to",              // 接收者地址
          "type": "address",
          "internalType": "address"
        },
        {
          "name": "packId",          // 卡包ID
          "type": "uint256",
          "internalType": "uint256"
        },
        {
          "name": "amount",          // 铸造数量
          "type": "uint256",
          "internalType": "uint256"
        },
        {
          "name": "payToken",        // 支付代币地址
          "type": "address",
          "internalType": "address"
        }
      ],
      "outputs": [],
      "stateMutability": "nonpayable"
    }
  ]

  // 注释掉的代码：直接调用合约函数的示例
  //  var contract = new ethers.Contract("0xf477491c2FB21127E429C51A353A821CE49dC9E0",abi,owner);
  // var txs = await contract.mintPaid("0x03b2349fb8e6D6d13fa399880cE79750721E99D5", 19, 1, "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE");
  // await txs.wait();

  // return;

  // 创建ZKSync主网的Provider实例
  const provider = new Provider("https://api.mainnet.abs.xyz");
  
  // 使用私钥创建钱包实例
  const wallet = new Wallet(process.env.PRIVATE_KEY, provider);
  
  // 设置代付器类型为"General"（通用型代付器）
  const type = "General"; // 使用通用流程的代付器

  // 创建代付器参数对象
  // 代付器地址：0xef1579cd25707a2b5a9c1d4d8493f4a0f743b81d
  const paymasterParams = getPaymasterParams(
    "0x37ab7dC3fc20505bF6404a2912d2884a091ae7b8",  // 代付器合约地址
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

  // 构造mintPaid交易数据
  // mintPaid(address to, uint96 id, uint256 amount, address payToken)
  // 需要计算mintPaid函数的选择器
  const mintPaidSelector = ethers.id("mintPaid(address,uint96,uint256,address)").slice(0, 10);
  
  const to = "0x03b2349fb8e6D6d13fa399880cE79750721E99D5";       // 接收者地址
  const id = 25;                                                    // 卡包ID
  const amount = 1;                                                     // 铸造数量
  const payToken = "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD";        // 支付代币地址（ETH占位符）
  
  // 编码mintPaid函数调用
  const mintPaidData = ethers.concat([
    mintPaidSelector, // mintPaid函数选择器
    ethers.zeroPadValue(to, 32),           // to地址，填充到32字节
    ethers.zeroPadValue(ethers.toBeHex(id), 32),     // packId，填充到32字节
    ethers.zeroPadValue(ethers.toBeHex(amount), 32),     // amount，填充到32字节
    ethers.zeroPadValue(payToken, 32)             // payToken地址，填充到32字节
  ]);

  console.log("=== MintPaid交易信息 ===");
  console.log("目标合约:", "0x3145670404041553E173c19c287286711aa716cf (StandardCardMint)");
  console.log("接收者:", to);
  console.log("卡包ID:", id);
  console.log("铸造数量:", amount);
  console.log("支付代币:", payToken, "(ETH)");
  console.log("函数选择器:", mintPaidSelector);
  console.log("交易数据:", mintPaidData);

  // 发送交易，使用代付器支付gas费
  const tx = await wallet.sendTransaction({
    to: "0x7CD1DBb2E1411CE95CaB1ab049d10282016C4C0c", // 目标地址：StandardCardMint合约地址
    data: mintPaidData, // 交易数据：mintPaid函数调用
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
