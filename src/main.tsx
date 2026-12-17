import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Google Maps Platform Demo Key Quota Exceeded Interceptor (Tier 1)
if (typeof window !== 'undefined') {
  (window as any).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const prevError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    prevError(...args);
    if (
      args.some(
        (a) =>
          typeof a === 'string' &&
          (a.includes('OverQuotaMapError') || a.includes('QuotaExceededError'))
      )
    ) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
