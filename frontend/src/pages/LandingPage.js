import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../utils/Web3Context';

const LandingPage = () => {
  const navigate = useNavigate();
  const { account, connectWallet } = useWeb3();

  return React.createElement(
    'div',
    {
      style: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FCFCFD 0%, #E6D9FF 50%, #C7C9FF 100%)',
        color: '#2E2E38',
        padding: '2rem',
      },
    },
    [
      React.createElement(
        'div',
        {
          key: 'hero',
          style: {
            maxWidth: '1200px',
            margin: '0 auto',
            textAlign: 'center',
            paddingTop: '5rem',
          },
        },
        [
          React.createElement(
            'h1',
            {
              key: 'title',
              style: {
                fontSize: '4rem',
                fontWeight: 'bold',
                color: '#2E2E38',
                marginBottom: '1rem',
                textShadow: '0 0 20px rgba(158, 231, 227, 0.4)',
              },
            },
            'Social Fund'
          ),
          React.createElement(
            'p',
            {
              key: 'subtitle',
              style: {
                fontSize: '1.5rem',
                color: '#6B6B78',
                marginBottom: '3rem',
                maxWidth: '800px',
                margin: '0 auto 3rem auto',
              },
            },
            'Blockchain-Powered Crowdfunding for Social Welfare Projects'
          ),
          React.createElement(
            'div',
            {
              key: 'description',
              style: {
                background: 'rgba(230, 217, 255, 0.3)',
                border: '2px solid #E6D9FF',
                borderRadius: '10px',
                padding: '2rem',
                maxWidth: '900px',
                margin: '0 auto 3rem auto',
                textAlign: 'left',
                backdropFilter: 'blur(10px)',
              },
            },
            [
              React.createElement(
                'h2',
                {
                  key: 'features-title',
                  style: {
                    color: '#2E2E38',
                    fontSize: '2rem',
                    marginBottom: '1.5rem',
                  },
                },
                ' Key Features'
              ),
              React.createElement(
                'ul',
                {
                  key: 'features-list',
                  style: {
                    listStyle: 'none',
                    padding: 0,
                    fontSize: '1.1rem',
                    lineHeight: '2',
                  },
                },
                [
                  React.createElement(
                    'li',
                    { key: 'f1', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' Milestone-Based Fund Release: Funds are released only after contributor approval'
                  ),
                  React.createElement(
                    'li',
                    { key: 'f2', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' Complete Transparency: All datas are fully auditable'
                  ),
                  React.createElement(
                    'li',
                    { key: 'f3', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' Democratic Voting: Contributors approve milestones based on proof of completion'
                  ),
                  React.createElement(
                    'li',
                    { key: 'f4', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' IPFS Proof Storage: Creators upload proof documents to IPFS for verification'
                  ),
                  React.createElement(
                    'li',
                    { key: 'f5', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' No Intermediaries: Direct ETH transfers, no middlemen'
                  ),
                  React.createElement(
                    'li',
                    { key: 'f6', style: { marginBottom: '1rem', color: '#2E2E38' } },
                    ' Sepolia Testnet: Safe testing environment before mainnet deployment'
                  ),
                ]
              ),
            ]
          ),
          React.createElement(
            'div',
            {
              key: 'how-it-works',
              style: {
                background: 'rgba(199, 201, 255, 0.3)',
                border: '2px solid #C7C9FF',
                borderRadius: '10px',
                padding: '2rem',
                maxWidth: '900px',
                margin: '0 auto 3rem auto',
                textAlign: 'left',
                backdropFilter: 'blur(10px)',
              },
            },
            [
              React.createElement(
                'h2',
                {
                  key: 'how-title',
                  style: {
                    color: '#2E2E38',
                    fontSize: '2rem',
                    marginBottom: '1.5rem',
                  },
                },
                ' How It Works'
              ),
              React.createElement(
                'div',
                {
                  key: 'steps',
                  style: {
                    fontSize: '1.1rem',
                    lineHeight: '2',
                    color: '#2E2E38',
                  },
                },
                [
                  React.createElement(
                    'p',
                    { key: 's1', style: { marginBottom: '1rem' } },
                    '1️ Creator creates a campaign with multiple milestones'
                  ),
                  React.createElement(
                    'p',
                    { key: 's2', style: { marginBottom: '1rem' } },
                    '2️ Contributors donate ETH to support the campaign'
                  ),
                  React.createElement(
                    'p',
                    { key: 's3', style: { marginBottom: '1rem' } },
                    '3️ Creator completes a milestone and uploads proof to IPFS'
                  ),
                  React.createElement(
                    'p',
                    { key: 's4', style: { marginBottom: '1rem' } },
                    '4️ Contributors review proof and vote to approve the milestone'
                  ),
                  React.createElement(
                    'p',
                    { key: 's5', style: { marginBottom: '1rem' } },
                    '5️ Once majority approves (>50%), creator releases funds for that milestone'
                  ),
                  React.createElement(
                    'p',
                    { key: 's6' },
                    '6️ Process repeats for each milestone until project completion'
                  ),
                ]
              ),
            ]
          ),
          React.createElement(
            'div',
            {
              key: 'cta',
              style: {
                display: 'flex',
                gap: '2rem',
                justifyContent: 'center',
                marginTop: '3rem',
              },
            },
            [
              account
                ? React.createElement(
                    'button',
                    {
                      key: 'browse',
                      onClick: () => navigate('/campaigns'),
                      style: {
                        background: '#9EE7E3',
                        color: '#2E2E38',
                        border: 'none',
                        padding: '1rem 3rem',
                        borderRadius: '10px',
                        fontSize: '1.3rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        boxShadow: '0 0 20px rgba(158, 231, 227, 0.7)',
                        transition: 'all 0.3s ease',
                      },
                      onMouseEnter: (e) => {
                        e.target.style.transform = 'scale(1.05)';
                        e.target.style.boxShadow = '0 0 30px rgba(158, 231, 227, 1)';
                      },
                      onMouseLeave: (e) => {
                        e.target.style.transform = 'scale(1)';
                        e.target.style.boxShadow = '0 0 20px rgba(158, 231, 227, 0.7)';
                      },
                    },
                    'Browse Campaigns'
                  )
                : React.createElement(
                    'button',
                    {
                      key: 'connect',
                      onClick: connectWallet,
                      style: {
                        background: '#9EE7E3',
                        color: '#2E2E38',
                        border: 'none',
                        padding: '1rem 3rem',
                        borderRadius: '10px',
                        fontSize: '1.3rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        boxShadow: '0 0 20px rgba(158, 231, 227, 0.7)',
                        transition: 'all 0.3s ease',
                      },
                      onMouseEnter: (e) => {
                        e.target.style.transform = 'scale(1.05)';
                        e.target.style.boxShadow = '0 0 30px rgba(158, 231, 227, 1)';
                      },
                      onMouseLeave: (e) => {
                        e.target.style.transform = 'scale(1)';
                        e.target.style.boxShadow = '0 0 20px rgba(158, 231, 227, 0.7)';
                      },
                    },
                    'Connect Wallet to Start'
                  ),
              React.createElement(
                'button',
                {
                  key: 'create',
                  onClick: () => navigate('/create'),
                  style: {
                    background: 'transparent',
                    color: '#2E2E38',
                    border: '3px solid #E6D9FF',
                    padding: '1rem 3rem',
                    borderRadius: '10px',
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  },
                  onMouseEnter: (e) => {
                    e.target.style.background = '#E6D9FF';
                    e.target.style.color = '#2E2E38';
                    e.target.style.transform = 'scale(1.05)';
                  },
                  onMouseLeave: (e) => {
                    e.target.style.background = 'transparent';
                    e.target.style.color = '#2E2E38';
                    e.target.style.transform = 'scale(1)';
                  },
                },
                'Create Campaign'
              ),
            ]
          ),
        ]
      ),
    ]
  );
};

export default LandingPage;