import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Web3Provider } from './utils/Web3Context';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import CampaignListing from './pages/CampaignListing';
import CampaignDetail from './pages/CampaignDetail';
import CreateCampaign from './pages/CreateCampaign';

function App() {
  return React.createElement(
    Web3Provider,
    null,
    React.createElement(
      Router,
      null,
      React.createElement(
        'div',
        {
          style: {
            minHeight: '100vh',
            background: '#FCFCFD',
          },
        },
        [
          React.createElement(Navbar, { key: 'navbar' }),
          React.createElement(Sidebar, { key: 'sidebar' }),
          React.createElement(
            'div',
            {
              key: 'main-content',
              style: {
                marginLeft: '250px', // Sidebar width
                marginTop: '70px', // Navbar height
                minHeight: 'calc(100vh - 70px)',
              },
            },
            React.createElement(
              Routes,
              null,
              [
                React.createElement(Route, {
                  key: 'home',
                  path: '/',
                  element: React.createElement(LandingPage),
                }),
                React.createElement(Route, {
                  key: 'campaigns',
                  path: '/campaigns',
                  element: React.createElement(CampaignListing),
                }),
                React.createElement(Route, {
                  key: 'campaign',
                  path: '/campaign/:id',
                  element: React.createElement(CampaignDetail),
                }),
                React.createElement(Route, {
                  key: 'create',
                  path: '/create',
                  element: React.createElement(CreateCampaign),
                }),
              ]
            )
          ),
        ]
      )
    )
  );
}

export default App;