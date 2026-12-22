import React from 'react';
import { Sparkles, Target, Compass, Globe, Shield } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Sparkles size={14} color="#818CF8" />
          <span>Our Story & Mission</span>
        </div>
        <h1 className="page-title">About Replyza</h1>
        <p className="page-subtitle">
          Bridging languages and social confidence for millions of daily chatters.
        </p>
      </div>

      <div className="content-box">
        <h2>The Vision Behind Replyza</h2>
        <p>
          In India and across multilingual communities worldwide, millions of smart, creative individuals think and converse fluently in Hindi or Hinglish. However, when it comes to responding on dating apps, crafting a formal workplace email, or chatting in English on Instagram, hesitation often creeps in.
        </p>
        <p>
          Existing translation tools are robotic and literal. They translate word-for-word, stripping away natural human warmth, humor, and nuances. <strong>Replyza</strong> was created to solve this specific challenge: providing conversational, tone-aware English responses that sound like a confident, native speaker wrote them.
        </p>

        <h2>Current Capabilities (Phase 1 MVP)</h2>
        <p>
          To ensure Replyza remains <strong>100% free with zero operating costs and no required user login</strong>, Phase 1 utilizes an extensive, curated conversational matrix:
        </p>
        <ul>
          <li><strong>8 Distinct Tones:</strong> Friendly, Polite, Professional, Confident, Casual, Flirty, Romantic, and Funny.</li>
          <li><strong>4 Platform Profiles:</strong> WhatsApp, Instagram DMs, General Chat, and Workplace/Professional.</li>
          <li><strong>"What Should I Reply?" Scenarios:</strong> Ready-to-use responses for invitations, apologies, polite declines, and keeping conversations going.</li>
          <li><strong>100% Private:</strong> Everything operates directly inside your web browser. No messages are ever stored on remote servers.</li>
        </ul>

        <h2>Our Long-Term Roadmap</h2>
        <p>
          We are committed to building Replyza openly and sustainably:
        </p>
        <ul>
          <li><strong>Phase 2 (Content & AdSense):</strong> Publishing high-quality original conversation guides to earn Google AdSense eligibility and generate sustainable operating revenue.</li>
          <li><strong>Phase 3 (Live AI Integration):</strong> Reinvesting website ad earnings into serverless live AI endpoints (such as Google Gemini) to power live arbitrary sentence translation without user-facing subscription charges.</li>
          <li><strong>Phase 4 (Global Multilingual Support):</strong> Expanding from Hindi/Hinglish to Spanish, French, Arabic, Mandarin, and other major world languages.</li>
          <li><strong>Phase 5 (Native Android AI Keyboard):</strong> Developing an Android keyboard application so users can compose and translate directly inside WhatsApp and Instagram without switching windows.</li>
        </ul>

        <h2>Built for Simplicity</h2>
        <p>
          No logins. No complex prompts. No charges. Just type what you want to say, pick your tone, copy, and send.
        </p>
      </div>
    </div>
  );
}
