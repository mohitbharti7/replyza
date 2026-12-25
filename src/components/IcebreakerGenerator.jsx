import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  MessageCircle,
  Send,
  Share2,
  Image as ImageIcon,
  RefreshCw,
  Zap,
  Flame,
  HeartHandshake
} from 'lucide-react';
import {
  SUPPORTED_REPLY_LANGUAGES,
  SUPPORTED_REGIONAL_VIBES
} from '../services/messageService';
import { fetchSmartReplies, tweakReplyApi, fetchWorkspaceApi, saveWorkspaceOpenerApi } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import VoiceMicButton from './VoiceMicButton';

const OPENER_CATEGORIES = [
  {
    id: 'new_contact',
    label: '📱 Got WhatsApp / Insta ID',
    defaultTone: 'friendly',
    presets: [
      { label: '🎉 Shaadi / Party / Event me mile', prompt: 'Kisi shaadi, party ya event me thodi baat hui thi aur ab WhatsApp number / Insta ID mili hai, smoothly pehli baat shuru karni hai' },
      { label: '🤝 Mutual Friend se Number Mila', prompt: 'Mutual friend ke through WhatsApp number ya Insta ID mili hai, bina creepy ya awkward lage decent aur natural pehla message likho' },
      { label: '🎓 College / Office / Class Crush', prompt: 'Same college, coaching ya office me hain par kabhi DM nahi kiya, casual, respectful aur interesting pehla message chahiye' },
      { label: '👋 Purane Dost se Reconnect', prompt: 'Bahut time baad purane friend ya classmate ko bina awkward lage dubara baat shuru karne ke liye warm message chahiye' }
    ]
  },
  {
    id: 'insta_story',
    label: '📸 Insta Story Reply',
    defaultTone: 'flirty',
    presets: [
      { label: '🤳 Selfie / Fit Check', prompt: 'Unhone stylish selfie / outfit mirror story daali hai, smooth aur playful compliment opener chahiye' },
      { label: '☕ Coffee / Cafe Story', prompt: 'Unhone cafe ya aesthetic coffee ki story daali hai, witty coffee plan opener do' },
      { label: '🌄 Travel / Sunset Vibe', prompt: 'Unhone pahad, beach ya sunset travel story daali hai, charming conversation starter do' },
      { label: '💪 Gym / Workout Pump', prompt: 'Unhone gym workout story daali hai, impressed aur playful opener do' },
      { label: '🎵 Song / Reel Share', prompt: 'Unhone apni vibe wala cool gaana / reel story par lagaya hai, relatable opener do' },
      { label: '🐶 Cute Pet / Foodie', prompt: 'Unhone dog, cat ya street food ki story lagayi hai, warm aur funny opener do' }
    ]
  },
  {
    id: 'dating_app',
    label: '💘 Hinge / Bumble First DM',
    defaultTone: 'flirty',
    presets: [
      { label: '✨ First Match Hi (No Boring Hey)', prompt: 'Naya match hua hai dating app par, boring Hey ke alawa standout first DM chahiye' },
      { label: '☕ Direct Coffee / Vibe Check', prompt: 'Kuch lines ke baad smooth tareeke se coffee ya weekend meetup ke liye puchna hai' },
      { label: '😜 Teasing Bio / Prompt Reply', prompt: 'Unki profile bio / photo pe ek witty, confident aur non-creepy tease karna hai' }
    ]
  },
  {
    id: 'work_dm',
    label: '💼 Work / Cold DM',
    defaultTone: 'professional',
    presets: [
      { label: '🚀 Freelance / Service Pitch', prompt: 'Client ya founder ko LinkedIn/Insta par apni skill/service ka crisp aur high-value cold DM bhejna hai' },
      { label: '🤝 Job / Referral Reachout', prompt: 'Senior ya recruiter ko politely job referral ya portfolio review ke liye pehla message bhejna hai' },
      { label: '🔔 Polite Follow-Up (No Reply)', prompt: 'Pehle message ka reply nahi aaya, ab bina awkward lage smart aur polite follow-up karna hai' }
    ]
  }
];

const OPENER_BASES = [
  { id: 'feeling', label: '❤️ Feeling & Emotion' },
  { id: 'logic', label: '🧠 Logic & Facts' },
  { id: 'funny', label: '😂 Funny & Witty' },
  { id: 'professional', label: '💼 Professional & Polite' },
  { id: 'roast', label: '🔥 Savage Roast / Stand' }
];

export default function IcebreakerGenerator({ triggerToast, onOpenStoryCard, onContinueInChat, privateMode = false }) {
  const { user, openLimitModal, refreshCreditsFromBackend } = useAuth?.() || {};

  const [categoryId, setCategoryId] = useState('new_contact');
  const [tone, setTone] = useState('');
  const [basisError, setBasisError] = useState(false);
  const [language, setLanguage] = useState('hi_latn');
  const [regionalVibe, setRegionalVibe] = useState('delhi');
  const [contextInput, setContextInput] = useState(OPENER_CATEGORIES[0].presets[0].prompt);
  const [openers, setOpeners] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [tweakingState, setTweakingState] = useState({});

  // Load last Opener state from Database on mount / login change
  useEffect(() => {
    let mounted = true;
    fetchWorkspaceApi().then(ws => {
      if (!mounted || !ws?.lastOpenerState) return;
      const saved = ws.lastOpenerState;
      if (saved.categoryId) setCategoryId(saved.categoryId);
      if (saved.tone) setTone(saved.tone);
      if (saved.language) setLanguage(saved.language);
      if (saved.regionalVibe) setRegionalVibe(saved.regionalVibe);
      if (typeof saved.contextInput === 'string' && saved.contextInput) setContextInput(saved.contextInput);
      if (Array.isArray(saved.openers)) setOpeners(saved.openers);
    });
    return () => { mounted = false; };
  }, [user?.id]);

  const activeCategory = OPENER_CATEGORIES.find(c => c.id === categoryId) || OPENER_CATEGORIES[0];

  const handleSelectCategory = (cat) => {
    setCategoryId(cat.id);
    setContextInput(cat.presets[0].prompt);
  };

  const handleGenerateOpeners = async () => {
    const cleanContext = contextInput.trim();
    if (!cleanContext) {
      if (triggerToast) triggerToast('Story ya situation ke baare me thoda likhein ya preset chunein!');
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
      const syntheticPrompt = `[FIRST DM / ICEBREAKER MODE - ${activeCategory.label}] Situation: ${cleanContext}. Write 3 standout, natural, zero-cringe opening messages to start the conversation smoothly.`;
      const res = await fetchSmartReplies({
        incomingMessage: syntheticPrompt,
        userIntent: cleanContext,
        tone,
        language,
        regionalVibe,
        textStyle: 'natural_slang',
        platform: 'instagram'
      });
      const nextOpeners = res || [];
      setOpeners(nextOpeners);
      refreshCreditsFromBackend?.();
      if (!privateMode) {
        saveWorkspaceOpenerApi({
          categoryId,
          tone,
          language,
          regionalVibe,
          contextInput: cleanContext,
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

  const handleTweakOpener = async (index, tweakType) => {
    const target = openers[index];
    if (!target) return;

    setTweakingState(prev => ({ ...prev, [index]: tweakType }));
    try {
      const tweaked = await tweakReplyApi({
        originalReply: target.text,
        tweakType,
        incomingMessage: contextInput,
        tone,
        regionalVibe,
        language,
        textStyle: 'natural_slang'
      });

      if (tweaked?.text) {
        const updated = openers.map((item, idx) => (idx === index ? { ...item, ...tweaked } : item));
        setOpeners(updated);
        if (!privateMode) {
          saveWorkspaceOpenerApi({
            categoryId,
            tone,
            language,
            regionalVibe,
            contextInput,
            openers: updated
          });
        }
        if (triggerToast) triggerToast(`Updated: ${tweaked.tag}! ✨`);
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setTweakingState(prev => ({ ...prev, [index]: null }));
    }
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      if (triggerToast) triggerToast('Opener copied! Paste & send 🚀');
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
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.3rem' }}>📸</span>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF' }}>
              👋 Start First DM (WhatsApp / Insta Opener)
            </h3>
            <span style={{
              fontSize: '0.68rem',
              padding: '2px 8px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
              color: '#FFFFFF',
              fontWeight: 800
            }}>FIRST MESSAGE</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#94A3B8' }}>
            Kisi ka WhatsApp number mila ho, Insta ID mili ho, ya Story pe reply dena ho — bina awkward lage smoothly baat shuru karein aur aage maintain karein.
          </p>
        </div>
      </div>

      {/* Category Switcher */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {OPENER_CATEGORIES.map((cat) => {
          const isActive = cat.id === categoryId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: isActive ? '1px solid rgba(236, 72, 153, 0.65)' : '1px solid rgba(255, 255, 255, 0.1)',
                background: isActive ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.28) 0%, rgba(139, 92, 246, 0.28) 100%)' : 'rgba(15, 23, 42, 0.7)',
                color: isActive ? '#FFFFFF' : '#94A3B8',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Quick Scenario Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
        {activeCategory.presets.map((preset, i) => {
          const isSelected = contextInput === preset.prompt;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setContextInput(preset.prompt)}
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                border: isSelected ? '1px solid #F472B6' : '1px solid rgba(148, 163, 184, 0.2)',
                background: isSelected ? 'rgba(236, 72, 153, 0.22)' : 'rgba(15, 23, 42, 0.65)',
                color: isSelected ? '#FBCFE8' : '#CBD5E1',
                fontSize: '0.76rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Input + Voice Mic */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '8px', flexWrap: 'wrap' }}>
        <label htmlFor="opener-context-input" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#E2E8F0' }}>
          Story / Profile me kya dikha? (Ya apna thought bolein):
        </label>
        <VoiceMicButton
          onTranscript={(text) => setContextInput(prev => (prev ? `${prev} ${text}` : text))}
          onNotify={triggerToast}
          label="Bol ke btao 🎤"
        />
      </div>

      <textarea
        id="opener-context-input"
        className="simple-textarea"
        rows={2}
        value={contextInput}
        onChange={(e) => setContextInput(e.target.value)}
        placeholder="e.g., 'She posted a Goa sunset story with a coffee mug', 'Pitching video editing to a YouTuber'..."
      />

      {/* Mandatory Approach Basis Selector */}
      <div style={{
        marginTop: '12px',
        padding: '10px 12px',
        borderRadius: '12px',
        background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
        border: basisError ? '1px solid rgba(239, 68, 68, 0.7)' : '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0', marginBottom: '7px' }}>
          Message kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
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

      {/* Compact Tuning Row */}
      <div className="opener-controls-row" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px', alignItems: 'center' }}>
        <select
          className="sidebar-select-dropdown"
          style={{ width: 'auto', minWidth: '140px' }}
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Opener language"
        >
          {SUPPORTED_REPLY_LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
          ))}
        </select>

        <select
          className="sidebar-select-dropdown"
          style={{ width: 'auto', minWidth: '150px' }}
          value={regionalVibe}
          onChange={(e) => setRegionalVibe(e.target.value)}
          aria-label="Regional vibe"
        >
          {SUPPORTED_REGIONAL_VIBES.map(v => (
            <option key={v.id} value={v.id}>{v.emoji} {v.label}</option>
          ))}
        </select>

        <button
          type="button"
          className="simple-generate-btn"
          onClick={handleGenerateOpeners}
          disabled={isGenerating}
          style={{
            marginTop: 0,
            flex: 1,
            minWidth: '210px',
            background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
            boxShadow: '0 4px 16px rgba(236, 72, 153, 0.35)'
          }}
        >
          {isGenerating ? <RefreshCw size={16} /> : <Sparkles size={16} />}
          <span>{isGenerating ? 'Crafting Smooth Openers...' : 'Generate 3 Smooth Openers'}</span>
        </button>
      </div>

      {/* Generated Openers */}
      {openers.length > 0 && (
        <div className="simple-replies-list" style={{ marginTop: '18px' }}>
          {openers.map((item, idx) => (
            <div key={idx} className="simple-reply-card">
              <div className="reply-card-top">
                <span className="reply-tag-badge">{item.tag || `Opener ${idx + 1}`}</span>
                <span className="reply-lang-badge">
                  {language === 'hi_latn' ? '🇮🇳 Hinglish' : language === 'hi' ? '🕉️ हिंदी' : '🇬🇧 English'}
                </span>
              </div>

              <div className="reply-content-text">"{item.text}"</div>

              {item.meaning && (
                <div style={{
                  marginTop: '8px',
                  padding: '8px 11px',
                  borderRadius: '7px',
                  background: 'rgba(245, 158, 11, 0.08)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  fontSize: '0.8rem',
                  color: '#E2E8F0'
                }}>
                  <strong style={{ color: '#F59E0B' }}>💡 Meaning: </strong>
                  <span style={{ fontStyle: 'italic' }}>{item.meaning}</span>
                </div>
              )}

              {/* 1-Tap Tweaks */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                {[
                  { id: 'shorter', label: '⚡ Chhota Karo', icon: <Zap size={12} /> },
                  { id: 'spicier', label: '🌶️ Aur Smooth/Spicy', icon: <Flame size={12} /> },
                  { id: 'polite', label: '🙏 Thoda Soft', icon: <HeartHandshake size={12} /> }
                ].map(tw => (
                  <button
                    key={tw.id}
                    type="button"
                    disabled={Boolean(tweakingState[idx])}
                    onClick={() => handleTweakOpener(idx, tw.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      border: '1px solid rgba(148, 163, 184, 0.25)',
                      background: 'rgba(15, 23, 42, 0.65)',
                      color: '#CBD5E1',
                      fontSize: '0.73rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {tw.icon}
                    <span>{tweakingState[idx] === tw.id ? 'Updating...' : tw.label}</span>
                  </button>
                ))}
              </div>

              {/* Action Row */}
              <div className="reply-card-bottom-actions" style={{ marginTop: '12px' }}>
                <button
                  type="button"
                  className={`simple-copy-btn ${copiedIdx === idx ? 'copied' : ''}`}
                  onClick={() => handleCopy(item.text, idx)}
                >
                  {copiedIdx === idx ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedIdx === idx ? '✓ Copied!' : 'Copy Opener'}</span>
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
                    if (triggerToast) triggerToast('Opener copied! Paste & send in Instagram DM 📸');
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

                {onOpenStoryCard && (
                  <button
                    type="button"
                    onClick={() => onOpenStoryCard({
                      incomingMessage: contextInput,
                      replyText: item.text,
                      replyTag: item.tag || 'Smooth Opener',
                      tone,
                      modeLabel: 'INSTA OPENER EDITION'
                    })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(245, 158, 11, 0.4)',
                      background: 'rgba(245, 158, 11, 0.14)',
                      color: '#FBBF24',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <ImageIcon size={14} />
                    <span>Story Card</span>
                  </button>
                )}

                {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                  <button
                    type="button"
                    onClick={() => navigator.share({ text: item.text }).catch(() => {})}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '8px 11px',
                      borderRadius: '8px',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      background: 'rgba(56, 189, 248, 0.12)',
                      color: '#38BDF8',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <Share2 size={14} />
                    <span>Share</span>
                  </button>
                )}

                {onContinueInChat && (
                  <button
                    type="button"
                    className="reply-sent-continue-btn"
                    onClick={() => onContinueInChat({ sentText: item.text, incomingText: '', tone })}
                    title="Send kiya? Ab is chat ko Maintain karne ke liye aage badhein"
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
