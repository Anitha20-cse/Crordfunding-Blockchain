import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../utils/Web3Context';
import { ethers } from 'ethers';

const CreateCampaign = () => {
  const navigate = useNavigate();
  const { contract, account } = useWeb3();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    goalAmount: '',
    duration: '',
  });
  const [milestones, setMilestones] = useState([
    { title: '', description: '', amount: '', durationDays: '' }, // Added durationDays
  ]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleMilestoneChange = (index, field, value) => {
    const newMilestones = [...milestones];
    newMilestones[index][field] = value;
    setMilestones(newMilestones);
  };

  const addMilestone = () => {
    setMilestones([...milestones, { title: '', description: '', amount: '', durationDays: '' }]);
  };

  const removeMilestone = (index) => {
    if (milestones.length > 1) {
      const newMilestones = milestones.filter((_, i) => i !== index);
      setMilestones(newMilestones);
    }
  };

  const validateForm = () => {
    if (!formData.title || !formData.description || !formData.goalAmount || !formData.duration) {
      alert('Please fill in all campaign fields');
      return false;
    }

    for (let i = 0; i < milestones.length; i++) {
      if (!milestones[i].title || !milestones[i].description || !milestones[i].amount || !milestones[i].durationDays) {
        alert(`Please fill in all fields for Milestone ${i + 1} including deadline`);
        return false;
      }
    }

    const totalMilestoneAmount = milestones.reduce(
      (sum, m) => sum + parseFloat(m.amount || 0),
      0
    );
    const goalAmount = parseFloat(formData.goalAmount);

    if (Math.abs(totalMilestoneAmount - goalAmount) > 0.001) {
      alert(
        `Sum of milestone amounts (${totalMilestoneAmount} ETH) must equal goal amount (${goalAmount} ETH)`
      );
      return false;
    }

    // Validate that total milestone duration doesn't exceed campaign duration
    const totalMilestoneDays = milestones.reduce(
      (sum, m) => sum + parseInt(m.durationDays || 0),
      0
    );
    const campaignDuration = parseInt(formData.duration);

    if (totalMilestoneDays > campaignDuration) {
      alert(
        `Total milestone duration (${totalMilestoneDays} days) cannot exceed campaign duration (${campaignDuration} days)`
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!account) {
      alert('Please connect your wallet first');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const goalInWei = ethers.parseEther(formData.goalAmount);
      const milestoneTitles = milestones.map((m) => m.title);
      const milestoneDescriptions = milestones.map((m) => m.description);
      const milestoneAmounts = milestones.map((m) => ethers.parseEther(m.amount));
      const milestoneDurations = milestones.map((m) => parseInt(m.durationDays)); // NEW

      const tx = await contract.createCampaign(
        formData.title,
        formData.description,
        goalInWei,
        parseInt(formData.duration),
        milestoneTitles,
        milestoneDescriptions,
        milestoneAmounts,
        milestoneDurations // NEW parameter
      );

      await tx.wait();

      alert('Campaign created successfully!');
      navigate('/campaigns');
    } catch (error) {
      console.error('Error creating campaign:', error);
      alert('Failed to create campaign: ' + error.message);
    } finally {
      setLoading(false);
    }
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
          background: '#FCFCFD',
        },
      },
      React.createElement(
        'div',
        {
          style: {
            textAlign: 'center',
            color: '#2E2E38',
            fontSize: '1.5rem',
          },
        },
        'Please connect your wallet to create a campaign'
      )
    );
  }

  return React.createElement(
    'div',
    {
      style: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FCFCFD 0%, #E6D9FF 100%)',
        padding: '2rem',
      },
    },
    React.createElement(
      'div',
      {
        style: {
          maxWidth: '900px',
          margin: '0 auto',
        },
      },
      [
        React.createElement(
          'h1',
          {
            key: 'title',
            style: {
              color: '#2E2E38',
              fontSize: '2.5rem',
              marginBottom: '2rem',
              textAlign: 'center',
              textShadow: '0 0 10px rgba(158, 231, 227, 0.3)',
            },
          },
          'Create New Campaign'
        ),
        React.createElement(
          'form',
          {
            key: 'form',
            onSubmit: handleSubmit,
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              border: '2px solid #E6D9FF',
              borderRadius: '15px',
              padding: '2rem',
              boxShadow: '0 4px 20px rgba(230, 217, 255, 0.3)',
            },
          },
          [
            React.createElement(
              'div',
              {
                key: 'campaign-section',
                style: { marginBottom: '2rem' },
              },
              [
                React.createElement(
                  'h2',
                  {
                    key: 'section-title',
                    style: {
                      color: '#2E2E38',
                      fontSize: '1.5rem',
                      marginBottom: '1.5rem',
                    },
                  },
                  'Campaign Details'
                ),
                React.createElement(
                  'div',
                  { key: 'title-input', style: { marginBottom: '1.5rem' } },
                  [
                    React.createElement(
                      'label',
                      {
                        key: 'label',
                        style: {
                          display: 'block',
                          color: '#2E2E38',
                          marginBottom: '0.5rem',
                          fontWeight: 'bold',
                        },
                      },
                      'Campaign Title'
                    ),
                    React.createElement('input', {
                      key: 'input',
                      type: 'text',
                      name: 'title',
                      value: formData.title,
                      onChange: handleInputChange,
                      placeholder: 'e.g., Clean Water for Rural Communities',
                      style: {
                        width: '100%',
                        padding: '0.8rem',
                        background: '#FCFCFD',
                        border: '2px solid #E6D9FF',
                        borderRadius: '8px',
                        color: '#2E2E38',
                        fontSize: '1rem',
                      },
                    }),
                  ]
                ),
                React.createElement(
                  'div',
                  { key: 'description-input', style: { marginBottom: '1.5rem' } },
                  [
                    React.createElement(
                      'label',
                      {
                        key: 'label',
                        style: {
                          display: 'block',
                          color: '#2E2E38',
                          marginBottom: '0.5rem',
                          fontWeight: 'bold',
                        },
                      },
                      'Campaign Description'
                    ),
                    React.createElement('textarea', {
                      key: 'input',
                      name: 'description',
                      value: formData.description,
                      onChange: handleInputChange,
                      placeholder: 'Describe your social welfare project in detail...',
                      rows: 4,
                      style: {
                        width: '100%',
                        padding: '0.8rem',
                        background: '#FCFCFD',
                        border: '2px solid #E6D9FF',
                        borderRadius: '8px',
                        color: '#2E2E38',
                        fontSize: '1rem',
                        resize: 'vertical',
                      },
                    }),
                  ]
                ),
                React.createElement(
                  'div',
                  {
                    key: 'amount-duration',
                    style: {
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '1.5rem',
                    },
                  },
                  [
                    React.createElement(
                      'div',
                      { key: 'goal' },
                      [
                        React.createElement(
                          'label',
                          {
                            key: 'label',
                            style: {
                              display: 'block',
                              color: '#2E2E38',
                              marginBottom: '0.5rem',
                              fontWeight: 'bold',
                            },
                          },
                          'Funding Goal (ETH)'
                        ),
                        React.createElement('input', {
                          key: 'input',
                          type: 'number',
                          name: 'goalAmount',
                          value: formData.goalAmount,
                          onChange: handleInputChange,
                          placeholder: '5.0',
                          step: '0.001',
                          min: '0',
                          style: {
                            width: '100%',
                            padding: '0.8rem',
                            background: '#FCFCFD',
                            border: '2px solid #E6D9FF',
                            borderRadius: '8px',
                            color: '#2E2E38',
                            fontSize: '1rem',
                          },
                        }),
                      ]
                    ),
                    React.createElement(
                      'div',
                      { key: 'duration' },
                      [
                        React.createElement(
                          'label',
                          {
                            key: 'label',
                            style: {
                              display: 'block',
                              color: '#2E2E38',
                              marginBottom: '0.5rem',
                              fontWeight: 'bold',
                            },
                          },
                          'Campaign Duration (Days)'
                        ),
                        React.createElement('input', {
                          key: 'input',
                          type: 'number',
                          name: 'duration',
                          value: formData.duration,
                          onChange: handleInputChange,
                          placeholder: '90',
                          min: '1',
                          style: {
                            width: '100%',
                            padding: '0.8rem',
                            background: '#FCFCFD',
                            border: '2px solid #E6D9FF',
                            borderRadius: '8px',
                            color: '#2E2E38',
                            fontSize: '1rem',
                          },
                        }),
                      ]
                    ),
                  ]
                ),
              ]
            ),
            React.createElement(
              'div',
              {
                key: 'milestones-section',
                style: {
                  marginBottom: '2rem',
                  paddingTop: '2rem',
                  borderTop: '2px solid #E6D9FF',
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
                      marginBottom: '1.5rem',
                    },
                  },
                  [
                    React.createElement(
                      'h2',
                      {
                        key: 'title',
                        style: {
                          color: '#2E2E38',
                          fontSize: '1.5rem',
                          margin: 0,
                        },
                      },
                      'Milestones'
                    ),
                    React.createElement(
                      'button',
                      {
                        key: 'add',
                        type: 'button',
                        onClick: addMilestone,
                        style: {
                          background: '#9EE7E3',
                          color: '#2E2E38',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                        },
                      },
                      '+ Add Milestone'
                    ),
                  ]
                ),
                ...milestones.map((milestone, index) =>
                  React.createElement(
                    'div',
                    {
                      key: index,
                      style: {
                        background: 'rgba(230, 217, 255, 0.2)',
                        border: '1px solid #E6D9FF',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        marginBottom: '1.5rem',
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
                                color: '#2E2E38',
                                margin: 0,
                              },
                            },
                            `Milestone ${index + 1}`
                          ),
                          milestones.length > 1 &&
                            React.createElement(
                              'button',
                              {
                                key: 'remove',
                                type: 'button',
                                onClick: () => removeMilestone(index),
                                style: {
                                  background: '#FFB3C1',
                                  color: '#2E2E38',
                                  border: 'none',
                                  padding: '0.3rem 0.8rem',
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  fontSize: '0.9rem',
                                },
                              },
                              'Remove'
                            ),
                        ]
                      ),
                      React.createElement(
                        'div',
                        { key: 'title-input', style: { marginBottom: '1rem' } },
                        [
                          React.createElement(
                            'label',
                            {
                              key: 'label',
                              style: {
                                display: 'block',
                                color: '#2E2E38',
                                marginBottom: '0.3rem',
                                fontSize: '0.9rem',
                              },
                            },
                            'Milestone Title'
                          ),
                          React.createElement('input', {
                            key: 'input',
                            type: 'text',
                            value: milestone.title,
                            onChange: (e) => handleMilestoneChange(index, 'title', e.target.value),
                            placeholder: 'e.g., Water Pump Installation',
                            style: {
                              width: '100%',
                              padding: '0.6rem',
                              background: '#FCFCFD',
                              border: '1px solid #E6D9FF',
                              borderRadius: '8px',
                              color: '#2E2E38',
                            },
                          }),
                        ]
                      ),
                      React.createElement(
                        'div',
                        { key: 'desc-input', style: { marginBottom: '1rem' } },
                        [
                          React.createElement(
                            'label',
                            {
                              key: 'label',
                              style: {
                                display: 'block',
                                color: '#2E2E38',
                                marginBottom: '0.3rem',
                                fontSize: '0.9rem',
                              },
                            },
                            'Milestone Description'
                          ),
                          React.createElement('textarea', {
                            key: 'input',
                            value: milestone.description,
                            onChange: (e) =>
                              handleMilestoneChange(index, 'description', e.target.value),
                            placeholder: 'Describe what will be accomplished in this phase...',
                            rows: 2,
                            style: {
                              width: '100%',
                              padding: '0.6rem',
                              background: '#FCFCFD',
                              border: '1px solid #E6D9FF',
                              borderRadius: '8px',
                              color: '#2E2E38',
                              resize: 'vertical',
                            },
                          }),
                        ]
                      ),
                      React.createElement(
                        'div',
                        {
                          key: 'amount-duration-grid',
                          style: {
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '1rem',
                          },
                        },
                        [
                          React.createElement(
                            'div',
                            { key: 'amount-input' },
                            [
                              React.createElement(
                                'label',
                                {
                                  key: 'label',
                                  style: {
                                    display: 'block',
                                    color: '#2E2E38',
                                    marginBottom: '0.3rem',
                                    fontSize: '0.9rem',
                                  },
                                },
                                'Amount (ETH)'
                              ),
                              React.createElement('input', {
                                key: 'input',
                                type: 'number',
                                value: milestone.amount,
                                onChange: (e) => handleMilestoneChange(index, 'amount', e.target.value),
                                placeholder: '1.5',
                                step: '0.001',
                                min: '0',
                                style: {
                                  width: '100%',
                                  padding: '0.6rem',
                                  background: '#FCFCFD',
                                  border: '1px solid #E6D9FF',
                                  borderRadius: '8px',
                                  color: '#2E2E38',
                                },
                              }),
                            ]
                          ),
                          React.createElement(
                            'div',
                            { key: 'duration-input' },
                            [
                              React.createElement(
                                'label',
                                {
                                  key: 'label',
                                  style: {
                                    display: 'block',
                                    color: '#2E2E38',
                                    marginBottom: '0.3rem',
                                    fontSize: '0.9rem',
                                  },
                                },
                                'Deadline (Days)'
                              ),
                              React.createElement('input', {
                                key: 'input',
                                type: 'number',
                                value: milestone.durationDays,
                                onChange: (e) => handleMilestoneChange(index, 'durationDays', e.target.value),
                                placeholder: '30',
                                min: '1',
                                style: {
                                  width: '100%',
                                  padding: '0.6rem',
                                  background: '#FCFCFD',
                                  border: '1px solid #E6D9FF',
                                  borderRadius: '8px',
                                  color: '#2E2E38',
                                },
                              }),
                            ]
                          ),
                        ]
                      ),
                      React.createElement(
                        'p',
                        {
                          key: 'deadline-note',
                          style: {
                            fontSize: '0.8rem',
                            color: '#6B6B78',
                            marginTop: '0.5rem',
                            fontStyle: 'italic',
                          },
                        },
                        `⏰ Deadline: ${milestone.durationDays || '0'} days from campaign start ${
                          index > 0 ? '(cumulative with previous milestones)' : ''
                        }`
                      ),
                    ]
                  )
                ),
              ]
            ),
            React.createElement(
              'button',
              {
                key: 'submit',
                type: 'submit',
                disabled: loading,
                style: {
                  width: '100%',
                  background: loading ? '#C7C9FF' : '#9EE7E3',
                  color: '#2E2E38',
                  border: 'none',
                  padding: '1rem',
                  borderRadius: '10px',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 0 20px rgba(158, 231, 227, 0.5)',
                },
              },
              loading ? 'Creating Campaign...' : 'Create Campaign'
            ),
          ]
        ),
      ]
    )
  );
};

export default CreateCampaign;