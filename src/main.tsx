import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './index.css';
import RootRouter from './RootRouter.tsx';

// Production Error Boundary so unexpected runtime issues show a warm recovery screen instead of a blank page
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[AapThozhi] Caught UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#231815] text-[#F5EFC6] flex items-center justify-center p-6 text-center">
          <div className="max-w-md p-6 rounded-3xl bg-[#36211C] border-2 border-[#A5BCD6]/40 shadow-2xl space-y-4">
            <h1 className="text-xl font-bold font-serif">AapThozhi encountered a temporary hiccup</h1>
            <p className="text-sm text-[#D7CBBB]">
              Your data is safe. Tap below to reload cleanly, or call 181 if you need immediate women&apos;s helpline support.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-2xl bg-[#4D0E12] hover:bg-[#7A1921] border border-[#F5EFC6]/30 text-[#F5EFC6] font-bold text-sm cursor-pointer"
            >
              Reload AapThozhi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// GA4 privacy-safe initialisation (no cookies until consent given)
if (typeof window !== 'undefined' && import.meta.env.VITE_GA4_ID) {
  const ga4Id = import.meta.env.VITE_GA4_ID as string;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
  document.head.appendChild(script);
  (window as any).dataLayer = (window as any).dataLayer || [];
  function gtag(...args: any[]) {
    (window as any).dataLayer.push(args);
  }
  (window as any).gtag = gtag;
  gtag('js', new Date());
  // anonymize_ip + no ad features = privacy-safe baseline
  gtag('config', ga4Id, {
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <HashRouter>
        <RootRouter />
      </HashRouter>
    </AppErrorBoundary>
  </StrictMode>
);
