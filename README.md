#  Social Fund - Blockchain Crowdfunding Platform

A complete blockchain-based crowdfunding platform for social welfare projects with **milestone-based fund release** implemented on Ethereum Sepolia testnet.

##  Key Features

###  Milestone-Based Fund Control
- **Funds are NOT released automatically** - creator must prove milestone completion
- **Democratic approval system** - contributors vote to approve milestones
- **Sequential release** - previous milestones must be completed before next ones
- **Majority voting** - requires >50% contributor approval before fund release
- **IPFS proof storage** - creators upload completion proof for verification

###  Security & Transparency
- All campaign and milestone data stored **on-chain** (no database)
- Complete audit trail of contributions, approvals, and fund releases
- Smart contract enforces all business logic
- Contributor-only approval rights

###  Technical Stack
- **Blockchain**: Solidity + Hardhat
- **Network**: Sepolia Testnet
- **Frontend**: React (JavaScript) + ethers.js
- **Wallet**: MetaMask

---
