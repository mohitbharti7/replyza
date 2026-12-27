import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  MessageCircle,
  Send,
  RefreshCw
} from 'lucide-react';
import { SUPPORTED_REPLY_LANGUAGES } from '../services/messageService';
import { fetchSmartReplies, fetchWorkspaceApi, saveWorkspaceOpenerApi } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const OPENER_BASES = [
  { id: 'feeling', label: '❤️ Feeling & Emotion' },
  { id: 'logic', label: '🧠 Logic & Facts' },
  { id: 'funny', label: '😂 Funny & Witty' },
  { id: 'professional', label: '💼 Professional & Polite' },
  { id: 'roast', label: '🔥 Savage Roast / Stand' }
];

export default function IcebreakerGenerator({ triggerToast, onContinueInChat, privateMode = false }) {
  const { user, openLimitModal, refreshCreditsFromBackend } = useAuth?.() || {};

  const [whatYouSaw, setWhatYouSaw] = useState('');
  const [whatToSay, setWhatToSay] = useState('');
  const [tone, setTone] = useState('');
  const [basisError, setBasisError] = useState(false);
  const [language, setLanguage] = useState('hi_latn');
  const [openers, setOpeners] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  // Load last saved First DM state from Database
  useEffect(() => {
    let mounted = true;
    fetchWorkspaceApi().then(ws => {
      if (!mounted || !ws?.lastOpenerState) return;
      const saved = ws.lastOpenerState;
      if (typeof saved.contextInput === 'string' && saved.contextInput) {
        const parts = saved.contextInput.split('\n---\n');
        setWhatYouSaw(parts[0] || '');
        if (parts[1]) setWhatToSay(parts[1]);
      }
      if (saved.tone) setTone(saved.tone);
      if (saved.language) setLanguage(saved.language);
      if (Array.isArray(saved.openers)) setOpeners(saved.openers);
    });
    return () => { mounted = false; };
  }, [user?.id]);

  const handleGenerateOpeners = async () => {
    const sawClean = whatYouSaw.trim();
    const sayClean = whatToSay.trim();

    if (!sawClean && !sayClean) {
      if (triggerToast) triggerToast('Pehle likhein ki aapne kya dekha aur aap kya kehna chahte ho!');
      return;
    }
    if (!tone) {
      setBasisError(true);
      if (triggerToast) triggerToast('⚠️ Pehle select karein ki message kis base par dena hai!');
      return;
    }
    setBasisError(false);

    setIsGenerating(true);
    try {
      const promptIncoming = `[FIRST DM] What user saw / context: "${sawClean || 'New contact / profile'}".`;
      const promptIntent = sayClean || 'Start the conversation naturally and smoothly based on what was seen.';

      const res = await fetchSmartReplies({
        incomingMessage: promptIncoming,
        userIntent: promptIntent,
        tone,
        language,
        regionalVibe: 'all_india',
        textStyle: tone === 'professional' ? 'clean' : 'natural_slang',
        platform: 'instagram'
      });

      const nextOpeners = Array.isArray(res) ? res : [];
      setOpeners(nextOpeners);
      refreshCreditsFromBackend?.();

      if (!privateMode) {
        saveWorkspaceOpenerApi({
          categoryId: 'simple_first_dm',
          tone,
          language,
          regionalVibe: 'all_india',
          contextInput: `${sawClean}\n---\n${sayClean}`,
          openers: nextOpeners
        });
      }
    } catch (err) {
      if (err?.limitReached) {
        openLimitModal?.();
      } else if (triggerToast) {
        triggerToast(err.message || 'Could not generate openers right now.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      if (triggerToast) triggerToast('Copied! Paste & send 🚀');
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch { /* ignore */ }
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(236, 72, 153, 0.35)',
        borderRadius: '18px',
        padding: '22px 20px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)'
      }}
    >
      {/* Simple Clean Header */}
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#FFFFFF' }}>
          👋 Start First DM
        </h3>
        <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#94A3B8' }}>
          Bas ye batayein aapne kya dekha aur aap usko kya kehna chahte ho — AI usi ke hisab se best message suggest karega.
        </p>
      </div>

      {/* 1. What Did You See? */}
      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="first-dm-saw" className="simple-field-label" style={{ display: 'block', marginBottom: '6px' }}>
          1. Aapne kya dekha?
        </label>
        <textarea
          id="first-dm-saw"
          className="simple-textarea"
          rows={2}
          value={whatYouSaw}
          onChange={(e) => setWhatYouSaw(e.target.value)}
          placeholder="e.g., Unhone coffee / sunset ki Insta story lagayi, ya shaadi me mile the aur number mila..."
        />
      </div>

      {/* 2. What Do You Want to Say? */}
      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="first-dm-say" className="simple-field-label" style={{ display: 'block', marginBottom: '6px' }}>
          2. Aap usko kya kehna chahte ho?
        </label>
        <textarea
          id="first-dm-say"
          className="simple-textarea optional-input"
          rows={2}
          value={whatToSay}
          onChange={(e) => setWhatToSay(e.target.value)}
          placeholder="e.g., Smooth tarike se compliment karke baat shuru karni hai, ya puchna hai kaise ho..."
        />
      </div>

      {/* 3. Mandatory Basis + Language */}
      <div style={{
        padding: '10px 12px',
        borderRadius: '12px',
        background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
        border: basisError ? '1px solid rgba(239, 68, 68, 0.7)' : '1px solid rgba(255, 255, 255, 0.08)',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0' }}>
            3. Message kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
          </span>
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {SUPPORTED_REPLY_LANGUAGES.map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                style={{
                  padding: '3px 9px',
                  borderRadius: '9999px',
                  border: language === l.code ? '1px solid #818CF8' : '1px solid rgba(148, 163, 184, 0.22)',
                  background: language === l.code ? 'rgba(99, 102, 241, 0.28)' : 'rgba(15, 23, 42, 0.6)',
                  color: language === l.code ? '#FFFFFF' : '#94A3B8',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {OPENER_BASES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setTone(b.id);
                setBasisError(false);
              }}
              style={{
                padding: '6px 11px',
                borderRadius: '9999px',
                border: tone === b.id ? '1px solid #EC4899' : '1px solid rgba(148, 163, 184, 0.22)',
                background: tone === b.id ? 'rgba(236, 72, 153, 0.26)' : 'rgba(15, 23, 42, 0.7)',
                color: tone === b.id ? '#FFFFFF' : '#CBD5E1',
                fontSize: '0.76rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate CTA */}
      <button
        type="button"
        className="simple-generate-btn"
        onClick={handleGenerateOpeners}
        disabled={isGenerating}
        style={{
          marginTop: 0,
          background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
          boxShadow: '0 4px 16px rgba(236, 72, 153, 0.35)'
        }}
      >
        {isGenerating ? <RefreshCw size={16} /> : <Sparkles size={16} />}
        <span>{isGenerating ? 'Answers Ban Rahe Hain...' : '✨ Suggest First DM Answers'}</span>
      </button>

      {/* Clean Suggested Answers */}
      {openers.length > 0 && (
        <div className="simple-replies-list" style={{ marginTop: '18px' }}>
          {openers.map((item, idx) => (
            <div key={idx} className="simple-reply-card">
              <div className="reply-card-top">
                <span className="reply-tag-badge">{item.tag || `Option ${idx + 1}`}</span>
              </div>

              <div className="reply-content-text">"{item.text}"</div>

              {item.meaning && (
                <div style={{
                  marginTop: '8px',
                  padding: '7px 10px',
                  borderRadius: '7px',
                  background: 'rgba(245, 158, 11, 0.08)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  fontSize: '0.79rem',
                  color: '#E2E8F0'
                }}>
                  <strong style={{ color: '#F59E0B' }}>💡 Meaning: </strong>
                  <span style={{ fontStyle: 'italic' }}>{item.meaning}</span>
                </div>
              )}

              <div className="reply-card-bottom-actions" style={{ marginTop: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
                  <button
                    type="button"
                    className={`simple-copy-btn ${copiedIdx === idx ? 'copied' : ''}`}
                    onClick={() => handleCopy(item.text, idx)}
                  >
                    {copiedIdx === idx ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copiedIdx === idx ? '✓ Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(item.text)}`, '_blank', 'noopener,noreferrer');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(37, 211, 102, 0.35)',
                      background: 'rgba(37, 211, 102, 0.14)',
                      color: '#4ADE80',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <MessageCircle size={14} />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      try { await navigator.clipboard.writeText(item.text); } catch { /* ignore */ }
                      window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
                      if (triggerToast) triggerToast('Copied! Paste & send in Instagram DM 📸');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(236, 72, 153, 0.38)',
                      background: 'rgba(236, 72, 153, 0.14)',
                      color: '#F472B6',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <Send size={14} />
                    <span>Insta DM</span>
                  </button>
                </div>

                {onContinueInChat && (
                  <button
                    type="button"
                    className="reply-sent-continue-btn"
                    onClick={() => onContinueInChat({
                      sentText: item.text,
                      incomingText: '',
                      tone,
                      language,
                      contextTitle: whatYouSaw.trim(),
                      createNewChat: true
                    })}
                    title="Send kiya? Nayi chat thread me maintain karein"
                  >
                    <span>Maintain Chat ➔</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
