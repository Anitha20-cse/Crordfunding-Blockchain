import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../utils/Web3Context';
import { ethers } from 'ethers';

const Navbar = () => {
  const { account, connectWallet, disconnectWallet, loading } = useWeb3();
  const [balance, setBalance] = useState('0');
  const [loadingBalance, setLoadingBalance] = useState(false);

  useEffect(() => {
    if (account && window.ethereum) {
      fetchBalance();
    }
  }, [account]);

  const fetchBalance = async () => {
    try {
      setLoadingBalance(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balanceWei = await provider.getBalance(account);
      const balanceEth = ethers.formatEther(balanceWei);
      setBalance(parseFloat(balanceEth).toFixed(4));
      setLoadingBalance(false);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance('0');
      setLoadingBalance(false);
    }
  };

  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return React.createElement(
    'nav',
    {
      style: {
        background: 'linear-gradient(135deg, #E6D9FF 0%, #C7C9FF 100%)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(230, 217, 255, 0.3)',
        borderBottom: '2px solid #E6D9FF',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
      },
    },
    [
      // Logo
      React.createElement(
        'div',
        {
          key: 'logo',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          },
        },
        React.createElement(
          'h1',
          {
            style: {
              color: '#2E2E38',
              fontSize: '1.8rem',
              fontWeight: 'bold',
              margin: 0,
              textShadow: '0 0 10px rgba(158, 231, 227, 0.3)',
            },
          },
          ' Social Fund'
        )
      ),

      // Right side - Wallet info
      React.createElement(
        'div',
        {
          key: 'wallet-section',
          style: {
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
          },
        },
        [
          account
            ? React.createElement(
                'div',
                {
                  key: 'wallet-info',
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                  },
                },
                [
                  // Balance Display
                  React.createElement(
                    'div',
                    {
                      key: 'balance',
                      style: {
                        background: 'rgba(255, 255, 255, 0.5)',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        border: '2px solid #9EE7E3',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                      },
                    },
                    [
                      React.createElement(
                        'span',
                        {
                          key: 'label',
                          style: {
                            fontSize: '0.7rem',
                            color: '#6B6B78',
                            fontWeight: '600',
                          },
                        },
                        'Balance'
                      ),
                      React.createElement(
                        'span',
                        {
                          key: 'amount',
                          style: {
                            fontSize: '1rem',
                            color: '#2E2E38',
                            fontWeight: 'bold',
                          },
                        },
                        loadingBalance ? 'Loading...' : `${balance} ETH`
                      ),
                    ]
                  ),

                  // Account Address
                  React.createElement(
                    'div',
                    {
                      key: 'account',
                      style: {
                        background: '#9EE7E3',
                        color: '#2E2E38',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      },
                    },
                    [
                      React.createElement(
                        'span',
                        {
                          key: 'icon',
                          style: { fontSize: '1.2rem' },
                        },
                        ''
                      ),
                      React.createElement(
                        'span',
                        { key: 'address' },
                        shortenAddress(account)
                      ),
                    ]
                  ),

                  // Disconnect Button
                  React.createElement(
                    'button',
                    {
                      key: 'disconnect',
                      onClick: disconnectWallet,
                      style: {
                        background: '#FFB3C1',
                        color: '#2E2E38',
                        border: 'none',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                      },
                      onMouseEnter: (e) => {
                        e.target.style.background = '#FF9AB0';
                      },
                      onMouseLeave: (e) => {
                        e.target.style.background = '#FFB3C1';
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
                    background: '#9EE7E3',
                    color: '#2E2E38',
                    border: 'none',
                    padding: '0.7rem 1.5rem',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 0 15px rgba(158, 231, 227, 0.5)',
                  },
                  onMouseEnter: (e) => {
                    if (!loading) {
                      e.target.style.background = '#7EDDD8';
                      e.target.style.transform = 'scale(1.05)';
                    }
                  },
                  onMouseLeave: (e) => {
                    e.target.style.background = '#9EE7E3';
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