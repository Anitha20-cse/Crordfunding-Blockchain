// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../src/Crowdfunding.sol";

contract FuzzCrowdfundingTest is Test {
    Crowdfunding public crowdfunding;
    
    address creator = address(0x1);
    address contributor1 = address(0x2);
    address contributor2 = address(0x3);
    
    function setUp() public {
        // This runs before each test
        crowdfunding = new Crowdfunding();
        
        // Give test accounts some ETH
        vm.deal(creator, 100 ether);
        vm.deal(contributor1, 100 ether);
        vm.deal(contributor2, 100 ether);
    }
    
    /// @notice Test: Create campaign with random valid inputs
    function testFuzz_CreateCampaign(
        uint256 goal,
        uint256 duration
    ) public {
        // Bound inputs to valid ranges
        goal = bound(goal, 0.01 ether, 100 ether);
        duration = bound(duration, 3, 365); // Minimum 3 days for 3 milestones
        
        // Create simple 3-milestone campaign
        string[] memory titles = new string[](3);
        string[] memory descriptions = new string[](3);
        uint256[] memory amounts = new uint256[](3);
        uint256[] memory durations = new uint256[](3);
        
        titles[0] = "Milestone 1";
        titles[1] = "Milestone 2";
        titles[2] = "Milestone 3";
        
        descriptions[0] = "Description 1";
        descriptions[1] = "Description 2";
        descriptions[2] = "Description 3";
        
        // Divide goal evenly
        amounts[0] = goal / 3;
        amounts[1] = goal / 3;
        amounts[2] = goal - (amounts[0] + amounts[1]); // Remainder
        
        // Divide duration ensuring each milestone gets at least 1 day
        durations[0] = duration / 3;
        durations[1] = duration / 3;
        durations[2] = duration - (durations[0] + durations[1]);
        
        // Ensure no milestone has 0 duration
        if (durations[0] == 0) durations[0] = 1;
        if (durations[1] == 0) durations[1] = 1;
        if (durations[2] == 0) durations[2] = 1;
        
        // Adjust total to match original duration
        uint256 totalDuration = durations[0] + durations[1] + durations[2];
        if (totalDuration < duration) {
            durations[2] += (duration - totalDuration);
        } else if (totalDuration > duration) {
            if (durations[2] >= (totalDuration - duration)) {
                durations[2] -= (totalDuration - duration);
            }
            if (durations[2] == 0) durations[2] = 1;
        }
        
        vm.prank(creator);
        crowdfunding.createCampaign(
            "Fuzz Test Campaign",
            "Testing with random inputs",
            goal,
            duration,
            titles,
            descriptions,
            amounts,
            durations
        );
        
        // Verify campaign was created correctly
        (
            address campaignCreator,
            ,
            ,
            uint256 campaignGoal,
            ,
            ,
            uint256 milestoneCount,
            
        ) = crowdfunding.getCampaignDetails(0);
        
        assertEq(campaignCreator, creator);
        assertEq(campaignGoal, goal);
        assertEq(milestoneCount, 3);
    }
    
    /// @notice Test: Random contribution amounts
    function testFuzz_Contribute(uint256 amount) public {
        // Limit amount to reasonable range
        amount = bound(amount, 0.001 ether, 10 ether);
        
        // Create a campaign first
        _createTestCampaign();
        
        // Contribute random amount
        vm.prank(contributor1);
        crowdfunding.contributeToCampaign{value: amount}(0);
        
        // Verify contribution recorded
        uint256 recorded = crowdfunding.getContribution(0, contributor1);
        assertEq(recorded, amount);
    }
    
    /// @notice Test: Multiple random contributions
    function testFuzz_MultipleContributions(
        uint256 amount1,
        uint256 amount2
    ) public {
        amount1 = bound(amount1, 0.001 ether, 5 ether);
        amount2 = bound(amount2, 0.001 ether, 5 ether);
        
        _createTestCampaign();
        
        vm.prank(contributor1);
        crowdfunding.contributeToCampaign{value: amount1}(0);
        
        vm.prank(contributor2);
        crowdfunding.contributeToCampaign{value: amount2}(0);
        
        // Verify total
        (,,,,,uint256 totalFunds,,) = crowdfunding.getCampaignDetails(0);
        assertEq(totalFunds, amount1 + amount2);
    }
    
    /// @notice Test: Invalid milestone sum should fail
    function testFuzz_InvalidMilestoneSum(
        uint256 goal,
        uint256 milestone1
    ) public {
        goal = bound(goal, 1 ether, 10 ether);
        milestone1 = bound(milestone1, 0.1 ether, goal - 0.1 ether);
        
        uint256 milestone2 = goal - milestone1 + 0.01 ether; // Intentionally wrong
        
        string[] memory titles = new string[](2);
        string[] memory descriptions = new string[](2);
        uint256[] memory amounts = new uint256[](2);
        uint256[] memory durations = new uint256[](2);
        
        titles[0] = "M1";
        titles[1] = "M2";
        descriptions[0] = "D1";
        descriptions[1] = "D2";
        amounts[0] = milestone1;
        amounts[1] = milestone2;
        durations[0] = 30;
        durations[1] = 30;
        
        vm.prank(creator);
        vm.expectRevert("Sum of milestone amounts must equal goal");
        crowdfunding.createCampaign(
            "Test",
            "Test",
            goal,
            60,
            titles,
            descriptions,
            amounts,
            durations
        );
    }
    
    /// @notice Test: Non-contributor cannot approve
    function testFuzz_NonContributorCannotApprove(address randomAddr) public {
        vm.assume(randomAddr != contributor1);
        vm.assume(randomAddr != address(0));
        vm.assume(randomAddr.code.length == 0); // Not a contract
        
        _createTestCampaign();
        
        // Only contributor1 contributes
        vm.prank(contributor1);
        crowdfunding.contributeToCampaign{value: 1 ether}(0);
        
        // Upload proof
        vm.prank(creator);
        crowdfunding.uploadMilestoneProof(0, 0, "QmTestHash");
        
        // Random address tries to approve
        vm.prank(randomAddr);
        vm.expectRevert("Only contributors can approve milestones");
        crowdfunding.approveMilestone(0, 0);
    }
    
    // Helper function to create a standard test campaign
    function _createTestCampaign() internal {
        string[] memory titles = new string[](3);
        string[] memory descriptions = new string[](3);
        uint256[] memory amounts = new uint256[](3);
        uint256[] memory durations = new uint256[](3);
        
        for (uint i = 0; i < 3; i++) {
            titles[i] = string(abi.encodePacked("Milestone ", vm.toString(i + 1)));
            descriptions[i] = "Test description";
            amounts[i] = 1 ether;
            durations[i] = 30;
        }
        
        vm.prank(creator);
        crowdfunding.createCampaign(
            "Test Campaign",
            "Test Description",
            3 ether,
            90,
            titles,
            descriptions,
            amounts,
            durations
        );
    }
}
