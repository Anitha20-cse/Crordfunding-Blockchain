// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Crowdfunding
 * @dev Milestone-based crowdfunding platform for social welfare projects
 * Funds are released only after contributor approval of milestones
 */
contract Crowdfunding {
    
    // Milestone structure - represents a funding phase
    struct Milestone {
        string title;
        string description;
        uint256 amount; // Amount in wei to be released for this milestone
        uint256 approvalCount; // Number of contributors who approved
        bool released; // Whether funds have been released
        uint256 completionDate; // Timestamp when milestone was completed
        string proofIPFSHash; // IPFS hash of proof documents uploaded by creator
        mapping(address => bool) approvals; // Track which contributors approved
    }
    
    // Campaign structure
    struct Campaign {
        address payable creator;
        string title;
        string description;
        uint256 goal; // Funding goal in wei
        uint256 deadline; // Campaign deadline timestamp
        uint256 totalFunds; // Total funds collected
        uint256 milestoneCount; // Number of milestones
        bool exists; // To check if campaign exists
        mapping(uint256 => Milestone) milestones; // Milestone ID => Milestone
        mapping(address => uint256) contributions; // Track individual contributions
        address[] contributors; // List of unique contributors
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
     * @dev Create a new campaign with milestones
     * @param _title Campaign title
     * @param _description Campaign description
     * @param _goal Funding goal in wei
     * @param _durationDays Campaign duration in days
     * @param _milestoneTitles Array of milestone titles
     * @param _milestoneDescriptions Array of milestone descriptions
     * @param _milestoneAmounts Array of milestone amounts in wei
     */
    function createCampaign(
        string memory _title,
        string memory _description,
        uint256 _goal,
        uint256 _durationDays,
        string[] memory _milestoneTitles,
        string[] memory _milestoneDescriptions,
        uint256[] memory _milestoneAmounts
    ) public {
        require(_goal > 0, "Goal must be greater than 0");
        require(_durationDays > 0, "Duration must be greater than 0");
        require(
            _milestoneTitles.length == _milestoneDescriptions.length &&
            _milestoneTitles.length == _milestoneAmounts.length,
            "Milestone arrays must have same length"
        );
        require(_milestoneTitles.length > 0, "Must have at least one milestone");
        
        // Verify that sum of milestone amounts equals goal
        uint256 totalMilestoneAmount = 0;
        for (uint256 i = 0; i < _milestoneAmounts.length; i++) {
            require(_milestoneAmounts[i] > 0, "Milestone amount must be greater than 0");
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
        
        // Create milestones
        for (uint256 i = 0; i < _milestoneTitles.length; i++) {
            Milestone storage milestone = campaign.milestones[i];
            milestone.title = _milestoneTitles[i];
            milestone.description = _milestoneDescriptions[i];
            milestone.amount = _milestoneAmounts[i];
            milestone.approvalCount = 0;
            milestone.released = false;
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
     * @param _campaignId Campaign ID to contribute to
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
     * @dev Upload proof of milestone completion (IPFS hash)
     * @param _campaignId Campaign ID
     * @param _milestoneId Milestone ID
     * @param _ipfsHash IPFS hash of proof documents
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
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        milestone.proofIPFSHash = _ipfsHash;
        milestone.completionDate = block.timestamp;
        
        emit MilestoneProofUploaded(_campaignId, _milestoneId, _ipfsHash);
    }
    
    /**
     * @dev Approve a milestone (only contributors can approve)
     * @param _campaignId Campaign ID
     * @param _milestoneId Milestone ID to approve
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
     * @param _campaignId Campaign ID
     * @param _milestoneId Milestone ID to release funds for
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
        
        // Require majority approval (>50% of contributors)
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
            uint256 completionDate,
            string memory proofIPFSHash,
            bool hasApproved
        )
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        Milestone storage milestone = campaign.milestones[_milestoneId];
        
        return (
            milestone.title,
            milestone.description,
            milestone.amount,
            milestone.approvalCount,
            milestone.released,
            milestone.completionDate,
            milestone.proofIPFSHash,
            milestone.approvals[msg.sender]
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
    
    /**
     * @dev Check if an address has approved a milestone
     */
    function hasApprovedMilestone(
        uint256 _campaignId,
        uint256 _milestoneId,
        address _contributor
    )
        public
        view
        campaignExists(_campaignId)
        returns (bool)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(_milestoneId < campaign.milestoneCount, "Invalid milestone ID");
        
        return campaign.milestones[_milestoneId].approvals[_contributor];
    }
}
