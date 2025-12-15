const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log(`\n🌱 Seeding data to ${network.name} network...`);

  // 1. Get Contract Addresses
  const addressesFile = path.join(__dirname, "../contract-addresses.json");
  if (!fs.existsSync(addressesFile)) {
    console.error("❌ Error: contract-addresses.json not found. Deploy contracts first.");
    return;
  }
  const contractAddresses = JSON.parse(fs.readFileSync(addressesFile, "utf8"));

  // 2. Get Signers (Recruiters)
  const [deployer, recruiter1, recruiter2] = await ethers.getSigners();
  console.log(`Using accounts:\n - Deployer: ${deployer.address}\n - Recruiter 1: ${recruiter1.address}\n - Recruiter 2: ${recruiter2.address}`);

  // 3. Connect to Contracts
  const CompanyRegistry = await ethers.getContractFactory("CompanyRegistry");
  const JobPortal = await ethers.getContractFactory("JobPortal");

  const companyRegistry = CompanyRegistry.attach(contractAddresses.companyRegistry);
  const jobPortal = JobPortal.attach(contractAddresses.jobPortal);

  // 4. Create Companies
  console.log("\n🏢 Creating Companies...");

  const companies = [
    {
      name: "DeFi Protocol X",
      logo: "https://cryptologos.cc/logos/ethereum-eth-logo.png?v=025",
      signer: recruiter1
    },
    {
      name: "Web3 Solutions Ltd",
      logo: "https://cryptologos.cc/logos/polygon-matic-logo.png?v=025",
      signer: recruiter2
    },
    {
      name: "NFT Marketplace DAO",
      logo: "https://cryptologos.cc/logos/solana-sol-logo.png?v=025",
      signer: recruiter1
    }
  ];

  const companyIds = [];

  for (const comp of companies) {
    console.log(`Registering ${comp.name}...`);
    const tx = await companyRegistry.connect(comp.signer).registerCompany(comp.name, comp.logo);
    const receipt = await tx.wait();
    
    // Find CompanyRegistered event
    const event = receipt.logs.find(log => {
      try {
        const parsed = companyRegistry.interface.parseLog(log);
        return parsed.name === "CompanyRegistered";
      } catch (e) { return false; }
    });

    if (event) {
      const parsedLog = companyRegistry.interface.parseLog(event);
      const id = parsedLog.args[0];
      companyIds.push({ id, signer: comp.signer, name: comp.name });
      console.log(`✅ Registered ${comp.name} with ID: ${id}`);
    }
  }

  // 5. Create Jobs
  console.log("\n💼 Posting Jobs...");

  const jobs = [
    {
      title: "Senior Solidity Engineer",
      description: "We are looking for an expert in EVM smart contracts, auditing, and gas optimization. Must have 3+ years of experience with DeFi protocols.",
      location: "Remote (Global)",
      companyIndex: 0, 
      type: "contract",
      requirements: "Solidy, Hardhat, Foundry",
      techStack: "Solidity",
      experience: "Senior"
    },
    {
      title: "Frontend Web3 Developer",
      description: "Build beautiful DApp interfaces using React, Ethers.js, and TailwindCSS. Experience with WalletConnect and IPFS required.",
      location: "New York, USA (Hybrid)",
      companyIndex: 0, 
      type: "full-time",
      requirements: "React, Web3.js, Tailwind",
      techStack: "React",
      experience: "Mid"
    },
    {
      title: "Rust Protocol Architect",
      description: "Design and implement core protocol logic for our high-throughput Layer 1 blockchain.",
      location: "Berlin, Germany",
      companyIndex: 1, 
      type: "full-time",
      requirements: "Rust, Substrate",
      techStack: "Rust",
      experience: "Expert"
    },
    {
      title: "Smart Contract Auditor",
      description: "Review code, find vulnerabilities, and ensure the security of our ecosystem. Bounty program available.",
      location: "Remote",
      companyIndex: 2, 
      type: "freelance",
      requirements: "EVM Internals, Assembly",
      techStack: "Solidity",
      experience: "Senior"
    },
    {
      title: "DevRel Advocate",
      description: "Grow our developer community, write documentation, and speak at conferences about our tech stack.",
      location: "San Francisco, USA",
      companyIndex: 1, 
      type: "full-time",
      requirements: "Public Speaking, Technical Writing",
      techStack: "General",
      experience: "Mid"
    }
  ];

  for (const job of jobs) {
    const company = companyIds[job.companyIndex];
    if (!company) continue;

    console.log(`Posting "${job.title}" for ${company.name}...`);
    
    // function postJob(title, description, location, companyId, requirements, jobType, techStack, experience, isOpen)
    const tx = await jobPortal.connect(company.signer).postJob(
      job.title,
      job.description,
      job.location,
      company.id,
      job.requirements,
      job.type,
      job.techStack,
      job.experience,
      true // isOpen
    );
    await tx.wait();
    console.log(`✅ Posted: ${job.title}`);
  }

  console.log("\n✨ Seeding Complete! Refresh your frontend to see the changes.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
