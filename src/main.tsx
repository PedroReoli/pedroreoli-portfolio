import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/instrument-sans/standard.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/instrument-serif/latin-ext-400-italic.css';
import { App } from './App';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  const app = (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  let english = false;
  try { english = localStorage.getItem('pedroreoli_language') === 'en' } catch { /* storage disabled */ }
  if (rootElement.hasChildNodes() && !english && !location.search) ReactDOM.hydrateRoot(rootElement, app)
  else ReactDOM.createRoot(rootElement).render(app)
}
