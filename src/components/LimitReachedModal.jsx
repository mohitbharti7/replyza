import React, { useState } from 'react';
import { X, Clock, Sparkles, Share2, Check, MessageCircle, Gift, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LimitReachedModal({ triggerToast }) {
  const { isLimitModalOpen, closeLimitModal, user, timeUntilMidnight, claimBonusCredits, openAuthModal, bonusClaimed } = useAuth();
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isLimitModalOpen) return null;

  const handleShareWhatsApp = () => {
    const shareText = encodeURIComponent(
      "Check out Replyza! It's a free AI messaging assistant that helps you write natural English replies for WhatsApp & Instagram chats. Try it: " + window.location.origin
    );
    window.open(`https://api.whatsapp.com/send?text=${shareText}`, '_blank');
    // Grant bonus
    claimBonusCredits();
    if (triggerToast) triggerToast('+3 Bonus Credits Unlocked for today! 🎉');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      claimBonusCredits();
      if (triggerToast) triggerToast('Link copied & +3 Bonus Credits Unlocked! 🎉');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeLimitModal}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={closeLimitModal} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="auth-modal-header">
          <div className="limit-icon-badge">
            <Clock size={22} color="#F59E0B" />
          </div>
          <h2 className="auth-modal-title">
            {user ? "Daily 7/7 Limit Reached" : "Guest Trial Limit Reached"}
          </h2>
          <p className="auth-modal-subtitle">
            {user
              ? "You've used all 7 free replies for today to keep AI costs sustainable."
              : "You've tried your 2 free guest replies. Create a free account to unlock 7 replies every day!"}
          </p>
        </div>

        {/* Live Reset Countdown Card */}
        <div className="limit-countdown-box">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Credits Auto-Refresh At Midnight (12:00 AM)
          </div>
          <div className="countdown-timer-text">
            {timeUntilMidnight}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#10B981' }}>
            ⚡ 7 Fresh Credits will be added automatically
          </div>
        </div>

        {/* Action based on status */}
        {!user ? (
          <div style={{ marginTop: '20px' }}>
            <button
              type="button"
              className="auth-submit-btn"
              onClick={() => {
                closeLimitModal();
                openAuthModal('signup');
              }}
            >
              <span>Create Free Account (Get 7 Daily Replies)</span>
              <ArrowRight size={16} />
            </button>
            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>
              Takes 10 seconds • No credit card required
            </p>
          </div>
        ) : (
          /* Logged in: Growth / Viral Share Bonus */
          <div className="bonus-share-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Gift size={18} color="#A855F7" />
              <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#FFFFFF' }}>
                Need extra replies right now?
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: '1.5' }}>
              Share Replyza with 1 friend on WhatsApp or copy your invite link to immediately unlock <strong>+3 Bonus Replies</strong> for today!
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="whatsapp-share-btn"
                onClick={handleShareWhatsApp}
                disabled={bonusClaimed}
              >
                <MessageCircle size={16} />
                <span>{bonusClaimed ? 'Bonus Already Claimed' : 'Share on WhatsApp (+3 Credits)'}</span>
              </button>

              <button
                type="button"
                className="copy-link-bonus-btn"
                onClick={handleCopyLink}
                disabled={bonusClaimed}
              >
                {copiedLink ? <Check size={16} color="#10B981" /> : <Share2 size={16} />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
