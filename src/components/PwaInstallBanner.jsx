import React, { useState } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';

/**
 * Unobtrusive bottom install prompt for mobile & PWA-eligible browsers.
 */
export default function PwaInstallBanner({ triggerToast }) {
  const { canInstall, isInstalled, isIos, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('replyza_pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled || dismissed) return null;
  if (!canInstall && !isIos) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('replyza_pwa_banner_dismissed', '1');
    } catch { /* ignore */ }
  };

  const handleInstallClick = async () => {
    if (canInstall) {
      const res = await promptInstall();
      if (res?.outcome === 'accepted' && triggerToast) {
        triggerToast('Replyza installed on your Home Screen! 🎉');
      }
    } else if (isIos && triggerToast) {
      triggerToast('Safari me Share icon tap karke "Add to Home Screen" chunein 📲');
    }
  };

  return (
    <div
      role="region"
      aria-label="Install Replyza App"
      style={{
        position: 'fixed',
        bottom: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 28px)',
        maxWidth: '460px',
        zIndex: 900,
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.96) 100%)',
        border: '1px solid rgba(129, 140, 248, 0.45)',
        borderRadius: '16px',
        padding: '12px 14px',
        boxShadow: '0 12px 35px rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Smartphone size={19} color="#FFFFFF" />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#F8FAFC', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Install Replyza App
          </div>
          <div style={{ fontSize: '0.73rem', color: '#94A3B8', lineHeight: '1.3' }}>
            {isIos
              ? 'Tap Share → "Add to Home Screen" for 1-tap access'
              : '1-tap access & direct WhatsApp Share support'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={handleInstallClick}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '9px',
            padding: '7px 12px',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Download size={14} />
          <span>{isIos ? 'How' : 'Install'}</span>
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94A3B8',
            padding: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
