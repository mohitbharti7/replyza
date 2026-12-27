import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import AssistantTool from '../components/AssistantTool';

export default function HomePage({ triggerToast }) {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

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

  return (
    <div>
      {/* 1. Hero Section - Crisp, Punchy & Clear */}
      <section className="hero-section">
        <div className="hero-pill-badge">
          <Sparkles size={14} color="#818CF8" />
          <span>Start Better • Understand Psychology • Maintain Chats</span>
        </div>
        <h1 className="hero-title">
          Samjho Unke Words, <br />
          <span className="hero-title-gradient">Banao Better Conversations.</span>
        </h1>
        <p className="hero-subtitle">
          Naya WhatsApp/Insta number mila ho ya koi reply confusing lage — apni feeling aur samne wale ki psychology samjh kar baat shuru aur maintain karein.
        </p>
      </section>

      {/* Main Assistant Tool */}
      <AssistantTool onCopied={triggerToast} />

      {/* 3. Focused 3-Stage Conversation Journey */}
      <section className="content-section" id="how-it-works" style={{ paddingTop: '10px' }}>
        <div className="section-header-centered">
          <div className="section-eyebrow">Simple 3-Stage Flow</div>
          <h2 className="section-heading-lg">Baat Shuru Se Maintain Tak</h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3 className="card-title">👋 Start First DM</h3>
            <p className="card-text">
              Kisi ka WhatsApp number ya Insta ID mili? Bina awkward lage natural first message banayein.
            </p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h3 className="card-title">🧠 Inline Mind Reading &amp; Feeling</h3>
            <p className="card-text">
              Chatbox ke bilkul neeche dekhein ki unke mann me kya chal raha hai aur aage kya kehna chahiye.
            </p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h3 className="card-title">💬 Reply &amp; Maintain Chat</h3>
            <p className="card-text">
              Har turn ko carry forward karein taaki conversation smooth aur interesting bani rahe.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Clean FAQ Section */}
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
