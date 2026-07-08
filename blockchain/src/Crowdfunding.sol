// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Crowdfunding with Refund Mechanism
 * @dev Milestone-based crowdfunding with automatic refunds for missed deadlines
 */
contract Crowdfunding {
    
    // Milestone structure
    struct Milestone {
        string title;
        string description;
        uint256 amount;
        uint256 approvalCount;
        bool released;
        uint256 deadline; // NEW: Individual deadline for this milestone
        uint256 completionDate;
        string proofIPFSHash;
        mapping(address => bool) approvals;
    }
    
    // Campaign structure
    struct Campaign {
        address payable creator;
        string title;
        string description;
        uint256 goal;
        uint256 deadline; // Overall campaign deadline
        uint256 totalFunds;
        uint256 milestoneCount;
        bool exists;
        mapping(uint256 => Milestone) milestones;
        mapping(address => uint256) contributions;
        mapping(address => bool) refundClaimed; // NEW: Track refund claims
        address[] contributors;
    }
    
    // State variables
    mapping(uint256 => Campaign) public campaigns;
    uint256 public campaignCount;
    
    // Events
    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed creator,
        string title,
        uint256 goal,
        uint256 deadline,
        uint256 milestoneCount
    );
    
    event ContributionReceived(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );
    
    event MilestoneProofUploaded(
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        string ipfsHash
    );
    
    event MilestoneApproved(
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        address indexed approver,
        uint256 currentApprovals
    );
    
    event MilestoneFundsReleased(
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        uint256 amount,
        address recipient
    );
    
    event MilestoneFailed(
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        uint256 deadline
    );
    
    event RefundProcessed(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );
    
    // Modifiers
    modifier campaignExists(uint256 _campaignId) {
        require(campaigns[_campaignId].exists, "Campaign does not exist");
        _;
    }
    
    modifier onlyCreator(uint256 _campaignId) {
        require(
            campaigns[_campaignId].creator == msg.sender,
            "Only campaign creator can call this"
        );
        _;
    }
    
    modifier onlyContributor(uint256 _campaignId) {
        require(
            campaigns[_campaignId].contributions[msg.sender] > 0,
            "Only contributors can approve milestones"
        );
        _;
    }
    
    /**
     * @dev Create a new campaign with milestones and deadlines
     */
    function createCampaign(
        string memory _title,
        string memory _description,
        uint256 _goal,
        uint256 _durationDays,
        string[] memory _milestoneTitles,
        string[] memory _milestoneDescriptions,
        uint256[] memory _milestoneAmounts,
        uint256[] memory _milestoneDurationDays // NEW: Days for each milestone
    ) public {
        require(_goal > 0, "Goal must be greater than 0");
        require(_durationDays > 0, "Duration must be greater than 0");
        require(
            _milestoneTitles.length == _milestoneDescriptions.length &&
            _milestoneTitles.length == _milestoneAmounts.length &&
            _milestoneTitles.length == _milestoneDurationDays.length,
            "Milestone arrays must have same length"
        );
        require(_milestoneTitles.length > 0, "Must have at least one milestone");
        
        // Verify sum of milestone amounts equals goal
        uint256 totalMilestoneAmount = 0;
        for (uint256 i = 0; i < _milestoneAmounts.length; i++) {
            require(_milestoneAmounts[i] > 0, "Milestone amount must be greater than 0");
            require(_milestoneDurationDays[i] > 0, "Milestone duration must be greater than 0");
            totalMilestoneAmount += _milestoneAmounts[i];
        }
        require(
            totalMilestoneAmount == _goal,
            "Sum of milestone amounts must equal goal"
        );
        
        uint256 campaignId = campaignCount;
        Campaign storage campaign = campaigns[campaignId];
        
        campaign.creator = payable(msg.sender);
        campaign.title = _title;
        campaign.description = _description;
        campaign.goal = _goal;
        campaign.deadline = block.timestamp + (_durationDays * 1 days);
        campaign.totalFunds = 0;
        campaign.milestoneCount = _milestoneTitles.length;
        campaign.exists = true;
        
        // Create milestones with individual deadlines
        uint256 cumulativeDays = 0;
        for (uint256 i = 0; i < _milestoneTitles.length; i++) {
            cumulativeDays += _milestoneDurationDays[i];
            
            Milestone storage milestone = campaign.milestones[i];
            milestone.title = _milestoneTitles[i];
            milestone.description = _milestoneDescriptions[i];
            milestone.amount = _milestoneAmounts[i];
            milestone.approvalCount = 0;
            milestone.released = false;
            milestone.deadline = block.timestamp + (cumulativeDays * 1 days); // Individual deadline
            milestone.completionDate = 0;
            milestone.proofIPFSHash = "";
        }
        
        campaignCount++;
        
        emit CampaignCreated(
            campaignId,
            msg.sender,
            _title,
            _goal,
            campaign.deadline,
            _milestoneTitles.length
        );
    }
    
    /**
     * @dev Contribute to a campaign
     */
    function contributeToCampaign(uint256 _campaignId)
        public
        payable
        campaignExists(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        
        require(block.timestamp < campaign.deadline, "Campaign has ended");
        require(msg.value > 0, "Contribution must be greater than 0");
        
        // Track new contributors
        if (campaign.contributions[msg.sender] == 0) {
            campaign.contributors.push(msg.sender);
        }
        
        campaign.contributions[msg.sender] += msg.value;
        campaign.totalFunds += msg.value;
        
        emit ContributionReceived(_campaignId, msg.sender, msg.value);
    }
    
    /**
     * @dev Upload proof of milestone completion
     */
    function uploadMilestoneProof(
        uint256 _campaignId,
        uint256 _milestoneId,
        string memory _ipfsHash
    )
        public
        campaignExists(_campaignId)
        onlyCreator(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        require(!milestone.released, "Milestone already released");
        require(block.timestamp <= milestone.deadline, "Milestone deadline passed");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        milestone.proofIPFSHash = _ipfsHash;
        milestone.completionDate = block.timestamp;
        
        emit MilestoneProofUploaded(_campaignId, _milestoneId, _ipfsHash);
    }
    
    /**
     * @dev Approve a milestone
     */
    function approveMilestone(uint256 _campaignId, uint256 _milestoneId)
        public
        campaignExists(_campaignId)
        onlyContributor(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        require(!milestone.released, "Milestone already released");
        require(!milestone.approvals[msg.sender], "Already approved by this contributor");
        require(bytes(milestone.proofIPFSHash).length > 0, "No proof uploaded yet");
        require(block.timestamp <= milestone.deadline, "Milestone deadline passed");
        
        // If not first milestone, check previous milestone is released
        if (_milestoneId > 0) {
            require(
                campaign.milestones[_milestoneId - 1].released,
                "Previous milestone must be released first"
            );
        }
        
        milestone.approvals[msg.sender] = true;
        milestone.approvalCount++;
        
        emit MilestoneApproved(
            _campaignId,
            _milestoneId,
            msg.sender,
            milestone.approvalCount
        );
    }
    
    /**
     * @dev Release milestone funds after sufficient approvals
     */
    function releaseMilestoneFunds(uint256 _campaignId, uint256 _milestoneId)
        public
        campaignExists(_campaignId)
        onlyCreator(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        require(!milestone.released, "Milestone already released");
        require(bytes(milestone.proofIPFSHash).length > 0, "No proof uploaded");
        require(block.timestamp <= milestone.deadline, "Milestone deadline passed");
        
        // Require majority approval
        uint256 requiredApprovals = (campaign.contributors.length / 2) + 1;
        require(
            milestone.approvalCount >= requiredApprovals,
            "Insufficient approvals"
        );
        
        // Check sufficient funds available
        require(
            address(this).balance >= milestone.amount,
            "Insufficient contract balance"
        );
        
        // If not first milestone, ensure previous milestone is released
        if (_milestoneId > 0) {
            require(
                campaign.milestones[_milestoneId - 1].released,
                "Previous milestone must be released first"
            );
        }
        
        milestone.released = true;
        
        // Transfer funds to creator
        (bool success, ) = campaign.creator.call{value: milestone.amount}("");
        require(success, "Transfer failed");
        
        emit MilestoneFundsReleased(
            _campaignId,
            _milestoneId,
            milestone.amount,
            campaign.creator
        );
    }
    
    /**
     * @dev Check if milestone has failed (deadline passed without proof)
     */
    function isMilestoneFailed(uint256 _campaignId, uint256 _milestoneId)
        public
        view
        campaignExists(_campaignId)
        returns (bool)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        
        // Failed if deadline passed and no proof uploaded
        return block.timestamp > milestone.deadline && 
               bytes(milestone.proofIPFSHash).length == 0 &&
               !milestone.released;
    }
    
    /**
     * @dev Calculate refund amount for a contributor
     */
    function calculateRefund(uint256 _campaignId, address _contributor)
    public
    view
    campaignExists(_campaignId)
    returns (uint256)
{
    Campaign storage campaign = campaigns[_campaignId];
    
    if (campaign.refundClaimed[_contributor]) {
        return 0;
    }
    
    uint256 contributorAmount = campaign.contributions[_contributor];
    if (contributorAmount == 0) {
        return 0;
    }
    
    // Only count FAILED milestone funds (deadline passed, no proof, not released)
    uint256 failedMilestoneFunds = 0;
    bool hasFailedMilestone = false;
    
    for (uint256 i = 0; i < campaign.milestoneCount; i++) {
        Milestone storage milestone = campaign.milestones[i];
        
        if (block.timestamp > milestone.deadline && 
            bytes(milestone.proofIPFSHash).length == 0 &&
            !milestone.released) {
            hasFailedMilestone = true;
            failedMilestoneFunds += milestone.amount;
        }
    }
    
    if (!hasFailedMilestone || failedMilestoneFunds == 0) {
        return 0;
    }
    
    // Proportional refund based on contribution
    uint256 refundAmount = (contributorAmount * failedMilestoneFunds) / campaign.totalFunds;
    
    return refundAmount;
}

    
    /**
     * @dev Request refund for failed milestones
     */
   function requestRefund(uint256 _campaignId)
    public
    campaignExists(_campaignId)
{
    Campaign storage campaign = campaigns[_campaignId];
    
    require(!campaign.refundClaimed[msg.sender], "Refund already claimed");
    require(campaign.contributions[msg.sender] > 0, "No contribution found");
    
    uint256 refundAmount = calculateRefund(_campaignId, msg.sender);
    require(refundAmount > 0, "No refund available");
    
    // IMPORTANT: Check contract has enough balance
    require(address(this).balance >= refundAmount, "Insufficient contract balance");
    
    // Verify failed milestones exist
    bool hasFailedMilestone = false;
    for (uint256 i = 0; i < campaign.milestoneCount; i++) {
        if (isMilestoneFailed(_campaignId, i)) {
            hasFailedMilestone = true;
            emit MilestoneFailed(_campaignId, i, campaign.milestones[i].deadline);
        }
    }
    require(hasFailedMilestone, "No failed milestones");
    
    // Mark as refunded first (prevent reentrancy)
    campaign.refundClaimed[msg.sender] = true;
    
    // Transfer refund
    (bool success, ) = payable(msg.sender).call{value: refundAmount}("");
    require(success, "Refund transfer failed");
    
    emit RefundProcessed(_campaignId, msg.sender, refundAmount);
}
    
    /**
     * @dev Get campaign details
     */
    function getCampaignDetails(uint256 _campaignId)
        public
        view
        campaignExists(_campaignId)
        returns (
            address creator,
            string memory title,
            string memory description,
            uint256 goal,
            uint256 deadline,
            uint256 totalFunds,
            uint256 milestoneCount,
            uint256 contributorCount
        )
    {
        Campaign storage campaign = campaigns[_campaignId];
        return (
            campaign.creator,
            campaign.title,
            campaign.description,
            campaign.goal,
            campaign.deadline,
            campaign.totalFunds,
            campaign.milestoneCount,
            campaign.contributors.length
        );
    }
    
    /**
     * @dev Get milestone details
     */
    function getMilestoneDetails(uint256 _campaignId, uint256 _milestoneId)
        public
        view
        campaignExists(_campaignId)
        returns (
            string memory title,
            string memory description,
            uint256 amount,
            uint256 approvalCount,
            bool released,
            uint256 deadline,
            uint256 completionDate,
            string memory proofIPFSHash,
            bool hasApproved,
            bool failed
        )
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        bool failedStatus = (block.timestamp > milestone.deadline && bytes(milestone.proofIPFSHash).length == 0 && !milestone.released);
        return (
            milestone.title,
            milestone.description,
            milestone.amount,
            milestone.approvalCount,
            milestone.released,
            milestone.deadline,
            milestone.completionDate,
            milestone.proofIPFSHash,
            milestone.approvals[msg.sender],
            failedStatus
        );
    }
    
    /**
     * @dev Get contributor's contribution amount
     */
    function getContribution(uint256 _campaignId, address _contributor)
        public
        view
        campaignExists(_campaignId)
        returns (uint256)
    {
        return campaigns[_campaignId].contributions[_contributor];
    }
    
    /**
     * @dev Check if contributor has claimed refund
     */
    function hasClaimedRefund(uint256 _campaignId, address _contributor)
        public
        view
        campaignExists(_campaignId)
        returns (bool)
    {
        return campaigns[_campaignId].refundClaimed[_contributor];
    }
    
    /**
     * @dev Get all contributors for a campaign
     */
    function getContributors(uint256 _campaignId)
        public
        view
        campaignExists(_campaignId)
        returns (address[] memory)
    {
        return campaigns[_campaignId].contributors;
    }
}