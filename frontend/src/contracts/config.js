// Импорт ABI из JSON файла (ДОЛЖЕН БЫТЬ ПЕРВЫМ)
import CustomTokenArtifact from './CustomToken.json';

// Адрес контракта в локальной сети Hardhat
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// Экспорт ABI
export const CONTRACT_ABI = CustomTokenArtifact.abi;

// Настройки сети
export const NETWORK_CONFIG = {
  chainId: "0x7A69", // 31337 в hex
  chainName: "Hardhat Local",
  nativeCurrency: {
    name: "Ethereum",
    symbol: "ETH",
    decimals: 18
  },
  rpcUrls: ["http://127.0.0.1:8545"],
  blockExplorerUrls: []
};

// Sepolia настройки
export const SEPOLIA_CONFIG = {
  chainId: "0xaa36a7", // 11155111 в hex
  chainName: "Sepolia",
  nativeCurrency: {
    name: "SepoliaETH",
    symbol: "ETH",
    decimals: 18
  },
  rpcUrls: ["https://sepolia.infura.io/v3/"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"]
};