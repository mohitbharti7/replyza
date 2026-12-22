import React from 'react';
import { Copy, MessageCircle, Sparkles } from 'lucide-react';

export default function WhatsAppIdeasPage({ triggerToast }) {
  const categories = [
    {
      title: 'Everyday Catch-ups & Check-ins',
      desc: 'Friendly ways to say hello and see how your friends are doing without sounding boring.',
      examples: [
        { hindi: 'Bhai kya haal chaal hai?', english: 'Hey man! How have you been? Catching up with life?' },
        { hindi: 'Free ho to baat karein?', english: 'Hey, are you free for a quick chat when you get a chance?' },
        { hindi: 'Kal ka kya plan hai?', english: 'Hey guys, what are our plans for tomorrow? Still meeting up?' },
        { hindi: 'Bohat time baad yaad kiya!', english: 'Long time no see! It feels like forever since we last caught up.' }
      ]
    },
    {
      title: 'Polite Apologies & Delay Updates',
      desc: 'Keep people informed without causing anxiety when you are stuck or delayed.',
      examples: [
        { hindi: 'Bhai traffic mein phas gaya thoda late hounga', english: 'Hey, caught in heavy traffic right now! Running about 15 minutes late, super sorry!' },
        { hindi: 'Yaar bilkul dimag se nikal gaya tha', english: 'Oh no, that totally slipped my mind! So sorry about that, jumping on it now.' },
        { hindi: 'Sorry message late dekha', english: 'Hey, sorry for the late reply! Was tied up with back-to-back tasks earlier.' }
      ]
    },
    {
      title: 'Declining Plans Respectfully',
      desc: 'Say no without feeling guilty or ruining friendships.',
      examples: [
        { hindi: 'Aaj nahi aa paunga, next time pakka', english: 'Wish I could make it today, but I am swamped! Raincheck for this weekend?' },
        { hindi: 'Mera mann nahi hai bahar jane ka', english: 'I am taking a quiet recharge evening at home today. Have a blast without me!' },
        { hindi: 'Thoda budget tight hai is weekend', english: 'Gotta take it easy on expenses this weekend! Let us hang out next week for sure.' }
      ]
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <MessageCircle size={14} color="#10B981" />
          <span>WhatsApp Communication Guide</span>
        </div>
        <h1 className="page-title">WhatsApp Message Ideas & Templates</h1>
        <p className="page-subtitle">
          Tested, natural-sounding English messages for daily chats, friend groups, excuses, and coordination.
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
