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

  //IntheMoment nft
  var abi = [{"type":"constructor","inputs":[{"name":"owner","type":"address","internalType":"address"},{"name":"_renderer","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"MINTER_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"VRF_CALLBACK_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"approve","inputs":[{"name":"account","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"balanceOf","inputs":[{"name":"owner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"getApproved","inputs":[{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"getTokenType","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint96","internalType":"uint96"}],"stateMutability":"view"},{"type":"function","name":"getTransferValidationFunction","inputs":[],"outputs":[{"name":"functionSignature","type":"bytes4","internalType":"bytes4"},{"name":"isViewFunction","type":"bool","internalType":"bool"}],"stateMutability":"pure"},{"type":"function","name":"getTransferValidator","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"grantRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"hasAllRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"hasAnyRole","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"isApprovedForAll","inputs":[{"name":"owner","type":"address","internalType":"address"},{"name":"operator","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mint","inputs":[{"name":"to","type":"address","internalType":"address"},{"name":"tokenType","type":"uint96","internalType":"uint96"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"nonpayable"},{"type":"function","name":"name","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"pure"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownerOf","inputs":[{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renderer","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract ITokenRenderer"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"renounceRoles","inputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"revokeRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"rolesOf","inputs":[{"name":"user","type":"address","internalType":"address"}],"outputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"royaltyInfo","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"},{"name":"salePrice","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"receiver","type":"address","internalType":"address"},{"name":"royaltyAmount","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"safeTransferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"safeTransferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"},{"name":"data","type":"bytes","internalType":"bytes"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setApprovalForAll","inputs":[{"name":"operator","type":"address","internalType":"address"},{"name":"isApproved","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setDefaultRoyalty","inputs":[{"name":"receiver","type":"address","internalType":"address"},{"name":"feeNumerator","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setRenderer","inputs":[{"name":"_renderer","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTransferValidator","inputs":[{"name":"validator","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"supportsInterface","inputs":[{"name":"interfaceId","type":"bytes4","internalType":"bytes4"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"symbol","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"pure"},{"type":"function","name":"tokenTypeCount","inputs":[{"name":"tokenType","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"tokenURI","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"totalSupply","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"transferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"updateTokenType","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"},{"name":"tokenType","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Approval","inputs":[{"name":"owner","type":"address","indexed":true,"internalType":"address"},{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"ApprovalForAll","inputs":[{"name":"owner","type":"address","indexed":true,"internalType":"address"},{"name":"operator","type":"address","indexed":true,"internalType":"address"},{"name":"isApproved","type":"bool","indexed":false,"internalType":"bool"}],"anonymous":false},{"type":"event","name":"BatchMetadataUpdate","inputs":[{"name":"_fromTokenId","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"_toTokenId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"MetadataUpdate","inputs":[{"name":"_tokenId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"RolesUpdated","inputs":[{"name":"user","type":"address","indexed":true,"internalType":"address"},{"name":"roles","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"Transfer","inputs":[{"name":"from","type":"address","indexed":true,"internalType":"address"},{"name":"to","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"TransferValidatorUpdated","inputs":[{"name":"oldValidator","type":"address","indexed":false,"internalType":"address"},{"name":"newValidator","type":"address","indexed":false,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AccountBalanceOverflow","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"BalanceQueryForZeroAddress","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"NotOwnerNorApproved","inputs":[]},{"type":"error","name":"RoyaltyOverflow","inputs":[]},{"type":"error","name":"RoyaltyReceiverIsZeroAddress","inputs":[]},{"type":"error","name":"TokenAlreadyExists","inputs":[]},{"type":"error","name":"TokenDoesNotExist","inputs":[]},{"type":"error","name":"TransferFromIncorrectOwner","inputs":[]},{"type":"error","name":"TransferToNonERC721ReceiverImplementer","inputs":[]},{"type":"error","name":"TransferToZeroAddress","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}]
  var contract = new ethers.Contract("0xA22F3F9154b0f0e6b3266661E86645D00633EC2d",abi,owner);

  //grant mint role
  var mintRole = await contract.MINTER_ROLE();
  console.log(mintRole);
  var list = [
    // "0x3145670404041553E173c19c287286711aa716cf", //standCardMint
    // "0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e" //RandomCardMint
    "0x2E632041073Cc1Ae656023103aB52D050639c749",
    "0xF1EcB13582583FCD5e33A49C552b78cB5a4dCA31",
    "0xDDdD07d8BEc476fbdfCF2e0b58ABAbFfD1baaF1d",
    "0x3E19537C691D7Aa00F2327f17C1136Bb71597bEf",
    "0x1498c7702758296d41535642DC0D5d0E9042ef7c",
    "0xE3868a1Df33672A150F23A19fcFd14af703783BA",
    "0x871E87eCE8d905fBb9ff9D1E2EC5cEf7371523CD",
    "0xE7267Eb22adF8F116254E609AC6a7496147dE602",
    "0x6048759f8E770C3844d6e87ea964Ae50b44137B3",
    "0x7BE3F3D9Be93c964967e68927B2aA843A4dF334B",
    "0xa7414179dD77c9340eb08168B05fbF903886D2C9",
    "0xd86026304d29e5161902795f386537f6f196f5Ac",
    "0x4fE35F86C7D1a833620e295752c0C3656cdc3A9f",
    "0x6906453d3d1a388C29e7B0E8D333CEa0F65b6E5E",
    "0x6CEcF78f799e9Cd79e5737dA82aE60f8a790296D"
  ] as any;
  var count = list.length;
  // for(var i = 0;i<count;i++){
  //   var tx = await contract.grantRoles(list[i],mintRole)
  //   await tx.wait();
  // }

  //verify mint role
   for(var i = 0;i<count;i++){
    var isWhiteList = await contract.hasAnyRole(list[i],mintRole);
    console.log(isWhiteList,list[i])
   }

   //grant vrf callback role
  var vrfCallbackRole = await contract.VRF_CALLBACK_ROLE();
  console.log(vrfCallbackRole);
  var list2 = [
    // "0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e" //RandomCardMint
    "0x2E632041073Cc1Ae656023103aB52D050639c749",
    "0xF1EcB13582583FCD5e33A49C552b78cB5a4dCA31",
    "0xDDdD07d8BEc476fbdfCF2e0b58ABAbFfD1baaF1d",
    "0x3E19537C691D7Aa00F2327f17C1136Bb71597bEf",
    "0x1498c7702758296d41535642DC0D5d0E9042ef7c",
    "0xE3868a1Df33672A150F23A19fcFd14af703783BA",
    "0x871E87eCE8d905fBb9ff9D1E2EC5cEf7371523CD",
    "0xE7267Eb22adF8F116254E609AC6a7496147dE602",
    "0x6048759f8E770C3844d6e87ea964Ae50b44137B3",
    "0x7BE3F3D9Be93c964967e68927B2aA843A4dF334B",
    "0xa7414179dD77c9340eb08168B05fbF903886D2C9",
    "0xd86026304d29e5161902795f386537f6f196f5Ac",
    "0x4fE35F86C7D1a833620e295752c0C3656cdc3A9f",
    "0x6906453d3d1a388C29e7B0E8D333CEa0F65b6E5E",
    "0x6CEcF78f799e9Cd79e5737dA82aE60f8a790296D"
   ] as any;
   var count2 = list2.length;
  //  for(var i = 0;i<count2;i++){
  //   var tx = await contract.grantRoles(list2[i],vrfCallbackRole)
  //   await tx.wait();
  //  }

   //verify vrf callback role
   for(var i = 0;i<count2;i++){
    var isWhiteList = await contract.hasAnyRole(list2[i],vrfCallbackRole);
    console.log(isWhiteList,list2[i])
   }


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });