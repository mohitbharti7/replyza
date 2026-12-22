import React, { useState } from 'react';
import { Mail, Send, CheckCircle2 } from 'lucide-react';
import { submitContactFeedbackApi } from '../services/apiService';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'Feedback / Feature Request', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.message.trim()) return;

    setError('');
    setSubmitting(true);
    try {
      await submitContactFeedbackApi(formData);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not submit your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Mail size={14} color="#818CF8" />
          <span>Get in Touch</span>
        </div>
        <h1 className="page-title">Contact & Feedback</h1>
        <p className="page-subtitle">
          Have an idea for a new situation, phrase, or tone? We would love to hear from you.
        </p>
      </div>

      <div className="content-box">
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <CheckCircle2 size={32} />
            </div>
            <h2>Thank You for Reaching Out!</h2>
            <p style={{ maxWidth: '500px', margin: '0 auto 24px' }}>
              Your feedback helps us make Replyza better for everyone. We review user submissions regularly to add new messaging situations and improve phrase naturalness.
            </p>
            <button
              type="button"
              className="generate-btn"
              style={{ maxWidth: '240px', margin: '0 auto' }}
              onClick={() => {
                setSubmitted(false);
                setFormData({ name: '', email: '', subject: 'Feedback / Feature Request', message: '' });
              }}
            >
              Send Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Your Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                style={{
                  width: '100%',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 16px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Optional - if you'd like a response"
                style={{
                  width: '100%',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 16px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Subject
              </label>
              <select
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                style={{
                  width: '100%',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 16px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontSize: '0.95rem'
                }}
              >
                <option value="Feedback / Feature Request">Feedback / Feature Request</option>
                <option value="New Situation Idea">Suggest a New Messaging Situation</option>
                <option value="General Question">General Question</option>
                <option value="Bug Report">Bug or Typo Report</option>
              </select>
            </div>

            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Your Message / Suggestion
              </label>
              <textarea
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Share your thoughts, suggestions, or ideas..."
                style={{
                  width: '100%',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontFamily: 'inherit',
                  fontSize: '0.95rem',
                  resize: 'vertical'
                }}
              />
            </div>

            {error && (
              <div style={{
                marginBottom: '16px',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#FCA5A5',
                fontSize: '0.86rem'
              }}>
                {error}
              </div>
            )}

            <button type="submit" className="generate-btn" disabled={submitting} style={{ maxWidth: '260px' }}>
              <Send size={18} />
              <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
