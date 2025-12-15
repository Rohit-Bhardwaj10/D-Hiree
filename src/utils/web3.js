import { ethers } from "ethers";
import contractAddresses from "../../contract-addresses.json";
import CompanyRegistryABI from "../../artifacts/contracts/CompanyRegistry.sol/CompanyRegistry.json";
import JobPortalABI from "../../artifacts/contracts/JobPortal.sol/JobPortal.json";
import ApplicationManagerABI from "../../artifacts/contracts/ApplicationManager.sol/ApplicationManager.json";
import PaymentEscrowABI from "../../artifacts/contracts/PaymentEscrow.sol/PaymentEscrow.json";

let provider;
let signer;
let companyRegistryContract;
let jobPortalContract;
let applicationManagerContract;
let paymentEscrowContract;

// Initialize Web3
export async function initWeb3() {
  if (typeof window.ethereum !== "undefined") {
    try {
      // Request account access
      await window.ethereum.request({ method: "eth_requestAccounts" });
      
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();
      
      // Initialize contracts
      companyRegistryContract = new ethers.Contract(
        contractAddresses.companyRegistry,
        CompanyRegistryABI.abi,
        signer
      );
      
      jobPortalContract = new ethers.Contract(
        contractAddresses.jobPortal,
        JobPortalABI.abi,
        signer
      );
      
      applicationManagerContract = new ethers.Contract(
        contractAddresses.applicationManager,
        ApplicationManagerABI.abi,
        signer
      );
      
      // Initialize PaymentEscrow contract if address exists
      if (contractAddresses.paymentEscrow) {
        paymentEscrowContract = new ethers.Contract(
          contractAddresses.paymentEscrow,
          PaymentEscrowABI.abi,
          signer
        );
      }
      
      console.log("Web3 initialized successfully");
      return true;
    } catch (error) {
      console.error("Error initializing Web3:", error);
      return false;
    }
  } else {
    console.error("Please install MetaMask!");
    return false;
  }
}

// Get current wallet address
export async function getWalletAddress() {
  if (!signer) await initWeb3();
  return await signer.getAddress();
}

// Get contracts
export function getContracts() {
  return {
    companyRegistry: companyRegistryContract,
    jobPortal: jobPortalContract,
    applicationManager: applicationManagerContract,
    paymentEscrow: paymentEscrowContract,
  };
}

// Listen for account changes
export function onAccountsChanged(callback) {
  if (window.ethereum) {
    window.ethereum.on("accountsChanged", async (accounts) => {
      if (accounts.length > 0) {
        await initWeb3();
        callback(accounts[0]);
      } else {
        callback(null);
      }
    });
  }
}

// Listen for chain changes
export function onChainChanged(callback) {
  if (window.ethereum) {
    window.ethereum.on("chainChanged", (chainId) => {
      window.location.reload();
    });
  }
}

export { provider, signer };
