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
  console.log(`Running ETH transfer with paymaster script... 💰`);
  
  // 从环境变量获取私钥
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }

  // 获取Hardhat配置的签名者（用于调试）
  const [owner, owner1] = await hre.ethers.getSigners();
  console.log(`📋 当前钱包地址: ${owner.address}`);

  // 创建ZKSync主网的Provider实例
  const provider = new Provider("https://api.mainnet.abs.xyz");
  
  // 使用私钥创建钱包实例
  const wallet = new Wallet(process.env.PRIVATE_KEY, provider);
  console.log(`💼 钱包地址: ${wallet.address}`);

  // 检查钱包余额
  const balance = await wallet.getBalance();
  console.log(`💰 钱包ETH余额: ${ethers.formatEther(balance)} ETH`);

  // 转账参数配置
  const recipientAddress = "0x50E78f65D325E913A3f0D1d0d0c8D7Bf7cf83e4E"; // 接收地址
  const transferAmount = ethers.parseEther("0.00001"); // 转账0.00001 ETH
  
  console.log(`\n=== ETH转账信息 ===`);
  console.log(`发送方: ${wallet.address}`);
  console.log(`接收方: ${recipientAddress}`);
  console.log(`转账数量: ${ethers.formatEther(transferAmount)} ETH`);

  // 检查接收方当前余额
  const recipientBalanceBefore = await provider.getBalance(recipientAddress);
  console.log(`接收方转账前余额: ${ethers.formatEther(recipientBalanceBefore)} ETH`);

  // 设置代付器类型为"General"（通用型代付器）
  const type = "General"; // 使用通用流程的代付器

  // 创建代付器参数对象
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
  console.log(`\n=== 代付器参数 ===`);
  console.log("代付器地址:", "0x066A00F3E2DEd1C51c3338dA0De806551F3BEbf9");
  console.log("代付器类型:", type);
  console.log("代付器参数:", paymasterParams);

  try {
    // 发送ETH转账交易，使用代付器支付gas费
    console.log(`\n🚀 开始发送ETH转账交易...`);
    
    const tx = await wallet.sendTransaction({
      data: "0x",
      to: recipientAddress, // 目标地址：接收ETH的地址
    //   value: transferAmount, // 转账金额
      customData: {
        paymasterParams, // 重要：在customData中提供代付器参数
      }
    });

    console.log(`📝 交易已提交，交易哈希: ${tx.hash}`);
    console.log(`⏳ 等待交易确认...`);

    // 等待交易确认并获取结果
    const receipt = await tx.wait();
    
    console.log(`\n✅ 交易确认成功！`);
    console.log(`📋 交易详情:`);
    console.log(`  交易哈希: ${receipt.hash}`);
    console.log(`  区块号: ${receipt.blockNumber}`);
    console.log(`  Gas使用量: ${receipt.gasUsed}`);
    console.log(`  交易状态: ${receipt.status === 1 ? '成功' : '失败'}`);

    // 检查转账后的余额
    const senderBalanceAfter = await wallet.getBalance();
    const recipientBalanceAfter = await provider.getBalance(recipientAddress);
    
    console.log(`\n=== 转账后余额 ===`);
    console.log(`发送方余额: ${ethers.formatEther(senderBalanceAfter)} ETH`);
    console.log(`接收方余额: ${ethers.formatEther(recipientBalanceAfter)} ETH`);
    console.log(`接收方收到: ${ethers.formatEther(recipientBalanceAfter - recipientBalanceBefore)} ETH`);

    // 计算实际花费的ETH（不包括gas费，因为gas费由代付器支付）
    const actualTransferred = recipientBalanceAfter - recipientBalanceBefore;
    if (actualTransferred.toString() === transferAmount.toString()) {
      console.log(`✅ 转账验证成功：实际转账金额与预期一致`);
    } else {
      console.log(`⚠️ 转账验证异常：实际转账 ${ethers.formatEther(actualTransferred)} ETH，预期 ${ethers.formatEther(transferAmount)} ETH`);
    }

    console.log(`\n🎉 ETH转账完成！Gas费由代付器承担。`);

  } catch (error: any) {
    console.error(`\n❌ ETH转账失败:`);
    console.error(`错误信息: ${error.message}`);
    
    if (error.code) {
      console.error(`错误代码: ${error.code}`);
    }
    
    if (error.transaction) {
      console.error(`失败的交易信息:`, error.transaction);
    }
  }
}

// 执行主函数并处理错误
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
