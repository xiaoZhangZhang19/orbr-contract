import { ethers, zkUpgrades } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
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


 //StandardCardMint
var abi = [{"type":"function","name":"getBlockTime","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"}]
 var contract = new ethers.Contract("0xcc873bEb9bE09ae9A33a4aFE3DC4884538d61BEc",abi,owner);

var  time  = await contract.getBlockTime();
console.log(time);
const date = new Date(Number(time) * 1000);

// 获取 UTC 时间字符串
const utcString = date.toUTCString();

console.log(utcString); // 输出 UTC 时间字符串
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });