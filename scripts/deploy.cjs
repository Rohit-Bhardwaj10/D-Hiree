const hre = require("hardhat");

async function main() {
  console.log("Deploying HIREE Blockchain Contracts...");

  // Deploy CompanyRegistry
  const CompanyRegistry = await hre.ethers.getContractFactory("CompanyRegistry");
  const companyRegistry = await CompanyRegistry.deploy();
  await companyRegistry.waitForDeployment();
  const companyRegistryAddress = await companyRegistry.getAddress();
  console.log(`CompanyRegistry deployed to: ${companyRegistryAddress}`);

  // Deploy JobPortal
  const JobPortal = await hre.ethers.getContractFactory("JobPortal");
  const jobPortal = await JobPortal.deploy();
  await jobPortal.waitForDeployment();
  const jobPortalAddress = await jobPortal.getAddress();
  console.log(`JobPortal deployed to: ${jobPortalAddress}`);

  // Deploy ApplicationManager
  const ApplicationManager = await hre.ethers.getContractFactory("ApplicationManager");
  const applicationManager = await ApplicationManager.deploy();
  await applicationManager.waitForDeployment();
  const applicationManagerAddress = await applicationManager.getAddress();
  console.log(`ApplicationManager deployed to: ${applicationManagerAddress}`);

  // Deploy PaymentEscrow
  const PaymentEscrow = await hre.ethers.getContractFactory("PaymentEscrow");
  const paymentEscrow = await PaymentEscrow.deploy();
  await paymentEscrow.waitForDeployment();
  const paymentEscrowAddress = await paymentEscrow.getAddress();
  console.log(`PaymentEscrow deployed to: ${paymentEscrowAddress}`);

  // Save deployment addresses
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    companyRegistry: companyRegistryAddress,
    jobPortal: jobPortalAddress,
    applicationManager: applicationManagerAddress,
    paymentEscrow: paymentEscrowAddress,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    "./contract-addresses.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment complete!");
  console.log("Contract addresses saved to contract-addresses.json");
  console.log("\nDeployment Summary:");
  console.log("===================");
  console.log(`Network: ${hre.network.name}`);
  console.log(`CompanyRegistry: ${companyRegistryAddress}`);
  console.log(`JobPortal: ${jobPortalAddress}`);
  console.log(`ApplicationManager: ${applicationManagerAddress}`);
  console.log(`PaymentEscrow: ${paymentEscrowAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
