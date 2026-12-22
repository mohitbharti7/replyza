import React from 'react';
import { Copy, Heart } from 'lucide-react';

export default function FriendlyRomanticPage({ triggerToast }) {
  const categories = [
    {
      title: 'Romantic Appreciation & Sweet Texts',
      desc: 'Let your partner know how much they mean to you in genuine, heartfelt English.',
      examples: [
        { hindi: 'Aapke sath baat karke sab tension door ho jati hai', english: 'Talking to you genuinely melts all my stress away. You are my peaceful corner in this loud world.' },
        { hindi: 'Aapki yaad aa rahi thi', english: 'Just randomly caught myself smiling because a sweet thought of you crossed my mind.' },
        { hindi: 'Aap meri life ka best part ho', english: 'Having you in my life is easily the best thing that ever happened to me.' }
      ]
    },
    {
      title: 'Playful & Witty Flirting',
      desc: 'Lighthearted teasing that builds romantic chemistry and laughs.',
      examples: [
        { hindi: 'Aap itne smart kyu lag rahe ho aaj?', english: 'Who gave you permission to look that handsome/gorgeous today? It is honestly unfair.' },
        { hindi: 'Mera phone silent tha par aapka notification dikh gaya', english: 'My phone was on Do Not Disturb, but apparently your messages have a VIP pass directly to my heart. 😉' },
        { hindi: 'Chalo sach batao, mujhe miss kar rahe the na?', english: 'Admit it—you were staring at your phone waiting for my text, weren’t you? 😜' }
      ]
    },
    {
      title: 'Comforting & Cheering Up Messages',
      desc: 'Be the supportive friend or partner when someone is having a rough day.',
      examples: [
        { hindi: 'Sab theek ho jayega, main hu na aapke sath', english: 'Take a deep breath. Whatever happens, we will handle it together. I am right here by your side.' },
        { hindi: 'Stress mat lo, thoda aaram karo', english: 'Please do not be so hard on yourself today. You did your absolute best, now take some time to rest.' }
      ]
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Heart size={14} color="#EC4899" />
          <span>Warmth & Romance</span>
        </div>
        <h1 className="page-title">Friendly & Romantic Messages</h1>
        <p className="page-subtitle">
          Sweet, charming, and supportive English expressions for someone special in your life.
        </p>
      </div>

      <div className="content-box">
        {categories.map((cat, i) => (
          <div key={i} style={{ marginBottom: '36px' }}>
            <h2>{cat.title}</h2>
            <p>{cat.desc}</p>
            {cat.examples.map((ex, j) => (
              <div key={j} className="example-card">
                <div className="example-text-group">
                  <div className="example-hindi">🇮🇳 Idea: "{ex.hindi}"</div>
                  <div className="example-english">✨ "{ex.english}"</div>
                </div>
                <button
                  type="button"
                  className="example-copy-btn"
                  onClick={async () => {
                    await navigator.clipboard.writeText(ex.english);
                    if (triggerToast) triggerToast();
                  }}
                >
                  <Copy size={14} />
                  <span>Copy</span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
