import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Menu, X, User, LogOut, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const { user, isLoggedIn, openAuthModal, logout, openProfileModal } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'WhatsApp Ideas', path: '/whatsapp-message-ideas' },
    { label: 'Instagram DMs', path: '/instagram-dm-ideas' },
    { label: 'Work Messages', path: '/professional-messages' },
    { label: 'About', path: '/about' },
  ];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--primary-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(99, 102, 241, 0.4)'
          }}>
            <Sparkles size={20} color="#FFFFFF" />
          </div>
          <span style={{ color: '#FFFFFF' }}>Replyza</span>
          <span className="brand-badge">Assistant</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="nav-links">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}

          {/* Free Badge */}
          <div className="header-free-badge">
            <Sparkles size={13} color="#10B981" />
            <span>100% Free</span>
          </div>

          {/* PWA Install App Button */}
          {canInstall && !isInstalled && (
            <button
              type="button"
              onClick={promptInstall}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '9999px',
                border: '1px solid rgba(129, 140, 248, 0.45)',
                background: 'rgba(99, 102, 241, 0.16)',
                color: '#C7D2FE',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Install Replyza on your device"
            >
              <Download size={14} />
              <span>Install App</span>
            </button>
          )}

          {/* User Auth Section */}
          {isLoggedIn ? (
            <div className="profile-menu-container" ref={dropdownRef}>
              <button
                type="button"
                className="profile-avatar-btn"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                aria-label="User Profile"
              >
                <span className="avatar-initial">{user.avatar || 'U'}</span>
                <span className="user-short-name">{user.name.split(' ')[0]}</span>
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="profile-dropdown-card">
                  <div className="dropdown-user-info">
                    <div className="dropdown-avatar">{user.avatar || 'U'}</div>
                    <div>
                      <div className="dropdown-name">{user.name}</div>
                      <div className="dropdown-email">{user.email}</div>
                    </div>
                  </div>

                  <div className="dropdown-actions">
                    <button
                      type="button"
                      className="dropdown-logout-btn"
                      style={{ color: '#E2E8F0', marginBottom: '6px' }}
                      onClick={() => {
                        openProfileModal();
                        setProfileDropdownOpen(false);
                      }}
                    >
                      <User size={14} color="#818CF8" />
                      <span>Account Settings</span>
                    </button>

                    <button
                      type="button"
                      className="dropdown-logout-btn"
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                    >
                      <LogOut size={14} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                className="header-login-btn"
                onClick={() => openAuthModal('login')}
              >
                Log In
              </button>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div style={{
          padding: '16px 0',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          marginTop: '12px'
        }}>
          {/* Mobile Free badge */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status:</span>
            <span style={{ fontWeight: 700, color: '#10B981' }}>✨ 100% Free to Use</span>
          </div>

          {canInstall && !isInstalled && (
            <button
              type="button"
              onClick={() => {
                promptInstall();
                setMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(129, 140, 248, 0.45)',
                background: 'rgba(99, 102, 241, 0.2)',
                color: '#E0E7FF',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Download size={15} />
              <span>Install Replyza App</span>
            </button>
          )}

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          {isLoggedIn ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
              <button
                type="button"
                className="dropdown-logout-btn"
                style={{ color: '#E2E8F0' }}
                onClick={() => {
                  openProfileModal();
                  setMobileMenuOpen(false);
                }}
              >
                <User size={14} color="#818CF8" />
                <span>Account Settings</span>
              </button>

              <button
                type="button"
                className="dropdown-logout-btn"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
              >
                <LogOut size={14} />
                <span>Log Out ({user.name})</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button
                type="button"
                className="header-login-btn"
                style={{ flex: 1, padding: '10px' }}
                onClick={() => {
                  openAuthModal('login');
                  setMobileMenuOpen(false);
                }}
              >
                Log In
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
