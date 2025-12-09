import { zkUpgrades } from "hardhat";
const { Provider, Wallet, Contract } = require("zksync-ethers");
import * as dotenv from "dotenv";
import { Deployer } from "@matterlabs/hardhat-zksync";
import PrizeConfigManager, { DEFAULT_PRIZE_CONFIG } from "./prizeConfig";
import * as fs from 'fs';
dotenv.config();
const hre = require("hardhat");
const ProofQueryTool = require('./queryProof.js');
async function main() {
  console.log(`Running raffle script... 🎰`);
  
  const key: string = process.env.PRIVATE_KEY as string;
  if (!key) {
    throw new Error("Please set your PRIVATE_KEY in a .env file");
  }

  // 使用本地ZKsync节点
  const provider = new Provider("https://api.mainnet.abs.xyz"); // 本地anvil-zksync
  const wallet = new Wallet(key, provider);
  console.log("wallet:", wallet.address);
  
  // 如果需要部署器，使用zksync-ethers的wallet
  const deployer = new Deployer(hre, wallet);

  // 使用zksync-ethers创建合约实例
  var abi = [{"type":"constructor","inputs":[{"name":"_vrf","type":"address","internalType":"address"},{"name":"owner","type":"address","internalType":"address"}],"stateMutability":"nonpayable"},{"type":"function","name":"REQUEST_ROLE","inputs":[],"outputs":[{"name":"","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"cancelOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"completeOwnershipHandover","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"grantRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"hasAllRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"hasAnyRole","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bool","internalType":"bool"}],"stateMutability":"view"},{"type":"function","name":"owner","inputs":[],"outputs":[{"name":"result","type":"address","internalType":"address"}],"stateMutability":"view"},{"type":"function","name":"ownershipHandoverExpiresAt","inputs":[{"name":"pendingOwner","type":"address","internalType":"address"}],"outputs":[{"name":"result","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"proveWinner","inputs":[{"name":"raffleId","type":"uint256","internalType":"uint256"},{"name":"startIndex","type":"uint256","internalType":"uint256"},{"name":"endIndex","type":"uint256","internalType":"uint256"},{"name":"identifier","type":"bytes32","internalType":"bytes32"},{"name":"proof","type":"bytes32[]","internalType":"bytes32[]"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"raffleData","inputs":[{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"root","type":"bytes32","internalType":"bytes32"},{"name":"totalWeight","type":"uint256","internalType":"uint256"},{"name":"winningNumber","type":"uint256","internalType":"uint256"},{"name":"fulfilled","type":"bool","internalType":"bool"},{"name":"winnerIdentifier","type":"bytes32","internalType":"bytes32"},{"name":"raffleType","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"raffleIdByRequestId","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"raffleId","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"randomNumberCallback","inputs":[{"name":"requestId","type":"uint256","internalType":"uint256"},{"name":"randomNumber","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"renounceOwnership","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"renounceRoles","inputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"requestDrawing","inputs":[{"name":"root","type":"bytes32","internalType":"bytes32"},{"name":"totalWeight","type":"uint256","internalType":"uint256"},{"name":"raffleId","type":"uint256","internalType":"uint256"},{"name":"raffleType","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"nonpayable"},{"type":"function","name":"requestOwnershipHandover","inputs":[],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"revokeRoles","inputs":[{"name":"user","type":"address","internalType":"address"},{"name":"roles","type":"uint256","internalType":"uint256"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"rolesOf","inputs":[{"name":"user","type":"address","internalType":"address"}],"outputs":[{"name":"roles","type":"uint256","internalType":"uint256"}],"stateMutability":"view"},{"type":"function","name":"transferOwnership","inputs":[{"name":"newOwner","type":"address","internalType":"address"}],"outputs":[],"stateMutability":"payable"},{"type":"function","name":"vrf","inputs":[],"outputs":[{"name":"","type":"address","internalType":"contract IVRFSystem"}],"stateMutability":"view"},{"type":"function","name":"winRecord","inputs":[{"name":"","type":"uint256","internalType":"uint256"},{"name":"","type":"uint256","internalType":"uint256"}],"outputs":[{"name":"","type":"bytes32","internalType":"bytes32"}],"stateMutability":"view"},{"type":"event","name":"OwnershipHandoverCanceled","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipHandoverRequested","inputs":[{"name":"pendingOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"OwnershipTransferred","inputs":[{"name":"oldOwner","type":"address","indexed":true,"internalType":"address"},{"name":"newOwner","type":"address","indexed":true,"internalType":"address"}],"anonymous":false},{"type":"event","name":"RolesUpdated","inputs":[{"name":"user","type":"address","indexed":true,"internalType":"address"},{"name":"roles","type":"uint256","indexed":true,"internalType":"uint256"}],"anonymous":false},{"type":"event","name":"WinnerProven","inputs":[{"name":"raffleId","type":"uint256","indexed":true,"internalType":"uint256"},{"name":"indentifier","type":"bytes32","indexed":true,"internalType":"bytes32"},{"name":"winningNumber","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"startIndex","type":"uint256","indexed":false,"internalType":"uint256"},{"name":"endIndex","type":"uint256","indexed":false,"internalType":"uint256"}],"anonymous":false},{"type":"error","name":"AlreadyFulfilled","inputs":[]},{"type":"error","name":"AlreadyIndentifier","inputs":[]},{"type":"error","name":"AlreadyInitialized","inputs":[]},{"type":"error","name":"AlreadyWon","inputs":[]},{"type":"error","name":"InvalidProof","inputs":[]},{"type":"error","name":"InvalidRequestId","inputs":[]},{"type":"error","name":"InvalidWinner","inputs":[]},{"type":"error","name":"NewOwnerIsZeroAddress","inputs":[]},{"type":"error","name":"NoHandoverRequest","inputs":[]},{"type":"error","name":"NotFulfilled","inputs":[]},{"type":"error","name":"OldNotFulfilled","inputs":[]},{"type":"error","name":"OnlyVrf","inputs":[]},{"type":"error","name":"TotalWeightMustBeGreaterThanZero","inputs":[]},{"type":"error","name":"Unauthorized","inputs":[]}]
  
  // 使用zksync-ethers的Contract类，连接到wallet
  var contract = new Contract("0xeC8789CdC88e744F34Cc66eb2d69a16b4A6FE86c", abi, wallet);

  // 🎁 选择配置 - 可以根据需要切换不同的配置
  // const prizeConfig = new PrizeConfigManager(SMALL_TEST_CONFIG);  // 测试配置：10个奖品
  const prizeConfig = new PrizeConfigManager(DEFAULT_PRIZE_CONFIG);   // 默认配置：100个奖品
  // const prizeConfig = new PrizeConfigManager(LARGE_EVENT_CONFIG);  // 大型活动配置：500个奖品

  // 打印配置摘要
  prizeConfig.printConfigSummary();

  const config = prizeConfig.getConfig();
  const TOTAL_PRIZES = prizeConfig.getTotalPrizes();

  // 根据数字查找对应的identifier
  function findIdentifierByNumber(num: number,data:any): string | null {
    try {

      
      for (const item of data) {
        if (num >= item.startIndex && num <= item.endIndex) {
          console.log(`🔍 Found identifier for ${num}: ${item.identifier}`);
          return item.identifier;
        }
      }
      
      console.log(`❌ No identifier found for number ${num}`);
      return null;
    } catch (error) {
      console.error(`❌ Error reading data file:`, error);
      return null;
    }
  }

  // 检查reward.json文件中是否已经有该类型和identifier的记录
  function checkRewardRecord(prizeType: number, identifier: string): {hasType: boolean, hasIdentifier: boolean} {
    try {
      const rewardPath = './test/ts/reward.json';
      let rewardData: any = {};
      
      // 尝试读取现有文件
      if (fs.existsSync(rewardPath)) {
        const jsonData = fs.readFileSync(rewardPath, 'utf8');
        rewardData = JSON.parse(jsonData);
      }
      
      // 检查是否有该类型的记录
      const hasType = rewardData.hasOwnProperty(prizeType.toString());
      
      let hasIdentifier = false;
      if (hasType && rewardData[prizeType.toString()].users) {
        // 检查该类型中是否已经有这个identifier
        hasIdentifier = rewardData[prizeType.toString()].users.some((prize: any) => 
          prize.user === identifier
        );
      }
      
      console.log(`📋 Reward record check - Type ${prizeType}: hasType=${hasType}, hasIdentifier=${hasIdentifier}`);
      return { hasType, hasIdentifier };
      
    } catch (error) {
      console.error(`❌ Error checking reward record:`, error);
      return { hasType: false, hasIdentifier: false };
    }
  }

  // 将中奖信息写入reward.json文件
  function writeRewardRecord(prizeId: number, prizeType: number, identifier: string, winningNumber: number, txHash: string, allAttempts: {hash: string, winNumber: number}[]): boolean {
    try {
      const rewardPath = './test/ts/reward.json';
      let rewardData: any = {};
      
      // 尝试读取现有文件
      if (fs.existsSync(rewardPath)) {
        const jsonData = fs.readFileSync(rewardPath, 'utf8');
        rewardData = JSON.parse(jsonData);
      }
      
      // 如果该类型还没有记录，创建新的类型记录
      if (!rewardData[prizeType.toString()]) {
        rewardData[prizeType.toString()] = {
          type: prizeType,
          users: []
        };
        console.log(`🆕 Created new type record for type ${prizeType}`);
      }
      
      // 添加新的奖品记录，包含完整的抽奖历史
      const newPrizeRecord = {
        user: identifier,
        raffleId: prizeId,
        hash: allAttempts.map(attempt => attempt.hash), // 所有尝试的交易hash
        numberList: allAttempts.map(attempt => attempt.winNumber), // 所有尝试的中奖号码
        winNumber: winningNumber // 最终的中奖号码
      };
      
      rewardData[prizeType.toString()].users.push(newPrizeRecord);
      
      // 写回文件
      fs.writeFileSync(rewardPath, JSON.stringify(rewardData, null, 2));
      console.log(`✅ Successfully wrote reward record: Type ${prizeType}, Prize ${prizeId}, Winner ${identifier}`);
      console.log(`📝 Recorded ${allAttempts.length} attempts: hashes=[${allAttempts.map(a => a.hash.slice(0,10)+'...').join(', ')}]`);
      console.log(`🔢 Number history: [${allAttempts.map(a => a.winNumber).join(', ')}] -> Final: ${winningNumber}`);
      
      return true;
    } catch (error) {
      console.error(`❌ Error writing reward record:`, error);
      return false;
    }
  }

  // 获取某个类型的所有中奖用户identifier列表
  function getWinnersForType(prizeType: number): string[] {
    try {
      const rewardPath = './test/ts/reward.json';
      
      if (!fs.existsSync(rewardPath)) {
        return [];
      }
      
      const jsonData = fs.readFileSync(rewardPath, 'utf8');
      const rewardData = JSON.parse(jsonData);
      
      if (!rewardData[prizeType.toString()] || !rewardData[prizeType.toString()].users) {
        return [];
      }
      
      return rewardData[prizeType.toString()].users.map((prize: any) => prize.user);
    } catch (error) {
      console.error(`❌ Error getting winners for type ${prizeType}:`, error);
      return [];
    }
  }

  // 延迟函数
  function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }


  // 获取抽奖当前状态的辅助函数
  async function getRaffleStatus(raffleId: number): Promise<{winningNumber: number, fulfilled: boolean, exists: boolean}> {
    try {
      const raffleData = await contract.raffleData(raffleId);
      return {
        winningNumber: Number(raffleData.winningNumber),
        fulfilled: raffleData.fulfilled,
        exists: true
      };
    } catch (error) {
      return {
        winningNumber: 0,
        fulfilled: false,
        exists: false
      };
    }
  }


  // 等待并检查抽奖是否真正完成（包括处理重抽情况）
  async function waitForRaffleCompletion(prizeId: number, prizeType: number, initialWinningNumber: number): Promise<any> {
 
    while(true){
      await sleep(1000);
      const finalStatus = await getRaffleStatus(prizeId);
  
      if(Number(finalStatus.winningNumber)  != initialWinningNumber &&  Number(finalStatus.winningNumber) != 0){
        console.log(`🎯 Prize ${prizeId} has winning number ${finalStatus.winningNumber} but not fulfilled yet`);
        return {
          winningNumber: Number(finalStatus.winningNumber),
          bools: true
        };
      }
    }

  }

  try {
    // 先授权角色
    console.log("🔑 Getting REQUEST_ROLE...");
    var role = await contract.REQUEST_ROLE();
    console.log("REQUEST_ROLE:", role.toString());
    const dataPath = './test/ts/1.json';
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const dataAll = JSON.parse(jsonData);
    const proofTool = new ProofQueryTool('./test/ts/merkle_tree.json');
    console.log("✅ Granting roles...");
    var tx = await contract.grantRoles(wallet.address, role);
    console.log("Grant roles tx hash:", tx.hash);
    await tx.wait();
    console.log("✅ Grant roles confirmed");

    // 记录每个奖品的所有尝试历史

    // 开始循环抽奖
    console.log(`🎰 Starting raffle for ${TOTAL_PRIZES} prizes across ${prizeConfig.getTypeCount()} types...\n`);

    for (let prizeId = 1; prizeId <= TOTAL_PRIZES; prizeId++) {
      const { type: prizeType, typeName, rangeName, description } = prizeConfig.getPrizeTypeAndRange(prizeId);
      let raffleAttempt = 1;
      let maxRetries = 1000; // 最大重试次数，防止无限循环
      var prizeAttemptHistory: Record<number, {hash: string, winNumber: number}[]> = {};
      console.log(`\n🎁 Prize ${prizeId} (${rangeName}) - Attempt ${raffleAttempt}`);
      if (description) {
        console.log(`   📝 ${description}`);
      }

      while (raffleAttempt <= maxRetries) {
        try {
          // 在请求抽奖前，先检查当前状态
          const preRequestStatus = await getRaffleStatus(prizeId);
          console.log(`📊 Pre-request status for prize ${prizeId}: winningNumber=${preRequestStatus.winningNumber}, fulfilled=${preRequestStatus.fulfilled}, exists=${preRequestStatus.exists}`);
          
          // 如果已经fulfilled，跳过
          if (preRequestStatus.fulfilled) {
            console.log(`✅ Prize ${prizeId} already fulfilled, skipping to next prize`);
            break;
          }
          
          console.log(`🎲 Requesting drawing for prize ${prizeId}, type ${prizeType}, attempt ${raffleAttempt}...`);
          
          var tx = await contract.requestDrawing(
            config.merkleRoot,
            config.totalWeight,
            prizeId,
            prizeType
          );
          
          console.log(`📝 Request drawing tx hash: ${tx.hash}`);
          await tx.wait();
          console.log(`✅ Request drawing confirmed for prize ${prizeId}`);

          // 等待抽奖完成（包括VRF回调和可能的重抽处理）
          const completed = await waitForRaffleCompletion(prizeId, prizeType, preRequestStatus.winningNumber);
          
          if(completed.bools){
            const identifier = findIdentifierByNumber(completed.winningNumber,dataAll);
            
            if (identifier) {
              console.log(`🎯 Found winner: ${identifier} for prize ${prizeId}`);
              
              // 检查这个identifier是否已经在该类型的中奖记录中
              const recordCheck = checkRewardRecord(prizeType, identifier);
              
              if (recordCheck.hasIdentifier) {
                console.log(`⚠️ Duplicate winner detected! ${identifier} already won in type ${prizeType}`);
                console.log(`🔄 Need to retry prize ${prizeId} due to duplicate winner`);
                
                // 记录这次尝试的信息，但不写入最终记录
                if (!prizeAttemptHistory[prizeId]) {
                  prizeAttemptHistory[prizeId] = [];
                }
                prizeAttemptHistory[prizeId].push({
                  hash: tx.hash,
                  winNumber: completed.winningNumber
                });
                
                console.log(`📝 Recorded attempt ${raffleAttempt} for prize ${prizeId}: hash=${tx.hash.slice(0,10)}..., winNumber=${completed.winningNumber}`);
                
                raffleAttempt++;
                if (raffleAttempt <= maxRetries) {
                  await sleep(1000);
                  continue; // 继续while循环重试
                }
              } else {
                console.log(`✅ New winner for type ${prizeType}: ${identifier}`);
                
                // 记录这次成功的尝试
                if (!prizeAttemptHistory[prizeId]) {
                  prizeAttemptHistory[prizeId] = [];
                }
                prizeAttemptHistory[prizeId].push({
                  hash: tx.hash,
                  winNumber: completed.winningNumber
                });
                
                // 写入中奖记录，包含所有尝试的历史
                const writeSuccess = writeRewardRecord(
                  prizeId, 
                  prizeType, 
                  identifier, 
                  completed.winningNumber, 
                  tx.hash, 
                  prizeAttemptHistory[prizeId]
                );

                // 初始化ProofQueryTool
                const proofResult = proofTool.queryByIdentifier(identifier);
                console.log(`🌳 Found Merkle proof for ${identifier}:`);
                console.log(`   Leaf Index: ${proofResult.data.leafIndex}`);
                console.log(`   Range: ${proofResult.summary.range}`);
                console.log(`   Proof Length: ${proofResult.summary.proofLength}`);
                
                const proofInfo = {
                  leafIndex: proofResult.data.leafIndex,
                  leafHash: proofResult.data.leafHash,
                  proof: proofResult.data.proof,
                  startIndex: proofResult.data.originalData.startIndex,
                  endIndex: proofResult.data.originalData.endIndex,
                  root: proofResult.data.root,
                  identifierHash: proofResult.data.identifierHash
                };
                
                console.log(`📋 Calling proveWinner with:`);
                console.log(`   raffleId: ${prizeId}`);
                console.log(`   startIndex: ${proofInfo.startIndex}`);
                console.log(`   endIndex: ${proofInfo.endIndex}`);
                console.log(`   identifierHash: ${proofInfo.identifierHash}`);
                console.log(`   proof length: ${proofInfo.proof.length}`);
                
                var tx = await contract.proveWinner(prizeId, proofInfo.startIndex, proofInfo.endIndex, proofInfo.identifierHash, proofInfo.proof);
                console.log("proveWinner tx hash:", tx.hash);
                await tx.wait();
                console.log("✅ proveWinner confirmed");
                
                if (writeSuccess) {
                  console.log(`🎊 Prize ${prizeId} (${typeName}) completed successfully!`);
                  console.log(`   Winner: ${identifier}`);
                  console.log(`   Final Winning Number: ${completed.winningNumber}`);
                  console.log(`   Total Attempts: ${prizeAttemptHistory[prizeId].length}`);
                  
                  // 显示该类型当前的中奖者列表
                  const currentWinners = getWinnersForType(prizeType);
                  console.log(`📋 Type ${prizeType} current winners (${currentWinners.length}): ${currentWinners.slice(-3).join(', ')}${currentWinners.length > 3 ? '...' : ''}`);
                  
                  break; // 成功完成，继续下一个奖品
                } else {
                  console.log(`❌ Failed to write reward record for prize ${prizeId}`);
                  raffleAttempt++;
                  if (raffleAttempt <= maxRetries) {
                    await sleep(1000);
                  }
                }
              }
            } else {
              console.log(`❌ Could not find identifier for winning number ${completed.winningNumber}`);
              
              // 记录这次失败的尝试
              if (!prizeAttemptHistory[prizeId]) {
                prizeAttemptHistory[prizeId] = [];
              }
              prizeAttemptHistory[prizeId].push({
                hash: tx.hash,
                winNumber: completed.winningNumber
              });
              
              raffleAttempt++;
              if (raffleAttempt <= maxRetries) {
                await sleep(2000);
              }
            }
          } else {
            console.log(`🔄 Prize ${prizeId} not completed, will retry (attempt ${raffleAttempt + 1})...`);
            
            // 记录这次未完成的尝试
            if (!prizeAttemptHistory[prizeId]) {
              prizeAttemptHistory[prizeId] = [];
            }
            prizeAttemptHistory[prizeId].push({
              hash: tx.hash,
              winNumber: 0 // 未完成的情况
            });
            
            raffleAttempt++;
            if (raffleAttempt <= maxRetries) {
              await sleep(2000); // 短暂等待后重试
            }
          }

        } catch (error: any) {
          console.error(`❌ Error during prize ${prizeId} attempt ${raffleAttempt}:`, error);
          
          // 检查是否是yParity错误但交易实际成功了
          if (error.message && error.message.includes("yParity")) {
            console.log("⚠️ yParity error encountered, checking if transaction actually succeeded...");
            
            // 获取当前状态并检查是否完成
            const currentStatus = await getRaffleStatus(prizeId);
            const completed = await waitForRaffleCompletion(prizeId, prizeType, currentStatus.winningNumber);
            
            if (completed) {
              console.log("✅ Transaction actually succeeded despite yParity error!");
              break; // 完全成功
            } else {
              console.log("⚠️ Transaction may have succeeded but raffle not completed, will retry...");
            }
          }
          
          raffleAttempt++;
          if (raffleAttempt <= maxRetries) {
            console.log(`🔄 Retrying prize ${prizeId} due to error (attempt ${raffleAttempt})...`);
            await sleep(1000);
          }
        }
      }

      if (raffleAttempt > maxRetries) {
        console.error(`❌ Failed to complete prize ${prizeId} after ${maxRetries} attempts. Continuing to next prize...`);
      }

      // 短暂延迟，避免请求过快
      await sleep(1000);
    }

    console.log(`\n🎊 All ${TOTAL_PRIZES} prizes have been processed!`);


  } catch (error: any) {
    console.error("❌ Fatal error in raffle process:", error);
    throw error;
  }
}

main()
  .then(() => {
    console.log("🎉 Raffle script completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Raffle script failed:", error);
    process.exit(1);
  });