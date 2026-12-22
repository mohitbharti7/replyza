import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Copy,
  Check,
  RotateCcw,
  MessageCircle,
  Camera,
  Heart,
  Briefcase,
  Smile,
  Zap,
  Info,
  CheckCheck,
  ArrowRightLeft,
  Globe,
  Star
} from 'lucide-react';
import { TONES, SUPPORTED_LANGUAGES } from '../data/templateData';
import { analyzeIncomingAndGenerateReplies, generateSuggestions } from '../services/messageService';
import { fetchSmartReplies, checkBackendStatus, saveReplyToHistoryApi } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export default function InteractiveChatAssistant({ triggerToast }) {
  // Chat partner personas
  const personas = [
    { id: 'crush', name: 'Crush / Dating Match', defaultTone: 'flirty', icon: '💖', sampleMsg: 'Hey, thanks for yesterday! When are we meeting again? :)' },
    { id: 'work', name: 'Manager / Client', defaultTone: 'professional', icon: '💼', sampleMsg: 'Good morning, please share the status update on today\'s deliverables.' },
    { id: 'friend', name: 'Close Friend', defaultTone: 'casual', icon: '🤝', sampleMsg: 'Bhai kal ka kya plan hai? Kaha chal rahe hain?' }
  ];

  const [selectedPersona, setSelectedPersona] = useState(personas[0]);
  const [platform, setPlatform] = useState('whatsapp'); // 'whatsapp' | 'instagram'
  const [tone, setTone] = useState('flirty');
  const [incomingInput, setIncomingInput] = useState('');
  const [smartOptions, setSmartOptions] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ checked: false, online: false, geminiConfigured: false });
  const [savedReplyTexts, setSavedReplyTexts] = useState(new Set());
  const [savingText, setSavingText] = useState(null);
  const chatBottomRef = useRef(null);

  // Language selectors: "Message kis lang me aaya hai" vs "Kis lang me bhejna hai"
  const [fromLang, setFromLang] = useState('auto'); // 'auto' | 'hi_latn' | 'hi' | 'en' | 'es' | 'fr' | 'de' | 'ar'
  const [toLang, setToLang] = useState('en');       // 'en' | 'hi_latn' | 'hi' | 'es' | 'fr' | 'de' | 'ar'

  const { consumeCredit, credits, maxCredits } = useAuth();

  // Chat message thread state
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'them',
      text: 'Hey! Kal shaam ko free ho kya? Socha coffee chalte hain. ☕',
      time: '6:15 PM',
      lang: 'Hinglish'
    },
    {
      id: 2,
      sender: 'you',
      text: 'I was hoping you would ask! I am definitely in. Coffee or dinner? 😉',
      time: '6:16 PM',
      lang: 'English'
    },
    {
      id: 3,
      sender: 'them',
      text: 'Haha dinner sounds even better! What time should we meet?',
      time: '6:18 PM',
      lang: 'English'
    }
  ]);

  // When persona changes, load appropriate demo messages and tone
  const handlePersonaChange = (p) => {
    setSelectedPersona(p);
    setTone(p.defaultTone);
    if (p.id === 'crush') {
      setMessages([
        { id: 1, sender: 'them', text: 'Hey! Kal shaam ko free ho kya? Socha coffee chalte hain. ☕', time: '6:15 PM', lang: 'Hinglish' },
        { id: 2, sender: 'you', text: 'I was hoping you would ask! I am definitely in. Coffee or dinner? 😉', time: '6:16 PM', lang: 'English' },
        { id: 3, sender: 'them', text: 'Haha dinner sounds even better! What time should we meet?', time: '6:18 PM', lang: 'English' }
      ]);
    } else if (p.id === 'work') {
      setMessages([
        { id: 1, sender: 'them', text: 'Hi, did you get a chance to review the Q3 report?', time: '10:30 AM', lang: 'English' },
        { id: 2, sender: 'you', text: 'Good morning. Yes, I am currently finalizing the review and will share key takeaways by noon.', time: '10:32 AM', lang: 'English' },
        { id: 3, sender: 'them', text: 'Sounds great. Let\'s do a quick sync at 2 PM.', time: '10:35 AM', lang: 'English' }
      ]);
    } else {
      setMessages([
        { id: 1, sender: 'them', text: 'Bhai kaha hai? Kab nikal raha hai?', time: '7:00 PM', lang: 'Hinglish' },
        { id: 2, sender: 'you', text: 'Almost there! Running about 10 mins late due to traffic, wait for me.', time: '7:01 PM', lang: 'English' },
        { id: 3, sender: 'them', text: 'Aaja jaldi, table book kar li hai!', time: '7:03 PM', lang: 'Hinglish' }
      ]);
    }
  };

  // Check backend server status on mount
  useEffect(() => {
    let isMounted = true;
    checkBackendStatus().then(status => {
      if (isMounted) {
        setBackendStatus({ checked: true, online: status.online, geminiConfigured: status.geminiConfigured });
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Intelligent Smart Replies via Live Backend (Gemini AI) + Full Multi-turn Context
  useEffect(() => {
    let isCancelled = false;
    const lastMsg = messages[messages.length - 1];

    if (lastMsg && lastMsg.sender === 'them') {
      setIsGenerating(true);

      // Extract conversation history so Gemini knows the full dialogue context
      const history = messages.slice(0, -1).map(m => ({
        sender: m.sender === 'them' ? 'them' : 'you',
        text: m.text
      }));

      fetchSmartReplies({
        incomingMessage: lastMsg.text,
        conversationHistory: history,
        tone,
        platform,
        language: toLang,
        regionalVibe: 'delhi',
        textStyle: 'natural_slang'
      }).then(replies => {
        if (!isCancelled) {
          if (Array.isArray(replies) && replies.length > 0) {
            setSmartOptions(replies);
          } else {
            const fallback = analyzeIncomingAndGenerateReplies({
              incomingText: lastMsg.text,
              tone,
              platform,
              toLang,
              fromLang
            });
            setSmartOptions(fallback);
          }
          setIsGenerating(false);
          chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
      }).catch(err => {
        if (!isCancelled) {
          console.warn('Backend call failed, using client fallback:', err);
          const fallback = analyzeIncomingAndGenerateReplies({
            incomingText: lastMsg.text,
            tone,
            platform,
            toLang,
            fromLang
          });
          setSmartOptions(fallback);
          setIsGenerating(false);
          chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      setSmartOptions([]);
      setIsGenerating(false);
    }

    return () => {
      isCancelled = true;
    };
  }, [messages, tone, platform, toLang, fromLang]);

  // Bookmark / Save reply directly to MongoDB Atlas
  const handleSaveReply = async (e, replyText, tag = 'Smart Reply') => {
    e.stopPropagation();
    if (savedReplyTexts.has(replyText)) {
      if (triggerToast) triggerToast('Already saved in collection! ⭐');
      return;
    }

    const lastThemMsg = messages.filter(m => m.sender === 'them').slice(-1)[0];
    setSavingText(replyText);
    try {
      await saveReplyToHistoryApi({
        text: replyText,
        tag: tag || 'Interactive Chat Reply',
        incomingMessage: lastThemMsg?.text || '',
        tone,
        regionalVibe: 'delhi',
        language: toLang,
        personName: selectedPersona.name
      });
      setSavedReplyTexts(prev => new Set([...prev, replyText]));
      if (triggerToast) triggerToast('Saved to MongoDB Atlas! ⭐');
    } catch (err) {
      console.error('Failed to save reply:', err);
      if (triggerToast) triggerToast('Could not save reply.');
    } finally {
      setSavingText(null);
    }
  };

  // Swap From & To Languages
  const handleSwapLanguages = () => {
    if (fromLang === 'auto') {
      setFromLang(toLang);
      setToLang('en');
    } else {
      const temp = fromLang;
      setFromLang(toLang);
      setToLang(temp);
    }
  };

  // User pastes or enters a new message from the other person
  const handleAddIncoming = (textToUse) => {
    const msgText = (textToUse || incomingInput).trim();
    if (!msgText) return;

    const fromLangObj = SUPPORTED_LANGUAGES.find(l => l.code === fromLang);
    const langLabel = fromLang === 'auto' ? 'Auto' : (fromLangObj?.name || 'Text');

    const newMsg = {
      id: Date.now(),
      sender: 'them',
      text: msgText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lang: langLabel
    };

    setMessages((prev) => [...prev, newMsg]);
    setIncomingInput('');
  };

  // User selects one of the smart suggested replies
  const handleSelectReply = async (replyText) => {
    const allowed = consumeCredit();
    if (!allowed) return;

    const toLangObj = SUPPORTED_LANGUAGES.find(l => l.code === toLang);

    const newMsg = {
      id: Date.now(),
      sender: 'you',
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lang: toLangObj?.name || 'English'
    };

    setMessages((prev) => [...prev, newMsg]);

    try {
      await navigator.clipboard.writeText(replyText);
      setCopiedId(newMsg.id);
      if (triggerToast) triggerToast('Copied to clipboard! Ready to paste in WhatsApp/Instagram.');
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Copy individual message
  const handleCopyMessage = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      if (triggerToast) triggerToast('Copied to clipboard! Ready to paste.');
      setTimeout(() => setCopiedId(null), 2200);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setSmartOptions([]);
  };

  const sampleIncomingChips = [
    { label: 'Kal milte hain coffee pe?', text: 'Kal milte hain coffee pe? Kab free ho?' },
    { label: 'Kya kar rahe ho aaj kal?', text: 'Kya kar rahe ho aaj kal? Bohot busy lagte ho!' },
    { label: 'You look really nice in that story', text: 'You look really nice in that new story! 😍' },
    { label: 'Meeting reschedule karni padegi', text: 'Due to an urgent issue, can we reschedule our meeting to tomorrow?' }
  ];

  const currentToLangObj = SUPPORTED_LANGUAGES.find(l => l.code === toLang) || SUPPORTED_LANGUAGES[1];

  return (
    <div className="chat-simulator-container">
      {/* Backend / Gemini AI Engine Live Status Indicator */}
      {backendStatus.checked && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          padding: '8px 14px',
          marginBottom: '14px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '10px',
          fontSize: '0.8rem',
          color: '#94A3B8'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: backendStatus.geminiConfigured ? '#10B981' : backendStatus.online ? '#3B82F6' : '#F59E0B',
              boxShadow: backendStatus.geminiConfigured ? '0 0 8px rgba(16, 185, 129, 0.6)' : backendStatus.online ? '0 0 6px rgba(59, 130, 246, 0.5)' : 'none'
            }}></span>
            <span>
              {backendStatus.geminiConfigured
                ? '✨ Live Gemini AI Connected (Interactive Phone Simulation)'
                : backendStatus.online
                ? '🟢 Node Backend Server Active (Port 5000)'
                : '⚡ Smart Client Fallback Active'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '0.74rem',
              color: credits > 0 ? '#10B981' : '#EF4444',
              fontWeight: 700,
              background: 'rgba(16, 185, 129, 0.1)',
              padding: '2px 8px',
              borderRadius: '6px'
            }}>
              ⚡ {credits}/{maxCredits} Credits
            </span>
            <span style={{ fontSize: '0.72rem', color: backendStatus.geminiConfigured ? '#34D399' : '#818CF8' }}>
              {backendStatus.geminiConfigured ? 'Gemini 3.5' : 'Local'}
            </span>
          </div>
        </div>
      )}

      {/* 1. Simulator Header with Persona & Platform Controls */}
      <div className="chat-sim-topbar">
        <div className="persona-selector-group">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Chat Persona:
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {personas.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`persona-pill ${selectedPersona.id === p.id ? 'active' : ''}`}
                onClick={() => handlePersonaChange(p)}
              >
                <span>{p.icon}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className={`platform-toggle-btn ${platform === 'whatsapp' ? 'active-wa' : ''}`}
            onClick={() => setPlatform('whatsapp')}
            title="WhatsApp Style"
          >
            <MessageCircle size={15} />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            className={`platform-toggle-btn ${platform === 'instagram' ? 'active-ig' : ''}`}
            onClick={() => setPlatform('instagram')}
            title="Instagram DM Style"
          >
            <Camera size={15} />
            <span>Instagram</span>
          </button>

          <button
            type="button"
            className="chat-action-icon-btn"
            onClick={handleClearChat}
            title="Clear Chat Thread"
          >
            <RotateCcw size={15} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Language Direction Bar (From Language -> To Language) */}
      <div className="chat-language-bar">
        <div className="lang-field-item">
          <div className="lang-field-label">
            <Globe size={13} color="#94A3B8" />
            <span>Message Arrived In (From):</span>
          </div>
          <select
            className="lang-select-box"
            value={fromLang}
            onChange={(e) => setFromLang(e.target.value)}
          >
            <option value="auto">✨ Auto Detect Language</option>
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name} ({l.native})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="lang-swap-icon-btn"
          onClick={handleSwapLanguages}
          title="Swap Languages (Reverse Direction)"
        >
          <ArrowRightLeft size={16} />
        </button>

        <div className="lang-field-item">
          <div className="lang-field-label">
            <Sparkles size={13} color="#A855F7" />
            <span style={{ color: '#C084FC', fontWeight: 700 }}>Reply In (To):</span>
          </div>
          <select
            className="lang-select-box target-lang-box"
            value={toLang}
            onChange={(e) => setToLang(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name} ({l.native})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Chat Phone Mockup Screen */}
      <div className="chat-mockup-frame">
        {/* Chat Phone Header */}
        <div className="chat-phone-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="chat-avatar-badge">
              {selectedPersona.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#FFFFFF' }}>
                {selectedPersona.name}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
                <span>Replying in {currentToLangObj.name} {currentToLangObj.flag}</span>
              </div>
            </div>
          </div>

          {/* Live Tone Switcher in Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tone:</span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="chat-tone-select"
            >
              {TONES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.emoji} {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chat Thread Messages Box */}
        <div className="chat-messages-area">
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Sparkles size={28} color="#818CF8" style={{ marginBottom: '12px' }} />
              <div style={{ fontWeight: 600, color: '#FFFFFF', marginBottom: '6px' }}>Chat Thread is Empty</div>
              <p style={{ fontSize: '0.88rem', maxWidth: '380px', margin: '0 auto 16px' }}>
                Paste the message you received below to generate smart replies in <strong>{currentToLangObj.name}</strong>!
              </p>
              <button
                type="button"
                className="example-copy-btn"
                style={{ margin: '0 auto' }}
                onClick={() => handlePersonaChange(selectedPersona)}
              >
                Load Sample {selectedPersona.name} Chat
              </button>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`chat-bubble-row ${m.sender === 'you' ? 'bubble-right' : 'bubble-left'}`}>
                <div className={`chat-bubble ${m.sender === 'you' ? 'outgoing-bubble' : 'incoming-bubble'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span className="bubble-sender-name">
                      {m.sender === 'you' ? 'You (Sent)' : selectedPersona.name}
                    </span>
                    {m.lang && (
                      <span style={{ fontSize: '0.66rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>
                        {m.lang}
                      </span>
                    )}
                  </div>
                  <div className="bubble-text">{m.text}</div>
                  <div className="bubble-footer">
                    <span className="bubble-time">{m.time}</span>
                    {m.sender === 'you' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          className={`bubble-copy-btn ${copiedId === m.id ? 'copied' : ''}`}
                          onClick={() => handleCopyMessage(m.id, m.text)}
                          title="Copy this message to paste into WhatsApp/Instagram"
                        >
                          {copiedId === m.id ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedId === m.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <CheckCheck size={14} color="#38BDF8" title="Delivered & Read" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* 4. Replyza Smart Reply Options Tray (Live Gemini AI) */}
        {isGenerating && (
          <div className="smart-replies-tray" style={{ padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <Sparkles size={18} color="#A855F7" className="spin-slow" />
              <span style={{ fontSize: '0.86rem', color: '#CBD5E1', fontWeight: 600 }}>
                ✨ Gemini AI is analyzing conversation & drafting replies...
              </span>
            </div>
          </div>
        )}

        {!isGenerating && smartOptions.length > 0 && (
          <div className="smart-replies-tray">
            <div className="smart-tray-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} color="#A855F7" />
                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#F8FAFC' }}>
                  Smart Replies in {currentToLangObj.name} {currentToLangObj.flag} ({TONES.find(t => t.id === tone)?.name} Tone):
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: credits > 0 ? '#10B981' : '#EF4444', fontWeight: 600 }}>
                  ⚡ {credits}/{maxCredits} Left
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  • Tap to send & copy
                </span>
              </div>
            </div>

            <div className="smart-options-list">
              {smartOptions.map((opt, idx) => {
                const isSaved = savedReplyTexts.has(opt.text);
                return (
                  <div
                    key={idx}
                    className="smart-option-chip"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      gap: '12px',
                      padding: '10px 14px'
                    }}
                    onClick={() => handleSelectReply(opt.text)}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1, minWidth: 0, textAlign: 'left' }}>
                      <span className="option-tag">{opt.tag || `Option ${idx + 1}`}</span>
                      <span className="option-text" style={{ wordBreak: 'break-word', color: '#F1F5F9' }}>"{opt.text}"</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={(e) => handleSaveReply(e, opt.text, opt.tag)}
                        style={{
                          background: isSaved ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                          border: isSaved ? '1px solid rgba(245, 158, 11, 0.45)' : '1px solid rgba(255, 255, 255, 0.12)',
                          color: isSaved ? '#FBBF24' : '#E2E8F0',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          cursor: isSaved ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          transition: 'all 0.15s ease'
                        }}
                        title={isSaved ? 'Saved in MongoDB Atlas' : 'Save to MongoDB collection'}
                      >
                        <Star size={12} fill={isSaved ? '#FBBF24' : 'none'} color={isSaved ? '#FBBF24' : 'currentColor'} />
                        <span>{savingText === opt.text ? 'Saving...' : isSaved ? 'Saved ⭐' : 'Save'}</span>
                      </button>

                      <div className="option-select-badge">
                        <Copy size={12} />
                        <span>Send & Copy</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Bottom Input Bar */}
        <div className="chat-bottom-input-bar">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              className="incoming-text-input"
              value={incomingInput}
              onChange={(e) => setIncomingInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddIncoming();
                }
              }}
              placeholder={`Paste unka/ladki ka message... (e.g. 'Coffee kab chal rahe?')`}
            />
            <button
              type="button"
              className="add-incoming-btn"
              onClick={() => handleAddIncoming()}
              disabled={!incomingInput.trim()}
            >
              <Send size={16} />
              <span>Paste Reply</span>
            </button>
          </div>

          {/* Quick sample chips */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', alignSelf: 'center', whiteSpace: 'nowrap' }}>
              Test with:
            </span>
            {sampleIncomingChips.map((chip, i) => (
              <button
                key={i}
                type="button"
                className="quick-sample-chip"
                onClick={() => handleAddIncoming(chip.text)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
