import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return React.createElement(
    'div',
    {
      style: {
        width: '250px',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        background: 'linear-gradient(180deg, #E6D9FF 0%, #C7C9FF 100%)',
        borderRight: '2px solid #E6D9FF',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: '5rem',
        boxShadow: '2px 0 10px rgba(230, 217, 255, 0.3)',
        zIndex: 100,
      },
    },
    [
      // Home / Dashboard
      React.createElement(
        'button',
        {
          key: 'home',
          onClick: () => navigate('/'),
          style: {
            background: isActive('/') ? 'rgba(158, 231, 227, 0.3)' : 'transparent',
            color: '#2E2E38',
            border: 'none',
            padding: '1rem 1.5rem',
            fontSize: '1rem',
            fontWeight: isActive('/') ? 'bold' : '600',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all 0.3s ease',
            borderLeft: isActive('/') ? '4px solid #9EE7E3' : '4px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
          },
          onMouseEnter: (e) => {
            if (!isActive('/')) {
              e.target.style.background = 'rgba(158, 231, 227, 0.1)';
            }
          },
          onMouseLeave: (e) => {
            if (!isActive('/')) {
              e.target.style.background = 'transparent';
            }
          },
        },
        [
          React.createElement('span', { key: 'icon', style: { fontSize: '1.2rem' } }, ''),
          React.createElement('span', { key: 'text' }, 'Home'),
        ]
      ),

      // Browse Campaigns
      React.createElement(
        'button',
        {
          key: 'campaigns',
          onClick: () => navigate('/campaigns'),
          style: {
            background: isActive('/campaigns') ? 'rgba(158, 231, 227, 0.3)' : 'transparent',
            color: '#2E2E38',
            border: 'none',
            padding: '1rem 1.5rem',
            fontSize: '1rem',
            fontWeight: isActive('/campaigns') ? 'bold' : '600',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all 0.3s ease',
            borderLeft: isActive('/campaigns') ? '4px solid #9EE7E3' : '4px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
          },
          onMouseEnter: (e) => {
            if (!isActive('/campaigns')) {
              e.target.style.background = 'rgba(158, 231, 227, 0.1)';
            }
          },
          onMouseLeave: (e) => {
            if (!isActive('/campaigns')) {
              e.target.style.background = 'transparent';
            }
          },
        },
        [
          React.createElement('span', { key: 'icon', style: { fontSize: '1.2rem' } }, ''),
          React.createElement('span', { key: 'text' }, 'Campaigns'),
        ]
      ),

      // Create Campaign
      React.createElement(
        'button',
        {
          key: 'create',
          onClick: () => navigate('/create'),
          style: {
            background: isActive('/create') ? 'rgba(158, 231, 227, 0.3)' : 'transparent',
            color: '#2E2E38',
            border: 'none',
            padding: '1rem 1.5rem',
            fontSize: '1rem',
            fontWeight: isActive('/create') ? 'bold' : '600',
            cursor: 'pointer',
            textAlign: 'left',
            transition: 'all 0.3s ease',
            borderLeft: isActive('/create') ? '4px solid #9EE7E3' : '4px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
          },
          onMouseEnter: (e) => {
            if (!isActive('/create')) {
              e.target.style.background = 'rgba(158, 231, 227, 0.1)';
            }
          },
          onMouseLeave: (e) => {
            if (!isActive('/create')) {
              e.target.style.background = 'transparent';
            }
          },
        },
        [
          React.createElement('span', { key: 'icon', style: { fontSize: '1.2rem' } }, ''),
          React.createElement('span', { key: 'text' }, 'Create Campaign'),
        ]
      ),

      // Divider
      React.createElement('div', {
        key: 'divider',
        style: {
          height: '1px',
          background: 'rgba(46, 46, 56, 0.1)',
          margin: '1rem 1.5rem',
        },
      }),

      // Info Section
      React.createElement(
        'div',
        {
          key: 'info',
          style: {
            padding: '1rem 1.5rem',
            color: '#6B6B78',
            fontSize: '0.85rem',
          },
        },
        [
          React.createElement(
            'p',
            {
              key: 'title',
              style: {
                fontWeight: 'bold',
                color: '#2E2E38',
                marginBottom: '0.5rem',
              },
            },
            'Social Fund'
          ),
          React.createElement(
            'p',
            {
              key: 'desc',
              style: { margin: 0, lineHeight: '1.4' },
            },
            'Blockchain-powered crowdfunding for social welfare projects'
          ),
        ]
      ),
    ]
  );
};

export default Sidebar;