# ⚡ Quick Start Guide

Get your blockchain crowdfunding platform running in **5 minutes**!

## 🎯 Prerequisites Checklist

- [ ] Node.js installed (v16+)
- [ ] MetaMask browser extension installed
- [ ] Sepolia testnet ETH (from faucet)
- [ ] Terminal/Command Prompt open

---

## 📦 Step 1: Install Dependencies (2 mins)

```bash
# Navigate to project
cd crowdfunding-platform

# Install blockchain packages
cd blockchain
npm install

# Install frontend packagescd
cd ../frontend
npm install
```

---

## 🔧 Step 2: Configure Environment (1 min)

```bash
# Create environment file
cd ../blockchain
cp .env.example .env
```

**Edit `.env` file:**

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY_HERE
PRIVATE_KEY=your_metamask_private_key_here
```

**Get Infura Key:**
1. Go to https://infura.io
2. Sign up (free)
3. Create project
4. Copy Sepolia endpoint

**Get MetaMask Private Key:**
1. Open MetaMask
2. Account menu → Account Details
3. Export Private Key
4. ⚠️ Never share this!

---

## 💰 Step 3: Get Test ETH (1 min)

Visit any faucet:
- https://sepoliafaucet.com/
- https://www.alchemy.com/faucets/ethereum-sepolia

Paste your MetaMask address → Get ETH

---

## 🚀 Step 4: Deploy Contract (1 min)

```bash
# Compile contract
cd blockchain
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

**Copy the contract address from output!**

Example output:
```
✅ Crowdfunding contract deployed to: 0x1234567890abcdef...
```

---

## 🎨 Step 5: Update Frontend & Launch (30 seconds)

**Edit:** `frontend/src/utils/contractConfig.js`

Change line 2:
```javascript
export const CONTRACT_ADDRESS = "PASTE_YOUR_ADDRESS_HERE";
```

**Start application:**
```bash
cd ../frontend
npm start
```

Browser opens at: http://localhost:3000

---

## ✅ You're Done!

### Test the Platform:

1. **Connect Wallet**
   - Click "Connect Wallet"
   - Approve in MetaMask

2. **Create Campaign**
   - Click "Create Campaign"
   - Fill form with milestones
   - Confirm transaction

3. **View Campaigns**
   - Click "Campaigns"
   - See your campaign listed

4. **Test Full Flow**
   - Switch MetaMask account
   - Contribute to campaign
   - Switch back to creator
   - Upload proof (use any text as IPFS hash for testing)
   - Switch to contributor
   - Approve milestone
   - Switch to creator
   - Release funds

---

## 🐛 Common Issues

**"MetaMask not found"**
→ Install MetaMask extension

**"Wrong network"**
→ App will auto-switch to Sepolia

**"Insufficient funds"**
→ Get more Sepolia ETH from faucet

**"Transaction failed"**
→ Check you have enough ETH for gas

---

## 🎉 What's Next?

- Read [README.md](README.md) for detailed usage
- Check [TECHNICAL_DOCS.md](TECHNICAL_DOCS.md) for architecture
- Explore the smart contract code
- Test milestone approval flow
- Customize the UI theme

---

## 📞 Need Help?

1. Check error message in console
2. Review README troubleshooting
3. Verify contract address is updated
4. Ensure you're on Sepolia network

---

**Enjoy building on blockchain! 🚀**
