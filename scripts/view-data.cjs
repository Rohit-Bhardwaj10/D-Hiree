const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const addressesFile = path.join(__dirname, "../contract-addresses.json");
  if (!fs.existsSync(addressesFile)) {
    console.error("❌ Contracts not deployed.");
    return;
  }
  const addresses = JSON.parse(fs.readFileSync(addressesFile, "utf8"));
  
  const CompanyRegistry = await ethers.getContractFactory("CompanyRegistry");
  const JobPortal = await ethers.getContractFactory("JobPortal");
  const ApplicationManager = await ethers.getContractFactory("ApplicationManager");

  const companyRegistry = CompanyRegistry.attach(addresses.companyRegistry);
  const jobPortal = JobPortal.attach(addresses.jobPortal);
  const applicationManager = ApplicationManager.attach(addresses.applicationManager);

  console.log("\n🔍 BLOCKCHAIN DATA EXPLORER");
  console.log("===========================");

  // 1. COMPANIES
  const companies = await companyRegistry.getAllCompanies();
  console.log(`\n🏢 COMPANIES (${companies.length})`);
  console.table(companies.map(c => ({
    ID: c.id.toString(),
    Name: c.name,
    Owner: c.owner.slice(0, 10) + "..."
  })));

  // 2. JOBS
  const jobs = await jobPortal.getAllJobs();
  console.log(`\n💼 JOBS (${jobs.length})`);
  console.table(jobs.map(j => ({
    ID: j.id.toString(),
    Title: j.title.slice(0, 30),
    CompanyID: j.companyId.toString(),
    Type: j.jobType,
    Recruiter: j.recruiter.slice(0, 10) + "..."
  })));

  // 3. APPLICATIONS
  console.log(`\n📄 APPLICATIONS`);
  // We need to fetch count or iterate since there's no "getAllApplications" helper exposed globally usually
  // But we can check for recent IDs
  try {
    const apps = [];
    for(let i=1; i<=20; i++) {
        try {
            const app = await applicationManager.getApplication(i);
            if(app.candidate !== ethers.ZeroAddress) {
                apps.push(app);
            }
        } catch(e) { break; }
    }
    
    if (apps.length > 0) {
        console.table(apps.map(a => ({
            ID: a.id.toString(),
            JobID: a.jobId.toString(),
            Candidate: a.candidate.slice(0, 10) + "...",
            Status: ["Applied", "Interviewing", "Hired", "Rejected"][a.status]
        })));
    } else {
        console.log("No applications found yet.");
    }
  } catch(e) { console.log("Could not fetch applications"); }

  console.log("\n===========================");
}

main().catch(console.error);
