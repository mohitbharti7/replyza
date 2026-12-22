import React from 'react';
import { Copy, Camera, Sparkles } from 'lucide-react';

export default function InstagramDMIdeasPage({ triggerToast }) {
  const categories = [
    {
      title: 'Story Reply Openers',
      desc: 'Engaging, low-pressure comments that get replies rather than awkward silences.',
      examples: [
        { hindi: 'Ye jagah konsi hai bohot achhi lag rahi', english: 'This place looks unreal! Where is this located?' },
        { hindi: 'Outfit bohot sahi lag raha hai!', english: 'Love this fit! Where did you get that jacket from?' },
        { hindi: 'Song choice ekdum mast hai', english: 'Your music taste is genuinely top tier. Who is the artist?' },
        { hindi: 'Khaana bohot yummy lag raha', english: 'Now I am officially starving! What cafe is this at?' }
      ]
    },
    {
      title: 'First Message Icebreakers',
      desc: 'Smart, witty openers when reaching out to someone new.',
      examples: [
        { hindi: 'Hi, aapki profile dekhi to socha baat karu', english: 'Hey! Came across your profile and really liked your travel photos. Thought I would drop by and say hello.' },
        { hindi: 'Aap bhi isi college/city se ho kya?', english: 'Hey! I noticed you are also based in Delhi/Mumbai. How are you liking the weather this week?' },
        { hindi: 'Aapka sense of humor bohot funny hai', english: 'Your reels are too relatable! Had to let you know you made my day laugh.' }
      ]
    },
    {
      title: 'Flirty & Charming Follow-ups',
      desc: 'Keep the romantic intrigue going without coming across as pushy.',
      examples: [
        { hindi: 'Aap reply nahi karte to din kharab lagta hai', english: 'I might be exaggerating, but my phone feels a little too quiet when you are not texting. 😉' },
        { hindi: 'Chai ya coffee kab chal rahe hain?', english: 'Important debate: Are we doing coffee or chai for our first meet? ☕' },
        { hindi: 'Aap hamesha itne cute hote ho?', english: 'Are you always this effortlessly charming, or is today a special occasion?' }
      ]
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Camera size={14} color="#EC4899" />
          <span>Instagram DM Strategy</span>
        </div>
        <h1 className="page-title">Instagram DM Starters & Reply Ideas</h1>
        <p className="page-subtitle">
          Natural, catchy conversation starters for Instagram stories, direct messages, and social banter.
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
