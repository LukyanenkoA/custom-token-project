const { ethers } = require("hardhat");

async function main() {
  console.log("Начинаем развертывание контракта CustomToken...");

  // Получаем адрес кошелька, который будет развертывать контракт
  const [deployer] = await ethers.getSigners();
  console.log("Развертывание с адреса:", deployer.address);

  // Баланс развертывающего (в Sepolia нужны тестовые ETH)
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Баланс кошелька:", ethers.formatEther(balance), "ETH");

  // Параметры токена
  const name = "Custom Token";
  const symbol = "CTK";
  
  // Адрес, который получит начальную эмиссию и роли
  const initialOwner = deployer.address;

  // Получаем фабрику контракта
  const CustomToken = await ethers.getContractFactory("CustomToken");
  
  // Развертываем контракт
  const customToken = await CustomToken.deploy(name, symbol, initialOwner);
  
  console.log("Ожидаем подтверждения транзакции развертывания...");
  await customToken.waitForDeployment();
  
  const contractAddress = await customToken.getAddress();
  console.log("✅ Контракт CustomToken успешно развернут!");
  console.log("Адрес контракта:", contractAddress);
  
  // Выводим информацию о токене
  const tokenName = await customToken.name();
  const tokenSymbol = await customToken.symbol();
  const totalSupply = await customToken.totalSupply();
  const decimals = await customToken.decimals();
  
  console.log("\n📊 Информация о токене:");
  console.log("  Имя:", tokenName);
  console.log("  Символ:", tokenSymbol);
  console.log("  Десятичных знаков:", decimals);
  console.log("  Общее предложение:", ethers.formatUnits(totalSupply, decimals));
  
  // Проверяем роли
  const minterRole = ethers.id("MINTER_ROLE");
  const pauserRole = ethers.id("PAUSER_ROLE");
  
  const hasMinter = await customToken.hasRole(minterRole, initialOwner);
  const hasPauser = await customToken.hasRole(pauserRole, initialOwner);
  
  console.log("\n🔐 Роли:");
  console.log("  MINTER_ROLE у владельца:", hasMinter);
  console.log("  PAUSER_ROLE у владельца:", hasPauser);
  
  console.log("\n✨ Готово! Сохраните адрес контракта для фронтенда.");
  console.log("contractAddress =", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Ошибка при развертывании:");
    console.error(error);
    process.exit(1);
  });