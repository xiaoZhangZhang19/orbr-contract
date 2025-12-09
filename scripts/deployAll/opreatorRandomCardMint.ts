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

  //RandomCardMint
  var abi = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_vrf","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"ETH_ADDRESS","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"_cards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}],"stateMutability":"view"},{"type":"function","name":"_claimWindows","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"getActiveTimes","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"startTime","type":"uint256","internalType":"uint256"},{"name":"endTime","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[{"name":"startIndex","type":"uint256","internalType":"uint256"},{"name":"searchSize","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"isActive","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintAmountMax","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"mintCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCardTo","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"randomNumberCallback","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"},{"name":"randomNumber","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"card","type":"tuple","internalType":"struct Card","components":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}]},{"name":"window","type":"tuple","internalType":"struct ClaimWindow","components":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}]}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setMintAmountMax","inputs":[{"name":"amount","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTokens","inputs":[{"name":"tokens","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"tokenMapping","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"vrf","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IVRFSystem"}],"stateMutability":"view"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdrawErc20","inputs":[{"name":"tokenX","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"CardMintFulfilled","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"tokenType","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"CardMintRequested","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"to","type":"address","indexed":true,"internalType":"address"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AlreadyFulfilled","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"CardNotActive","inputs":[]},{"type":"error","name":"CardNotSet","inputs":[]},{"type":"error","name":"ExceededMaximumNumber","inputs":[]},{"type":"error","name":"IncorrectPayment","inputs":[]},{"type":"error","name":"IndexOutOfBounds","inputs":[]},{"type":"error","name":"InvalidToken","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"OnlyVrf","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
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

// var tx = await contract.mintCards(1,1,owner.address,{value:ethers.parseUnits("0.000000001","ether")})
// await tx.wait()

// var tx = await contract.withdraw();
// await tx.wait()

}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });