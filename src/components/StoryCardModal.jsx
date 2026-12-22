import React, { useMemo } from 'react';
import { X, Download, Share2, Sparkles } from 'lucide-react';
import { renderReplyStoryCard } from '../utils/storyCardGenerator';

export default function StoryCardModal({ cardData, onClose, triggerToast }) {
  const dataUrl = useMemo(() => {
    if (!cardData) return '';
    return renderReplyStoryCard(cardData);
  }, [cardData]);

  if (!cardData) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `replyza-story-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (triggerToast) triggerToast('Story Card PNG downloaded! Post on Insta / WhatsApp Status 📸');
  };

  const handleShareCardImage = async () => {
    if (!dataUrl) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'replyza-story-card.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Replyza Story Card',
          text: 'Made with Replyza.app'
        });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      console.warn('File share fallback to download:', err);
    }
    handleDownload();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="auth-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '460px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="#F59E0B" />
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF' }}>
              Shareable Story Card
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            style={{ position: 'static' }}
            onClick={onClose}
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.35)',
          borderRadius: '12px',
          padding: '10px',
          marginBottom: '14px'
        }}>
          {dataUrl && (
            <img
              src={dataUrl}
              alt="Replyza Story Card Preview"
              style={{
                width: '100%',
                maxWidth: '320px',
                borderRadius: '12px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.6)'
              }}
            />
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleDownload}
            style={{
              flex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '11px 14px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            <Download size={16} />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={handleShareCardImage}
            style={{
              flex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1px solid rgba(236, 72, 153, 0.45)',
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.25) 0%, rgba(245, 158, 11, 0.25) 100%)',
              color: '#FDE68A',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer'
            }}
          >
            <Share2 size={16} />
            <span>Post to Story</span>
          </button>
        </div>
      </div>
    </div>
  );
}
