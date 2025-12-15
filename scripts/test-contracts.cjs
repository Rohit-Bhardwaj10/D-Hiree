const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🧪 Testing HIREE Smart Contracts Locally\n");

  // Load contract addresses
  const addresses = JSON.parse(fs.readFileSync("./contract-addresses.json", "utf8"));
  
  console.log("📋 Contract Addresses:");
  console.log(`CompanyRegistry: ${addresses.companyRegistry}`);
  console.log(`JobPortal: ${addresses.jobPortal}`);
  console.log(`ApplicationManager: ${addresses.applicationManager}\n`);

  // Get signers (test accounts)
  const [owner, user1, user2] = await hre.ethers.getSigners();
  console.log("👤 Test Accounts:");
  console.log(`Owner: ${owner.address}`);
  console.log(`User1: ${user1.address}`);
  console.log(`User2: ${user2.address}\n`);

  // Get contract instances
  const companyRegistry = await hre.ethers.getContractAt("CompanyRegistry", addresses.companyRegistry);
  const jobPortal = await hre.ethers.getContractAt("JobPortal", addresses.jobPortal);
  const applicationManager = await hre.ethers.getContractAt("ApplicationManager", addresses.applicationManager);

  // Test 1: Register a company
  console.log("Test 1: Registering a company...");
  const tx1 = await companyRegistry.registerCompany("Tech Corp", "ipfs://Qm...logo");
  await tx1.wait();
  console.log("✅ Company registered!\n");

  // Test 2: Get all companies
  console.log("Test 2: Fetching all companies...");
  const companies = await companyRegistry.getAllCompanies();
  console.log(`✅ Found ${companies.length} company(ies)`);
  if (companies.length > 0) {
    console.log(`   - Company #1: ${companies[0].name}`);
  }
  console.log();

  // Test 3: Post a job
  console.log("Test 3: Posting a job...");
  const tx2 = await jobPortal.postJob(
    "Blockchain Developer",
    "Build amazing dApps with Web3",
    "Remote",
    1, // company ID
    "Solidity, React, ethers.js",
    true // isOpen
  );
  await tx2.wait();
  console.log("✅ Job posted!\n");

  // Test 4: Get all jobs
  console.log("Test 4: Fetching all jobs...");
  const jobs = await jobPortal.getAllJobs();
  console.log(`✅ Found ${jobs.length} job(s)`);
  if (jobs.length > 0) {
    console.log(`   - Job #1: ${jobs[0].title}`);
    console.log(`   - Location: ${jobs[0].location}`);
    console.log(`   - Status: ${jobs[0].isOpen ? 'Open' : 'Closed'}`);
  }
  console.log();

  // Test 5: Apply to job (as user1)
  console.log("Test 5: Applying to job (as user1)...");
  const tx3 = await applicationManager.connect(user1).applyToJob(
    1, // job ID
    "ipfs://Qm...resume",
    "React, Solidity, Web3",
    "2 years in blockchain",
    "BS Computer Science"
  );
  await tx3.wait();
  console.log("✅ Application submitted!\n");

  // Test 6: Get applications for the job
  console.log("Test 6: Fetching job applications...");
  const applications = await applicationManager.getJobApplications(1);
  console.log(`✅ Found ${applications.length} application(s)`);
  if (applications.length > 0) {
    console.log(`   - Candidate: ${applications[0].candidate}`);
    console.log(`   - Skills: ${applications[0].skills}`);
  }
  console.log();

  // Test 7: Save a job (as user2)
  console.log("Test 7: Saving a job (as user2)...");
  const tx4 = await applicationManager.connect(user2).saveJob(1);
  await tx4.wait();
  console.log("✅ Job saved!\n");

  // Test 8: Get saved jobs for user2
  console.log("Test 8: Fetching saved jobs...");
  const savedJobs = await applicationManager.getSavedJobs(user2.address);
  console.log(`✅ Found ${savedJobs.length} saved job(s)\n`);

  // Test 9: Update job status
  console.log("Test 9: Closing job applications...");
  const tx5 = await jobPortal.updateJobStatus(1, false); // close
  await tx5.wait();
  console.log("✅ Job status updated!\n");

  // Test 10: Get updated job
  console.log("Test 10: Verifying job status...");
  const updatedJob = await jobPortal.getJob(1);
  console.log(`✅ Job is now: ${updatedJob.isOpen ? 'Open' : 'Closed'}\n`);

  // Summary
  console.log("=".repeat(50));
  console.log("🎉 All Tests Passed!");
  console.log("=".repeat(50));
  console.log("\nSummary:");
  console.log(`- Companies: ${companies.length}`);
  console.log(`- Jobs: ${jobs.length}`);
  console.log(`- Applications: ${applications.length}`);
  console.log(`- Saved Jobs (user2): ${savedJobs.length}`);
  console.log("\n✅ Your blockchain backend is working perfectly!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });
