import { ethers, zkUpgrades } from "hardhat";
const { Provider, Wallet } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
const fs = require("fs");
dotenv.config();
const hre = require("hardhat");

// 定义接口类型
interface ClaimWindowData {
  priceUSD: string;
  priceETH: string;
  freeStart: string;
  freeEnd: string;
  paidStart: string;
  paidEnd: string;
}

async function main() {
  console.log(`Running deploy script... 👨‍🍳`);
  
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }
const [owner,owner1] = await hre.ethers.getSigners();


const weiToEth = (wei: any) => ethers.formatEther(wei);

// 将时间戳转换为UTC时间
const convertToUTC = (timestamp: any) => {
    const date = new Date(Number(timestamp) * 1000);
    const cleanedFreeStart = date.toUTCString().replace(/,/g, ' ').trim();

    return cleanedFreeStart;
};


//('0x162270331136c52cc8cf567a6b2a98bc813553be', '0x6f0e06416bd72ec505f36dce7f7707123642e01e', '0x37646212ea7c7e61432972c55ac7e6dcbcf1f9c2')
//('0x88dCb430C49e6b984509BE8FAaffC70eeB6555d6', '0xEc661B13a50e2d69eDdE30063119DEf38c22E5B9', '0xe52A96C8A4d55ba202A8C016552e6a4A9B8701E8')

 //StandardCardMint - 使用正确的ABI匹配新的ClaimWindow结构
 var abi = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"claimFree","inputs":[{"name":"id","type":"uint96","internalType":"uint96"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"claimWindows","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"hasClaimed","inputs":[{"name":"account","type":"address","internalType":"address"},{"name":"id","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintPaid","inputs":[{"name":"to","type":"address","internalType":"address"},{"name":"id","type":"uint96","internalType":"uint96"},{"name":"amount","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setClaimWindow","inputs":[{"name":"id","type":"uint256","internalType":"uint256"},{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"Claimed","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"Purchased","inputs":[{"name":"account","type":"address","indexed":true,"internalType":"address"},{"name":"id","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"error","name":"AlreadyClaimed","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"ClaimNotActive","inputs":[]},{"type":"error","name":"InvalidAmount","inputs":[]},{"type":"error","name":"InvalidTime","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
 var contract = new ethers.Contract("0x3145670404041553E173c19c287286711aa716cf",abi,owner);

 var abi1 = [{"type":"constructor","inputs":[{"name":"_token","type":"address","internalType":"address"},{"name":"_vrf","type":"address","internalType":"address"},{"name":"_owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"ETH_ADDRESS","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"_cards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}],"stateMutability":"view"},{"type":"function","name":"_claimWindows","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"fundAddress","inputs":[],"outputs":[{"name":"","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"getActiveTimes","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"startTime","type":"uint256","internalType":"uint256"},{"name":"endTime","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getCurrentActiveCards","inputs":[{"name":"startIndex","type":"uint256","internalType":"uint256"},{"name":"searchSize","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"cardIds","type":"uint8[]","internalType":"uint8[]"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"getPrice","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"isActive","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"mintAmountMax","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"mintCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCardTo","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"to","type":"address","internalType":"address"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"mintCards","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"amount","type":"uint256","internalType":"uint256"},{"name":"to","type":"address","internalType":"address"},{"name":"payToken","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"randomNumberCallback","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"},{"name":"randomNumber","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"setCard","inputs":[{"name":"cardId","type":"uint8","internalType":"uint8"},{"name":"card","type":"tuple","internalType":"struct Card","components":[{"name":"silverTokenId","type":"uint64","internalType":"uint64"},{"name":"goldTokenId","type":"uint64","internalType":"uint64"},{"name":"goldThreshold","type":"uint64","internalType":"uint64"}]},{"name":"window","type":"tuple","internalType":"struct ClaimWindow","components":[{"name":"priceUSD","type":"uint48","internalType":"uint48"},{"name":"priceETH","type":"uint80","internalType":"uint80"},{"name":"freeStart","type":"uint32","internalType":"uint32"},{"name":"freeEnd","type":"uint32","internalType":"uint32"},{"name":"paidStart","type":"uint32","internalType":"uint32"},{"name":"paidEnd","type":"uint32","internalType":"uint32"}]}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setMintAmountMax","inputs":[{"name":"amount","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"setTokens","inputs":[{"name":"tokens","type":"address[]","internalType":"address[]"},{"name":"bools","type":"bool","internalType":"bool"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"token","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IERC721Mintable"}],"stateMutability":"view"},{"type":"function","name":"tokenMapping","inputs":[{"name":"","type":"address","internalType":"address"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"vrf","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IVRFSystem"}],"stateMutability":"view"},{"type":"function","name":"withdraw","inputs":[],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"withdrawErc20","inputs":[{"name":"tokenX","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"event","name":"CardMintFulfilled","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"tokenType","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"CardMintRequested","inputs":[{"name":"tokenId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"to","type":"address","indexed":true,"internalType":"address"},{"name":"requestId","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"error","name":"AlreadyFulfilled","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"CardNotActive","inputs":[]},{"type":"error","name":"CardNotSet","inputs":[]},{"type":"error","name":"ExceededMaximumNumber","inputs":[]},{"type":"error","name":"IncorrectPayment","inputs":[]},{"type":"error","name":"IndexOutOfBounds","inputs":[]},{"type":"error","name":"InvalidToken","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"OnlyVrf","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}];
 var contract1 = new ethers.Contract("0x6D94b7da23b50b91bFde5D5AF1497da7ebFce03e",abi1,owner);

 async function fetchClaimWindows(): Promise<ClaimWindowData[]> {
  const results: ClaimWindowData[] = [];
  var isMian = false;
  //nft的父种类   总共24
  if(!isMian){
    for (let i = 7; i < 13; i++) {
      try {
          console.log(`Fetching data for card ${i}...`);
          
          // 从 StandardCardMint 合约获取数据 - 使用正确的新结构
          const data = await contract.claimWindows(3*(i-1)+1);
          console.log(`StandardCardMint data for index ${3*(i-1)+1}:`, data);
          
          // 检查数据是否有效 (新结构应该有6个字段)
          if (data && data.length >= 6) {
              results.push({
                  priceUSD: ethers.formatUnits(data[0], 6), // priceUSD 使用6位小数
                  priceETH: weiToEth(data[1]), // priceETH 使用18位小数
                  freeStart: convertToUTC(data[2]),
                  freeEnd: convertToUTC(data[3]),
                  paidStart: convertToUTC(data[4]),
                  paidEnd: convertToUTC(data[5]),
              });
          } else {
              console.warn(`Invalid data structure for StandardCardMint index ${3*(i-1)+1}`);
          }

          // 从 RandomCardMint 合约获取数据
          const priceETH = await contract1.getPrice(i);
          const times = await contract1.getActiveTimes(i);
          const windowData = await contract1._claimWindows(i);
          
          console.log(`RandomCardMint data for card ${i}:`, { priceETH, times, windowData });
          
          results.push({
              priceUSD: windowData ? ethers.formatUnits(windowData[0], 6) : "0", // priceUSD
              priceETH: weiToEth(priceETH), // 从getPrice获取
              freeStart: convertToUTC(0),
              freeEnd: convertToUTC(0),
              paidStart: convertToUTC(times[0]),
              paidEnd: convertToUTC(times[1]),
          });

          results.push({
            priceUSD: windowData ? ethers.formatUnits(windowData[0], 6) : "0", // priceUSD
            priceETH: weiToEth(priceETH), // 从getPrice获取
            freeStart: convertToUTC(0),
            freeEnd: convertToUTC(0),
            paidStart: convertToUTC(times[0]),
            paidEnd: convertToUTC(times[1]),
        });

      } catch (error) {
          console.error(`Error fetching claim window ${i}:`, error);
      }
  }
  }
 

  return results;
}

async function saveToCSV(data: ClaimWindowData[]) {
  const header = "Index,Price (USD),Price (ETH),Free Start,Free End,Paid Start,Paid End\n";
  const rows = data.map((item: ClaimWindowData, index: number) => {
      return `${index+1},${item.priceUSD},${item.priceETH},${item.freeStart},${item.freeEnd},${item.paidStart},${item.paidEnd}\n`;
  }).join("");

  fs.writeFileSync("claim_windows.csv", header + rows);
  console.log("Data saved to claim_windows.csv");
}

  var reslut = await fetchClaimWindows();
  console.log('Final results:', reslut);
  await saveToCSV(reslut);


}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });