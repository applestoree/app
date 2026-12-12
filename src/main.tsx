import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';
import { applyDesignSystemTokens } from '../designSystemAdapter';
import './index.css';

applyDesignSystemTokens();

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root was not found.');

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
