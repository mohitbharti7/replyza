import React, { useState } from 'react';
import { X, User, Lock, Trash2, Check, AlertTriangle, ShieldCheck, Mail, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({ triggerToast }) {
  const {
    user,
    isProfileModalOpen,
    closeProfileModal,
    updateProfile,
    changePassword,
    deleteAccount,
    credits,
    maxCredits
  } = useAuth();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'password' | 'danger'
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isProfileModalOpen || !user) return null;

  // Handle Profile Name Update
  const handleUpdateName = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('Name cannot be empty.');
      return;
    }

    setLoading(true);
    const res = await updateProfile(name.trim());
    setLoading(false);

    if (res.success) {
      setSuccessMsg('Profile name updated successfully! 🎉');
      if (triggerToast) triggerToast('Name updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } else {
      setErrorMsg(res.error || 'Failed to update name.');
    }
  };

  // Handle Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword || !newPassword) {
      setErrorMsg('Please enter both current and new password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    const res = await changePassword(currentPassword, newPassword);
    setLoading(false);

    if (res.success) {
      setSuccessMsg('Password changed successfully! 🔒');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      if (triggerToast) triggerToast('Password changed successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } else {
      setErrorMsg(res.error || 'Failed to change password.');
    }
  };

  // Handle Delete Account
  const handleDeleteAccount = async () => {
    setErrorMsg('');
    setLoading(true);
    const res = await deleteAccount();
    setLoading(false);

    if (res.success) {
      if (triggerToast) triggerToast('Your account and data have been deleted.');
    } else {
      setErrorMsg(res.error || 'Failed to delete account.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeProfileModal}>
      <div
        className="auth-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px' }}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={closeProfileModal}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="auth-modal-header" style={{ marginBottom: '18px' }}>
          <div className="auth-brand-badge" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>
            <User size={18} color="#818CF8" />
          </div>
          <h2 className="auth-modal-title">Account Settings</h2>
          <p className="auth-modal-subtitle">
            Manage your personal profile, credentials, and cloud account
          </p>
        </div>

        {/* Tabs Row */}
        <div className="auth-tabs-row" style={{ marginBottom: '18px' }}>
          <button
            type="button"
            className={`auth-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('profile');
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            👤 Profile
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('password');
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            🔒 Password
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${activeTab === 'danger' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('danger');
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            ⚠️ Danger
          </button>
        </div>

        {/* Notifications Banners */}
        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: '#FCA5A5',
            fontSize: '0.84rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertTriangle size={15} color="#F87171" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: '#6EE7B7',
            fontSize: '0.84rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Check size={15} color="#34D399" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: Profile Details */}
        {activeTab === 'profile' && (
          <form onSubmit={handleUpdateName} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Email (Readonly) */}
            <div className="auth-input-group">
              <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                Account Email:
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '10px 12px',
                color: '#CBD5E1',
                fontSize: '0.88rem'
              }}>
                <Mail size={15} color="#64748B" />
                <span>{user.email}</span>
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.7rem',
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontWeight: 600
                }}>
                  Verified
                </span>
              </div>
            </div>

            {/* Name Input */}
            <div className="auth-input-group">
              <label htmlFor="profile-name" style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                Your Display Name:
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="auth-input"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  placeholder="Your full name"
                  required
                />
              </div>
            </div>

            {/* Account Stats Pill */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: '8px',
              fontSize: '0.82rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FCD34D' }}>
                <Zap size={15} color="#FBBF24" />
                <span style={{ fontWeight: 600 }}>Daily Generation Credits:</span>
              </div>
              <span style={{ fontWeight: 700, color: '#FBBF24' }}>
                {credits} / {maxCredits} Left
              </span>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || name.trim() === user.name}
              style={{ marginTop: '6px' }}
            >
              <span>{loading ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        )}

        {/* TAB 2: Change Password */}
        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="auth-input-group">
              <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                Current Password:
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="auth-input"
                style={{ width: '100%', boxSizing: 'border-box' }}
                placeholder="Enter current password"
                required
              />
            </div>

            <div className="auth-input-group">
              <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                New Password (min 6 characters):
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="auth-input"
                style={{ width: '100%', boxSizing: 'border-box' }}
                placeholder="At least 6 characters"
                required
              />
            </div>

            <div className="auth-input-group">
              <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                Confirm New Password:
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="auth-input"
                style={{ width: '100%', boxSizing: 'border-box' }}
                placeholder="Re-enter new password"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !currentPassword || !newPassword}
              style={{ marginTop: '6px' }}
            >
              <span>{loading ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </form>
        )}

        {/* TAB 3: Danger Zone */}
        {activeTab === 'danger' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: '10px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F87171', fontWeight: 700 }}>
                <Trash2 size={16} />
                <span>Delete Account & Data</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#CBD5E1', lineHeight: '1.4' }}>
                Once deleted, all your account details and your saved replies collection in MongoDB Atlas will be permanently removed. This action cannot be undone.
              </p>
            </div>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#F87171',
                  padding: '10px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                Delete My Account
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '0.82rem', color: '#FCA5A5', fontWeight: 600, textAlign: 'center' }}>
                  Are you absolutely sure you want to delete your account?
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    style={{
                      flex: 1,
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#CBD5E1',
                      padding: '10px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={loading}
                    style={{
                      flex: 1,
                      background: '#EF4444',
                      border: 'none',
                      color: '#FFFFFF',
                      padding: '10px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    {loading ? 'Deleting...' : 'Yes, Permanently Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

