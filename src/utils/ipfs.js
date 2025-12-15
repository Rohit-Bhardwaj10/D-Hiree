// IPFS Upload utility - Replace Supabase Storage with IPFS
// Using Pinata as the IPFS service provider

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;

/**
 * Upload file to IPFS using Pinata
 * @param {File} file - The file to upload
 * @returns {Promise<string>} - IPFS hash (CID)
 */
export async function uploadToIPFS(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const metadata = JSON.stringify({
      name: file.name,
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append("pinataOptions", options);

    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Failed to upload to IPFS");
    }

    const data = await response.json();
    const ipfsHash = data.IpfsHash;
    
    // Return the full IPFS URL
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  } catch (error) {
    console.error("Error uploading to IPFS:", error);
    throw error;
  }
}

/**
 * Upload JSON data to IPFS
 * @param {Object} jsonData - The JSON object to upload
 * @returns {Promise<string>} - IPFS hash (CID)
 */
export async function uploadJSONToIPFS(jsonData) {
  try {
    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        body: JSON.stringify({
          pinataContent: jsonData,
          pinataMetadata: {
            name: "job-data",
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to upload JSON to IPFS");
    }

    const data = await response.json();
    const ipfsHash = data.IpfsHash;
    
    return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  } catch (error) {
    console.error("Error uploading JSON to IPFS:", error);
    throw error;
  }
}

/**
 * Fetch data from IPFS
 * @param {string} ipfsUrl - The IPFS URL or hash
 * @returns {Promise<any>} - The fetched data
 */
export async function fetchFromIPFS(ipfsUrl) {
  try {
    const response = await fetch(ipfsUrl);
    
    if (!response.ok) {
      throw new Error("Failed to fetch from IPFS");
    }

    // Try to parse as JSON, otherwise return as blob
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }
    
    return await response.blob();
  } catch (error) {
    console.error("Error fetching from IPFS:", error);
    throw error;
  }
}

/**
 * Alternative: Use web3.storage for free IPFS uploads
 * Uncomment if you prefer web3.storage over Pinata
 */

/*
import { Web3Storage } from 'web3.storage';

const WEB3_STORAGE_TOKEN = import.meta.env.VITE_WEB3_STORAGE_TOKEN;
const client = new Web3Storage({ token: WEB3_STORAGE_TOKEN });

export async function uploadToIPFSWeb3Storage(file) {
  try {
    const cid = await client.put([file]);
    return `https://${cid}.ipfs.w3s.link/${file.name}`;
  } catch (error) {
    console.error("Error uploading to IPFS:", error);
    throw error;
  }
}
*/
