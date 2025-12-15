# HIREE - Decentralized Software Development Freelance Platform

A fully decentralized freelance platform for software developers, built on Ethereum blockchain. All job postings, company registrations, and applications are stored on-chain.

## 🔗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│                    http://localhost:5173                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Smart Contracts                         │
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │  JobPortal.sol  │  │CompanyRegistry  │  │ Application │ │
│  │                 │  │     .sol        │  │ Manager.sol │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
│                                                              │
│              Ethereum (Hardhat Local Node)                   │
│                 http://127.0.0.1:8545                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    IPFS (Pinata/Web3.Storage)                │
│              For logos, resumes, and documents               │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- **Node.js v18+** - [Download here](https://nodejs.org/)
- **MetaMask Browser Extension** - [Install here](https://metamask.io/)

### 1. Install Dependencies

```bash
# Install all dependencies
npm install
```

### 2. Start Local Blockchain

```bash
# Terminal 1: Start Hardhat node
npx hardhat node
```

This starts a local Ethereum network on `http://127.0.0.1:8545` with test accounts.

**Important**: Copy one of the private keys shown in the terminal to import into MetaMask.

### 3. Deploy Smart Contracts

```bash
# Terminal 2: Deploy contracts
npx hardhat run scripts/deploy.js --network localhost
```

This deploys:
- `JobPortal` - For posting and managing jobs
- `CompanyRegistry` - For registering companies
- `ApplicationManager` - For job applications

Contract addresses are saved to `contract-addresses.json`.

### 4. Configure MetaMask

1. Open MetaMask
2. Add Network:
   - **Network Name**: Hardhat Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 31337
   - **Currency**: ETH
3. Import Account using a private key from the Hardhat node output

### 5. Start Frontend

```bash
# Terminal 3: Start React app
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 📁 Project Structure

```
HIREE-main/
├── contracts/              # Solidity smart contracts
│   ├── JobPortal.sol       # Job posting & management
│   ├── CompanyRegistry.sol # Company registration
│   └── ApplicationManager.sol # Job applications
├── scripts/                # Deployment scripts
│   └── deploy.js
├── src/                    # React frontend
│   ├── api/               # Blockchain API calls
│   ├── utils/             # Web3 & IPFS utilities
│   ├── components/        # UI components
│   └── pages/             # Page components
├── public/                 # Static assets
├── hardhat.config.cjs      # Hardhat configuration
└── contract-addresses.json # Deployed contract addresses
```

---

## 🛠️ Smart Contracts

### JobPortal.sol
| Function | Description |
|----------|-------------|
| `postJob()` | Post a new job (recruiter) |
| `getAllJobs()` | Get all active jobs |
| `getJob(id)` | Get single job details |
| `updateJobStatus()` | Open/close hiring |
| `deleteJob()` | Remove a job listing |

### CompanyRegistry.sol
| Function | Description |
|----------|-------------|
| `registerCompany()` | Register a new company |
| `getAllCompanies()` | Get all registered companies |
| `getCompany(id)` | Get company details |
| `updateCompany()` | Update company info |

### ApplicationManager.sol
| Function | Description |
|----------|-------------|
| `applyToJob()` | Submit job application |
| `getJobApplications()` | Get applications for a job |
| `getCandidateApplications()` | Get user's applications |
| `updateApplicationStatus()` | Update application status |
| `saveJob()` / `unsaveJob()` | Save/unsave jobs |

---

## 🔧 Environment Variables

Create a `.env` file in the project root:

```env
# Blockchain Configuration
VITE_BLOCKCHAIN_NETWORK=localhost
VITE_RPC_URL=http://127.0.0.1:8545

# IPFS Configuration (Pinata)
VITE_PINATA_API_KEY=your_pinata_api_key
VITE_PINATA_SECRET_KEY=your_pinata_secret_key
VITE_PINATA_JWT=your_pinata_jwt_token

# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

---

## 🧪 Testing Contracts

```bash
# Run contract tests
npx hardhat test

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

---

## 🚀 Deployment to Testnet

### Deploy to Sepolia Testnet

1. Update `.env`:
```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_wallet_private_key
```

2. Deploy:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

---

## 📝 How It Works

### For Companies
1. Connect MetaMask wallet
2. Register your company (stored on blockchain)
3. Post jobs with tech stack, experience requirements
4. Review applications on-chain

### For Developers
1. Connect MetaMask wallet
2. Browse decentralized job listings
3. Apply with resume (uploaded to IPFS)
4. Track application status on-chain

### Data Storage
- **On-Chain**: Job listings, company info, applications, statuses
- **IPFS**: Resumes, company logos, large documents
- **Local**: FAQs (static content)

---

## 🛑 Stopping the Project

```bash
# Stop Hardhat node
Ctrl+C in the Hardhat terminal

# Stop frontend
Ctrl+C in the frontend terminal
```

---

## 📜 License

MIT License