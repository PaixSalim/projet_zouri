import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-expect-error Vite handles CSS side-effect imports at runtime.
import './index.css';
import App from './App.tsx';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Impossible de trouver l'élément #root.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);