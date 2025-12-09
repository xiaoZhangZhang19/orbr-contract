/**
 * 更新 Paymaster 白名单的脚本
 */

import { ethers } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("📝 更新 Paymaster 白名单...");
  
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("请在.env文件中设置PRIVATE_KEY");
  }

  const provider = new Provider("https://api.mainnet.abs.xyz");
  const wallet = new Wallet(key, provider);
  
  console.log("操作者地址:", wallet.address);
  
  // Paymaster合约
  const paymasterAddress = "0x37ab7dC3fc20505bF6404a2912d2884a091ae7b8";
  const paymasterAbi = [
    "function setList(address[] memory addrs, bool bools) external",
    "function toList(address) view returns (bool)",
    "function owner() view returns (address)"
  ];
  
  const paymaster = new ethers.Contract(paymasterAddress, paymasterAbi, wallet);
  
  // 检查是否是owner
  try {
    const owner = await paymaster.owner();
    console.log("合约Owner:", owner);
    console.log("当前操作者:", wallet.address);
    
    if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
      throw new Error("❌ 您不是合约的owner，无法修改白名单");
    }
  } catch (error) {
    console.error("检查owner失败:", error);
    return;
  }
  
  // 要添加到白名单的地址
  const addressesToAdd = [
    "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", // USDT
    "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1", // USDC
    "0x7CD1DBb2E1411CE95CaB1ab049d10282016C4C0c", // StandardCardMint
    "0x860D1ACEa082c4B71133ECFF85c77c44fdD9fde5"  // RandomCardMint
  ];
  
  console.log("\n=== 要添加的地址 ===");
  addressesToAdd.forEach((addr, index) => {
    const labels = ["USDT", "USDC", "StandardCardMint", "RandomCardMint"];
    console.log(`${labels[index]}: ${addr}`);
  });
  
  try {
    console.log("\n📤 发送白名单更新交易...");
    const tx = await paymaster.setList(addressesToAdd, true);
    console.log("交易哈希:", tx.hash);
    
    console.log("⏳ 等待交易确认...");
    const receipt = await tx.wait();
    
    console.log("✅ 交易成功!");
    console.log("区块号:", receipt.blockNumber);
    console.log("Gas使用:", receipt.gasUsed.toString());
    
    // 验证更新结果
    console.log("\n=== 验证白名单更新 ===");
    for (let i = 0; i < addressesToAdd.length; i++) {
      const addr = addressesToAdd[i];
      const isInList = await paymaster.toList(addr);
      const labels = ["USDT", "USDC", "StandardCardMint", "RandomCardMint"];
      console.log(`${labels[i]}: ${isInList ? "✅" : "❌"}`);
    }
    
  } catch (error: any) {
    console.error("❌ 更新白名单失败:");
    console.error(error.message);
    
    if (error.message.includes("Ownable")) {
      console.error("💡 请确认您是合约的owner");
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 