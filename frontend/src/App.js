import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Web3Provider } from './utils/Web3Context';
import Navbar from './components/Navbar';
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
            background: '#000000',
          },
        },
        [
          React.createElement(Navbar, { key: 'navbar' }),
          React.createElement(
            Routes,
            { key: 'routes' },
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
          ),
        ]
      )
    )
  );
}

export default App;
