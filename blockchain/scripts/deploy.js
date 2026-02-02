const hre = require("hardhat");

async function main() {
  console.log("Deploying Crowdfunding contract to Sepolia testnet...");

  // Get the contract factory
  const Crowdfunding = await hre.ethers.getContractFactory("Crowdfunding");
  
  // Deploy the contract
  const crowdfunding = await Crowdfunding.deploy();
  await crowdfunding.waitForDeployment();

  const contractAddress = await crowdfunding.getAddress();
  
  console.log("✅ Crowdfunding contract deployed to:", contractAddress);
  console.log("\n📋 Save this address for your frontend configuration!");
  console.log("\nContract Address:", contractAddress);
  
  // Wait for a few block confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  await crowdfunding.deploymentTransaction().wait(6);
  
  console.log("\n✅ Deployment complete!");
  console.log("\n📝 Next steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update frontend/src/utils/contractConfig.js with this address");
  console.log("3. Verify the contract on Etherscan (optional):");
  console.log(`   npx hardhat verify --network sepolia ${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
