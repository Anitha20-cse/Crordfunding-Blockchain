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
    { title: '', description: '', amount: '' },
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
    setMilestones([...milestones, { title: '', description: '', amount: '' }]);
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
      if (!milestones[i].title || !milestones[i].description || !milestones[i].amount) {
        alert(`Please fill in all fields for Milestone ${i + 1}`);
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

      const tx = await contract.createCampaign(
        formData.title,
        formData.description,
        goalInWei,
        parseInt(formData.duration),
        milestoneTitles,
        milestoneDescriptions,
        milestoneAmounts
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
        'Please connect your wallet to create a campaign'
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
              color: '#00ff00',
              fontSize: '2.5rem',
              marginBottom: '2rem',
              textAlign: 'center',
              textShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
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
              background: 'rgba(0, 255, 0, 0.05)',
              border: '2px solid #00ff00',
              borderRadius: '10px',
              padding: '2rem',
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
                      color: '#00ff00',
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
                          color: '#00ff00',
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
                        background: '#000000',
                        border: '2px solid #00ff00',
                        borderRadius: '5px',
                        color: '#ffffff',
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
                          color: '#00ff00',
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
                        background: '#000000',
                        border: '2px solid #00ff00',
                        borderRadius: '5px',
                        color: '#ffffff',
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
                              color: '#00ff00',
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
                            background: '#000000',
                            border: '2px solid #00ff00',
                            borderRadius: '5px',
                            color: '#ffffff',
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
                              color: '#00ff00',
                              marginBottom: '0.5rem',
                              fontWeight: 'bold',
                            },
                          },
                          'Duration (Days)'
                        ),
                        React.createElement('input', {
                          key: 'input',
                          type: 'number',
                          name: 'duration',
                          value: formData.duration,
                          onChange: handleInputChange,
                          placeholder: '30',
                          min: '1',
                          style: {
                            width: '100%',
                            padding: '0.8rem',
                            background: '#000000',
                            border: '2px solid #00ff00',
                            borderRadius: '5px',
                            color: '#ffffff',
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
                  borderTop: '2px solid rgba(0, 255, 0, 0.3)',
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
                          color: '#00ff00',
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
                          background: '#00ff00',
                          color: '#000000',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '5px',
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
                        background: 'rgba(0, 0, 0, 0.5)',
                        border: '1px solid rgba(0, 255, 0, 0.5)',
                        borderRadius: '8px',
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
                                color: '#00ff00',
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
                                  background: '#ff3333',
                                  color: '#ffffff',
                                  border: 'none',
                                  padding: '0.3rem 0.8rem',
                                  borderRadius: '5px',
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
                                color: '#cccccc',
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
                              background: '#000000',
                              border: '1px solid #00ff00',
                              borderRadius: '5px',
                              color: '#ffffff',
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
                                color: '#cccccc',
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
                              background: '#000000',
                              border: '1px solid #00ff00',
                              borderRadius: '5px',
                              color: '#ffffff',
                              resize: 'vertical',
                            },
                          }),
                        ]
                      ),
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
                                color: '#cccccc',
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
                              background: '#000000',
                              border: '1px solid #00ff00',
                              borderRadius: '5px',
                              color: '#ffffff',
                            },
                          }),
                        ]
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
                  background: loading ? '#666666' : '#00ff00',
                  color: '#000000',
                  border: 'none',
                  padding: '1rem',
                  borderRadius: '8px',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 0 20px rgba(0, 255, 0, 0.5)',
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
