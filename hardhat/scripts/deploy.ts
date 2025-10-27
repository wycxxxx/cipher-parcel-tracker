import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Starting deployment of EncryptedParcelTariff...");

  // 获取部署者账户
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);

  // 获取账户余额
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH");

  // 部署合约
  console.log("\n📦 Deploying contract...");
  const EncryptedParcelTariff = await ethers.getContractFactory("EncryptedParcelTariff");
  const contract = await EncryptedParcelTariff.deploy();

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ Contract deployed to:", contractAddress);

  // 验证部署
  console.log("\n🔍 Verifying deployment...");
  const code = await ethers.provider.getCode(contractAddress);
  if (code === "0x") {
    console.error("❌ Contract code not found at address!");
    process.exit(1);
  }
  console.log("✅ Contract code verified");

  // 输出摘要
  console.log("\n" + "=".repeat(60));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Contract Address:", contractAddress);
  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("Chain ID:", (await ethers.provider.getNetwork()).chainId);
  console.log("Deployer:", deployer.address);
  console.log("=".repeat(60));

  console.log("\n📝 Next steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update .env file:");
  console.log(`   VITE_CONTRACT_ADDRESS=${contractAddress}`);
  console.log("3. Verify contract on Etherscan (optional):");
  console.log(`   npx hardhat verify --network sepolia ${contractAddress}`);
  console.log("\n✨ Deployment complete!");
}

// 执行部署
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
