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

  //Raffle
  var abi = [{"type":"constructor","inputs":[{"name":"_vrf","type":"address","internalType":"address"},{"name":"owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"REQUEST_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"grantRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"hasAllRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"hasAnyRole","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"lastRaffleId","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"proveWinner","inputs":[{"name":"raffleId","type":"uint256","internalType":"uint256"},{"name":"startIndex","type":"uint256","internalType":"uint256"},{"name":"endIndex","type":"uint256","internalType":"uint256"},{"name":"identifier","type":"bytes32","internalType":"bytes32"},{"name":"proof","type":"bytes32[]","internalType":"bytes32[]"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"raffleData","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"root","type":"bytes32","internalType":"bytes32"},{"name":"totalWeight","type":"uint256","internalType":"uint256"},{"name":"winningNumber","type":"uint256","internalType":"uint256"},{"name":"fulfilled","type":"bool","internalType":"bool"},{"name":"winnerIdentifier","type":"bytes32","internalType":"bytes32"}],"stateMutability":"view"},{"type":"function","name":"raffleIdByRequestId","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"raffleId","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"randomNumberCallback","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"},{"name":"randomNumber","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"renounceRoles","inputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestDrawing","inputs":[{"name":"root","type":"bytes32","internalType":"bytes32"},{"name":"totalWeight","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"revokeRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"rolesOf","inputs":[{"name":"user","type":"address","internalType":"address"}],"outputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"vrf","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IVRFSystem"}],"stateMutability":"view"},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"RolesUpdated","inputs":[{"name":"user","type":"address","indexed":true,"internalType":"address"},{"name":"roles","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"WinnerProven","inputs":[{"name":"raffleId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"indentifier","type":"bytes32","indexed":true,"internalType":"bytes32"},{"name":"winningNumber","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"startIndex","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"endIndex","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"error","name":"AlreadyFulfilled","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"AlreadyWon","inputs":[]},{"type":"error","name":"InvalidProof","inputs":[]},{"type":"error","name":"InvalidRequestId","inputs":[]},{"type":"error","name":"InvalidWinner","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"NotFulfilled","inputs":[]},{"type":"error","name":"OnlyVrf","inputs":[]},{"type":"error","name":"TotalWeightMustBeGreaterThanZero","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}]
  var contract = new ethers.Contract("0xeC8789CdC88e744F34Cc66eb2d69a16b4A6FE86c",abi,owner);

  //grant request role
  var role = await contract.REQUEST_ROLE();
  console.log(role);
  var tx = await contract.grantRoles(wallet.address,role)
  await tx.wait()

  //verify request role
  var isWhiteList = await contract.hasAnyRole(wallet.address,role);
  console.log(isWhiteList,wallet.address)


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });