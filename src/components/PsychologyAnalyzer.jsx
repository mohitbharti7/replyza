import React, { useState, useRef, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  Camera,
  MessageSquare,
  UploadCloud,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Copy,
  Check,
  MessageCircle,
  Send,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { SUPPORTED_REPLY_LANGUAGES } from '../services/messageService';
import { analyzePsychologyApi, fetchSmartReplies, fetchWorkspaceApi, saveWorkspacePsychologyApi } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import VoiceMicButton from './VoiceMicButton';

const PSYCH_REPLY_TONES = [
  { id: 'feeling', label: '❤️ Feeling & Emotion' },
  { id: 'logic', label: '🧠 Logic & Facts' },
  { id: 'funny', label: '😂 Funny & Witty' },
  { id: 'professional', label: '💼 Professional & Polite' },
  { id: 'roast', label: '🔥 Savage Roast / Stand' }
];

const USER_FEELINGS = [
  { id: 'confused', label: '😵 Confused / Mixed Signals' },
  { id: 'hurt', label: '😔 Hurt / Ignored lag raha' },
  { id: 'nervous', label: '😬 Nervous / Overthinking' },
  { id: 'excited', label: '💖 Interested & Excited' },
  { id: 'boundary', label: '🛡️ Respectful Boundary chahiye' },
  { id: 'chill', label: '😎 Chill / Just Curious' }
];

const RELATIONSHIPS = [
  { id: 'crush', label: '💖 Crush / Dating' },
  { id: 'friend', label: '🤝 Friend' },
  { id: 'work', label: '💼 Boss / Work' },
  { id: 'ex', label: '💔 Ex / Complicated' },
  { id: 'family', label: '🏠 Family / Relative' }
];

const QUICK_SCENARIOS = [
  {
    label: '😶 Crush: "Hmm dekhte hain"',
    rel: 'crush',
    text: 'Me: Kal shaam ko coffee chalein?\nThem: Hmm dekhte hain, free hui toh btaungi.'
  },
  {
    label: '💔 Ex: "Hey, long time"',
    rel: 'ex',
    text: 'Them: Hey, long time! Kaise ho? Bas tumhari yaad aa gayi achanak.'
  },
  {
    label: '💼 Boss: "Let’s discuss at 5 PM"',
    rel: 'work',
    text: 'Them: Saw the report. Let us catch up at 5 PM to discuss a few things.'
  },
  {
    label: '😒 Friend: "Tu ja, main busy hu"',
    rel: 'friend',
    text: 'Them: Yaar tu ja, mera mood nahi hai aaj. Har baar plan bana leta hai.'
  }
];

function ScoreBar({ label, value, color }) {
  const safeVal = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.72)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '12px',
      padding: '10px 12px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#CBD5E1' }}>{label}</span>
        <span style={{ fontSize: '0.84rem', fontWeight: 800, color }}>{safeVal}%</span>
      </div>
      <div style={{
        width: '100%',
        height: '7px',
        background: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '9999px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${safeVal}%`,
          height: '100%',
          background: color,
          borderRadius: '9999px',
          transition: 'width 0.45s ease'
        }} />
      </div>
    </div>
  );
}

export default function PsychologyAnalyzer({ triggerToast, onOpenStoryCard, onContinueInChat, privateMode = false }) {
  const { user, openLimitModal, refreshCreditsFromBackend } = useAuth?.() || {};

  const [relationship, setRelationship] = useState('crush');
  const [userFeeling, setUserFeeling] = useState('confused');
  const [inputMode, setInputMode] = useState('text'); // 'text' | 'screenshot'
  const [messagesText, setMessagesText] = useState('');
  const [screenshotImage, setScreenshotImage] = useState(null);
  const [screenshotMime, setScreenshotMime] = useState('image/png');
  const [language, setLanguage] = useState('hi_latn');
  const [replyTone, setReplyTone] = useState('');
  const [basisError, setBasisError] = useState(false);
  const [userIntent, setUserIntent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRedrafting, setIsRedrafting] = useState(false);
  const [report, setReport] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const fileInputRef = useRef(null);

  // Load last Mind Reader state from Database on mount / login change
  useEffect(() => {
    let mounted = true;
    fetchWorkspaceApi().then(ws => {
      if (!mounted || !ws?.lastPsychologyState) return;
      const saved = ws.lastPsychologyState;
      if (saved.relationship) setRelationship(saved.relationship);
      if (saved.userFeeling) setUserFeeling(saved.userFeeling);
      if (typeof saved.messagesText === 'string') setMessagesText(saved.messagesText);
      if (saved.language) setLanguage(saved.language);
      if (saved.replyTone) setReplyTone(saved.replyTone);
      if (typeof saved.userIntent === 'string') setUserIntent(saved.userIntent);
      if (saved.report) setReport(saved.report);
    });
    return () => { mounted = false; };
  }, [user?.id]);

  // Allow Ctrl+V screenshot paste when screenshot mode is active
  useEffect(() => {
    const onPaste = (e) => {
      if (inputMode !== 'screenshot') return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              setScreenshotImage(ev.target.result);
              setScreenshotMime(file.type || 'image/png');
            };
            reader.readAsDataURL(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [inputMode]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setScreenshotImage(ev.target.result);
      setScreenshotMime(file.type || 'image/png');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (overrideText = null, overrideRel = null, overrideTone = null) => {
    const activeText = overrideText !== null ? overrideText : messagesText;
    const activeRel = overrideRel || relationship;
    const activeTone = overrideTone || replyTone;

    if (inputMode === 'screenshot' && !screenshotImage) {
      if (triggerToast) triggerToast('Pehle chat screenshot upload ya paste karein 📸');
      return;
    }
    if (inputMode === 'text' && !activeText.trim()) {
      if (triggerToast) triggerToast('Samne wale ke messages paste karein ya demo chunein!');
      return;
    }
    if (!activeTone) {
      setBasisError(true);
      if (triggerToast) triggerToast('⚠️ Pehle select karein ki answer kis base par dena hai!');
      return;
    }
    setBasisError(false);

    setIsAnalyzing(true);
    try {
      const data = await analyzePsychologyApi({
        messagesText: inputMode === 'text' ? activeText.trim() : activeText.trim(),
        imageBase64: inputMode === 'screenshot' ? screenshotImage : '',
        mimeType: screenshotMime,
        relationship: activeRel,
        language,
        replyTone: activeTone,
        userIntent: userIntent.trim(),
        userFeeling
      });
      setReport(data);
      refreshCreditsFromBackend?.();
      if (!privateMode) {
        saveWorkspacePsychologyApi({
          relationship: activeRel,
          messagesText: activeText.trim() || data?.detectedMessage || '',
          language,
          replyTone: activeTone,
          userIntent: userIntent.trim(),
          userFeeling,
          report: data
        });
      }
    } catch (err) {
      if (err?.limitReached) {
        openLimitModal?.();
      }
      if (triggerToast) {
        triggerToast(err.message || 'Could not analyze right now.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Live re-draft of replies inside Mind Reader when switching style (Funny / Roast / Professional) or tapping a Talking Point idea
  const handleRedraftReplies = async (nextTone = replyTone, customPoint = null) => {
    if (!report) return;
    const toneToUse = nextTone || 'auto';
    const pointToUse = customPoint !== null ? customPoint : userIntent.trim();
    setReplyTone(toneToUse);
    if (customPoint !== null) setUserIntent(customPoint);

    const mappedTone =
      toneToUse === 'roast'
        ? 'kalesh'
        : toneToUse === 'auto'
          ? (relationship === 'work' ? 'professional' : relationship === 'crush' ? 'flirty' : 'friendly')
          : toneToUse;

    setIsRedrafting(true);
    try {
      const incoming = report.detectedMessage || messagesText.trim() || 'Reply based on psychology context';
      const intentPrompt = pointToUse
        ? `${pointToUse} (Mindset context: ${report.mindsetTag || ''})`
        : (report.bestMove || 'Craft the best reply for this situation');

      const replies = await fetchSmartReplies({
        incomingMessage: incoming,
        userIntent: intentPrompt,
        tone: mappedTone,
        language,
        regionalVibe: 'delhi',
        textStyle: mappedTone === 'professional' ? 'clean' : 'natural_slang'
      });

      if (Array.isArray(replies) && replies.length > 0) {
        const updatedReport = { ...report, recommendedReplies: replies };
        setReport(updatedReport);
        refreshCreditsFromBackend?.();
        if (!privateMode) {
          saveWorkspacePsychologyApi({
            relationship,
            messagesText: messagesText.trim() || report.detectedMessage || '',
            language,
            replyTone: toneToUse,
            userIntent: pointToUse,
            userFeeling,
            report: updatedReport
          });
        }
        if (triggerToast) {
          const label = PSYCH_REPLY_TONES.find(t => t.id === toneToUse)?.label || toneToUse;
          triggerToast(`Updated replies in ${label} style! ✨`);
        }
      }
    } catch (err) {
      if (err?.limitReached) openLimitModal?.();
      if (triggerToast) triggerToast(err.message || 'Could not update replies right now.');
    } finally {
      setIsRedrafting(false);
    }
  };

  const handleTryScenario = (scen) => {
    const demoTone = scen.rel === 'work' ? 'professional' : 'feeling';
    setInputMode('text');
    setRelationship(scen.rel);
    setReplyTone(demoTone);
    setBasisError(false);
    setMessagesText(scen.text);
    handleAnalyze(scen.text, scen.rel, demoTone);
  };

  const handleCopyReply = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      if (triggerToast) triggerToast('Reply copied! Ready to send 📋');
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch { /* ignore */ }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      <div style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.88) 0%, rgba(15, 23, 42, 0.96) 100%)',
        border: '1px solid rgba(56, 189, 248, 0.35)',
        borderRadius: '18px',
        padding: '22px 20px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <Brain size={22} color="#38BDF8" />
              <h3 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 800, color: '#FFFFFF' }}>
                🧠 Mind Reader (Chat Psychology)
              </h3>
              <span style={{
                fontSize: '0.68rem',
                padding: '2px 8px',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #06B6D4 0%, #6366F1 100%)',
                color: '#FFFFFF',
                fontWeight: 800
              }}>NEW</span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#94A3B8' }}>
              Samne wale ke messages ya chat screenshot se samjho: unke dimag me kya chal raha hai aur ab aapka best move kya hona chahiye!
            </p>
          </div>

          {/* Input Mode Toggle */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setInputMode('text')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '9px',
                border: inputMode === 'text' ? '1px solid rgba(56, 189, 248, 0.6)' : '1px solid transparent',
                background: inputMode === 'text' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.05)',
                color: inputMode === 'text' ? '#E0F2FE' : '#94A3B8',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <MessageSquare size={14} />
              <span>Paste Text</span>
            </button>

            <button
              type="button"
              onClick={() => setInputMode('screenshot')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '9px',
                border: inputMode === 'screenshot' ? '1px solid rgba(236, 72, 153, 0.6)' : '1px solid transparent',
                background: inputMode === 'screenshot' ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                color: inputMode === 'screenshot' ? '#FBCFE8' : '#94A3B8',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Camera size={14} />
              <span>Screenshot</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Quick Demo Samples */}
        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '0.76rem', color: '#94A3B8', marginBottom: '6px', fontWeight: 600 }}>
            ⚡ 1-Tap Try Demo:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {QUICK_SCENARIOS.map((scen, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleTryScenario(scen)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  background: 'rgba(15, 23, 42, 0.65)',
                  color: '#BAE6FD',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {scen.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 1: Relationship Selector */}
        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '6px' }}>
            1. Samne wala kaun hai?
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {RELATIONSHIPS.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => setRelationship(rel.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  border: relationship === rel.id ? '1px solid #38BDF8' : '1px solid rgba(148, 163, 184, 0.2)',
                  background: relationship === rel.id ? 'rgba(56, 189, 248, 0.22)' : 'rgba(15, 23, 42, 0.6)',
                  color: relationship === rel.id ? '#FFFFFF' : '#CBD5E1',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {rel.label}
              </button>
            ))}
          </div>
            {/* User Feeling Selector */}
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '6px' }}>
                2. Aapko abhi kaisa feel ho raha hai? <span style={{ color: '#94A3B8', fontWeight: 400 }}>(Your Feeling)</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {USER_FEELINGS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setUserFeeling(f.id)}
                    style={{
                      padding: '5px 11px',
                      borderRadius: '9999px',
                      border: userFeeling === f.id ? '1px solid #FBBF24' : '1px solid rgba(148, 163, 184, 0.2)',
                      background: userFeeling === f.id ? 'rgba(245, 158, 11, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                      color: userFeeling === f.id ? '#FEF3C7' : '#CBD5E1',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
        </div>

        {/* Step 3: Text or Screenshot Input */}
        {inputMode === 'screenshot' ? (
          <div style={{ marginBottom: '14px' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
            {!screenshotImage ? (
              <div
                className="screenshot-main-empty-notice"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      setScreenshotImage(ev.target.result);
                      setScreenshotMime(file.type || 'image/png');
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              >
                <Camera size={32} color="#38BDF8" style={{ margin: '0 auto 8px' }} />
                <div style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
                  2. Chat Screenshot Upload Karein (ya Ctrl + V paste karein)
                </div>
                <p style={{ color: '#94A3B8', fontSize: '0.82rem', margin: '0 0 12px' }}>
                  WhatsApp / Insta / Hinge chat ka screenshot daalein taaki AI poora context samajh sake.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 18px',
                    borderRadius: '9px',
                    border: '1px solid rgba(56, 189, 248, 0.5)',
                    background: 'rgba(56, 189, 248, 0.16)',
                    color: '#E0F2FE',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <UploadCloud size={15} />
                  <span>Choose Screenshot</span>
                </button>
              </div>
            ) : (
              <div style={{
                position: 'relative',
                background: '#020617',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                <img
                  src={screenshotImage}
                  alt="Psychology Chat Screenshot"
                  style={{ maxHeight: '210px', width: '100%', objectFit: 'contain', display: 'block' }}
                />
                <button
                  type="button"
                  onClick={() => setScreenshotImage(null)}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(239, 68, 68, 0.9)',
                    color: '#FFF',
                    border: 'none',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.75rem'
                  }}
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
              <label htmlFor="psych-msg-input" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#E2E8F0' }}>
                2. Unke last 2–3 messages paste karein (ya situation batayein):
              </label>
              <VoiceMicButton
                onTranscript={(text) => setMessagesText(prev => (prev ? `${prev} ${text}` : text))}
                onNotify={triggerToast}
                label="Bol ke btao 🎤"
              />
            </div>
            <textarea
              id="psych-msg-input"
              className="simple-textarea"
              rows={3}
              value={messagesText}
              onChange={(e) => setMessagesText(e.target.value)}
              placeholder="Example: 'Kal shaam ko pucha tha milne ke liye, unhone 5 ghante baad likha: Hmm dekhte hain busy hu thoda...'"
            />
          </div>
        )}

        {/* Step 3.5: Mandatory Reply Basis + Optional User Intent */}
        <div style={{
          marginBottom: '12px',
          padding: '10px 12px',
          borderRadius: '12px',
          background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.45)',
          border: basisError ? '1px solid rgba(239, 68, 68, 0.7)' : '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0', marginBottom: '6px' }}>
            3. Answer kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            {PSYCH_REPLY_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setReplyTone(t.id);
                  setBasisError(false);
                }}
                style={{
                  padding: '5px 11px',
                  borderRadius: '9999px',
                  border: replyTone === t.id
                    ? (t.id === 'roast' ? '1px solid #EF4444' : '1px solid #A855F7')
                    : '1px solid rgba(148, 163, 184, 0.2)',
                  background: replyTone === t.id
                    ? (t.id === 'roast' ? 'rgba(239, 68, 68, 0.24)' : 'rgba(168, 85, 247, 0.24)')
                    : 'rgba(15, 23, 42, 0.6)',
                  color: replyTone === t.id ? '#FFFFFF' : '#CBD5E1',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={userIntent}
            onChange={(e) => setUserIntent(e.target.value)}
            placeholder="Optional: Aap kya baat bolna chahte ho? (khaali chhodne par AI khud suggest karega ki kya bolna chahiye!)"
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              background: 'rgba(2, 6, 23, 0.55)',
              color: '#F8FAFC',
              fontSize: '0.82rem',
              outline: 'none'
            }}
          />
        </div>

        <div style={{
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.74rem',
          color: '#6EE7B7'
        }}>
          <ShieldCheck size={13} color="#10B981" />
          <span>
            {privateMode
              ? '🕵️ Private Mode ON: Scan will not be saved • Phone/Email auto-masked.'
              : '🔒 Screenshots never saved to DB • Phone numbers, emails & OTPs are auto-hidden before AI.'}
          </span>
        </div>

        {/* Language + Analyze CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {SUPPORTED_REPLY_LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '9999px',
                  border: language === l.code ? '1px solid #818CF8' : '1px solid rgba(148, 163, 184, 0.2)',
                  background: language === l.code ? 'rgba(99, 102, 241, 0.26)' : 'rgba(15, 23, 42, 0.6)',
                  color: language === l.code ? '#FFFFFF' : '#94A3B8',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="simple-generate-btn"
            onClick={() => handleAnalyze()}
            disabled={isAnalyzing}
            style={{
              marginTop: 0,
              flex: 1,
              minWidth: '220px',
              background: 'linear-gradient(135deg, #06B6D4 0%, #6366F1 100%)',
              boxShadow: '0 4px 16px rgba(6, 182, 212, 0.35)'
            }}
          >
            {isAnalyzing ? <RefreshCw size={17} /> : <Brain size={17} />}
            <span>{isAnalyzing ? 'Reading Mind & Signals... 🧠' : '🧠 Mind Scan Karo (Check Psychology)'}</span>
          </button>
        </div>

        {/* =========================================================
            MIND READER REPORT RESULT
            ========================================================= */}
        {report && (
          <div style={{
            marginTop: '22px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {/* Top Mindset Card */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              borderRadius: '14px',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#7DD3FC', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  🎭 Detected Mindset
                </span>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  color: '#FFFFFF',
                  fontSize: '0.84rem',
                  fontWeight: 800
                }}>
                  {report.mindsetTag}
                </span>
              </div>

              <div style={{ fontSize: '0.94rem', color: '#F1F5F9', lineHeight: 1.55, fontWeight: 500 }}>
                <strong style={{ color: '#FDE68A' }}>🔍 Dimag me kya chal raha hai: </strong>
                {report.hiddenIntent}
              </div>

              {report.feelingAdvice && (
                <div style={{
                  marginTop: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  fontSize: '0.88rem',
                  color: '#FEF3C7',
                  lineHeight: 1.5
                }}>
                  <strong>💛 Aapki Feeling Ke Hisaab Se: </strong>
                  {report.feelingAdvice}
                </div>
              )}
            </div>

            {/* 4 Psychology Meters */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 145px), 1fr))',
              gap: '10px'
            }}>
              <ScoreBar label="💖 Interest / Effort" value={report.scores?.interest} color="#EC4899" />
              <ScoreBar label="☀️ Warmth / Vibe" value={report.scores?.warmth} color="#F59E0B" />
              <ScoreBar label="🛡️ Ego / Guarded" value={report.scores?.ego} color="#EF4444" />
              <ScoreBar label="💎 Clarity / Honesty" value={report.scores?.honesty} color="#10B981" />
            </div>

            {/* Green Flags vs Red Flags */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '12px'
            }}>
              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '12px',
                padding: '12px 14px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34D399', fontWeight: 700, fontSize: '0.84rem', marginBottom: '8px' }}>
                  <CheckCircle2 size={15} />
                  <span>✅ Positive Signals</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', color: '#E2E8F0', fontSize: '0.82rem', lineHeight: 1.55 }}>
                  {(report.greenFlags || []).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                padding: '12px 14px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FCA5A5', fontWeight: 700, fontSize: '0.84rem', marginBottom: '8px' }}>
                  <AlertTriangle size={15} />
                  <span>🚩 Watch-Out Signals</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', color: '#E2E8F0', fontSize: '0.82rem', lineHeight: 1.55 }}>
                  {(report.redFlags || []).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Best Psychological Move */}
            {report.bestMove && (
              <div style={{
                background: 'rgba(139, 92, 246, 0.14)',
                border: '1px solid rgba(167, 139, 250, 0.4)',
                borderRadius: '12px',
                padding: '13px 15px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px'
              }}>
                <Compass size={18} color="#C4B5FD" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.86rem', color: '#F8FAFC', lineHeight: 1.5 }}>
                  <strong style={{ color: '#DDD6FE' }}>♟️ Aapka Best Psychological Move: </strong>
                  <span>{report.bestMove}</span>
                </div>
              </div>
            )}

            {/* What Should I Say? (Clickable AI Talking-Point Suggestions) */}
            {Array.isArray(report.whatToSayIdeas) && report.whatToSayIdeas.length > 0 && (
              <div style={{
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '12px',
                padding: '13px 15px'
              }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#FDE68A', marginBottom: '8px' }}>
                  💬 Aapko Kya Baat Bolni Chahiye? <span style={{ fontWeight: 400, color: '#CBD5E1', fontSize: '0.76rem' }}>(Kisi bhi point par click karke us par reply banayein)</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {report.whatToSayIdeas.map((idea, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={isRedrafting}
                      onClick={() => handleRedraftReplies(replyTone, idea)}
                      style={{
                        textAlign: 'left',
                        padding: '7px 12px',
                        borderRadius: '10px',
                        border: userIntent === idea ? '1px solid #FBBF24' : '1px solid rgba(245, 158, 11, 0.28)',
                        background: userIntent === idea ? 'rgba(245, 158, 11, 0.22)' : 'rgba(15, 23, 42, 0.72)',
                        color: '#FEF3C7',
                        fontSize: '0.79rem',
                        fontWeight: 600,
                        cursor: isRedrafting ? 'wait' : 'pointer'
                      }}
                    >
                      💡 {idea}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3 Strategic Replies + Instant Style Switcher */}
            {Array.isArray(report.recommendedReplies) && report.recommendedReplies.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 700, color: '#FFFFFF' }}>
                    <Sparkles size={15} color="#10B981" />
                    <span>{isRedrafting ? 'Updating replies in selected style... ✨' : 'Is Psychology Ke Hisaab Se 3 Best Replies:'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    {PSYCH_REPLY_TONES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        disabled={isRedrafting}
                        onClick={() => handleRedraftReplies(t.id)}
                        style={{
                          padding: '4px 9px',
                          borderRadius: '9999px',
                          border: replyTone === t.id ? '1px solid #38BDF8' : '1px solid rgba(148, 163, 184, 0.2)',
                          background: replyTone === t.id ? 'rgba(56, 189, 248, 0.22)' : 'rgba(15, 23, 42, 0.65)',
                          color: replyTone === t.id ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: isRedrafting ? 'wait' : 'pointer'
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="simple-replies-list">
                  {report.recommendedReplies.map((r, idx) => (
                    <div key={idx} className="simple-reply-card">
                      <div className="reply-card-top">
                        <span className="reply-tag-badge">{r.tag || `Move ${idx + 1}`}</span>
                      </div>

                      <div className="reply-content-text">"{r.text}"</div>

                      {r.meaning && (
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
                          <span style={{ fontStyle: 'italic' }}>{r.meaning}</span>
                        </div>
                      )}

                      <div className="reply-card-bottom-actions" style={{ marginTop: '10px' }}>
                        <button
                          type="button"
                          className={`simple-copy-btn ${copiedIdx === idx ? 'copied' : ''}`}
                          onClick={() => handleCopyReply(r.text, idx)}
                        >
                          {copiedIdx === idx ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedIdx === idx ? '✓ Copied!' : 'Copy Reply'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(r.text)}`, '_blank', 'noopener,noreferrer')}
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
                            try { await navigator.clipboard.writeText(r.text); } catch { /* ignore */ }
                            window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
                            if (triggerToast) triggerToast('Reply copied! Paste & send in Instagram DM 📸');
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
                              incomingMessage: report.detectedMessage || messagesText,
                              replyText: r.text,
                              replyTag: report.mindsetTag || r.tag,
                              tone: relationship === 'crush' ? 'flirty' : 'friendly',
                              modeLabel: 'MIND READER REPORT'
                            })}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '8px 12px',
                              borderRadius: '8px',
                              border: '1px solid rgba(245, 158, 11, 0.38)',
                              background: 'rgba(245, 158, 11, 0.12)',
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

                        {onContinueInChat && (
                          <button
                            type="button"
                            className="reply-sent-continue-btn"
                            onClick={() => onContinueInChat({
                              sentText: r.text,
                              incomingText: report.detectedMessage || messagesText,
                              tone: replyTone === 'roast' ? 'kalesh' : replyTone !== 'auto' ? replyTone : (relationship === 'work' ? 'professional' : 'flirty')
                            })}
                            title="Reply bhej diya? Ab chat yahan maintain karein"
                          >
                            <span>Maintain Chat ➔</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontSize: '0.73rem', color: '#64748B', textAlign: 'center', paddingTop: '4px' }}>
              Note: Ye analysis message wording aur communication patterns par based hai — final judgement hamesha apni situation ke hisaab se lein.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
