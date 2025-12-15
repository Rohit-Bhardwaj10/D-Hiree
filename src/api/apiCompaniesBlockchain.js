import { initWeb3, getContracts } from "@/utils/web3";
import { uploadToIPFS } from "@/utils/ipfs";

/**
 * Fetch all companies from blockchain
 */
export async function getCompanies() {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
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
    throw new Error("Failed to fetch companies from blockchain");
  }
}

/**
 * Add a new company to blockchain
 * @param {Object} companyData - Company data including name and logo
 */
export async function addNewCompany(token, _, companyData) {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
    // Upload logo to IPFS
    let logoUrl = "";
    if (companyData.logo) {
      logoUrl = await uploadToIPFS(companyData.logo);
      console.log("Logo uploaded to IPFS:", logoUrl);
    }
    
    // Register company on blockchain
    const tx = await companyRegistry.registerCompany(
      companyData.name,
      logoUrl
    );
    
    console.log("Transaction sent:", tx.hash);
    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt.hash);
    
    // Get the company ID from event
    const event = receipt.logs.find(
      (log) => log.fragment && log.fragment.name === "CompanyRegistered"
    );
    
    if (event) {
      const companyId = event.args[0];
      const company = await companyRegistry.getCompany(companyId);
      
      return [{
        id: Number(company.id),
        name: company.name,
        logo_url: company.logoUrl,
        owner: company.owner,
        created_at: new Date(Number(company.createdAt) * 1000).toISOString(),
      }];
    }
    
    throw new Error("Failed to retrieve company data");
  } catch (error) {
    console.error("Error adding company:", error);
    throw new Error("Failed to add company to blockchain");
  }
}

/**
 * Get companies owned by a specific address
 */
export async function getOwnerCompanies(ownerAddress) {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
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
    throw new Error("Failed to fetch owner companies");
  }
}

/**
 * Update company information
 */
export async function updateCompany(companyId, companyData) {
  try {
    await initWeb3();
    const { companyRegistry } = getContracts();
    
    // Upload new logo to IPFS if provided
    let logoUrl = companyData.logo_url;
    if (companyData.logo) {
      logoUrl = await uploadToIPFS(companyData.logo);
    }
    
    const tx = await companyRegistry.updateCompany(
      companyId,
      companyData.name,
      logoUrl
    );
    
    await tx.wait();
    
    const company = await companyRegistry.getCompany(companyId);
    
    return {
      id: Number(company.id),
      name: company.name,
      logo_url: company.logoUrl,
      owner: company.owner,
      created_at: new Date(Number(company.createdAt) * 1000).toISOString(),
    };
  } catch (error) {
    console.error("Error updating company:", error);
    throw new Error("Failed to update company");
  }
}
