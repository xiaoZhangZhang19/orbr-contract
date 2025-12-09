import { HardhatUserConfig } from "hardhat/config";
import "@matterlabs/hardhat-zksync";
import "@nomicfoundation/hardhat-ethers";
import '@openzeppelin/hardhat-upgrades';
require("hardhat-storage-layout");
require('dotenv').config();

const config: HardhatUserConfig = {
  zksolc: {
    version: "latest",
    settings: {
      // Note: This must be true to call NonceHolder & ContractDeployer system contracts
      enableEraVMExtensions: true,
    },
  },
  // contractSizer: {
  //   alphaSort: true,
  //   disambiguatePaths: false,
  //   runOnCompile: true,
  //   strict: true,
  //   only: [],
  // },
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {
      allowUnlimitedContractSize: false,
      chainId: 1337,
      zksync: true,
    },
    abstract: {
      accounts: [process.env.PRIVATE_KEY as string],
      url: "https://api.mainnet.abs.xyz",
      ethNetwork: "mainnet", // 主网应该使用mainnet而不是sepolia
      zksync: true,
      verifyURL: "https://api.abscan.org/api", // 主网验证URL
    },
    abstractTest: {
      accounts: [process.env.PRIVATE_KEY as string],
      url: "https://api.testnet.abs.xyz",
      ethNetwork: "sepolia",
      zksync: true,
      verifyURL: "https://api-explorer-verify.testnet.abs.xyz/contract_verification",
    },
    abstractLocalhost: {
      accounts: [process.env.PRIVATE_KEY as string],
      url: "http://127.0.0.1:8545",
      ethNetwork: "sepolia",
      zksync: true,
      verifyURL: "https://api-explorer-verify.testnet.abs.xyz/contract_verification",
    },
  },
  solidity: {
    compilers: [
      {
        version: "0.8.24",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "cancun",
          viaIR: false, // for the reason of :CompilerError: Stack too deep. Try compiling with `--via-ir` (cli) or the equivalent `viaIR: true`
        },
      },
      {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          evmVersion: "cancun",
          viaIR: false,
        },
      },
    ],
  },
  mocha: {
    timeout: 2000000000000,
  },
};

export default config;
