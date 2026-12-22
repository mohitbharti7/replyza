import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';

/**
 * Reusable Hinglish / Hindi Voice-to-Text Mic Button using browser Web Speech API.
 */
export default function VoiceMicButton({ onTranscript, onNotify, lang = 'hi-IN', label = 'Bol ke likhein' }) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch { /* ignore */ }
      }
    };
  }, []);

  const handleToggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (onNotify) {
        onNotify('Voice input Chrome / Edge / Android browser me supported hai 🎤');
      }
      return;
    }

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch { /* ignore */ }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        if (onNotify) onNotify('Sun rha hu... Hindi ya Hinglish me bolein 🎙️');
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript && onTranscript) {
          onTranscript(transcript);
          if (onNotify) onNotify('Voice text add ho gaya! ✅');
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          if (onNotify) onNotify('Mic permission allow karein browser settings me 🎤');
        } else if (event.error === 'no-speech') {
          if (onNotify) onNotify('Koi aawaz sunai nhi di, fir se try karein 🎙️');
        } else {
          if (onNotify) onNotify('Voice recognition retry karein.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('SpeechRecognition start error:', err);
      setIsListening(false);
      if (onNotify) onNotify('Voice input start nahi ho paya.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleMic}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '4px 10px',
        borderRadius: '9999px',
        border: isListening
          ? '1px solid rgba(239, 68, 68, 0.7)'
          : '1px solid rgba(56, 189, 248, 0.35)',
        background: isListening
          ? 'rgba(239, 68, 68, 0.22)'
          : 'rgba(56, 189, 248, 0.12)',
        color: isListening ? '#FCA5A5' : '#38BDF8',
        fontSize: '0.73rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.15s ease'
      }}
      title="Bol ke Hinglish / Hindi me type karein"
    >
      {isListening ? <MicOff size={13} /> : <Mic size={13} />}
      <span>{isListening ? 'Listening... Tap to stop' : label}</span>
    </button>
  );
}
