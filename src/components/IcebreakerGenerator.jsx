import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  MessageCircle,
  Send,
  RefreshCw,
  ShieldAlert,
  LifeBuoy,
  Target,
  Image as ImageIcon
} from 'lucide-react';
import { SUPPORTED_REPLY_LANGUAGES } from '../services/messageService';
import { fetchSmartReplies, fetchWorkspaceApi, saveWorkspaceOpenerApi } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const CONNECTION_TYPES = [
  {
    id: 'known_stranger',
    label: '👀 Pehle Se Jaanta Hu (Baat Nahi Hui)',
    promptLabel: 'Already know each other (same college/office/mutuals) but never talked before',
    placeholder: 'e.g., Same college/coaching ya mutual friends me dekha hai, aaj unki profile/story dekhi...'
  },
  {
    id: 'insta_story',
    label: '📸 Insta Profile / Story',
    promptLabel: 'Saw their Instagram story, photo, reel or bio (new/stranger)',
    placeholder: 'e.g., Unhone coffee / sunset / dog ki Insta story lagayi, ya travel reel post ki...'
  },
  {
    id: 'new_number',
    label: '📱 Naya WhatsApp Number',
    promptLabel: 'Got their WhatsApp number from a group, event, wedding, or mutual friend',
    placeholder: 'e.g., Kal event / shaadi / trip me mile the aur number mila...'
  },
  {
    id: 'reconnect',
    label: '🔄 Purana Contact',
    promptLabel: 'Old classmate, ex-colleague, or friend reconnecting after a long time',
    placeholder: 'e.g., School/purane batch me saath the, kaafi mahino baad baat start karni hai...'
  },
  {
    id: 'work_network',
    label: '💼 Work / Senior / Referral',
    promptLabel: 'Professional approach to a senior, recruiter, mentor, or potential client',
    placeholder: 'e.g., Senior ki LinkedIn/Insta profile dekhi, internship ya job referral ke liye puchhna hai...'
  }
];

const FIRST_DM_FEELINGS = [
  { id: 'nervous', label: '😬 Jhijhak / Nervous' },
  { id: 'awkward', label: '🤔 Awkward ("Itne Time Baad?")' },
  { id: 'crush', label: '💖 Crush / Classy Impression' },
  { id: 'chill', label: '😎 Chill & Friendly' },
  { id: 'confident', label: '🎯 Confident / Direct' }
];

const OPENER_BASES = [
  { id: 'feeling', label: '❤️ Feeling & Warmth' },
  { id: 'funny', label: '😂 Funny & Light' },
  { id: 'logic', label: '🧠 Smart & Natural' },
  { id: 'professional', label: '💼 Polite & Professional' },
  { id: 'roast', label: '🔥 Playful Tease' }
];

const FIRST_DM_DEMOS = [
  {
    id: 'demo_known',
    chipLabel: '👀 Pehle se jaanta hu, baat nahi hui',
    connectionType: 'known_stranger',
    userFeeling: 'awkward',
    tone: 'feeling',
    language: 'hi_latn',
    whatYouSaw: 'Same college aur mutual friends me kaafi time se dekha hai, par kabhi baat nahi hui',
    whatToSay: 'Ajeeb lage bina natural si pehli baat shuru karni hai',
    insight: {
      interestScore: 84,
      vibeBadge: '0% Creepy • Honest Hook',
      whatTheyThink: 'Unhe lagega ki aap koi random stranger nahi ho balki polite aur genuine tareeke se connect kar rahe ho.',
      avoidMistake: 'Sirf "Hi" ya seedha looks/beauty ki zyada tareef mat bhejna — awkward lag sakta hai.',
      planBNextStep: 'Agar sirf "Hey!" ya "Haan batao" aaye, toh turant puchhna: "Waise aaj kal kaunse project/semester me busy ho?"'
    },
    openers: [
      {
        tag: 'Honest & Cute',
        text: 'Funny baat hai ki itne time se mutuals me dikhte hain par aaj tak ek "Hi" bhi nahi hua 😄 Socha yeh streak main hi tod du!',
        meaning: 'Matlab: Awkwardness ko hi cute aur chill joke bana kar easy start kar rahe ho.'
      },
      {
        tag: 'Simple & Low-Pressure',
        text: 'Hey! Hum shayad same college/circle me hain par kabhi baat nahi hui — aaj profile dikhi toh socha hello bol deta hu.',
        meaning: 'Matlab: Bilkul respectful aur safe opener, samne wale ko koi pressure nahi lagega.'
      },
      {
        tag: 'Curiosity Hook',
        text: 'Wait, tum wahi ho na jo college fest/batch wale group me active rehti ho? Kaafi time se laga tha par confirm nahi tha 😅',
        meaning: 'Matlab: Ek natural question hai jiska jawab dena bahut aasaan hota hai.'
      }
    ]
  },
  {
    id: 'demo_story',
    chipLabel: '📸 Rainy coffee + dog story dekhi',
    connectionType: 'insta_story',
    userFeeling: 'crush',
    tone: 'funny',
    language: 'hi_latn',
    whatYouSaw: 'Unhone rainy evening coffee aur ek cute dog ke saath balcony ki Insta story lagayi hai',
    whatToSay: 'Light compliment aur playful sawaal ke saath reply chahiye',
    insight: {
      interestScore: 88,
      vibeBadge: 'High Reply Chance • Playful',
      whatTheyThink: 'Unhe achha lagega ki aapne unki story ke vibe aur dog ko notice kiya, sirf generic compliment nahi bheja.',
      avoidMistake: 'Seedha "Looking gorgeous" ya sirf heart emojis bhejne se message bheed me kho jaata hai.',
      planBNextStep: 'Agar wo dog ka naam ya breed batayein, toh unse uski ek funny habit puchh kar chat aage badhao.'
    },
    openers: [
      {
        tag: 'Observant & Smooth',
        text: 'Rain, coffee aur itna cute doggy — honestly isse better evening combo aur kuch ho hi nahi sakta! 😍',
        meaning: 'Matlab: Story ke pure aesthetic ko appreciate kiya bina creepy lage.'
      },
      {
        tag: 'Playful Hook',
        text: 'Ab yeh decide karna mushkil hai ki view zyada pyaara hai ya yeh doggy. Waise iska naam kya hai? 😉',
        meaning: 'Matlab: Light charm + aasaan sawaal jiska reply 90% log dete hain.'
      },
      {
        tag: 'Teasing Vibe',
        text: 'Doggy ne toh saari limelight chura li! Par yeh coffee dekh ke lag raha hai mera invite kahin miss ho gaya? 😂',
        meaning: 'Matlab: Mazak-mazak me friendly banter open karne ka smart tareeka.'
      }
    ]
  },
  {
    id: 'demo_work',
    chipLabel: '💼 Senior se referral maangna hai',
    connectionType: 'work_network',
    userFeeling: 'nervous',
    tone: 'professional',
    language: 'en',
    whatYouSaw: 'College senior working at a product company where internship roles are open',
    whatToSay: 'Polite referral aur 2 minute advice maangni hai bina pushy lage',
    insight: {
      interestScore: 81,
      vibeBadge: 'Crisp • Respects Their Time',
      whatTheyThink: 'Seniors ko aise crisp messages pasand aate hain jo seedha point batate hain aur unka time respect karte hain.',
      avoidMistake: 'Sirf "Hi sir" bhej kar mat rukna, aur pehle message me lamba 4-paragraph resume bhi mat chipkana.',
      planBNextStep: 'Agar wo "Sure, send your resume" bolein, toh Drive link + role ID 1 short message me bhej dena.'
    },
    openers: [
      {
        tag: 'Crisp & Respectful',
        text: 'Hi! Saw your journey from our college to your current team — super inspiring. Would you have 2 mins to share any quick tip for applying to the open intern role?',
        meaning: 'Matlab: Seedha respect aur chhota sa ask rakha hai taaki wo busy hone par bhi reply kar sakein.'
      },
      {
        tag: 'Value-First Approach',
        text: 'Hello! I noticed an opening on your team that matches my recent projects. Could I share my 1-page resume if you think it might be worth a quick referral?',
        meaning: 'Matlab: Polite permission maang kar professional boundary maintain ki hai.'
      },
      {
        tag: 'Short & Clear',
        text: 'Hey! Reaching out as a junior from college — really admire your work there. Any chance your team is hiring interns this quarter?',
        meaning: 'Matlab: Warm alumni connection use karke seedha clarity maangi hai.'
      }
    ]
  }
];

export default function IcebreakerGenerator({ triggerToast, onContinueInChat, onOpenStoryCard, privateMode = false }) {
  const { user, openLimitModal, refreshCreditsFromBackend } = useAuth?.() || {};

  const [connectionType, setConnectionType] = useState('known_stranger');
  const [userFeeling, setUserFeeling] = useState('nervous');
  const [whatYouSaw, setWhatYouSaw] = useState('');
  const [whatToSay, setWhatToSay] = useState('');
  const [tone, setTone] = useState('');
  const [basisError, setBasisError] = useState(false);
  const [language, setLanguage] = useState('hi_latn');
  const [openers, setOpeners] = useState([]);
  const [dmInsight, setDmInsight] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const activeConnectionMeta =
    CONNECTION_TYPES.find(c => c.id === connectionType) || CONNECTION_TYPES[0];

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
      if (saved.categoryId && CONNECTION_TYPES.some(c => c.id === saved.categoryId)) {
        setConnectionType(saved.categoryId);
      }
      if (saved.tone) setTone(saved.tone);
      if (saved.language) setLanguage(saved.language);
      if (Array.isArray(saved.openers)) setOpeners(saved.openers);
    });
    return () => { mounted = false; };
  }, [user?.id]);

  const handleRunInstantDemo = (demo) => {
    setConnectionType(demo.connectionType);
    setUserFeeling(demo.userFeeling);
    setTone(demo.tone);
    setLanguage(demo.language);
    setWhatYouSaw(demo.whatYouSaw);
    setWhatToSay(demo.whatToSay);
    setOpeners(demo.openers);
    setDmInsight(demo.insight);
    setBasisError(false);
    if (triggerToast) {
      triggerToast('Instant Demo ready! Ab aap khud ka scenario likh kar bhi try kar sakte hain ⚡');
    }
  };

  const handleClearInputs = () => {
    setWhatYouSaw('');
    setWhatToSay('');
    setOpeners([]);
    setDmInsight(null);
    setBasisError(false);
  };

  const handleGenerateOpeners = async () => {
    const sawClean = whatYouSaw.trim();
    const sayClean = whatToSay.trim();

    if (!sawClean && !sayClean) {
      if (triggerToast) triggerToast('Pehle likhein ki aapne kya dekha ya kis context me DM bhejna hai!');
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
      const feelingLabel = FIRST_DM_FEELINGS.find(f => f.id === userFeeling)?.label || userFeeling;
      const promptIncoming = `[FIRST DM] Connection: "${activeConnectionMeta.promptLabel}". User feeling right now: "${feelingLabel}". Context / What user noticed: "${sawClean || activeConnectionMeta.promptLabel}".`;
      const promptIntent = sayClean || 'Start the conversation naturally without sounding awkward or desperate.';

      const res = await fetchSmartReplies({
        incomingMessage: promptIncoming,
        userIntent: promptIntent,
        tone,
        language,
        regionalVibe: 'all_india',
        textStyle: tone === 'professional' ? 'clean' : 'natural_slang',
        platform: 'instagram',
        userFeeling
      });

      const nextOpeners = Array.isArray(res) ? res : [];
      setOpeners(nextOpeners);
      setDmInsight(res?.psychologyInsight || null);
      refreshCreditsFromBackend?.();

      if (!privateMode) {
        saveWorkspaceOpenerApi({
          categoryId: connectionType,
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

  const showEmptyDemos = !whatYouSaw.trim() && !whatToSay.trim() && openers.length === 0;
  const replyChance = Number.isFinite(Number(dmInsight?.interestScore)) ? Number(dmInsight.interestScore) : null;
  const chanceColor = replyChance >= 75 ? '#10B981' : replyChance >= 50 ? '#F59E0B' : '#EC4899';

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
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#FFFFFF' }}>
            👋 Start First DM — Pehli Baat Shuru Karein
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#94A3B8' }}>
            Batayein aap unhe kaise jaante ho aur aapko kaisa feel ho raha hai — AI bina awkward lage best pehla message banayega.
          </p>
        </div>

        {(whatYouSaw.trim() || whatToSay.trim() || openers.length > 0) && (
          <button
            type="button"
            className="simple-clear-btn"
            onClick={handleClearInputs}
          >
            Clear / Reset
          </button>
        )}
      </div>

      {/* ⚡ 1-Tap Instant Demo Chips (Only when box is empty so new visitors feel the magic in 0.2s) */}
      {showEmptyDemos && (
        <div style={{
          marginBottom: '14px',
          padding: '10px 12px',
          borderRadius: '12px',
          background: 'rgba(236, 72, 153, 0.08)',
          border: '1px dashed rgba(236, 72, 153, 0.38)'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#F9A8D4', marginBottom: '7px' }}>
            ⚡ Try in 1 Tap (Zero Typing Demo):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {FIRST_DM_DEMOS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => handleRunInstantDemo(demo)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(244, 114, 182, 0.35)',
                  background: 'rgba(15, 23, 42, 0.72)',
                  color: '#FDE7F3',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {demo.chipLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* A. Connection / Familiarity Chips */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '6px' }}>
          1. Unse aapka connection kya hai?
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {CONNECTION_TYPES.map((conn) => (
            <button
              key={conn.id}
              type="button"
              onClick={() => setConnectionType(conn.id)}
              style={{
                padding: '6px 11px',
                borderRadius: '9999px',
                border: connectionType === conn.id ? '1px solid #38BDF8' : '1px solid rgba(148, 163, 184, 0.22)',
                background: connectionType === conn.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.65)',
                color: connectionType === conn.id ? '#E0F2FE' : '#CBD5E1',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {conn.label}
            </button>
          ))}
        </div>
      </div>

      {/* B. User Feeling / Hesitation Chips */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#E2E8F0', marginBottom: '6px' }}>
          2. Abhi aapko kaisa feel / jhijhak ho rahi hai?
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {FIRST_DM_FEELINGS.map((feel) => (
            <button
              key={feel.id}
              type="button"
              onClick={() => setUserFeeling(feel.id)}
              style={{
                padding: '5px 10px',
                borderRadius: '9999px',
                border: userFeeling === feel.id ? '1px solid #FBBF24' : '1px solid rgba(148, 163, 184, 0.2)',
                background: userFeeling === feel.id ? 'rgba(245, 158, 11, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                color: userFeeling === feel.id ? '#FEF3C7' : '#CBD5E1',
                fontSize: '0.74rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {feel.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. What Did You See / Context? */}
      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="first-dm-saw" className="simple-field-label" style={{ display: 'block', marginBottom: '6px' }}>
          3. Aapne kya dekha / kis baare me baat karni hai?
        </label>
        <textarea
          id="first-dm-saw"
          className="simple-textarea"
          rows={2}
          value={whatYouSaw}
          onChange={(e) => setWhatYouSaw(e.target.value)}
          placeholder={activeConnectionMeta.placeholder}
        />
      </div>

      {/* 4. What Do You Want to Say? */}
      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="first-dm-say" className="simple-field-label" style={{ display: 'block', marginBottom: '6px' }}>
          4. Aap usko kya kehna chahte ho? <span className="optional-tag">Optional</span>
        </label>
        <textarea
          id="first-dm-say"
          className="simple-textarea optional-input"
          rows={2}
          value={whatToSay}
          onChange={(e) => setWhatToSay(e.target.value)}
          placeholder="e.g., Bina creepy lage natural baat start karni hai, ya story par funny comment karna hai..."
        />
      </div>

      {/* 5. Mandatory Basis + Language */}
      <div style={{
        padding: '10px 12px',
        borderRadius: '12px',
        background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
        border: basisError ? '1px solid rgba(239, 68, 68, 0.7)' : '1px solid rgba(255, 255, 255, 0.08)',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0' }}>
            5. Message kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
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
        <span>{isGenerating ? 'Best First DM Ban Rahe Hain...' : '✨ Suggest First DM Answers'}</span>
      </button>

      {/* First DM Confidence, Reply Chance, Avoid Mistake & Plan B Card */}
      {dmInsight && (
        <div style={{
          marginTop: '16px',
          padding: '13px 15px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              <Target size={16} color={chanceColor} />
              <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#F8FAFC' }}>
                {replyChance !== null ? `🎯 ${replyChance}% Reply Chance` : '🎯 First Impression Read'}
              </span>
              {(dmInsight.vibeBadge || dmInsight.moodTag) && (
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#7DD3FC'
                }}>
                  {dmInsight.vibeBadge || dmInsight.moodTag}
                </span>
              )}
            </div>

            {onOpenStoryCard && openers[0]?.text && (
              <button
                type="button"
                onClick={() => onOpenStoryCard({
                  incomingMessage: whatYouSaw.trim() || activeConnectionMeta.promptLabel,
                  replyText: openers[0].text,
                  replyTag: openers[0].tag || 'First DM Opener',
                  tone: tone || 'flirty',
                  interestScore: replyChance,
                  mindRead: dmInsight.whatTheyThink,
                  signalFlag: dmInsight.vibeBadge || dmInsight.signalFlag || ''
                })}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                  background: 'rgba(245, 158, 11, 0.14)',
                  color: '#FDE68A',
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <ImageIcon size={12} />
                <span>📸 Share Vibe Card</span>
              </button>
            )}
          </div>

          {replyChance !== null && (
            <div style={{ width: '100%', height: '6px', borderRadius: '9999px', background: 'rgba(148, 163, 184, 0.2)', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(8, Math.min(100, replyChance))}%`, height: '100%', background: chanceColor, borderRadius: '9999px' }} />
            </div>
          )}

          {dmInsight.whatTheyThink && (
            <div style={{ fontSize: '0.82rem', color: '#E2E8F0', lineHeight: 1.45 }}>
              <strong style={{ color: '#7DD3FC' }}>🧠 Unke Mann Me Kya Aayega: </strong>
              <span>{dmInsight.whatTheyThink}</span>
            </div>
          )}

          {dmInsight.avoidMistake && (
            <div style={{ fontSize: '0.79rem', color: '#FCA5A5', display: 'flex', alignItems: 'flex-start', gap: '6px', lineHeight: 1.4 }}>
              <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span><strong>Yeh Galti Mat Karna:</strong> {dmInsight.avoidMistake}</span>
            </div>
          )}

          {dmInsight.planBNextStep && (
            <div style={{ fontSize: '0.79rem', color: '#A7F3D0', display: 'flex', alignItems: 'flex-start', gap: '6px', lineHeight: 1.4 }}>
              <LifeBuoy size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span><strong>Plan B (Agar 'Hi / Thanks' aaye):</strong> {dmInsight.planBNextStep}</span>
            </div>
          )}
        </div>
      )}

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
                      contextTitle: whatYouSaw.trim() || activeConnectionMeta.label,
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
