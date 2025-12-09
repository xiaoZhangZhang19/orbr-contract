step1:
部署项目合约
执行：forge script script/DeployAll/DeployComplete.s.sol --private-key $PRIVATE_KEY --rpc-url https://api.mainnet.abs.xyz --zksync --broadcast --force

<!-- step2-step5放在部署脚本中实现 -->
<!-- step2:
替换scripts/deployAll/opreatorIntheMoment.ts中的Inthemoment合约地址以及修改账户列表信息（设置NFT合约角色MINT_ROLE/VRF_CALLBACK_ROLE）
执行(脚本包含验证输出)：npx hardhat run scripts/deployAll/opreatorIntheMoment.ts --network abstract

step3:
替换scripts/deployAll/opreatorStandardCardMint.ts以及scripts/deployAll/opreatorRandomCardMint.ts中的对应合约地址（添加可支付的payToken信息USDT/USDC）
执行(脚本包含验证输出)：npx hardhat run scripts/deployAll/opreatorRandomCardMint.ts --network abstract
                    npx hardhat run scripts/deployAll/opreatorStandardCardMint.ts --network abstract

step4:
替换scripts/deployAll/opreatorRaffle.ts中的raffle合约地址（设置raffle合约角色REQUEST_ROLE）
执行(脚本包含验证输出)：npx hardhat run scripts/deployAll/opreatorRaffle.ts --network abstract

step5:
替换scripts/deployAll/opreatorUpdatePaymasterWhitelist.ts中的paymasterAddress合约地址（增加paymaster白名单地址USDT/USDC/RandomCardMint/StandardCardMint）
执行(脚本包含验证输出)：npx hardhat run scripts/deployAll/opreatorUpdatePaymasterWhitelist.ts --network abstract -->

step6:
在step1中根据获取到的paymaster地址进行ETH的充值，为代付做准备
使用钱包充值 xxx eth（根据项目需求进行充值）

step7:
根据上线日期调整scripts/deployAll/opreatorWindows.ts中的窗口时间
设置免费/付费NFT的窗口时间
执行：npx hardhat run scripts/deployAll/opreatorWindows.ts --network abstract
验证免费/付费NFT的窗口时间
执行(根据输出CSV文件进行验证)：npx hardhat run scripts/deployAll/opreatorCheckTime.ts --network abstract

