import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n/LanguageProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { installGlobalErrorLogging } from './logger';
import './monacoSetup';
import './styles/main.scss';

installGlobalErrorLogging();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary><LanguageProvider><App /></LanguageProvider></ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>
);
