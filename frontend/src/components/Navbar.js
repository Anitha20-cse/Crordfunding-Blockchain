import React from 'react';
import { useWeb3 } from '../utils/Web3Context';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { account, connectWallet, disconnectWallet, loading } = useWeb3();
  const navigate = useNavigate();

  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return React.createElement(
    'nav',
    {
      style: {
        background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0, 255, 0, 0.1)',
        borderBottom: '2px solid #00ff00',
      },
    },
    [
      React.createElement(
        'div',
        {
          key: 'logo',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            cursor: 'pointer',
          },
          onClick: () => navigate('/'),
        },
        [
          React.createElement(
            'h1',
            {
              key: 'title',
              style: {
                color: '#00ff00',
                fontSize: '1.8rem',
                fontWeight: 'bold',
                margin: 0,
                textShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
              },
            },
            '🌱 Social Fund'
          ),
        ]
      ),
      React.createElement(
        'div',
        {
          key: 'menu',
          style: {
            display: 'flex',
            gap: '1.5rem',
            alignItems: 'center',
          },
        },
        [
          React.createElement(
            'button',
            {
              key: 'campaigns',
              onClick: () => navigate('/campaigns'),
              style: {
                background: 'transparent',
                color: '#00ff00',
                border: '2px solid #00ff00',
                padding: '0.5rem 1.5rem',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
              },
              onMouseEnter: (e) => {
                e.target.style.background = '#00ff00';
                e.target.style.color = '#000000';
              },
              onMouseLeave: (e) => {
                e.target.style.background = 'transparent';
                e.target.style.color = '#00ff00';
              },
            },
            'Campaigns'
          ),
          React.createElement(
            'button',
            {
              key: 'create',
              onClick: () => navigate('/create'),
              style: {
                background: 'transparent',
                color: '#00ff00',
                border: '2px solid #00ff00',
                padding: '0.5rem 1.5rem',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
              },
              onMouseEnter: (e) => {
                e.target.style.background = '#00ff00';
                e.target.style.color = '#000000';
              },
              onMouseLeave: (e) => {
                e.target.style.background = 'transparent';
                e.target.style.color = '#00ff00';
              },
            },
            'Create Campaign'
          ),
          account
            ? React.createElement(
                'div',
                {
                  key: 'account',
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                  },
                },
                [
                  React.createElement(
                    'span',
                    {
                      key: 'address',
                      style: {
                        background: '#00ff00',
                        color: '#000000',
                        padding: '0.5rem 1rem',
                        borderRadius: '5px',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                      },
                    },
                    shortenAddress(account)
                  ),
                  React.createElement(
                    'button',
                    {
                      key: 'disconnect',
                      onClick: disconnectWallet,
                      style: {
                        background: '#ff3333',
                        color: '#ffffff',
                        border: 'none',
                        padding: '0.5rem 1rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                      },
                      onMouseEnter: (e) => {
                        e.target.style.background = '#cc0000';
                      },
                      onMouseLeave: (e) => {
                        e.target.style.background = '#ff3333';
                      },
                    },
                    'Disconnect'
                  ),
                ]
              )
            : React.createElement(
                'button',
                {
                  key: 'connect',
                  onClick: connectWallet,
                  disabled: loading,
                  style: {
                    background: '#00ff00',
                    color: '#000000',
                    border: 'none',
                    padding: '0.7rem 1.5rem',
                    borderRadius: '5px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 0 15px rgba(0, 255, 0, 0.5)',
                  },
                  onMouseEnter: (e) => {
                    if (!loading) {
                      e.target.style.background = '#00cc00';
                      e.target.style.transform = 'scale(1.05)';
                    }
                  },
                  onMouseLeave: (e) => {
                    e.target.style.background = '#00ff00';
                    e.target.style.transform = 'scale(1)';
                  },
                },
                loading ? 'Connecting...' : 'Connect Wallet'
              ),
        ]
      ),
    ]
  );
};

export default Navbar;
