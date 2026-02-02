import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useWeb3 } from '../utils/Web3Context';
import { ethers } from 'ethers';

const CampaignDetail = () => {
  const { id } = useParams();
  const { contract, account } = useWeb3();
  const [campaign, setCampaign] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [contributionAmount, setContributionAmount] = useState('');
  const [proofHash, setProofHash] = useState('');
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userContribution, setUserContribution] = useState('0');

  useEffect(() => {
    if (contract && account) {
      loadCampaignData();
    }
  }, [contract, account, id]);

  const loadCampaignData = async () => {
    try {
      setLoading(true);

      // Load campaign details
      const campaignData = await contract.getCampaignDetails(id);
      setCampaign({
        creator: campaignData.creator,
        title: campaignData.title,
        description: campaignData.description,
        goal: campaignData.goal,
        deadline: campaignData.deadline,
        totalFunds: campaignData.totalFunds,
        milestoneCount: campaignData.milestoneCount,
        contributorCount: campaignData.contributorCount,
      });

      // Load user contribution
      const contribution = await contract.getContribution(id, account);
      setUserContribution(contribution.toString());

      // Load milestones
      const loadedMilestones = [];
      for (let i = 0; i < campaignData.milestoneCount; i++) {
        const milestoneData = await contract.getMilestoneDetails(id, i);
        loadedMilestones.push({
          id: i,
          title: milestoneData.title,
          description: milestoneData.description,
          amount: milestoneData.amount,
          approvalCount: milestoneData.approvalCount,
          released: milestoneData.released,
          completionDate: milestoneData.completionDate,
          proofIPFSHash: milestoneData.proofIPFSHash,
          hasApproved: milestoneData.hasApproved,
        });
      }
      setMilestones(loadedMilestones);

      setLoading(false);
    } catch (error) {
      console.error('Error loading campaign:', error);
      setLoading(false);
    }
  };

  const handleContribute = async () => {
    if (!contributionAmount || parseFloat(contributionAmount) <= 0) {
      alert('Please enter a valid contribution amount');
      return;
    }

    try {
      const amountInWei = ethers.parseEther(contributionAmount);
      const tx = await contract.contributeToCampaign(id, { value: amountInWei });
      await tx.wait();

      alert('Contribution successful!');
      setContributionAmount('');
      await loadCampaignData();
    } catch (error) {
      console.error('Error contributing:', error);
      alert('Failed to contribute: ' + error.message);
    }
  };

  const handleUploadProof = async (milestoneId) => {
    if (!proofHash) {
      alert('Please enter an IPFS hash');
      return;
    }

    try {
      const tx = await contract.uploadMilestoneProof(id, milestoneId, proofHash);
      await tx.wait();

      alert('Proof uploaded successfully!');
      setProofHash('');
      setSelectedMilestone(null);
      await loadCampaignData();
    } catch (error) {
      console.error('Error uploading proof:', error);
      alert('Failed to upload proof: ' + error.message);
    }
  };

  const handleApproveMilestone = async (milestoneId) => {
    try {
      const tx = await contract.approveMilestone(id, milestoneId);
      await tx.wait();

      alert('Milestone approved successfully!');
      await loadCampaignData();
    } catch (error) {
      console.error('Error approving milestone:', error);
      alert('Failed to approve milestone: ' + error.message);
    }
  };

  const handleReleaseFunds = async (milestoneId) => {
    try {
      const tx = await contract.releaseMilestoneFunds(id, milestoneId);
      await tx.wait();

      alert('Funds released successfully!');
      await loadCampaignData();
    } catch (error) {
      console.error('Error releasing funds:', error);
      alert('Failed to release funds: ' + error.message);
    }
  };

  const formatEther = (value) => {
    return parseFloat(ethers.formatEther(value)).toFixed(4);
  };

  const formatDate = (timestamp) => {
    if (timestamp.toString() === '0') return 'Not completed';
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString();
  };

  const getProgress = () => {
    if (!campaign) return 0;
    const progress = (Number(campaign.totalFunds) / Number(campaign.goal)) * 100;
    return Math.min(progress, 100).toFixed(2);
  };

  const isCreator = () => {
    return campaign && account && campaign.creator.toLowerCase() === account.toLowerCase();
  };

  const hasContributed = () => {
    return userContribution !== '0';
  };

  const getRequiredApprovals = () => {
    if (!campaign) return 0;
    return Math.floor(Number(campaign.contributorCount) / 2) + 1;
  };

  if (!account) {
    return React.createElement(
      'div',
      {
        style: {
          minHeight: '80vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#000000',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            textAlign: 'center',
            color: '#00ff00',
            fontSize: '1.5rem',
          },
        },
        'Please connect your wallet to view campaign details'
      )
    );
  }

  if (loading) {
    return React.createElement(
      'div',
      {
        style: {
          minHeight: '80vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#000000',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            color: '#00ff00',
            fontSize: '1.5rem',
          },
        },
        'Loading campaign...'
      )
    );
  }

  if (!campaign) {
    return React.createElement(
      'div',
      {
        style: {
          minHeight: '80vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#000000',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            textAlign: 'center',
            color: '#00ff00',
            fontSize: '1.5rem',
          },
        },
        'Campaign not found'
      )
    );
  }

  return React.createElement(
    'div',
    {
      style: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
        padding: '2rem',
      },
    },
    React.createElement(
      'div',
      {
        style: {
          maxWidth: '1200px',
          margin: '0 auto',
        },
      },
      [
        // Campaign Header
        React.createElement(
          'div',
          {
            key: 'header',
            style: {
              background: 'rgba(0, 255, 0, 0.05)',
              border: '2px solid #00ff00',
              borderRadius: '10px',
              padding: '2rem',
              marginBottom: '2rem',
            },
          },
          [
            React.createElement(
              'h1',
              {
                key: 'title',
                style: {
                  color: '#00ff00',
                  fontSize: '2.5rem',
                  marginBottom: '1rem',
                },
              },
              campaign.title
            ),
            React.createElement(
              'p',
              {
                key: 'description',
                style: {
                  color: '#cccccc',
                  fontSize: '1.1rem',
                  marginBottom: '1.5rem',
                  lineHeight: '1.6',
                },
              },
              campaign.description
            ),
            React.createElement(
              'div',
              {
                key: 'stats',
                style: {
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginTop: '1.5rem',
                },
              },
              [
                React.createElement(
                  'div',
                  {
                    key: 'creator',
                    style: {
                      background: 'rgba(0, 0, 0, 0.5)',
                      padding: '1rem',
                      borderRadius: '5px',
                    },
                  },
                  [
                    React.createElement(
                      'p',
                      {
                        key: 'label',
                        style: { color: '#888888', fontSize: '0.9rem', margin: 0 },
                      },
                      'Creator'
                    ),
                    React.createElement(
                      'p',
                      {
                        key: 'value',
                        style: {
                          color: '#00ff00',
                          fontSize: '0.9rem',
                          margin: '0.3rem 0 0 0',
                          wordBreak: 'break-all',
                        },
                      },
                      `${campaign.creator.substring(0, 10)}...${campaign.creator.substring(
                        campaign.creator.length - 8
                      )}`
                    ),
                  ]
                ),
                React.createElement(
                  'div',
                  {
                    key: 'goal',
                    style: {
                      background: 'rgba(0, 0, 0, 0.5)',
                      padding: '1rem',
                      borderRadius: '5px',
                    },
                  },
                  [
                    React.createElement(
                      'p',
                      {
                        key: 'label',
                        style: { color: '#888888', fontSize: '0.9rem', margin: 0 },
                      },
                      'Goal'
                    ),
                    React.createElement(
                      'p',
                      {
                        key: 'value',
                        style: {
                          color: '#00ff00',
                          fontSize: '1.2rem',
                          fontWeight: 'bold',
                          margin: '0.3rem 0 0 0',
                        },
                      },
                      `${formatEther(campaign.goal)} ETH`
                    ),
                  ]
                ),
                React.createElement(
                  'div',
                  {
                    key: 'raised',
                    style: {
                      background: 'rgba(0, 0, 0, 0.5)',
                      padding: '1rem',
                      borderRadius: '5px',
                    },
                  },
                  [
                    React.createElement(
                      'p',
                      {
                        key: 'label',
                        style: { color: '#888888', fontSize: '0.9rem', margin: 0 },
                      },
                      'Raised'
                    ),
                    React.createElement(
                      'p',
                      {
                        key: 'value',
                        style: {
                          color: '#00ff00',
                          fontSize: '1.2rem',
                          fontWeight: 'bold',
                          margin: '0.3rem 0 0 0',
                        },
                      },
                      `${formatEther(campaign.totalFunds)} ETH (${getProgress()}%)`
                    ),
                  ]
                ),
                React.createElement(
                  'div',
                  {
                    key: 'contributors',
                    style: {
                      background: 'rgba(0, 0, 0, 0.5)',
                      padding: '1rem',
                      borderRadius: '5px',
                    },
                  },
                  [
                    React.createElement(
                      'p',
                      {
                        key: 'label',
                        style: { color: '#888888', fontSize: '0.9rem', margin: 0 },
                      },
                      'Contributors'
                    ),
                    React.createElement(
                      'p',
                      {
                        key: 'value',
                        style: {
                          color: '#00ff00',
                          fontSize: '1.2rem',
                          fontWeight: 'bold',
                          margin: '0.3rem 0 0 0',
                        },
                      },
                      campaign.contributorCount.toString()
                    ),
                  ]
                ),
              ]
            ),
          ]
        ),
        // Contribution Section
        !isCreator() &&
          React.createElement(
            'div',
            {
              key: 'contribute',
              style: {
                background: 'rgba(0, 255, 0, 0.05)',
                border: '2px solid #00ff00',
                borderRadius: '10px',
                padding: '1.5rem',
                marginBottom: '2rem',
              },
            },
            [
              React.createElement(
                'h2',
                {
                  key: 'title',
                  style: {
                    color: '#00ff00',
                    fontSize: '1.5rem',
                    marginBottom: '1rem',
                  },
                },
                'Contribute to Campaign'
              ),
              hasContributed() &&
                React.createElement(
                  'p',
                  {
                    key: 'your-contribution',
                    style: {
                      color: '#00ff00',
                      marginBottom: '1rem',
                    },
                  },
                  `Your contribution: ${formatEther(userContribution)} ETH`
                ),
              React.createElement(
                'div',
                {
                  key: 'input-group',
                  style: {
                    display: 'flex',
                    gap: '1rem',
                  },
                },
                [
                  React.createElement('input', {
                    key: 'input',
                    type: 'number',
                    value: contributionAmount,
                    onChange: (e) => setContributionAmount(e.target.value),
                    placeholder: 'Amount in ETH',
                    step: '0.001',
                    min: '0',
                    style: {
                      flex: 1,
                      padding: '0.8rem',
                      background: '#000000',
                      border: '2px solid #00ff00',
                      borderRadius: '5px',
                      color: '#ffffff',
                      fontSize: '1rem',
                    },
                  }),
                  React.createElement(
                    'button',
                    {
                      key: 'button',
                      onClick: handleContribute,
                      style: {
                        background: '#00ff00',
                        color: '#000000',
                        border: 'none',
                        padding: '0.8rem 2rem',
                        borderRadius: '5px',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      },
                    },
                    'Contribute'
                  ),
                ]
              ),
            ]
          ),
        // Milestones Section
        React.createElement(
          'div',
          {
            key: 'milestones',
            style: {
              background: 'rgba(0, 255, 0, 0.05)',
              border: '2px solid #00ff00',
              borderRadius: '10px',
              padding: '2rem',
            },
          },
          [
            React.createElement(
              'h2',
              {
                key: 'title',
                style: {
                  color: '#00ff00',
                  fontSize: '2rem',
                  marginBottom: '1.5rem',
                },
              },
              'Milestones'
            ),
            React.createElement(
              'div',
              {
                key: 'milestone-list',
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                },
              },
              milestones.map((milestone) =>
                React.createElement(
                  'div',
                  {
                    key: milestone.id,
                    style: {
                      background: 'rgba(0, 0, 0, 0.5)',
                      border: milestone.released
                        ? '2px solid #00ff00'
                        : '2px solid rgba(0, 255, 0, 0.3)',
                      borderRadius: '8px',
                      padding: '1.5rem',
                    },
                  },
                  [
                    React.createElement(
                      'div',
                      {
                        key: 'header',
                        style: {
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '1rem',
                        },
                      },
                      [
                        React.createElement(
                          'h3',
                          {
                            key: 'title',
                            style: {
                              color: '#ffffff',
                              fontSize: '1.3rem',
                              margin: 0,
                            },
                          },
                          `${milestone.id + 1}. ${milestone.title}`
                        ),
                        React.createElement(
                          'span',
                          {
                            key: 'status',
                            style: {
                              background: milestone.released ? '#00ff00' : '#ff9900',
                              color: '#000000',
                              padding: '0.3rem 0.8rem',
                              borderRadius: '5px',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                            },
                          },
                          milestone.released ? 'RELEASED' : 'PENDING'
                        ),
                      ]
                    ),
                    React.createElement(
                      'p',
                      {
                        key: 'description',
                        style: {
                          color: '#cccccc',
                          marginBottom: '1rem',
                        },
                      },
                      milestone.description
                    ),
                    React.createElement(
                      'div',
                      {
                        key: 'details',
                        style: {
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                          gap: '1rem',
                          marginBottom: '1rem',
                        },
                      },
                      [
                        React.createElement(
                          'div',
                          { key: 'amount' },
                          [
                            React.createElement(
                              'p',
                              {
                                key: 'label',
                                style: { color: '#888888', fontSize: '0.8rem', margin: 0 },
                              },
                              'Amount'
                            ),
                            React.createElement(
                              'p',
                              {
                                key: 'value',
                                style: {
                                  color: '#00ff00',
                                  fontSize: '1rem',
                                  fontWeight: 'bold',
                                  margin: '0.2rem 0 0 0',
                                },
                              },
                              `${formatEther(milestone.amount)} ETH`
                            ),
                          ]
                        ),
                        React.createElement(
                          'div',
                          { key: 'approvals' },
                          [
                            React.createElement(
                              'p',
                              {
                                key: 'label',
                                style: { color: '#888888', fontSize: '0.8rem', margin: 0 },
                              },
                              'Approvals'
                            ),
                            React.createElement(
                              'p',
                              {
                                key: 'value',
                                style: {
                                  color: '#00ff00',
                                  fontSize: '1rem',
                                  fontWeight: 'bold',
                                  margin: '0.2rem 0 0 0',
                                },
                              },
                              `${milestone.approvalCount.toString()} / ${getRequiredApprovals()} required`
                            ),
                          ]
                        ),
                        React.createElement(
                          'div',
                          { key: 'completion' },
                          [
                            React.createElement(
                              'p',
                              {
                                key: 'label',
                                style: { color: '#888888', fontSize: '0.8rem', margin: 0 },
                              },
                              'Completion Date'
                            ),
                            React.createElement(
                              'p',
                              {
                                key: 'value',
                                style: {
                                  color: '#00ff00',
                                  fontSize: '0.9rem',
                                  margin: '0.2rem 0 0 0',
                                },
                              },
                              formatDate(milestone.completionDate)
                            ),
                          ]
                        ),
                      ]
                    ),
                    // Proof section
                    milestone.proofIPFSHash &&
                      React.createElement(
                        'div',
                        {
                          key: 'proof',
                          style: {
                            background: 'rgba(0, 255, 0, 0.1)',
                            padding: '1rem',
                            borderRadius: '5px',
                            marginBottom: '1rem',
                          },
                        },
                        [
                          React.createElement(
                            'p',
                            {
                              key: 'label',
                              style: {
                                color: '#00ff00',
                                fontWeight: 'bold',
                                marginBottom: '0.5rem',
                              },
                            },
                            '📁 Proof of Completion'
                          ),
                          React.createElement(
                            'a',
                            {
                              key: 'link',
                              href: `https://ipfs.io/ipfs/${milestone.proofIPFSHash}`,
                              target: '_blank',
                              rel: 'noopener noreferrer',
                              style: {
                                color: '#00ff00',
                                textDecoration: 'underline',
                                wordBreak: 'break-all',
                              },
                            },
                            milestone.proofIPFSHash
                          ),
                        ]
                      ),
                    // Action buttons
                    React.createElement(
                      'div',
                      {
                        key: 'actions',
                        style: {
                          display: 'flex',
                          gap: '1rem',
                          flexWrap: 'wrap',
                        },
                      },
                      [
                        // Creator: Upload proof
                        isCreator() &&
                          !milestone.released &&
                          !milestone.proofIPFSHash &&
                          React.createElement(
                            'div',
                            {
                              key: 'upload-proof',
                              style: { flex: 1, minWidth: '250px' },
                            },
                            selectedMilestone === milestone.id
                              ? [
                                  React.createElement('input', {
                                    key: 'input',
                                    type: 'text',
                                    value: proofHash,
                                    onChange: (e) => setProofHash(e.target.value),
                                    placeholder: 'Enter IPFS hash',
                                    style: {
                                      width: '100%',
                                      padding: '0.6rem',
                                      background: '#000000',
                                      border: '1px solid #00ff00',
                                      borderRadius: '5px',
                                      color: '#ffffff',
                                      marginBottom: '0.5rem',
                                    },
                                  }),
                                  React.createElement(
                                    'div',
                                    {
                                      key: 'buttons',
                                      style: { display: 'flex', gap: '0.5rem' },
                                    },
                                    [
                                      React.createElement(
                                        'button',
                                        {
                                          key: 'submit',
                                          onClick: () => handleUploadProof(milestone.id),
                                          style: {
                                            flex: 1,
                                            background: '#00ff00',
                                            color: '#000000',
                                            border: 'none',
                                            padding: '0.6rem',
                                            borderRadius: '5px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                          },
                                        },
                                        'Submit'
                                      ),
                                      React.createElement(
                                        'button',
                                        {
                                          key: 'cancel',
                                          onClick: () => setSelectedMilestone(null),
                                          style: {
                                            background: '#ff3333',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '0.6rem 1rem',
                                            borderRadius: '5px',
                                            cursor: 'pointer',
                                          },
                                        },
                                        'Cancel'
                                      ),
                                    ]
                                  ),
                                ]
                              : React.createElement(
                                  'button',
                                  {
                                    key: 'upload',
                                    onClick: () => setSelectedMilestone(milestone.id),
                                    style: {
                                      background: '#ff9900',
                                      color: '#000000',
                                      border: 'none',
                                      padding: '0.6rem 1.5rem',
                                      borderRadius: '5px',
                                      fontWeight: 'bold',
                                      cursor: 'pointer',
                                    },
                                  },
                                  '📤 Upload Proof'
                                )
                          ),
                        // Contributor: Approve milestone
                        hasContributed() &&
                          !milestone.released &&
                          milestone.proofIPFSHash &&
                          !milestone.hasApproved &&
                          React.createElement(
                            'button',
                            {
                              key: 'approve',
                              onClick: () => handleApproveMilestone(milestone.id),
                              style: {
                                background: '#00ff00',
                                color: '#000000',
                                border: 'none',
                                padding: '0.6rem 1.5rem',
                                borderRadius: '5px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              },
                            },
                            '✅ Approve Milestone'
                          ),
                        // Show if contributor already approved
                        hasContributed() &&
                          milestone.hasApproved &&
                          !milestone.released &&
                          React.createElement(
                            'span',
                            {
                              key: 'approved',
                              style: {
                                color: '#00ff00',
                                padding: '0.6rem 1.5rem',
                                fontWeight: 'bold',
                              },
                            },
                            '✓ You approved this milestone'
                          ),
                        // Creator: Release funds
                        isCreator() &&
                          !milestone.released &&
                          milestone.proofIPFSHash &&
                          Number(milestone.approvalCount) >= getRequiredApprovals() &&
                          React.createElement(
                            'button',
                            {
                              key: 'release',
                              onClick: () => handleReleaseFunds(milestone.id),
                              style: {
                                background: '#00ff00',
                                color: '#000000',
                                border: 'none',
                                padding: '0.6rem 1.5rem',
                                borderRadius: '5px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                boxShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
                              },
                            },
                            '💰 Release Funds'
                          ),
                      ]
                    ),
                  ]
                )
              )
            ),
          ]
        ),
      ]
    )
  );
};

export default CampaignDetail;
