import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const provider = new ethers.JsonRpcProvider("https://api.mainnet.abs.xyz");
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);

  // 设置目标合约地址
  const targetContract = "0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e";
  
  // 定义要设置的代币地址
  const tokens = [
    "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", // USDT
    "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1", // USDC
    "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE"  // ETH
  ];
  const isEnabled = true;

  // 使用 ethers 编码函数调用
  const contractInterface = new ethers.Interface([
    "function setTokens(address[] tokens, bool bools) external"
  ]);
  
  const calldata = contractInterface.encodeFunctionData("setTokens", [tokens, isEnabled]);
  
  console.log("编码的 calldata:", calldata);

  try {
    // 首先估算 gas
    const estimatedGas = await provider.estimateGas({
      to: targetContract,
      data: calldata,
      from: wallet.address
    });
    
    console.log("估算的 gas:", estimatedGas.toString());

    // 构造交易
    const tx = await wallet.sendTransaction({
      to: targetContract,
      data: calldata,
      gasLimit: estimatedGas * 120n / 100n, // 增加20%的余量
    });

    console.log("发送成功，交易哈希:", tx.hash);

    // 等待确认
    const receipt = await tx.wait();
    if (receipt) {
      console.log("交易确认成功 block:", receipt.blockNumber);
    } else {
      console.log("交易收据为空");
    }
  } catch (error) {
    console.error("交易失败:", error);
  }
}

main().catch(console.error);
