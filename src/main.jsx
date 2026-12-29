import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import App from './App.jsx';
import './index.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const MissingKeyBanner = () => (
  <div className="min-h-screen bg-[#F6F5F1] text-[#14171A] flex items-center justify-center p-6">
    <div className="max-w-md bg-white border border-[#E2E0D8] rounded-xl p-6 text-center space-y-2">
      <h1 className="font-display text-2xl font-bold">Clerk key missing</h1>
      <p className="text-sm text-[#525860]">
        Add <code className="bg-[#EEEDE7] px-1.5 py-0.5 rounded">VITE_CLERK_PUBLISHABLE_KEY</code>{' '}
        to your root <code className="bg-[#EEEDE7] px-1.5 py-0.5 rounded">.env</code> file and
        restart Vite.
      </p>
    </div>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {PUBLISHABLE_KEY ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <App />
      </ClerkProvider>
    ) : (
      <MissingKeyBanner />
    )}
  </React.StrictMode>
);


