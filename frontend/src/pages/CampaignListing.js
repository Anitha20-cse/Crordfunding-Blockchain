import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../utils/Web3Context';
import { ethers } from 'ethers';

const CampaignListing = () => {
  const navigate = useNavigate();
  const { contract, account } = useWeb3();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (contract) {
      loadCampaigns();
    }
  }, [contract]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const count = await contract.campaignCount();
      const loadedCampaigns = [];

      for (let i = 0; i < count; i++) {
        const campaign = await contract.getCampaignDetails(i);
        loadedCampaigns.push({
          id: i,
          creator: campaign.creator,
          title: campaign.title,
          description: campaign.description,
          goal: campaign.goal,
          deadline: campaign.deadline,
          totalFunds: campaign.totalFunds,
          milestoneCount: campaign.milestoneCount,
          contributorCount: campaign.contributorCount,
        });
      }

      setCampaigns(loadedCampaigns);
      setLoading(false);
    } catch (error) {
      console.error('Error loading campaigns:', error);
      setLoading(false);
    }
  };

  const formatEther = (value) => {
    return parseFloat(ethers.formatEther(value)).toFixed(4);
  };

  const formatDate = (timestamp) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString();
  };

  const getProgress = (totalFunds, goal) => {
    const progress = (Number(totalFunds) / Number(goal)) * 100;
    return Math.min(progress, 100).toFixed(2);
  };

  const isActive = (deadline) => {
    return Date.now() < Number(deadline) * 1000;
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
        'Please connect your wallet to view campaigns'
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
        'Loading campaigns...'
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
    [
      React.createElement(
        'div',
        {
          key: 'container',
          style: {
            maxWidth: '1400px',
            margin: '0 auto',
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
                marginBottom: '2rem',
                textAlign: 'center',
                textShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
              },
            },
            'Active Campaigns'
          ),
          campaigns.length === 0
            ? React.createElement(
                'div',
                {
                  key: 'empty',
                  style: {
                    textAlign: 'center',
                    color: '#cccccc',
                    fontSize: '1.2rem',
                    marginTop: '3rem',
                  },
                },
                'No campaigns found. Create the first one!'
              )
            : React.createElement(
                'div',
                {
                  key: 'grid',
                  style: {
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                    gap: '2rem',
                  },
                },
                campaigns.map((campaign) =>
                  React.createElement(
                    'div',
                    {
                      key: campaign.id,
                      style: {
                        background: 'rgba(0, 255, 0, 0.05)',
                        border: '2px solid #00ff00',
                        borderRadius: '10px',
                        padding: '1.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                      },
                      onClick: () => navigate(`/campaign/${campaign.id}`),
                      onMouseEnter: (e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 255, 0, 0.3)';
                      },
                      onMouseLeave: (e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      },
                    },
                    [
                      React.createElement(
                        'div',
                        {
                          key: 'status',
                          style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1rem',
                          },
                        },
                        [
                          React.createElement(
                            'span',
                            {
                              key: 'status-badge',
                              style: {
                                background: isActive(campaign.deadline) ? '#00ff00' : '#ff3333',
                                color: '#000000',
                                padding: '0.3rem 0.8rem',
                                borderRadius: '5px',
                                fontSize: '0.8rem',
                                fontWeight: 'bold',
                              },
                            },
                            isActive(campaign.deadline) ? 'ACTIVE' : 'ENDED'
                          ),
                          React.createElement(
                            'span',
                            {
                              key: 'milestone-count',
                              style: {
                                color: '#00ff00',
                                fontSize: '0.9rem',
                              },
                            },
                            `${campaign.milestoneCount.toString()} Milestones`
                          ),
                        ]
                      ),
                      React.createElement(
                        'h3',
                        {
                          key: 'title',
                          style: {
                            color: '#ffffff',
                            fontSize: '1.3rem',
                            marginBottom: '0.5rem',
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
                            fontSize: '0.9rem',
                            marginBottom: '1rem',
                            height: '3rem',
                            overflow: 'hidden',
                          },
                        },
                        campaign.description
                      ),
                      React.createElement(
                        'div',
                        {
                          key: 'progress',
                          style: {
                            marginBottom: '1rem',
                          },
                        },
                        [
                          React.createElement(
                            'div',
                            {
                              key: 'progress-bar-bg',
                              style: {
                                width: '100%',
                                height: '10px',
                                background: '#333333',
                                borderRadius: '5px',
                                overflow: 'hidden',
                              },
                            },
                            React.createElement('div', {
                              key: 'progress-bar',
                              style: {
                                width: `${getProgress(campaign.totalFunds, campaign.goal)}%`,
                                height: '100%',
                                background: '#00ff00',
                                transition: 'width 0.3s ease',
                              },
                            })
                          ),
                          React.createElement(
                            'div',
                            {
                              key: 'progress-text',
                              style: {
                                display: 'flex',
                                justifyContent: 'space-between',
                                marginTop: '0.5rem',
                                fontSize: '0.9rem',
                                color: '#00ff00',
                              },
                            },
                            [
                              React.createElement(
                                'span',
                                { key: 'raised' },
                                `${formatEther(campaign.totalFunds)} ETH raised`
                              ),
                              React.createElement(
                                'span',
                                { key: 'goal' },
                                `Goal: ${formatEther(campaign.goal)} ETH`
                              ),
                            ]
                          ),
                        ]
                      ),
                      React.createElement(
                        'div',
                        {
                          key: 'footer',
                          style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: '1rem',
                            borderTop: '1px solid rgba(0, 255, 0, 0.3)',
                          },
                        },
                        [
                          React.createElement(
                            'div',
                            { key: 'contributors' },
                            React.createElement(
                              'p',
                              {
                                style: {
                                  color: '#cccccc',
                                  fontSize: '0.8rem',
                                  margin: 0,
                                },
                              },
                              `${campaign.contributorCount.toString()} Contributors`
                            )
                          ),
                          React.createElement(
                            'div',
                            { key: 'deadline' },
                            React.createElement(
                              'p',
                              {
                                style: {
                                  color: '#cccccc',
                                  fontSize: '0.8rem',
                                  margin: 0,
                                },
                              },
                              `Ends: ${formatDate(campaign.deadline)}`
                            )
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
  );
};

export default CampaignListing;
