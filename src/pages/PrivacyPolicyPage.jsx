import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Shield size={14} color="#10B981" />
          <span>Privacy & Data Protection</span>
        </div>
        <h1 className="page-title">Privacy Policy</h1>
        <p className="page-subtitle">
          Last updated: December 2026. Your privacy and message confidentiality are paramount to us.
        </p>
      </div>

      <div className="content-box">
        <h2>1. Overview & Commitment</h2>
        <p>
          At <strong>Replyza</strong>, we believe personal conversations should remain private. This Privacy Policy explains what information is processed when you use our web app and how we protect your data.
        </p>

        <h2>2. How Your Messages & Screenshots Are Processed</h2>
        <ul>
          <li><strong>Real-Time AI Generation:</strong> Messages, intent hints, or chat screenshots you submit are transmitted securely over HTTPS to our backend and AI provider (Google Gemini API) solely to generate your requested replies, translations, or explanations.</li>
          <li><strong>No Selling of Content:</strong> We never sell, rent, or monetize your personal message content or screenshots.</li>
          <li><strong>No Social Media Access:</strong> Replyza never asks for your WhatsApp, Instagram, or email passwords, nor does it automatically read your chats. You control what you paste or share.</li>
        </ul>

        <h2>3. Optional Accounts, Credits & Saved Replies</h2>
        <ul>
          <li><strong>Guest Access & Accounts:</strong> You can try Replyza without creating an account. If you register an optional free account, we store your name, email address, and a securely hashed (`bcrypt`) password to manage daily usage credits and preferences.</li>
          <li><strong>Saved Replies:</strong> Replies are only saved to our database when you explicitly click the <strong>Save</strong> button. You can delete any saved reply or delete your account anytime from Account Settings.</li>
          <li><strong>Feedback Form:</strong> Messages submitted on our Contact page are stored securely so we can review bug reports and feature requests.</li>
        </ul>

        <h2>4. Local Storage & Browser Preferences</h2>
        <p>
          Replyza uses minimal browser `localStorage` and PWA cache storage solely for your login session token, anonymous device ID, and offline app shell — all your chat threads, saved replies, and preferences are stored securely in our backend database.
        </p>

        <h2>5. Children’s Privacy</h2>
        <p>
          Replyza does not knowingly collect personally identifiable information from children under the age of 13.
        </p>

        <h2>6. Changes to this Policy</h2>
        <p>
          We may update this Privacy Policy periodically as new features are introduced. Any revisions will be posted on this page with an updated date.
        </p>

        <h2>7. Contacting Us</h2>
        <p>
          If you have questions or requests regarding your privacy or data removal, please visit our <Link to="/contact" style={{ color: 'var(--text-accent)' }}>Contact Page</Link>.
        </p>
      </div>
    </div>
  );
}
