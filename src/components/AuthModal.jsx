import React, { useState } from 'react';
import { X, Sparkles, Lock, Mail, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalTab, setAuthModalTab, loginWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (authModalTab === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    try {
      setLoading(true);
      await loginWithEmail(email, password, name);
      setEmail('');
      setPassword('');
      setName('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={closeAuthModal} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="auth-modal-header">
          <div className="auth-brand-badge">
            <Sparkles size={18} color="#A855F7" />
          </div>
          <h2 className="auth-modal-title">
            {authModalTab === 'login' ? 'Welcome Back to Replyza' : 'Unlock 7 Free Replies Daily'}
          </h2>
          <p className="auth-modal-subtitle">
            {authModalTab === 'login'
              ? 'Log in to continue your conversations with full daily credits.'
              : 'Sign up in 10 seconds. Free forever, no credit card required.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tabs-row">
          <button
            type="button"
            className={`auth-tab-btn ${authModalTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setAuthModalTab('login');
              setError('');
            }}
          >
            Log In
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${authModalTab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setAuthModalTab('signup');
              setError('');
            }}
          >
            Create Free Account
          </button>
        </div>

        {error && <div className="auth-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {authModalTab === 'signup' && (
            <div className="auth-input-group">
              <label className="auth-input-label">Your Name</label>
              <div className="auth-input-wrapper">
                <User size={16} className="auth-input-icon" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="auth-text-field"
                />
              </div>
            </div>
          )}

          <div className="auth-input-group">
            <label className="auth-input-label">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={16} className="auth-input-icon" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="auth-text-field"
              />
            </div>
          </div>

          <div className="auth-input-group">
            <label className="auth-input-label">Password</label>
            <div className="auth-input-wrapper">
              <Lock size={16} className="auth-input-icon" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="auth-text-field"
              />
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            <span>{loading ? 'Please wait...' : authModalTab === 'login' ? 'Log In to Account' : 'Create Free Account'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="auth-perks-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#10B981', justifyContent: 'center' }}>
            <ShieldCheck size={14} />
            <span>7 Free Daily Replies • Midnight Refresh • Zero Cost</span>
          </div>
        </div>
      </div>
    </div>
  );
}
