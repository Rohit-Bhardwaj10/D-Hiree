# DHiree

DHiree is a decentralized freelance platform connecting developers with companies using blockchain technology. It ensures transparent job postings, application tracking, and secure payments via smart contracts on the Ethereum network.

## ✨ Features

- **Trustless Hiring:** All job listings and company data are verified on the blockchain.
- **Crypto Payments:** Instant and secure payments using Smart Escrows.
- **On-Chain Reputation:** Build a verifiable portfolio of freelance work.
- **Zero Platform Fees:** Connect directly with clients without intermediaries.
- **Decentralized Storage:** Resumes and logos stored securely on IPFS.

## 🛠️ Tech Stack

- **Frontend:** React + Vite, TailwindCSS
- **Blockchain:** Solidity, Hardhat
- **Authentication:** MetaMask / Web3 Wallets
- **Storage:** IPFS (Pinata)

## 🚀 Getting Started

### 1. Start Local Blockchain
```bash
npm run blockchain:node
```

### 2. Deploy Contracts & Seed Data
```bash
# In a new terminal
npm run deploy:local
npm run seed:local  # (Optional: Populates mock data)
```

### 3. Start Application
```bash
npm run dev
```

Visit `http://localhost:5173` to start hiring or finding work.

---
**Made with ❤️ by Rohit Bhardwaj**