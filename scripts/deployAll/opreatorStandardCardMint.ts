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

  const provider = new Provider("https://api.mainnet.abs.xyz");
  const wallet = new Wallet(key, provider);
  console.log("wallet:", wallet.address);
  const deployer = new Deployer(hre, wallet);
  const [owner,owner1] = await hre.ethers.getSigners();


  //StandardCardMint
  var abi = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"ETH_ADDRESS","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"claimFree","inputs":[{"name":"id","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"claimWindows","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"hasClaimed","inputs":[{"name":"account","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintPaid","inputs":[{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint96","internalType":"uint96"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setClaimWindow","inputs":[{"name":"id","type":"uint256","internalType":"uint256"},{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTokens","inputs":[{"name":"tokens","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"tokenMapping","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdrawErc20","inputs":[{"name":"tokenX","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Claimed","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"Purchased","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"error","name":"AlreadyClaimed","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"ClaimNotActive","inputs":[]},{"type":"error","name":"IncorrectPayment","inputs":[]},{"type":"error","name":"InvalidAmount","inputs":[]},{"type":"error","name":"InvalidTime","inputs":[]},{"type":"error","name":"InvalidToken","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}]
  var contract = new ethers.Contract("0x8969bA45F348a5199926e63AE859326692B052E9",abi,owner);

  var list = [
    "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", //USDT
    "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1" //USDC
  ]
  
  // //setToken 
  // var tx = await contract.setTokens(list, true);
  // await tx.wait();

  //验证setToken
  var count = list.length;
  for(var i = 0;i<count;i++){
    var isTokenList = await contract.tokenMapping(list[i]);
    console.log(isTokenList,list[i])
  }

  //mintPaid
  // var tx = await contract.mintPaid(wallet.address,1,1,{value:ethers.parseUnits("0.000000001","ether")});
  // await tx.wait()  

  // //withdraw
  // var tx = await contract.withdraw();
  // await tx.wait()


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });