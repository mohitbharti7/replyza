import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Square,
  Copy,
  Check,
  Share2,
  Flame,
  Search,
  Sparkles,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { MEME_SOUNDS, MEME_CATEGORIES } from '../data/memeSoundData';

export default function MemeSoundboard({ onSelectForKalesh, triggerToast }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const audioContextRef = useRef(null);

  // Initialize Web Audio Context safely on first user gesture
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioContextRef.current = new AudioCtx();
      }
    }
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  // Play synthetic comic meme fanfare + voice line
  const handlePlaySound = (meme) => {
    if (playingId === meme.id) {
      // Stop
      window.speechSynthesis?.cancel();
      setPlayingId(null);
      return;
    }

    // Stop any existing
    window.speechSynthesis?.cancel();
    setPlayingId(meme.id);

    try {
      const ctx = getAudioContext();
      if (ctx) {
        // Play punchy comedy synth fanfare
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(meme.audioFreq || 440, now);
        osc.frequency.exponentialRampToValueAtTime((meme.audioFreq || 440) * 1.5, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(meme.audioFreq || 440, now + 0.35);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.4);
      }

      // Voice synthesis for dialogue
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(meme.quote.replace(/[^\w\s\u0900-\u097F?!]/gi, ''));
        utterance.rate = 1.05;
        utterance.pitch = 1.15;
        utterance.lang = 'hi-IN';

        utterance.onend = () => {
          setPlayingId(null);
        };
        utterance.onerror = () => {
          setPlayingId(null);
        };

        window.speechSynthesis.speak(utterance);
      } else {
        setTimeout(() => setPlayingId(null), 1800);
      }
    } catch (err) {
      console.warn('Audio play notice:', err);
      setTimeout(() => setPlayingId(null), 1500);
    }
  };

  // Stop speech if unmounted
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const handleCopyQuote = async (meme) => {
    try {
      await navigator.clipboard.writeText(meme.quote);
      setCopiedId(meme.id);
      if (triggerToast) triggerToast(`Copied "${meme.title}" dialogue! 📋`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWhatsAppShare = (meme) => {
    const text = encodeURIComponent(`${meme.quote}\n\n— via Replyza AI`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  // Filter memes
  const filteredMemes = MEME_SOUNDS.filter((m) => {
    const matchesCategory = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.quote.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="meme-soundboard-container" style={{ marginTop: '20px' }}>
      {/* Soundboard Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '16px',
          padding: '24px 20px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.4rem' }}>🔊</span>
              <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF' }}>
                Desi Meme Audio Soundboard
              </h3>
              <span
                style={{
                  background: 'linear-gradient(135deg, #EF4444 0%, #F59E0B 100%)',
                  color: '#FFFFFF',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                Viral
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#94A3B8' }}>
              Play iconic Bollywood & meme audio clips, copy dialogues, or load them into Kalesh Roast Mode!
            </p>
          </div>

          {/* Quick Search */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '10px',
              padding: '6px 12px',
              minWidth: '220px'
            }}
          >
            <Search size={15} color="#94A3B8" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dialogues, Babu Bhaiya, Ashneer..."
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#FFFFFF',
                fontSize: '0.82rem',
                width: '100%'
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.75rem' }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Categories Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '8px',
            marginBottom: '16px'
          }}
        >
          {MEME_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              style={{
                background: activeCategory === cat.id ? '#EF4444' : 'rgba(51, 65, 85, 0.45)',
                color: activeCategory === cat.id ? '#FFFFFF' : '#CBD5E1',
                border: activeCategory === cat.id ? '1px solid #F87171' : '1px solid rgba(148, 163, 184, 0.15)',
                borderRadius: '8px',
                padding: '5px 12px',
                fontSize: '0.78rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Memes Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '12px'
          }}
        >
          {filteredMemes.map((meme) => {
            const isPlaying = playingId === meme.id;
            const isCopied = copiedId === meme.id;

            return (
              <div
                key={meme.id}
                style={{
                  background: isPlaying
                    ? 'rgba(239, 68, 68, 0.12)'
                    : 'rgba(30, 41, 59, 0.65)',
                  border: isPlaying
                    ? '1px solid #EF4444'
                    : '1px solid rgba(148, 163, 184, 0.15)',
                  borderRadius: '12px',
                  padding: '14px',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: isPlaying ? '0 4px 18px rgba(239, 68, 68, 0.25)' : 'none'
                }}
              >
                <div>
                  {/* Top info */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span
                      style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: meme.color || '#FCD34D',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '6px'
                      }}
                    >
                      {meme.tag}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{meme.actor}</span>
                  </div>

                  {/* Title & Quote */}
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '0.98rem', fontWeight: 700, color: '#FFFFFF' }}>
                    {meme.emoji} {meme.title}
                  </h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.84rem', color: '#E2E8F0', fontStyle: 'italic', lineHeight: 1.4 }}>
                    "{meme.quote}"
                  </p>
                </div>

                {/* Equalizer animation when playing */}
                {isPlaying && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                      height: '14px',
                      marginBottom: '10px'
                    }}
                  >
                    <span style={{ color: '#EF4444', fontSize: '0.7rem', fontWeight: 700, marginRight: '4px' }}>
                      Playing Audio
                    </span>
                    <div style={{ width: '3px', height: '100%', background: '#EF4444', animation: 'pulse 0.4s infinite alternate' }} />
                    <div style={{ width: '3px', height: '60%', background: '#EF4444', animation: 'pulse 0.6s infinite alternate' }} />
                    <div style={{ width: '3px', height: '80%', background: '#EF4444', animation: 'pulse 0.3s infinite alternate' }} />
                    <div style={{ width: '3px', height: '50%', background: '#EF4444', animation: 'pulse 0.5s infinite alternate' }} />
                  </div>
                )}

                {/* Bottom Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  {/* Play Button */}
                  <button
                    type="button"
                    onClick={() => handlePlaySound(meme)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      background: isPlaying ? '#DC2626' : 'rgba(239, 68, 68, 0.2)',
                      color: '#FFFFFF',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      borderRadius: '8px',
                      padding: '7px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {isPlaying ? <Square size={13} fill="#FFFFFF" /> : <Play size={13} fill="#FFFFFF" />}
                    <span>{isPlaying ? 'Stop' : 'Play Audio'}</span>
                  </button>

                  {/* Copy Quote Button */}
                  <button
                    type="button"
                    onClick={() => handleCopyQuote(meme)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: isCopied ? '#10B981' : 'rgba(255, 255, 255, 0.08)',
                      color: '#FFFFFF',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '8px',
                      padding: '7px 9px',
                      fontSize: '0.76rem',
                      cursor: 'pointer'
                    }}
                    title="Copy Dialogue"
                  >
                    {isCopied ? <Check size={14} /> : <Copy size={14} />}
                  </button>

                  {/* WhatsApp Share Button */}
                  <button
                    type="button"
                    onClick={() => handleWhatsAppShare(meme)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: 'rgba(37, 211, 102, 0.15)',
                      color: '#25D366',
                      border: '1px solid rgba(37, 211, 102, 0.3)',
                      borderRadius: '8px',
                      padding: '7px 9px',
                      fontSize: '0.76rem',
                      cursor: 'pointer'
                    }}
                    title="Send via WhatsApp"
                  >
                    <MessageCircle size={14} />
                  </button>

                  {/* Use in Kalesh Mode button */}
                  {onSelectForKalesh && (
                    <button
                      type="button"
                      onClick={() => onSelectForKalesh(meme.quote)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(245, 158, 11, 0.15)',
                        color: '#F59E0B',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        borderRadius: '8px',
                        padding: '7px 9px',
                        fontSize: '0.76rem',
                        cursor: 'pointer'
                      }}
                      title="Load into Kalesh Roast Mode"
                    >
                      <Flame size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

