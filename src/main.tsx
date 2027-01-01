import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/instrument-serif/latin-ext-400-italic.css';
import { App } from './App';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  // Propriedades opcionais e aproximadas. Sem sinal de restrição, mantém os efeitos completos.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  if ((memory && memory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) {
    document.documentElement.dataset.lite = ''
  }
  const app = (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  const home = location.pathname === '/' || location.pathname === '/en'
  if (rootElement.hasChildNodes() && (home || !location.search)) {
    ReactDOM.hydrateRoot(rootElement, app)
  } else {
    ReactDOM.createRoot(rootElement).render(app)
  }
}
