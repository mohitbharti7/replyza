import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  ChevronDown,
  ChevronUp,
  Check,
  Globe,
  Zap,
  ArrowRight
} from 'lucide-react';
import AssistantTool from '../components/AssistantTool';

export default function HomePage({ triggerToast }) {
  const [openFaq, setOpenFaq] = useState(null);
  const [copiedSampleIdx, setCopiedSampleIdx] = useState(null);
  const [exampleLang, setExampleLang] = useState('hi_latn'); // 'hi_latn' | 'en' | 'hi'

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const sampleMessages = [
    {
      category: 'Dating & Crush',
      vibe: 'Flirty',
      idea: 'Kal shaam ko free ho kya? Coffee chalte hain.',
      replies: {
        hi_latn: "Main toh wait hi kar raha tha ki aap pucho! Bilkul ready hu, coffee ya dinner? ☕😉",
        en: "I was hoping you'd ask! I'm definitely in. Coffee or dinner? ☕😉",
        hi: "मुझे तो इंतज़ार ही था कि आप पूछें! मैं बिल्कुल तैयार हूँ, कॉफ़ी या डिनर? ☕😉"
      }
    },
    {
      category: 'Office & Work',
      vibe: 'Professional',
      idea: 'Sir main thoda late ho jaunga traffic hai',
      replies: {
        hi_latn: "Sir, traffic ki wajah se lagbhag 15 minute late ho jaunga. Asuvidha ke liye khed hai.",
        en: "Good morning sir. I am currently caught in transit traffic and will arrive approximately 15 minutes past schedule.",
        hi: "नमस्ते सर, ट्रैफ़िक के कारण लगभग 15 मिनट की देरी होगी। असुविधा के लिए खेद है।"
      }
    },
    {
      category: 'Polite Decline',
      vibe: 'Polite',
      idea: 'Sorry kal main nahi aa paunga thoda urgent kaam hai',
      replies: {
        hi_latn: "Sorry yaar, kal aana mushkil hoga thoda urgent kaam aa gaya hai. Next time pakka milte hain!",
        en: "I sincerely apologize, but due to an urgent prior commitment, I won't be able to make it tomorrow. Raincheck for sure!",
        hi: "माफ़ कीजिएगा, अचानक एक ज़रूरी काम आ जाने के कारण मैं कल नहीं आ पाऊँगा। जल्द ही मिलते हैं!"
      }
    },
    {
      category: '💥 Kalesh & Roast Mode',
      vibe: 'Savage Burn',
      idea: 'Bhai maine nayi gaadi le li, tu abhi tak wahi purani chala raha hai?',
      replies: {
        hi_latn: "Gaadi nayi le li par dimag abhi bhi purane EMI model pe hi chal raha hai tera! 😂🔥",
        en: "Congrats on the new ride! Just remember, a monthly EMI doesn't upgrade your personality. 😉🔥",
        hi: "गाड़ी नई ले ली पर दिमाग अभी भी पुराने मॉडल पर ही चल रहा है तेरा! 😂🔥"
      }
    }
  ];

  const faqs = [
    {
      q: 'What language will my replies be in if I write in Hinglish or Hindi?',
      a: 'Replyza detects the language of your input and automatically drafts replies to match. You can also explicitly select Pure English, Hinglish, or Hindi from the sidebar anytime with a single tap.'
    },
    {
      q: 'Is Replyza free to use?',
      a: 'Yes! Replyza is free to use with generous daily credits. No subscription or credit card required.'
    },
    {
      q: 'Do I need to connect or share my WhatsApp or Instagram passwords?',
      a: 'Never! Replyza does not ask for your WhatsApp, Instagram, or social media logins. Simply copy the generated reply and paste it directly into your chat.'
    },
    {
      q: 'Does it work for Instagram DMs, stories, and workplace messages?',
      a: 'Yes! Replyza includes Flirty, Friendly, Professional, and Witty modes tailored for WhatsApp chats, dating apps, Instagram DMs, and workplace messages.'
    }
  ];

  const handleCopySample = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSampleIdx(idx);
      if (triggerToast) triggerToast('Copied to clipboard!');
      setTimeout(() => setCopiedSampleIdx(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      {/* 1. Hero Section - Crisp, Punchy & Clear */}
      <section className="hero-section">
        <div className="hero-pill-badge">
          <Sparkles size={14} color="#818CF8" />
          <span>Free AI Reply Helper • Hinglish, English & Hindi</span>
        </div>
        <h1 className="hero-title">
          Confused What to Reply? <br />
          <span className="hero-title-gradient">Get Instant Replies in 1 Tap.</span>
        </h1>
        <p className="hero-subtitle">
          Unka message paste karo, apni baat Hindi ya Hinglish me likho — turant WhatsApp & Insta ke liye natural replies pao.
        </p>
      </section>

      {/* Main Assistant Tool */}
      <AssistantTool onCopied={triggerToast} />

      {/* 3. Simple 3-Step How It Works */}
      <section className="content-section" id="how-it-works" style={{ paddingTop: '10px' }}>
        <div className="section-header-centered">
          <div className="section-eyebrow">Quick & Easy</div>
          <h2 className="section-heading-lg">Just 3 Simple Steps</h2>
          <p className="section-desc-muted">
            No complex setup required — just paste and get the best replies instantly.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3 className="card-title">Paste Their Message</h3>
            <p className="card-text">
              Paste their incoming message or type what you want to convey.
            </p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h3 className="card-title">Choose Vibe & Language</h3>
            <p className="card-text">
              Select your preferred tone (Flirty, Friendly, Professional, or Witty) and language.
            </p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h3 className="card-title">1-Tap Copy & Send</h3>
            <p className="card-text">
              Click copy, open WhatsApp or Instagram, and send right away!
            </p>
          </div>
        </div>
      </section>

      {/* 4. Live Comparison Examples with Language Switcher */}
      <section className="content-section">
        <div className="section-header-centered">
          <div className="section-eyebrow">Interactive Examples</div>
          <h2 className="section-heading-lg">See How the Reply Adapts</h2>
          <p className="section-desc-muted">
            Explore how the same thought transforms across Hinglish, Pure English, and Hindi:
          </p>

          {/* Example Language Switcher */}
          <div className="example-lang-tabs">
            <button
              type="button"
              className={`example-lang-btn ${exampleLang === 'hi_latn' ? 'active' : ''}`}
              onClick={() => setExampleLang('hi_latn')}
            >
              <span>🇮🇳 Hinglish</span>
            </button>
            <button
              type="button"
              className={`example-lang-btn ${exampleLang === 'en' ? 'active' : ''}`}
              onClick={() => setExampleLang('en')}
            >
              <span>🇬🇧 Pure English</span>
            </button>
            <button
              type="button"
              className={`example-lang-btn ${exampleLang === 'hi' ? 'active' : ''}`}
              onClick={() => setExampleLang('hi')}
            >
              <span>🕉️ हिंदी</span>
            </button>
          </div>
        </div>

        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          {sampleMessages.map((sm, i) => {
            const currentReplyText = sm.replies[exampleLang] || sm.replies.hi_latn;

            return (
              <div key={i} className="example-card">
                <div className="example-text-group">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#A5B4FC', textTransform: 'uppercase' }}>
                      {sm.category}
                    </span>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px', color: 'var(--text-muted)' }}>
                      {sm.vibe}
                    </span>
                  </div>
                  <div className="example-hindi">💬 Raw Idea: "{sm.idea}"</div>
                  <div className="example-english">✨ "{currentReplyText}"</div>
                </div>
                <button
                  type="button"
                  className={`example-copy-btn ${copiedSampleIdx === i ? 'copied' : ''}`}
                  onClick={() => handleCopySample(currentReplyText, i)}
                >
                  {copiedSampleIdx === i ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedSampleIdx === i ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Clean FAQ Section */}
      <section className="content-section" id="faq">
        <div className="section-header-centered">
          <div className="section-eyebrow">Help & FAQ</div>
          <h2 className="section-heading-lg">Frequently Asked Questions</h2>
          <p className="section-desc-muted">
            Everything you need to know about using Replyza.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, idx) => (
            <div key={idx} className="faq-item">
              <button
                type="button"
                className="faq-question"
                onClick={() => toggleFaq(idx)}
                aria-expanded={openFaq === idx}
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <ChevronUp size={20} color="#818CF8" /> : <ChevronDown size={20} color="#94A3B8" />}
              </button>
              {openFaq === idx && (
                <div className="faq-answer">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
