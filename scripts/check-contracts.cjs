const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const addressesFile = path.join(__dirname, "../contract-addresses.json");
  const contractAddresses = JSON.parse(fs.readFileSync(addressesFile, "utf8"));
  
  console.log("Checking contracts at:", contractAddresses);

  const CompanyRegistry = await ethers.getContractFactory("CompanyRegistry");
  const companyRegistry = CompanyRegistry.attach(contractAddresses.companyRegistry);
  
  try {
    const count = await companyRegistry.companyCount();
    console.log("Current company count:", count.toString());
  } catch (e) {
    console.error("Error reading from CompanyRegistry:", e);
  }
}

main().catch(console.error);
