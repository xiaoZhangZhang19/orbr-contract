import { ethers, zkUpgrades } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
const fs = require("fs");
dotenv.config();
const hre = require("hardhat");

// 定义合约接口类型
interface ContractInfo {
  name: string;
  address: string;
  contract: any;
}

/*
使用方法：更改合约地址，运行脚本即可
*/

async function main() {
  console.log(`🚀 运行合约信息查询脚本...`);
  
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }
const [owner,owner1] = await hre.ethers.getSigners();

console.log(`📋 签名者信息:`);
console.log(`Wallet地址: ${owner.address}`);
console.log(`========================================\n`);


// 历史部署地址记录
//('0x162270331136c52cc8cf567a6b2a98bc813553be', '0x6f0e06416bd72ec505f36dce7f7707123642e01e', '0x37646212ea7c7e61432972c55ac7e6dcbcf1f9c2')
//('0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6', '0xEc661B13a50e2d69eDdE30063119DEf38c22E5B9', '0xe52A96C8A4d55ba202A8C016552e6a4A9B8701E8')
//('0x56f2e621b5EbbDaf5641eEbE619Ff16D89AaDbEb', '0xA384177AE5a81e1Cd2c4513C66246BD5e634eA71', '0x3058a09040F2E47f6f13D4944343C6d5Fa136358')
//('0xA22F3F9154b0f0e6b3266661E86645D00633EC2d', '0x175091cC7cdf6BC3d8d6CB10EA5f07Bd6bba557D', '0x94c3a9A8948d8bbbd0eD8fB35164d086b275F17b')

// ========================================
// 1. StandardCardMint 合约查询
// ========================================
var abi = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"ETH_ADDRESS","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"claimFree","inputs":[{"name":"id","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"claimWindows","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"hasClaimed","inputs":[{"name":"account","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintPaid","inputs":[{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint96","internalType":"uint96"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setClaimWindow","inputs":[{"name":"id","type":"uint256","internalType":"uint256"},{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTokens","inputs":[{"name":"tokens","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"tokenMapping","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdrawErc20","inputs":[{"name":"tokenX","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Claimed","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"Purchased","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"error","name":"AlreadyClaimed","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"ClaimNotActive","inputs":[]},{"type":"error","name":"IncorrectPayment","inputs":[]},{"type":"error","name":"InvalidAmount","inputs":[]},{"type":"error","name":"InvalidTime","inputs":[]},{"type":"error","name":"InvalidToken","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}]
const standardCardMintContract = new ethers.Contract("0x50E78f65D325E913A3f0D1d0d0c8D7Bf7cf83e4E", abi, owner);

// // 查询 StandardCardMint 基本信息
// console.log(`📋 StandardCardMint 合约信息:`);
// try {
//   const standardCardMintAddress = await standardCardMintContract.getAddress();
//   const nftToken = await standardCardMintContract.token();
//   const fundAddress = await standardCardMintContract.fundAddress();
//   const ownerAddress = await standardCardMintContract.owner();
  
//   console.log(`  合约地址: ${standardCardMintAddress}`);
//   console.log(`  NFT代币地址: ${nftToken}`);
//   console.log(`  资金地址: ${fundAddress}`);
//   console.log(`  合约拥有者: ${ownerAddress}`);

//   const payTokenList = [
//     "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", //USDT
//     "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1" //USDC
//   ]

//   for( const token of payTokenList) {
//     try {
//       const isInList = await standardCardMintContract.tokenMapping(token);
//       console.log(`    :${token}: ${isInList ? '✅在白名单' : '❌不在白名单'}`);
//     } catch (e) {
//       console.log(`    ${token}: 查询失败`);
//     }
//   }

// } catch (error: any) {
//   console.log(`❌ StandardCardMint 查询失败: ${error.message}`);
// }

// ========================================
// 2. RandomCardMint 合约查询  
// ========================================
const randomCardMintAbi = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_vrf","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"ETH_ADDRESS","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"_cards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}],"stateMutability":"view"},{"type":"function","name":"_claimWindows","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"getActiveTimes","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"startTime","type":"uint256","internalType":"uint256"},{"name":"endTime","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[{"name":"startIndex","type":"uint256","internalType":"uint256"},{"name":"searchSize","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"isActive","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintAmountMax","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"mintCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCardTo","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"randomNumberCallback","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"},{"name":"randomNumber","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"card","type":"tuple","internalType":"struct Card","components":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}]},{"name":"window","type":"tuple","internalType":"struct ClaimWindow","components":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}]}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setMintAmountMax","inputs":[{"name":"amount","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTokens","inputs":[{"name":"tokens","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"tokenMapping","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"vrf","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IVRFSystem"}],"stateMutability":"view"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdrawErc20","inputs":[{"name":"tokenX","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"CardMintFulfilled","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"tokenType","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"CardMintRequested","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"to","type":"address","indexed":true,"internalType":"address"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AlreadyFulfilled","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"CardNotActive","inputs":[]},{"type":"error","name":"CardNotSet","inputs":[]},{"type":"error","name":"ExceededMaximumNumber","inputs":[]},{"type":"error","name":"IncorrectPayment","inputs":[]},{"type":"error","name":"IndexOutOfBounds","inputs":[]},{"type":"error","name":"InvalidToken","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"OnlyVrf","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
const randomCardMintContract = new ethers.Contract("0x8969bA45F348a5199926e63AE859326692B052E9", randomCardMintAbi, owner);

// console.log(`\n📋 RandomCardMint 合约信息:`);
// try {
//   const randomCardMintAddress = await randomCardMintContract.getAddress();
//   const nftToken = await randomCardMintContract.token();
//   const fundAddress = await randomCardMintContract.fundAddress();
//   const ownerAddress = await randomCardMintContract.owner();
//   const vrfAddress = await randomCardMintContract.vrf();
//   const mintAmountMax = await randomCardMintContract.mintAmountMax();

//   console.log(`  合约地址: ${randomCardMintAddress}`);
//   console.log(`  NFT代币地址: ${nftToken}`);
//   console.log(`  资金地址: ${fundAddress}`);
//   console.log(`  合约拥有者: ${ownerAddress}`);
//   console.log(`  VRF地址: ${vrfAddress}`);
//   console.log(`  最大铸造数量: ${mintAmountMax}`);

//   const payTokenList = [
//     "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", //USDT
//     "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1" //USDC
//   ]

//   for( const token of payTokenList) {
//     try {
//       const isInList = await randomCardMintContract.tokenMapping(token);
//       console.log(`    ${token}: ${isInList ? '✅在白名单' : '❌不在白名单'}`);
//     } catch (e) {
//       console.log(`    ${token}: 查询失败`);
//     }
//   }

//   // 查询当前激活的卡片
//   const activeCards = await randomCardMintContract.getCurrentActiveCards();
//   console.log(`\n  🃏 当前激活的卡片: [${activeCards.join(', ')}]`);

// } catch (error: any) {
//   console.log(`❌ RandomCardMint 查询失败: ${error.message}`);
// }


// ========================================
// 3. IntheMoment NFT 合约查询
// ========================================
const nftAbi = [{"type":"constructor","inputs":[{"name":"owner","type":"address","internalType":"address"},{"name":"_renderer","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"MINTER_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"VRF_CALLBACK_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"approve","inputs":[{"name":"account","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"balanceOf","inputs":[{"name":"owner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"getApproved","inputs":[{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"getTokenType","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint96","internalType":"uint96"}],"stateMutability":"view"},{"type":"function","name":"getTransferValidationFunction","inputs":[],"outputs":[{"name":"functionSignature","type":"bytes4","internalType":"bytes4"},{"name":"isViewFunction","type":"bool","internalType":"bool"}],"stateMutability":"pure"},{"type":"function","name":"getTransferValidator","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"grantRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"hasAllRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"hasAnyRole","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"isApprovedForAll","inputs":[{"name":"owner","type":"address","internalType":"address"},{"name":"operator","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mint","inputs":[{"name":"to","type":"address","internalType":"address"},{"name":"tokenType","type":"uint96","internalType":"uint96"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"nonpayable"},{"type":"function","name":"name","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"pure"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownerOf","inputs":[{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renderer","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract ITokenRenderer"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"renounceRoles","inputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"revokeRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"rolesOf","inputs":[{"name":"user","type":"address","internalType":"address"}],"outputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"royaltyInfo","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"},{"name":"salePrice","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"receiver","type":"address","internalType":"address"},{"name":"royaltyAmount","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"safeTransferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"safeTransferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"},{"name":"data","type":"bytes","internalType":"bytes"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setApprovalForAll","inputs":[{"name":"operator","type":"address","internalType":"address"},{"name":"isApproved","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setDefaultRoyalty","inputs":[{"name":"receiver","type":"address","internalType":"address"},{"name":"feeNumerator","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setRenderer","inputs":[{"name":"_renderer","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTransferValidator","inputs":[{"name":"validator","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"supportsInterface","inputs":[{"name":"interfaceId","type":"bytes4","internalType":"bytes4"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"symbol","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"pure"},{"type":"function","name":"tokenTypeCount","inputs":[{"name":"tokenType","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"tokenURI","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"totalSupply","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"transferFrom","inputs":[{"name":"from","type":"address","internalType":"address"},{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"updateTokenType","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"},{"name":"tokenType","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Approval","inputs":[{"name":"owner","type":"address","indexed":true,"internalType":"address"},{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"ApprovalForAll","inputs":[{"name":"owner","type":"address","indexed":true,"internalType":"address"},{"name":"operator","type":"address","indexed":true,"internalType":"address"},{"name":"isApproved","type":"bool","indexed":false,"internalType":"bool"}],"anonymous":false},{"type":"event","name":"BatchMetadataUpdate","inputs":[{"name":"_fromTokenId","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"_toTokenId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"MetadataUpdate","inputs":[{"name":"_tokenId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"RolesUpdated","inputs":[{"name":"user","type":"address","indexed":true,"internalType":"address"},{"name":"roles","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"Transfer","inputs":[{"name":"from","type":"address","indexed":true,"internalType":"address"},{"name":"to","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"TransferValidatorUpdated","inputs":[{"name":"oldValidator","type":"address","indexed":false,"internalType":"address"},{"name":"newValidator","type":"address","indexed":false,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AccountBalanceOverflow","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"BalanceQueryForZeroAddress","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"NotOwnerNorApproved","inputs":[]},{"type":"error","name":"RoyaltyOverflow","inputs":[]},{"type":"error","name":"RoyaltyReceiverIsZeroAddress","inputs":[]},{"type":"error","name":"TokenAlreadyExists","inputs":[]},{"type":"error","name":"TokenDoesNotExist","inputs":[]},{"type":"error","name":"TransferFromIncorrectOwner","inputs":[]},{"type":"error","name":"TransferToNonERC721ReceiverImplementer","inputs":[]},{"type":"error","name":"TransferToZeroAddress","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
const nftContract = new ethers.Contract("0xA22F3F9154b0f0e6b3266661E86645D00633EC2d", nftAbi, owner);

console.log(`\n📋 IntheMoment NFT 合约信息:`);
try {
  const nftAddress = await nftContract.getAddress();
  const name = await nftContract.name();
  const symbol = await nftContract.symbol();
  const totalSupply = await nftContract.totalSupply();
  const ownerAddress = await nftContract.owner();
  const renderer = await nftContract.renderer();
  const transferValidator = await nftContract.getTransferValidator();
  const minterRole = await nftContract.MINTER_ROLE();
  const vrfCallbackRole = await nftContract.VRF_CALLBACK_ROLE();

  console.log(`  合约地址: ${nftAddress}`);
  console.log(`  名称: ${name}`);
  console.log(`  符号: ${symbol}`);
  console.log(`  总供应量: ${totalSupply}`);
  console.log(`  合约拥有者: ${ownerAddress}`);
  console.log(`  渲染器地址: ${renderer}`);
  console.log(`  转账验证器: ${transferValidator}`);
  console.log(`  铸造角色ID: ${minterRole}`);
  console.log(`  VRF回调角色ID: ${vrfCallbackRole}`);

  // 检查需要铸造权限的合约列表
  const mintRoleAddresses = [
    await standardCardMintContract.getAddress(), // StandardCardMint
    await randomCardMintContract.getAddress(), // RandomCardMint
  ];

  console.log(`\n  🔐 铸造权限检查:`);
  for (const address of mintRoleAddresses) {
    try {
      const hasRole = await nftContract.hasAnyRole(address, minterRole);
      console.log(`    ${address}: ${hasRole ? '✅已授权' : '❌未授权'}`);
    } catch (e: any) {
      console.log(`    ${address}: 查询失败 - ${e.message}`);
    }
  }

  // 检查需要VRF回调权限的合约列表
  const vrfCallbackAddresses = [
    await randomCardMintContract.getAddress(), // RandomCardMint需要VRF回调权限
  ];

  console.log(`\n  🎲 VRF回调权限检查:`);
  for (const address of vrfCallbackAddresses) {
    try {
      const hasRole = await nftContract.hasAnyRole(address, vrfCallbackRole);
      console.log(`    ${address}: ${hasRole ? '✅已授权' : '❌未授权'}`);
    } catch (e: any) {
      console.log(`    ${address}: 查询失败 - ${e.message}`);
    }
  }

  // 查询不同类型的token数量
  console.log(`\n  📊 Token类型统计:`);
  for (let tokenType = 19; tokenType <= 36; tokenType++) {
    try {
      const count = await nftContract.tokenTypeCount(tokenType);
      if (count > 0) {
        console.log(`    类型 ${tokenType}: ${count} 个`);
      }
    } catch (e) {
      // 跳过查询失败的类型
    }
  }

} catch (error: any) {
  console.log(`❌ IntheMoment NFT 查询失败: ${error.message}`);
}

// // ========================================
// // 4. BasicTokenRenderer 合约查询
// // ========================================
// const rendererAbi = [{"type":"constructor","inputs":[{"name":"_baseURI","type":"string","internalType":"string"}],"stateMutability":"nonpayable"},{"type":"function","name":"baseURI","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setBaseURI","inputs":[{"name":"url","type":"string","internalType":"string"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"tokenURI","inputs":[{"name":"tokenId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
// const rendererContract = new ethers.Contract("0x67bc8902c9681D6942D72116f34Cc06423B4665B", rendererAbi, owner);

// console.log(`\n📋 BasicTokenRenderer 合约信息:`);
// try {
//   const renderer = await rendererContract.getAddress();
//   const baseURI = await rendererContract.baseURI();
//   const ownerAddress = await rendererContract.owner();

//   console.log(`  合约地址: ${renderer}`);
//   console.log(`  基础URI: ${baseURI}`);
//   console.log(`  合约拥有者: ${ownerAddress}`);

//   // 尝试查询一些示例token的URI
//   console.log(`\n  🔗 示例Token URI:`);
//   for (let tokenId = 1; tokenId <= 3; tokenId++) {
//     try {
//       const tokenURI = await rendererContract.tokenURI(tokenId);
//       console.log(`    Token ${tokenId}: ${tokenURI}`);
//     } catch (e: any) {
//       console.log(`    Token ${tokenId}: 查询失败 - ${e.message}`);
//     }
//   }

// } catch (error: any) {
//   console.log(`❌ BasicTokenRenderer 查询失败: ${error.message}`);
// }

// // ========================================
// // 5. AGWMintPaymaster 代付器合约查询
// // ========================================
// const paymasterAbi = [{"type":"constructor","inputs":[{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"receive","stateMutability":"payable"},{"type":"function","name":"AGW_REGISTRY","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IAGWRegistry"}],"stateMutability":"view"},{"type":"function","name":"DOMAIN_SEPARATOR","inputs":[],"outputs":[{"name":"","type":"bytes32","internalType":"bytes32"}],"stateMutability":"view"},{"type":"function","name":"NAME","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"VERSION","inputs":[],"outputs":[{"name":"","type":"string","internalType":"string"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"chainid","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"getMessageHash","inputs":[{"name":"from","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bytes32","internalType":"bytes32"}],"stateMutability":"view"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"postTransaction","inputs":[{"name":"_context","type":"bytes","internalType":"bytes"},{"name":"_transaction","type":"tuple","internalType":"struct Transaction","components":[{"name":"txType","type":"uint256","internalType":"uint256"},{"name":"from","type":"uint256","internalType":"uint256"},{"name":"to","type":"uint256","internalType":"uint256"},{"name":"gasLimit","type":"uint256","internalType":"uint256"},{"name":"gasPerPubdataByteLimit","type":"uint256","internalType":"uint256"},{"name":"maxFeePerGas","type":"uint256","internalType":"uint256"},{"name":"maxPriorityFeePerGas","type":"uint256","internalType":"uint256"},{"name":"paymaster","type":"uint256","internalType":"uint256"},{"name":"nonce","type":"uint256","internalType":"uint256"},{"name":"value","type":"uint256","internalType":"uint256"},{"name":"reserved","type":"uint256[4]","internalType":"uint256[4]"},{"name":"data","type":"bytes","internalType":"bytes"},{"name":"signature","type":"bytes","internalType":"bytes"},{"name":"factoryDeps","type":"bytes32[]","internalType":"bytes32[]"},{"name":"paymasterInput","type":"bytes","internalType":"bytes"},{"name":"reservedDynamic","type":"bytes","internalType":"bytes"}]},{"name":"_txHash","type":"bytes32","internalType":"bytes32"},{"name":"_suggestedSignedHash","type":"bytes32","internalType":"bytes32"},{"name":"_txResult","type":"uint8","internalType":"enum ExecutionResult"},{"name":"_maxRefundedGas","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setList","inputs":[{"name":"addrs","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"signerOwner","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"toList","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"validateAndPayForPaymasterTransaction","inputs":[{"name":"","type":"bytes32","internalType":"bytes32"},{"name":"","type":"bytes32","internalType":"bytes32"},{"name":"_transaction","type":"tuple","internalType":"struct Transaction","components":[{"name":"txType","type":"uint256","internalType":"uint256"},{"name":"from","type":"uint256","internalType":"uint256"},{"name":"to","type":"uint256","internalType":"uint256"},{"name":"gasLimit","type":"uint256","internalType":"uint256"},{"name":"gasPerPubdataByteLimit","type":"uint256","internalType":"uint256"},{"name":"maxFeePerGas","type":"uint256","internalType":"uint256"},{"name":"maxPriorityFeePerGas","type":"uint256","internalType":"uint256"},{"name":"paymaster","type":"uint256","internalType":"uint256"},{"name":"nonce","type":"uint256","internalType":"uint256"},{"name":"value","type":"uint256","internalType":"uint256"},{"name":"reserved","type":"uint256[4]","internalType":"uint256[4]"},{"name":"data","type":"bytes","internalType":"bytes"},{"name":"signature","type":"bytes","internalType":"bytes"},{"name":"factoryDeps","type":"bytes32[]","internalType":"bytes32[]"},{"name":"paymasterInput","type":"bytes","internalType":"bytes"},{"name":"reservedDynamic","type":"bytes","internalType":"bytes"}]}],"outputs":[{"name":"magic","type":"bytes4","internalType":"bytes4"},{"name":"context","type":"bytes","internalType":"bytes"}],"stateMutability":"payable"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"BootloaderCallFailed","inputs":[]},{"type":"error","name":"InvalidApproveTarget","inputs":[]},{"type":"error","name":"InvalidNonce","inputs":[]},{"type":"error","name":"InvalidSignature","inputs":[]},{"type":"error","name":"MustCallClaimContract","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"OnlyAGW","inputs":[]},{"type":"error","name":"OnlyApproveFunction","inputs":[]},{"type":"error","name":"OnlyBootloader","inputs":[]},{"type":"error","name":"OnlyFreeMint","inputs":[]},{"type":"error","name":"SignatureExpired","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]},{"type":"error","name":"WithdrawalFailed","inputs":[]}];
// const paymasterContract = new ethers.Contract("0x066A00F3E2DEd1C51c3338dA0De806551F3BEbf9", paymasterAbi, owner);

// console.log(`\n📋 AGWMintPaymaster 代付器合约信息:`);
// try {
//   const paymasterAddress = await paymasterContract.getAddress();
//   const name = await paymasterContract.NAME();
//   const version = await paymasterContract.VERSION();
//   const chainId = await paymasterContract.chainid();
//   const ownerAddress = await paymasterContract.owner();
//   const signerOwner = await paymasterContract.signerOwner();
//   const agwRegistry = await paymasterContract.AGW_REGISTRY();
//   const domainSeparator = await paymasterContract.DOMAIN_SEPARATOR();

//   console.log(`  合约地址: ${paymasterAddress}`);
//   console.log(`  名称: ${name}`);
//   console.log(`  版本: ${version}`);
//   console.log(`  链ID: ${chainId}`);
//   console.log(`  合约拥有者: ${ownerAddress}`);
//   console.log(`  签名拥有者: ${signerOwner}`);
//   console.log(`  AGW注册表: ${agwRegistry}`);
//   console.log(`  域分隔符: ${domainSeparator}`);

//   // 检查当前用户的消息哈希
//   const messageHash = await paymasterContract.getMessageHash(owner.address);
//   console.log(`\n  🔐 当前用户消息哈希: ${messageHash}`);

//   // 检查白名单地址
//   const importantAddresses = [
//     await standardCardMintContract.getAddress(), // StandardCardMint
//     await randomCardMintContract.getAddress(), // RandomCardMint
//     "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD", // USDT
//     "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1", // USDC
//   ];

//   console.log(`\n  📝 白名单状态检查:`);
//   for (const addr of importantAddresses) {
//     try {
//       const isInList = await paymasterContract.toList(addr);
//       console.log(`    ${addr}: ${isInList ? '✅在白名单' : '❌不在白名单'}`);
//     } catch (e) {
//       console.log(`    ${addr}: 查询失败`);
//     }
//   }

//   // 获取合约余额
//   const contractBalance = await owner.provider.getBalance(paymasterContract.getAddress());
//   console.log(`\n  💰 合约ETH余额: ${ethers.formatEther(contractBalance)} ETH`);

// } catch (error: any) {
//   console.log(`❌ AGWMintPaymaster 查询失败: ${error.message}`);
// }

// ========================================
// 6. 合约地址余额检查 (ETH/USDT/USDC)
// ========================================

// USDT和USDC合约地址及ABI
const USDT_ADDRESS = "0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD";
const USDC_ADDRESS = "0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1";
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)"
];

const usdtContract = new ethers.Contract(USDT_ADDRESS, ERC20_ABI, owner);
const usdcContract = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, owner);

// 获取需要检查余额的合约地址
const contractsToCheck = [
  {
    name: "StandardCardMint",
    address: await standardCardMintContract.getAddress(),
    contract: standardCardMintContract
  },
  {
    name: "RandomCardMint", 
    address: await randomCardMintContract.getAddress(),
    contract: randomCardMintContract
  }
];

console.log(`\n💰 合约地址余额检查:`);
console.log(`${'='.repeat(80)}`);

for (const contractInfo of contractsToCheck) {
  console.log(`\n📋 ${contractInfo.name} (${contractInfo.address}) 余额:`);
  
  try {
    // 1. ETH余额检查
    const ethBalance = await owner.provider.getBalance(contractInfo.address);
    const ethFormatted = ethers.formatEther(ethBalance);
    console.log(`  💎 ETH余额: ${ethFormatted} ETH`);
    
    // 校验ETH余额
    if (parseFloat(ethFormatted) > 0) {
      console.log(`    ✅ [校验] ETH余额正常 (${ethFormatted} ETH)`);
    } else {
      console.log(`    ⚠️ [校验] ETH余额为0，合约可能需要充值`);
    }

    // 2. USDT余额检查
    try {
      const usdtBalance = await usdtContract.balanceOf(contractInfo.address);
      const usdtDecimals = await usdtContract.decimals();
      const usdtFormatted = ethers.formatUnits(usdtBalance, usdtDecimals);
      console.log(`  🔸 USDT余额: ${usdtFormatted} USDT`);
      
      // 校验USDT余额
      if (parseFloat(usdtFormatted) > 0) {
        console.log(`    ✅ [校验] USDT余额: ${usdtFormatted} USDT`);
      } else {
        console.log(`    ℹ️ [校验] USDT余额为0`);
      }
    } catch (usdtError: any) {
      console.log(`    ❌ [错误] USDT余额查询失败: ${usdtError.message}`);
    }

    // 3. USDC余额检查
    try {
      const usdcBalance = await usdcContract.balanceOf(contractInfo.address);
      const usdcDecimals = await usdcContract.decimals();
      const usdcFormatted = ethers.formatUnits(usdcBalance, usdcDecimals);
      console.log(`  🔹 USDC余额: ${usdcFormatted} USDC`);
      
      // 校验USDC余额
      if (parseFloat(usdcFormatted) > 0) {
        console.log(`    ✅ [校验] USDC余额: ${usdcFormatted} USDC`);
      } else {
        console.log(`    ℹ️ [校验] USDC余额为0`);
      }
    } catch (usdcError: any) {
      console.log(`    ❌ [错误] USDC余额查询失败: ${usdcError.message}`);
    }

  } catch (error: any) {
    console.log(`    ❌ [错误] ${contractInfo.name} 余额检查失败: ${error.message}`);
  }
}

// 额外的余额统计和校验
console.log(`\n📊 余额统计汇总:`);
console.log(`${'='.repeat(80)}`);

let totalEthBalance = 0;
let totalUsdtBalance = 0;
let totalUsdcBalance = 0;
let contractsWithBalance = 0;

for (const contractInfo of contractsToCheck) {
  try {
    // 获取ETH余额
    const ethBalance = await owner.provider.getBalance(contractInfo.address);
    const ethAmount = parseFloat(ethers.formatEther(ethBalance));
    totalEthBalance += ethAmount;

    // 获取USDT余额
    try {
      const usdtBalance = await usdtContract.balanceOf(contractInfo.address);
      const usdtDecimals = await usdtContract.decimals();
      const usdtAmount = parseFloat(ethers.formatUnits(usdtBalance, usdtDecimals));
      totalUsdtBalance += usdtAmount;
    } catch (e) {
      // USDT查询失败，跳过
    }

    // 获取USDC余额
    try {
      const usdcBalance = await usdcContract.balanceOf(contractInfo.address);
      const usdcDecimals = await usdcContract.decimals();
      const usdcAmount = parseFloat(ethers.formatUnits(usdcBalance, usdcDecimals));
      totalUsdcBalance += usdcAmount;
    } catch (e) {
      // USDC查询失败，跳过
    }

    // 检查是否有任何余额
    if (ethAmount > 0 || totalUsdtBalance > 0 || totalUsdcBalance > 0) {
      contractsWithBalance++;
    }

  } catch (error: any) {
    console.log(`⚠️ ${contractInfo.name} 统计失败: ${error.message}`);
  }
}

}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });