import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="brand-logo">
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'var(--primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Sparkles size={16} color="#FFFFFF" />
            </div>
            <span style={{ color: '#FFFFFF' }}>Replyza</span>
          </div>
          <p>
            Say it better in any language. Replyza empowers you with polished, natural English messages and replies for WhatsApp, Instagram DMs, and workplace chats.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px', fontSize: '0.8rem', color: '#10B981' }}>
            <Shield size={14} />
            <span>100% Free • Guest Access • Secure & Private</span>
          </div>
        </div>

        <div className="footer-column">
          <h4>Message Guides</h4>
          <ul className="footer-links">
            <li><Link to="/whatsapp-message-ideas">WhatsApp Message Ideas</Link></li>
            <li><Link to="/instagram-dm-ideas">Instagram DM Starters</Link></li>
            <li><Link to="/professional-messages">Workplace & Boss Replies</Link></li>
            <li><Link to="/friendly-romantic-messages">Dating & Flirty Texts</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Product</h4>
          <ul className="footer-links">
            <li><Link to="/">Message Assistant Tool</Link></li>
            <li><Link to="/about">About Replyza</Link></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#faq">Frequently Asked Questions</a></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Legal & Trust</h4>
          <ul className="footer-links">
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Use</Link></li>
            <li><Link to="/disclaimer">Disclaimer</Link></li>
            <li><Link to="/contact">Contact Support</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div>
          © {new Date().getFullYear()} Replyza. All rights reserved. Crafted with care for better conversations.
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/disclaimer">Disclaimer</Link>
        </div>
      </div>
    </footer>
  );
}
