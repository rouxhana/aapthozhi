import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { analyticsService } from '../services/analyticsService';

const STORAGE_KEY = 'aapthozhi_cookie_consent';

export const CookieConsent: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, 'accepted');
    analyticsService.setOptIn(true);
    setVisible(false);
    // Activate GA4 if available
    if (typeof (window as any).gtag === 'function' && import.meta.env.VITE_GA4_ID) {
      (window as any).gtag('consent', 'update', {
        analytics_storage: 'granted',
      });
    }
  };

  const decline = () => {
    localStorage.setItem(STORAGE_KEY, 'declined');
    analyticsService.setOptIn(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie and privacy notice"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9000,
        padding: '0.75rem 1rem',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        background: 'rgba(35, 24, 21, 0.98)',
        backdropFilter: 'blur(20px)',
        borderTop: '2px solid rgba(165, 188, 214, 0.3)',
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.625rem',
      }}
    >
      <span style={{ fontSize: '1.25rem' }} aria-hidden="true">🍪</span>
      <p style={{ flex: '1 1 200px', fontSize: '0.8125rem', color: '#D7CBBB', margin: 0, lineHeight: 1.5 }}>
        AapThozhi uses <strong style={{ color: '#F5EFC6' }}>privacy-safe analytics</strong> (anonymised IPs, no ad tracking) to improve the service. View our{' '}
        <Link to="/privacy-policy" style={{ color: '#A5BCD6', textDecoration: 'underline' }}>Privacy Policy</Link>.
      </p>
      <div style={{ display: 'flex', gap: '0.625rem', flexShrink: 0 }}>
        <button
          onClick={decline}
          aria-label="Decline analytics cookies"
          style={{
            padding: '0.5rem 1rem', borderRadius: '0.75rem', background: '#36211C',
            border: '1px solid rgba(165, 188, 214, 0.4)', color: '#D7CBBB', fontSize: '0.875rem',
            fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
          }}
        >
          Decline
        </button>
        <button
          onClick={accept}
          aria-label="Accept analytics cookies"
          style={{
            padding: '0.5rem 1.25rem', borderRadius: '0.75rem',
            background: '#4D0E12',
            border: '1px solid rgba(245, 239, 198, 0.3)', color: '#F5EFC6', fontSize: '0.875rem',
            fontWeight: 800, cursor: 'pointer', transition: 'all 0.15s',
            boxShadow: '0 2px 8px rgba(77, 14, 18, 0.4)',
          }}
        >
          ✓ Accept
        </button>
      </div>
    </div>
  );
};
