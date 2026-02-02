# 🌱 Social Fund - Blockchain Crowdfunding Platform

A complete blockchain-based crowdfunding platform for social welfare projects with **milestone-based fund release** implemented on Ethereum Sepolia testnet.

## 🎯 Key Features

### ✅ Milestone-Based Fund Control
- **Funds are NOT released automatically** - creator must prove milestone completion
- **Democratic approval system** - contributors vote to approve milestones
- **Sequential release** - previous milestones must be completed before next ones
- **Majority voting** - requires >50% contributor approval before fund release
- **IPFS proof storage** - creators upload completion proof for verification

### 🔐 Security & Transparency
- All campaign and milestone data stored **on-chain** (no database)
- Complete audit trail of contributions, approvals, and fund releases
- Smart contract enforces all business logic
- Contributor-only approval rights

### 💎 Technical Stack
- **Blockchain**: Solidity + Hardhat
- **Network**: Sepolia Testnet
- **Frontend**: React (JavaScript) + ethers.js
- **Wallet**: MetaMask
- **Theme**: Black & Green

---

## 📁 Project Structure

```
crowdfunding-platform/
├── blockchain/
│   ├── contracts/
│   │   └── Crowdfunding.sol          # Main smart contract
│   ├── scripts/
│   │   └── deploy.js                  # Deployment script
│   ├── hardhat.config.js              # Hardhat configuration
│   ├── package.json
│   └── .env.example                   # Environment variables template
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js              # Navigation bar with wallet
    │   ├── pages/
    │   │   ├── LandingPage.js         # Home page
    │   │   ├── CampaignListing.js     # All campaigns
    │   │   ├── CampaignDetail.js      # Campaign details + milestones
    │   │   └── CreateCampaign.js      # Create new campaign
    │   ├── utils/
    │   │   ├── Web3Context.js         # Web3 provider
    │   │   └── contractConfig.js      # Contract ABI & address
    │   ├── App.js                     # Main app with routing
    │   ├── index.js                   # Entry point
    │   └── index.css                  # Global styles
    ├── public/
    │   └── index.html
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites

1. **Node.js** (v16 or higher)
2. **MetaMask** browser extension
3. **Sepolia ETH** (get from faucets)

### Step 1: Clone & Install

```bash
# Navigate to project root
cd crowdfunding-platform

# Install blockchain dependencies
cd blockchain
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Configure Environment

```bash
# In blockchain directory
cd blockchain
cp .env.example .env
```

Edit `.env` file:
```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_metamask_private_key_here
```

**Get Infura RPC URL:**
1. Sign up at https://infura.io
2. Create new project
3. Copy Sepolia endpoint URL

**Get MetaMask Private Key:**
1. Open MetaMask
2. Click account menu → Account Details
3. Export Private Key (⚠️ NEVER share this!)

### Step 3: Get Sepolia Test ETH

Get free Sepolia ETH from these faucets:
- https://sepoliafaucet.com/
- https://www.alchemy.com/faucets/ethereum-sepolia
- https://faucet.quicknode.com/ethereum/sepolia

You'll need Sepolia ETH for:
- Deploying the contract (~0.01 ETH)
- Creating campaigns (gas fees)
- Contributing to campaigns

---

## 📝 Deployment

### Step 1: Compile Smart Contract

```bash
cd blockchain
npx hardhat compile
```

You should see: `Compiled 1 Solidity file successfully`

### Step 2: Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Output:**
```
Deploying Crowdfunding contract to Sepolia testnet...
✅ Crowdfunding contract deployed to: 0x1234...5678
📋 Save this address for your frontend configuration!
```

**⚠️ IMPORTANT: Copy the contract address!**

### Step 3: Update Frontend Configuration

Open `frontend/src/utils/contractConfig.js` and update:

```javascript
export const CONTRACT_ADDRESS = "0x1234...5678"; // Your deployed address
```

### Step 4: Start Frontend

```bash
cd frontend
npm start
```

Application opens at: http://localhost:3000

---

## 🎮 Using the Application

### 1️⃣ Connect Wallet

1. Click **"Connect Wallet"** button
2. MetaMask will prompt you to connect
3. Select Sepolia network (app will auto-switch)
4. Approve connection

### 2️⃣ Create a Campaign

1. Click **"Create Campaign"**
2. Fill in campaign details:
   - Title (e.g., "Clean Water for Rural Villages")
   - Description
   - Goal Amount (ETH)
   - Duration (days)
3. Add milestones:
   - Click **"+ Add Milestone"**
   - Enter title, description, and amount for each
   - **IMPORTANT**: Sum of milestone amounts must equal goal
4. Click **"Create Campaign"**
5. Confirm transaction in MetaMask
6. Wait for confirmation

### 3️⃣ Contribute to Campaign

1. Browse campaigns
2. Click on a campaign
3. Enter contribution amount (ETH)
4. Click **"Contribute"**
5. Confirm transaction in MetaMask

### 4️⃣ Milestone Workflow

#### **Creator Side:**

1. **Complete milestone work** (off-chain)
2. **Upload proof to IPFS:**
   - Use https://www.pinata.cloud/ or similar
   - Upload documents/photos proving completion
   - Copy IPFS hash
3. **Submit proof on platform:**
   - Click **"📤 Upload Proof"**
   - Paste IPFS hash
   - Submit transaction
4. **Wait for contributor approval**
5. **Release funds when approved:**
   - Click **"💰 Release Funds"** (appears when majority approves)
   - Confirm transaction
   - ETH transferred to creator's wallet

#### **Contributor Side:**

1. **Review proof:**
   - Click on IPFS link to view proof documents
   - Verify milestone completion
2. **Vote to approve:**
   - Click **"✅ Approve Milestone"**
   - Confirm transaction
3. **Track approval progress:**
   - See approval count: "3 / 5 required"

---

## 🔧 Smart Contract Functions

### Core Functions

**createCampaign()**
```solidity
function createCampaign(
    string memory _title,
    string memory _description,
    uint256 _goal,
    uint256 _durationDays,
    string[] memory _milestoneTitles,
    string[] memory _milestoneDescriptions,
    uint256[] memory _milestoneAmounts
)
```
- Creates new campaign with milestones
- Validates milestone amounts sum to goal
- Emits `CampaignCreated` event

**contributeToCampaign()**
```solidity
function contributeToCampaign(uint256 _campaignId) payable
```
- Accepts ETH contributions
- Tracks individual contributor amounts
- Emits `ContributionReceived` event

**uploadMilestoneProof()**
```solidity
function uploadMilestoneProof(
    uint256 _campaignId,
    uint256 _milestoneId,
    string memory _ipfsHash
)
```
- Creator uploads IPFS proof hash
- Sets completion timestamp
- Emits `MilestoneProofUploaded` event

**approveMilestone()**
```solidity
function approveMilestone(
    uint256 _campaignId,
    uint256 _milestoneId
)
```
- **Only contributors can call**
- Checks proof exists
- Prevents double-voting
- Emits `MilestoneApproved` event

**releaseMilestoneFunds()**
```solidity
function releaseMilestoneFunds(
    uint256 _campaignId,
    uint256 _milestoneId
)
```
- **Only creator can call**
- Requires majority approval (>50%)
- Checks previous milestones released
- Transfers ETH to creator
- Emits `MilestoneFundsReleased` event

### View Functions

- `getCampaignDetails()` - Get campaign info
- `getMilestoneDetails()` - Get milestone info
- `getContribution()` - Get user's contribution
- `getContributors()` - List all contributors
- `hasApprovedMilestone()` - Check approval status

---

## 🔐 Security Features

### Access Control
- ✅ Only contributors can approve milestones
- ✅ Only creator can upload proof and release funds
- ✅ One vote per contributor per milestone
- ✅ Cannot approve milestone twice

### Business Logic Validation
- ✅ Milestone amounts must sum to goal
- ✅ Cannot release funds without majority approval
- ✅ Must upload proof before approval
- ✅ Previous milestones must be released first
- ✅ Cannot contribute after deadline

### Fund Safety
- ✅ All funds stored in smart contract
- ✅ No automatic withdrawals
- ✅ Democratic control through voting
- ✅ Transparent audit trail

---

## 🧪 Testing

### Local Testing (Optional)

```bash
# Start local Hardhat node
cd blockchain
npx hardhat node

# In new terminal, deploy to local network
npx hardhat run scripts/deploy.js --network localhost

# Update frontend contractConfig.js with local address
# Update CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"

# Start frontend
cd frontend
npm start
```

### Sepolia Testing

1. Deploy to Sepolia (as shown above)
2. Use different MetaMask accounts to test:
   - Account 1: Create campaign
   - Account 2: Contribute
   - Account 3: Contribute
   - Account 1: Upload proof
   - Accounts 2 & 3: Approve milestone
   - Account 1: Release funds

---

## 📊 Milestone Logic Flow

```
1. Campaign Created
   └─> Milestones defined with amounts

2. Contributors Donate
   └─> ETH locked in contract

3. Creator Completes Milestone 1
   └─> Uploads IPFS proof
   
4. Contributors Review Proof
   └─> Vote to approve
   └─> Need >50% approval

5. Approval Threshold Reached
   └─> Creator releases funds
   └─> ETH transferred to creator
   
6. Repeat for Milestone 2, 3, etc.
   └─> Previous milestone must be released first
```

---

## 🌐 IPFS for Proof Storage

### Why IPFS?
- Decentralized file storage
- Content-addressed (hash-based)
- Permanent and immutable
- Perfect for proof documents

### How to Upload:

**Option 1: Pinata (Recommended)**
1. Sign up at https://www.pinata.cloud
2. Upload files (images, PDFs, documents)
3. Copy IPFS hash (e.g., `QmX7...abc`)
4. Paste in platform

**Option 2: NFT.Storage**
1. Visit https://nft.storage
2. Upload files
3. Copy CID hash

**Option 3: Local IPFS**
```bash
# Install IPFS
npm install -g ipfs

# Add file
ipfs add proof-document.pdf

# Copy hash from output
```

---

## 🐛 Troubleshooting

### "Please install MetaMask"
- Install MetaMask extension
- Refresh page

### "Wrong network" / "Switch to Sepolia"
- Click "Switch Network" in error message
- Or manually switch in MetaMask

### "Insufficient funds"
- Get Sepolia ETH from faucets
- Check you're on Sepolia network

### "Transaction failed"
- Check you have enough ETH for gas
- Verify all inputs are correct
- Check contract address is updated

### "Sum of milestone amounts must equal goal"
- Calculate total milestone amounts
- Ensure they exactly match goal amount
- Use same decimal precision

### Contract not deployed
1. Verify `.env` has correct values
2. Check you have Sepolia ETH
3. Try deploying again
4. Copy new contract address to frontend

---

## 🎨 UI Theme

- **Primary**: Black (#000000)
- **Accent**: Green (#00ff00)
- **Background**: Dark gradient
- **Borders**: Glowing green
- **Text**: White/Gray

---

## 📜 Smart Contract Verification (Optional)

Verify on Etherscan:

```bash
npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
```

Benefits:
- Public source code
- Direct contract interaction
- Increased trust

---

## 🚨 Important Notes

1. **Private Keys**: Never commit `.env` to version control
2. **Testnet Only**: This is configured for Sepolia testnet
3. **Gas Costs**: All transactions require ETH for gas
4. **Milestone Sum**: Must equal campaign goal exactly
5. **IPFS**: Proof documents should be uploaded to IPFS
6. **Approval**: Need majority (>50%) of contributors
7. **Sequential**: Milestones must be released in order

---

## 🔄 Mainnet Deployment (Future)

To deploy to Ethereum mainnet:

1. Update `hardhat.config.js` with mainnet config
2. Get mainnet ETH
3. Test thoroughly on testnet first
4. Consider security audit
5. Update frontend configuration

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review smart contract comments
3. Test on Sepolia first
4. Verify MetaMask connection

---

## 📄 License

MIT License - Feel free to use for your projects

---

## 🎯 Summary

You now have a **complete, functional blockchain crowdfunding platform** with:

✅ Milestone-based fund release
✅ Contributor voting system
✅ IPFS proof verification
✅ On-chain data storage
✅ MetaMask integration
✅ Sepolia testnet deployment
✅ Professional UI (Black & Green)

**Ready to launch!** Follow the setup steps, deploy to Sepolia, and start creating social impact campaigns! 🚀
