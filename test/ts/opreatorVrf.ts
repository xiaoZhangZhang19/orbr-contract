import { zkUpgrades } from "hardhat";
const { Provider, Wallet, Contract } = require("zksync-ethers");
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

  // 使用本地ZKsync节点
  const provider = new Provider("http://localhost:8545"); // 本地anvil-zksync
  const wallet = new Wallet(key, provider);
  console.log("wallet:", wallet.address);
  
  // 如果需要部署器，使用zksync-ethers的wallet
  const deployer = new Deployer(hre, wallet);

  function sleep(ms: any) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 使用zksync-ethers创建VRF合约实例
  var abi = [{"type":"constructor","inputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"_pendingRequests","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"_requestId","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"fulfillRandomRequest","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"fulfillRandomRequests","inputs":[{"name":"count","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"pendingRequestsLength","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"requestRandomNumberWithTraceId","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"nonpayable"},{"type":"error","name":"AlreadyFulfilled","inputs":[]}]
  // 使用zksync-ethers的Contract类，连接到wallet
  var contract = new Contract("0x588758d8a0Ad1162A6294f3C274753137E664aE0", abi, wallet);

  console.log("Starting VRF fulfillment loop...");
  
  while(true) {
    await sleep(2000);
    try {
      console.log("Checking pending requests...");
      var data = await contract.pendingRequestsLength();
      console.log(data.toString()|0 );
      if((data.toString()| 0) > 0){
      console.log("Fulfilling random requests...");
      var tx = await contract.fulfillRandomRequests(1);
      console.log("Fulfill tx hash:", tx.hash);
      await tx.wait();
      console.log("成功触发一次");
      await sleep(2000);
      }


      
    } catch (error: any) {
     console.log(error);
    }
  }

  // 备用的手动触发代码（注释掉）
  // var tx = await contract.fulfillRandomRequests(1);
  // await tx.wait();
  // var tx = await contract.grantRoles(wallet.address,role)
  // await tx.wait()
  // var tx = await contract.requestDrawing("0x392680cbdd1773bf3f09117ef0f01f1109522d2d4fa24d792eb6960c4c33d011",30);
  // await tx.wait();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });