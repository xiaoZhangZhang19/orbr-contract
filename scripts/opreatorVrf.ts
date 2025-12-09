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
function sleep(ms:any) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

  //Vrf
  var abi = [{"type":"constructor","inputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"_pendingRequests","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"fulfillRandomRequest","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"fulfillRandomRequests","inputs":[{"name":"count","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"requestRandomNumberWithTraceId","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"nonpayable"},{"type":"error","name":"AlreadyFulfilled","inputs":[]}]
  var contract = new ethers.Contract("0x92ec9Ba78914faa2CD46513039f400a7931016F4",abi,owner);

    while(true){
      await sleep(2000);
      try {
        var data =  await contract._pendingRequests(0);
        var tx = await contract.fulfillRandomRequests(1);
        await tx.wait()
        console.log("成功触发一次");
        await sleep(2000);
      } catch (error) {
        
      }

    }

//  var tx =  await contract.fulfillRandomRequests(1);
//  await tx.wait();
//  var tx = await contract.grantRoles(wallet.address,role)
//  await tx.wait()
  //  var tx = await contract.requestDrawing("0x392680cbdd1773bf3f09117ef0f01f1109522d2d4fa24d792eb6960c4c33d011",30);
  //  await tx.wait();





}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });