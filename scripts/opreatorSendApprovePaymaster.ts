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

  // 定义合约ABI - setList函数用于设置地址列表的权限
  var abi = [
    {
      "type": "function",
      "name": "setList",
      "inputs": [
        {
          "name": "addrs",          // 地址数组参数
          "type": "address[]",
          "internalType": "address[]"
        },
        {
          "name": "bools",          // 布尔值参数，表示启用或禁用
          "type": "bool",
          "internalType": "bool"
        }
      ],
      "outputs": [],
      "stateMutability": "nonpayable"
    }
  ]

  // 注释掉的代码：直接调用合约函数的示例
  //  var contract = new ethers.Contract("0xf477491c2FB21127E429C51A353A821CE49dC9E0",abi,owner);
  // var txs = await contract.setList(["0x03b2349fb8e6D6d13fa399880cE79750721E99D5"],true);
  // await txs.wait();

  // return;

  // 创建ZKSync主网的Provider实例
  const provider = new Provider("https://api.mainnet.abs.xyz");
  
  // 使用私钥创建钱包实例
  const wallet = new Wallet(process.env.PRIVATE_KEY, provider);
  
  // 设置代付器类型为"General"（通用型代付器）
  const type = "General"; // 使用通用流程的代付器

  // 创建代付器参数对象
  // 代付器地址：0xcD98460B5DFC3A59FB9AEa2cb8B06732Ad651C64
  const paymasterParams = getPaymasterParams(
    "0x066A00F3E2DEd1C51c3338dA0De806551F3BEbf9",  // 代付器合约地址
    {
      type,  // 代付器类型
      innerInput: getGeneralPaymasterInput({
        type,
        // 传递给代付器的额外信息（十六进制编码）
        // 这里是一个签名数据，用于验证代付授权
        innerInput: "0xaa1cfb0dd08c76b37a155962dddbd2ca65eae3dee35817849e4df46c927823562ec36fbadcd6f29ce9e778fd43bd21c2579c396f326bc5f81bf4b7d083aa4fd31b", 
      })
    }
  );
  
  // 打印代付器参数，用于调试
  console.log(paymasterParams)

  // 构造approve交易数据
  // approve(address spender, uint256 amount)
  // 函数选择器：0x095ea7b3
  const spenderAddress = "0x50E78f65D325E913A3f0D1d0d0c8D7Bf7cf83e4E"; // StandardCardMint合约地址
  const approveAmount = ethers.parseUnits("1", 6); // 授权1000 USDT (6位小数)
  
  // 编码approve函数调用
  const approveData = ethers.concat([
    "0x095ea7b3", // approve函数选择器
    ethers.zeroPadValue(spenderAddress, 32), // spender地址，填充到32字节
    ethers.zeroPadValue(ethers.toBeHex(approveAmount), 32) // amount，填充到32字节
  ]);

  console.log("=== Approve交易信息 ===");
  console.log("目标代币:", "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD (USDT)");
  console.log("授权给:", spenderAddress, "(StandardCardMint)");
  console.log("授权数量:", ethers.formatUnits(approveAmount, 6), "USDT");
  console.log("交易数据:", approveData);

  // 发送交易，使用代付器支付gas费
  const tx = await wallet.sendTransaction({
    to: "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", // 目标地址：USDT合约地址
    data: approveData, // 交易数据：approve函数调用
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