# Technical Architecture Documentation

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌────────────┐ │
│  │ Landing  │  │ Campaign  │  │ Campaign │  │   Create   │ │
│  │   Page   │  │  Listing  │  │  Detail  │  │  Campaign  │ │
│  └──────────┘  └───────────┘  └──────────┘  └────────────┘ │
│                              ↕                                │
│                    ┌──────────────────┐                      │
│                    │  Web3 Context    │                      │
│                    │  (ethers.js)     │                      │
│                    └──────────────────┘                      │
└─────────────────────────────────────────────────────────────┘
                              ↕
                    ┌──────────────────┐
                    │    MetaMask      │
                    │  (Web3 Provider) │
                    └──────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                  Ethereum Sepolia Testnet                    │
│                                                               │
│          ┌──────────────────────────────────┐               │
│          │   Crowdfunding Smart Contract    │               │
│          │                                  │               │
│          │  ┌────────────────────────────┐ │               │
│          │  │   Campaign Struct          │ │               │
│          │  │   - creator                │ │               │
│          │  │   - title, description     │ │               │
│          │  │   - goal, deadline         │ │               │
│          │  │   - totalFunds             │ │               │
│          │  │   - milestones[]           │ │               │
│          │  │   - contributions{}        │ │               │
│          │  │   - contributors[]         │ │               │
│          │  └────────────────────────────┘ │               │
│          │                                  │               │
│          │  ┌────────────────────────────┐ │               │
│          │  │   Milestone Struct         │ │               │
│          │  │   - title, description     │ │               │
│          │  │   - amount                 │ │               │
│          │  │   - approvalCount          │ │               │
│          │  │   - released (bool)        │ │               │
│          │  │   - completionDate         │ │               │
│          │  │   - proofIPFSHash          │ │               │
│          │  │   - approvals{}            │ │               │
│          │  └────────────────────────────┘ │               │
│          └──────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                              ↕
                    ┌──────────────────┐
                    │       IPFS       │
                    │ (Proof Storage)  │
                    └──────────────────┘
```

---

## Smart Contract Architecture

### Data Structures

#### Campaign Struct
```solidity
struct Campaign {
    address payable creator;           // Campaign creator's address
    string title;                      // Campaign title
    string description;                // Campaign description
    uint256 goal;                      // Funding goal in wei
    uint256 deadline;                  // Campaign end timestamp
    uint256 totalFunds;                // Total ETH collected
    uint256 milestoneCount;            // Number of milestones
    bool exists;                       // Existence flag
    mapping(uint256 => Milestone) milestones;    // Milestone mapping
    mapping(address => uint256) contributions;   // Contributor => amount
    address[] contributors;            // Array of contributor addresses
}
```

#### Milestone Struct
```solidity
struct Milestone {
    string title;                      // Milestone title
    string description;                // Milestone description
    uint256 amount;                    // ETH amount for this milestone
    uint256 approvalCount;             // Number of approvals received
    bool released;                     // Whether funds are released
    uint256 completionDate;            // When creator marked as complete
    string proofIPFSHash;              // IPFS hash of proof documents
    mapping(address => bool) approvals; // Contributor => approved
}
```

### State Variables

```solidity
mapping(uint256 => Campaign) public campaigns;  // Campaign ID => Campaign
uint256 public campaignCount;                    // Total number of campaigns
```

### Key Functions

#### 1. createCampaign()

**Purpose**: Create a new campaign with multiple milestones

**Validation**:
- Goal must be > 0
- Duration must be > 0
- All milestone arrays must have same length
- At least one milestone required
- Sum of milestone amounts must equal goal
- Each milestone amount must be > 0

**Process**:
1. Validate inputs
2. Create new campaign ID
3. Set campaign properties
4. Create each milestone
5. Increment campaign count
6. Emit CampaignCreated event

**Access**: Public (anyone can create)

---

#### 2. contributeToCampaign()

**Purpose**: Contribute ETH to a campaign

**Validation**:
- Campaign must exist
- Campaign must not be expired
- Contribution must be > 0

**Process**:
1. Check if first-time contributor
2. Add to contributors array if new
3. Update contributor's amount
4. Update total funds
5. Emit ContributionReceived event

**Access**: Public payable (anyone can contribute)

---

#### 3. uploadMilestoneProof()

**Purpose**: Creator uploads IPFS hash of completion proof

**Validation**:
- Campaign must exist
- Only creator can call
- Milestone ID must be valid
- Milestone not already released
- IPFS hash not empty

**Process**:
1. Store IPFS hash
2. Record completion timestamp
3. Emit MilestoneProofUploaded event

**Access**: Creator only

---

#### 4. approveMilestone()

**Purpose**: Contributor approves a milestone for fund release

**Validation**:
- Campaign must exist
- Only contributors can call
- Milestone ID must be valid
- Milestone not already released
- Contributor hasn't already approved
- Proof must exist
- Previous milestone must be released (if not first)

**Process**:
1. Mark contributor as approved
2. Increment approval count
3. Emit MilestoneApproved event

**Access**: Contributors only

**Critical Logic**:
```solidity
require(
    campaigns[_campaignId].contributions[msg.sender] > 0,
    "Only contributors can approve milestones"
);
```

---

#### 5. releaseMilestoneFunds()

**Purpose**: Release milestone funds to creator after approval

**Validation**:
- Campaign must exist
- Only creator can call
- Milestone ID must be valid
- Milestone not already released
- Proof must exist
- Sufficient approvals (>50% of contributors)
- Contract has sufficient balance
- Previous milestone must be released (if not first)

**Process**:
1. Mark milestone as released
2. Transfer ETH to creator
3. Emit MilestoneFundsReleased event

**Access**: Creator only

**Critical Logic**:
```solidity
// Calculate required approvals (majority)
uint256 requiredApprovals = (campaign.contributors.length / 2) + 1;

require(
    milestone.approvalCount >= requiredApprovals,
    "Insufficient approvals"
);

// Transfer funds
(bool success, ) = campaign.creator.call{value: milestone.amount}("");
require(success, "Transfer failed");
```

---

## Frontend Architecture

### Component Hierarchy

```
App
├── Web3Provider (Context)
│   └── Router
│       ├── Navbar
│       └── Routes
│           ├── LandingPage
│           ├── CampaignListing
│           ├── CampaignDetail
│           └── CreateCampaign
```

### State Management

#### Web3Context

**Purpose**: Manage Web3 connection and contract instance

**State**:
- `account`: Connected wallet address
- `provider`: ethers BrowserProvider
- `signer`: ethers Signer
- `contract`: Contract instance
- `chainId`: Current network ID
- `loading`: Connection status
- `error`: Error messages

**Functions**:
- `connectWallet()`: Connect to MetaMask
- `disconnectWallet()`: Disconnect wallet
- `switchToSepolia()`: Switch to Sepolia network

**Auto-connect**: Checks for existing connection on mount

---

### Page Components

#### LandingPage

**Purpose**: Welcome page with project overview

**Features**:
- Key features list
- How it works explanation
- Connect wallet CTA
- Navigation to campaigns/create

**No Web3 calls** (static content)

---

#### CampaignListing

**Purpose**: Display all campaigns

**Data Loading**:
1. Get campaign count
2. Loop through and fetch each campaign
3. Calculate progress percentage
4. Format dates and amounts

**Contract Calls**:
- `campaignCount()` - Get total campaigns
- `getCampaignDetails(id)` - For each campaign

**Features**:
- Grid layout
- Active/Ended status badges
- Progress bars
- Click to view details

---

#### CreateCampaign

**Purpose**: Form to create new campaign

**Form Data**:
- Campaign title
- Description
- Goal amount (ETH)
- Duration (days)
- Milestones (dynamic array)
  - Title
  - Description
  - Amount (ETH)

**Validation**:
- All fields required
- Milestone amounts sum = goal
- Positive values only

**Process**:
1. Validate form
2. Convert ETH to wei
3. Call `createCampaign()`
4. Wait for transaction
5. Navigate to campaigns

**Contract Call**:
```javascript
const tx = await contract.createCampaign(
    title,
    description,
    goalInWei,
    durationDays,
    milestoneTitles,
    milestoneDescriptions,
    milestoneAmounts
);
await tx.wait();
```

---

#### CampaignDetail

**Purpose**: Display campaign and manage milestones

**Data Loading**:
1. Load campaign details
2. Load user contribution
3. Load all milestones (loop)

**Contract Calls**:
- `getCampaignDetails(id)`
- `getContribution(id, account)`
- `getMilestoneDetails(id, milestoneId)` - For each

**Features**:

**For All Users**:
- View campaign details
- See milestone status
- View IPFS proofs

**For Contributors**:
- Contribute ETH
- Approve milestones
- See own approval status

**For Creator**:
- Upload IPFS proof
- Release funds (when approved)
- Track approval progress

**Conditional Rendering**:
```javascript
// Show upload proof button
isCreator() && !milestone.released && !milestone.proofIPFSHash

// Show approve button
hasContributed() && !milestone.released && 
milestone.proofIPFSHash && !milestone.hasApproved

// Show release button
isCreator() && !milestone.released && 
milestone.approvalCount >= requiredApprovals
```

---

## Data Flow

### Campaign Creation Flow

```
User fills form
    ↓
Validates inputs
    ↓
Converts ETH to wei
    ↓
Calls contract.createCampaign()
    ↓
MetaMask prompts signature
    ↓
User confirms
    ↓
Transaction sent to blockchain
    ↓
Wait for confirmation
    ↓
Event emitted: CampaignCreated
    ↓
Navigate to campaigns page
    ↓
New campaign visible
```

### Contribution Flow

```
User enters amount
    ↓
Clicks contribute
    ↓
Converts ETH to wei
    ↓
Calls contract.contributeToCampaign(id, {value})
    ↓
MetaMask prompts signature + shows ETH amount
    ↓
User confirms
    ↓
ETH transferred to contract
    ↓
Contribution recorded on-chain
    ↓
Event emitted: ContributionReceived
    ↓
UI updates with new total
```

### Milestone Approval Flow

```
Creator completes work (off-chain)
    ↓
Uploads documents to IPFS
    ↓
Gets IPFS hash (QmXXX...)
    ↓
Enters hash in platform
    ↓
Calls contract.uploadMilestoneProof(campaignId, milestoneId, hash)
    ↓
Proof stored on-chain
    ↓
Event emitted: MilestoneProofUploaded
    ↓
Contributors see proof link
    ↓
Contributors review IPFS documents
    ↓
Each contributor calls contract.approveMilestone(campaignId, milestoneId)
    ↓
Approval count incremented
    ↓
Events emitted: MilestoneApproved (for each)
    ↓
When approval count >= (contributors / 2 + 1)
    ↓
Creator can release funds
    ↓
Calls contract.releaseMilestoneFunds(campaignId, milestoneId)
    ↓
Smart contract transfers ETH to creator
    ↓
Milestone marked as released
    ↓
Event emitted: MilestoneFundsReleased
    ↓
Process repeats for next milestone
```

---

## Security Considerations

### Smart Contract Security

**Access Control**:
- Only creator can upload proof and release funds
- Only contributors can approve milestones
- Modifiers enforce these rules

**Reentrancy Protection**:
- State updated before external call
- Uses `.call{value}()` safely

**Input Validation**:
- All inputs validated
- Amounts checked for > 0
- Array lengths verified

**Business Logic**:
- Sequential milestone release enforced
- Majority approval required
- No double voting allowed

### Frontend Security

**Web3 Connection**:
- Checks for MetaMask
- Validates network (Sepolia)
- Handles account changes
- Handles network changes

**User Input**:
- Form validation
- Amount format checks
- Positive number enforcement

**Transaction Safety**:
- Clear confirmation prompts
- Amount display before signing
- Error handling with try-catch

---

## Gas Optimization

**Storage Patterns**:
- Uses mappings for O(1) lookups
- Packs related data in structs
- Minimizes storage writes

**Function Efficiency**:
- View functions for reads (no gas)
- Batch operations where possible
- Efficient loops

**Event Usage**:
- Events instead of storage for logs
- Indexed fields for filtering

---

## Testing Strategy

### Unit Tests (Recommended)

Test each function:
```javascript
// Example test structure
describe("Crowdfunding", function() {
    it("Should create campaign", async function() {
        // Test createCampaign
    });
    
    it("Should accept contributions", async function() {
        // Test contributeToCampaign
    });
    
    it("Should require proof before approval", async function() {
        // Test approval validation
    });
    
    it("Should require majority approval", async function() {
        // Test release validation
    });
});
```

### Integration Tests

Test complete workflows:
1. Create campaign
2. Multiple contributions
3. Upload proof
4. Multiple approvals
5. Release funds
6. Repeat for next milestone

---

## Deployment Checklist

- [ ] Install dependencies
- [ ] Configure .env file
- [ ] Get Sepolia ETH
- [ ] Compile contract
- [ ] Deploy to Sepolia
- [ ] Copy contract address
- [ ] Update frontend config
- [ ] Test wallet connection
- [ ] Test campaign creation
- [ ] Test contribution
- [ ] Test milestone flow
- [ ] Verify on Etherscan (optional)

---

## Error Handling

### Common Errors

**"Campaign does not exist"**
- Invalid campaign ID
- Check ID is correct

**"Only contributors can approve milestones"**
- Caller hasn't contributed
- Contribute first

**"Insufficient approvals"**
- Not enough votes yet
- Need >50% of contributors

**"Previous milestone must be released first"**
- Sequential order enforced
- Release previous milestone

**"Sum of milestone amounts must equal goal"**
- Math error in milestone amounts
- Recalculate totals

### Frontend Error Handling

```javascript
try {
    const tx = await contract.someFunction();
    await tx.wait();
    // Success
} catch (error) {
    console.error('Error:', error);
    if (error.code === 'ACTION_REJECTED') {
        alert('Transaction rejected by user');
    } else if (error.reason) {
        alert('Error: ' + error.reason);
    } else {
        alert('Transaction failed: ' + error.message);
    }
}
```

---

## Performance Considerations

**Loading Optimization**:
- Batch contract calls where possible
- Cache campaign data
- Lazy load milestone details

**UI Responsiveness**:
- Loading states during transactions
- Optimistic updates (with revert)
- Progressive data loading

**Network Efficiency**:
- Minimize contract calls
- Use events for updates
- Implement pagination (for many campaigns)

---

## Future Enhancements

**Smart Contract**:
- Refund mechanism if campaign fails
- Time-based automatic approvals
- Multi-signature creator accounts
- Campaign categories/tags
- Minimum contribution amounts

**Frontend**:
- Search and filter campaigns
- User dashboard
- Notification system
- Campaign analytics
- Mobile responsive design
- Direct IPFS upload integration

**Features**:
- Comments/updates from creator
- Milestone discussion threads
- Automated IPFS pinning
- Email notifications
- Campaign sharing (social media)

---

## Conclusion

This architecture provides:
- ✅ Complete on-chain data storage
- ✅ Democratic milestone approval
- ✅ Secure fund management
- ✅ Transparent audit trail
- ✅ User-friendly interface
- ✅ Production-ready code

All business logic enforced by smart contract with no backend dependencies!
