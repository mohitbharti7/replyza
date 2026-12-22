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
          <li><strong>Automatic PII Masking:</strong> Before pasted text leaves your browser for AI generation, Replyza automatically masks detected phone numbers, email addresses, UPI IDs, and OTP codes (<code>[PHONE]</code>, <code>[EMAIL]</code>, <code>[UPI_ID]</code>, <code>[OTP]</code>).</li>
          <li><strong>Screenshots Never Stored:</strong> Uploaded chat screenshots are analyzed in real time over HTTPS and are <strong>never</strong> saved to our database.</li>
          <li><strong>Real-Time AI Generation:</strong> Submitted messages or masked prompts are processed via Google Gemini API solely to draft your requested replies, explanations, or psychology insights.</li>
          <li><strong>No Selling or Social Access:</strong> We never sell your content, and Replyza never asks for your WhatsApp, Instagram, or email passwords.</li>
        </ul>

        <h2>3. Workspace History, Private Mode & Saved Replies</h2>
        <ul>
          <li><strong>Private Mode (Zero DB Save):</strong> Enable the <strong>Private Mode</strong> toggle anytime to generate replies, openers, or Mind Reader scans without saving any chat history to our database.</li>
          <li><strong>Normal Sync &amp; 1-Click Clear:</strong> When Private Mode is off, active chat tabs and conversation threads sync securely to your workspace so you don’t lose progress across refreshes or devices. Click <strong>Clear History</strong> anytime to permanently wipe your workspace from our database.</li>
          <li><strong>Optional Accounts &amp; Saved Replies:</strong> Free accounts store your name, email, and securely hashed (<code>bcrypt</code>) password. You can delete individual starred replies or permanently delete your entire account from Account Settings.</li>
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
