import { initWeb3, getContracts } from "@/utils/web3";

/**
 * Convert file to base64 data URL (for local testing without IPFS)
 */
async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Fetch all companies from blockchain
 */
export async function getCompanies() {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
    if (!companyRegistry) {
      console.error("CompanyRegistry contract not initialized");
      return [];
    }
    
    const companies = await companyRegistry.getAllCompanies();
    
    // Transform blockchain data to match frontend format
    return companies.map((company) => ({
      id: Number(company.id),
      name: company.name,
      logo_url: company.logoUrl,
      owner: company.owner,
      created_at: new Date(Number(company.createdAt) * 1000).toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching companies:", error);
    return [];
  }
}

/**
 * Add a new company to blockchain
 */
export async function addNewCompany(token, _, companyData) {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
    if (!companyRegistry) {
      throw new Error("CompanyRegistry contract not initialized. Make sure MetaMask is connected.");
    }
    
    // For local testing: use a placeholder image URL
    // Data URLs are too large to store on blockchain
    // In production, you'd upload to IPFS/Pinata and use that URL
    let logoUrl = "https://via.placeholder.com/150?text=" + encodeURIComponent(companyData.name.charAt(0));
    
    console.log("Registering company on blockchain:", companyData.name);
    console.log("Using logo URL:", logoUrl);
    
    // Register company on blockchain
    const tx = await companyRegistry.registerCompany(
      companyData.name,
      logoUrl
    );
    
    console.log("Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt.transactionHash || receipt.hash);
    
    // Get the company ID from event
    let companyId;
    
    // Try to find the event in logs
    for (const log of receipt.logs) {
      try {
        const parsedLog = companyRegistry.interface.parseLog(log);
        if (parsedLog && parsedLog.name === "CompanyRegistered") {
          companyId = parsedLog.args[0];
          break;
        }
      } catch (e) {
        // Not this event, continue
      }
    }
    
    if (companyId) {
      const company = await companyRegistry.getCompany(companyId);
      
      return [{
        id: Number(company.id),
        name: company.name,
        logo_url: company.logoUrl,
        owner: company.owner,
        created_at: new Date(Number(company.createdAt) * 1000).toISOString(),
      }];
    }
    
    // If we couldn't find the event, just refetch all companies
    console.log("Could not find event, refetching companies...");
    const companies = await getCompanies();
    return companies.slice(-1); // Return the last added company
  } catch (error) {
    console.error("Error adding company:", error);
    // Provide more specific error message
    if (error.code === "ACTION_REJECTED") {
      throw new Error("Transaction was rejected by user");
    }
    throw new Error(`Failed to add company: ${error.message || error}`);
  }
}

/**
 * Get companies owned by a specific address
 */
export async function getOwnerCompanies(ownerAddress) {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
    if (!companyRegistry || !ownerAddress) {
      return [];
    }
    
    const companies = await companyRegistry.getOwnerCompanies(ownerAddress);
    
    return companies.map((company) => ({
      id: Number(company.id),
      name: company.name,
      logo_url: company.logoUrl,
      owner: company.owner,
      created_at: new Date(Number(company.createdAt) * 1000).toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching owner companies:", error);
    return [];
  }
}

/**
 * Fetch FAQs - stored locally for decentralized version
 */
export async function getFaqs() {
  return [
    {
      id: 1,
      question: "What is DHiree?",
      answer: "DHiree is a decentralized platform that connects software developers with tech companies using blockchain technology. All job postings, applications, and company data are stored on the Ethereum blockchain."
    },
    {
      id: 2,
      question: "How do I post a job?",
      answer: "Connect your MetaMask wallet, navigate to 'Post Job', fill in the job details, and submit the transaction. The job will be permanently recorded on the blockchain."
    },
    {
      id: 3,
      question: "How can I search for work?",
      answer: "Browse the job listings page to view all available positions. You can filter by location, company, or search by job title. All data is fetched directly from smart contracts."
    },
    {
      id: 4,
      question: "How do I apply for a job?",
      answer: "Click on a job listing and use the 'Apply' button. Your application is submitted as a blockchain transaction, ensuring transparency and immutability."
    },
    {
      id: 5,
      question: "Can I save jobs to apply later?",
      answer: "Yes! Click the heart icon on any job card to save it. Saved jobs are linked to your wallet address on the blockchain."
    },
    {
      id: 6,
      question: "How do I track my job applications?",
      answer: "Visit the 'My Applications' section in your profile. All application statuses are updated on-chain by recruiters."
    }
  ];
}
