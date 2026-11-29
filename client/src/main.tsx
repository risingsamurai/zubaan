import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.js';
import { GuestPage } from './GuestPage.js';
import './index.css';

const isGuest = window.location.pathname.startsWith('/c/');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isGuest ? <GuestPage /> : <App />}
  </React.StrictMode>
);
