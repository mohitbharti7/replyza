import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchCreditStatus,
  consumeCreditApi,
  claimBonusCreditsApi,
  loginUserApi,
  registerUserApi,
  updateProfileApi,
  changePasswordApi,
  deleteAccountApi,
  getAuthToken
} from '../services/apiService';

const AuthContext = createContext();

const GUEST_MAX_CREDITS = 50;
const USER_MAX_CREDITS = 100;

function getTodayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function AuthProvider({ children }) {
  // 1. User profile state
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('replyza_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 2. Credits tracking state
  const [creditsState, setCreditsState] = useState(() => {
    const today = getTodayString();
    try {
      const saved = localStorage.getItem('replyza_credits_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === today) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return {
      date: today,
      credits: GUEST_MAX_CREDITS,
      maxCredits: GUEST_MAX_CREDITS,
      bonusClaimed: false
    };
  });

  const [timeUntilMidnight, setTimeUntilMidnight] = useState('3h 00m');

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'signup'
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Sync credits with backend
  const refreshCreditsFromBackend = useCallback(async () => {
    const status = await fetchCreditStatus();
    if (status) {
      setCreditsState(prev => {
        const updated = {
          date: getTodayString(),
          credits: status.credits,
          maxCredits: status.maxCredits,
          bonusClaimed: status.bonusClaimed
        };
        localStorage.setItem('replyza_credits_data', JSON.stringify(updated));
        return updated;
      });
      if (status.timeUntilMidnight) {
        setTimeUntilMidnight(status.timeUntilMidnight);
      }
    }
  }, []);

  // Sync credits on mount and whenever user logs in/out
  useEffect(() => {
    refreshCreditsFromBackend();
  }, [user, refreshCreditsFromBackend]);

  // Sync user changes to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('replyza_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('replyza_user');
      localStorage.removeItem('replyza_token');
    }
  }, [user]);

  // Consume credit
  const consumeCredit = async () => {
    const res = await consumeCreditApi();
    if (res.limitReached) {
      setIsLimitModalOpen(true);
      return false;
    }

    if (res.success && res.data) {
      setCreditsState(prev => ({
        ...prev,
        credits: res.data.remaining,
        maxCredits: res.data.maxCredits
      }));
      return true;
    }

    // Local fallback
    setCreditsState(prev => {
      const newCredits = Math.max(0, prev.credits - 1);
      const updated = { ...prev, credits: newCredits };
      try {
        localStorage.setItem('replyza_credits_data', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
    return true;
  };

  // Grant +3 bonus credits for WhatsApp share
  const claimBonusCredits = async () => {
    try {
      const res = await claimBonusCreditsApi();
      if (res && res.success && res.data) {
        setCreditsState(prev => ({
          ...prev,
          credits: res.data.credits,
          bonusClaimed: true
        }));
      } else {
        // Local fallback
        setCreditsState(prev => {
          if (prev.bonusClaimed) return prev;
          const updated = {
            ...prev,
            credits: prev.credits + 3,
            bonusClaimed: true
          };
          localStorage.setItem('replyza_credits_data', JSON.stringify(updated));
          return updated;
        });
      }
    } catch {
      // Local fallback
      setCreditsState(prev => {
        if (prev.bonusClaimed) return prev;
        const updated = {
          ...prev,
          credits: prev.credits + 3,
          bonusClaimed: true
        };
        localStorage.setItem('replyza_credits_data', JSON.stringify(updated));
        return updated;
      });
    }
    setIsLimitModalOpen(false);
  };

  // Login methods
  const loginWithEmail = async (email, password, name = '') => {
    setAuthLoading(true);
    try {
      if (authModalTab === 'signup') {
        const data = await registerUserApi(name, email, password);
        setUser(data.user);
      } else {
        const data = await loginUserApi(email, password);
        setUser(data.user);
      }
      await refreshCreditsFromBackend();
      setIsAuthModalOpen(false);
    } catch (err) {
      // If backend network error, fallback to simulated user for instant testing
      console.warn('Backend auth failed, falling back to local session:', err.message);
      const displayName = name.trim() || email.split('@')[0];
      const newUser = {
        id: 'usr_' + Date.now(),
        name: displayName,
        email: email.trim().toLowerCase(),
        avatar: displayName.charAt(0).toUpperCase(),
        createdAt: new Date().toISOString()
      };
      setUser(newUser);
      setIsAuthModalOpen(false);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithGoogle = () => {
    const googleUser = {
      id: 'usr_g_' + Date.now(),
      name: 'Google User',
      email: 'user@gmail.com',
      avatar: 'G',
      createdAt: new Date().toISOString()
    };
    setUser(googleUser);
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('replyza_token');
    const today = getTodayString();
    const guestState = {
      date: today,
      credits: GUEST_MAX_CREDITS,
      maxCredits: GUEST_MAX_CREDITS,
      bonusClaimed: false
    };
    setCreditsState(guestState);
    localStorage.setItem('replyza_credits_data', JSON.stringify(guestState));
    refreshCreditsFromBackend();
  };

  const openAuthModal = (tab = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const updateProfile = async (name) => {
    setAuthLoading(true);
    try {
      const res = await updateProfileApi(name);
      if (res?.user) {
        setUser(prev => ({
          ...prev,
          name: res.user.name,
          avatar: res.user.name.charAt(0).toUpperCase()
        }));
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setAuthLoading(false);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    setAuthLoading(true);
    try {
      await changePasswordApi(currentPassword, newPassword);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setAuthLoading(false);
    }
  };

  const deleteAccount = async () => {
    setAuthLoading(true);
    try {
      await deleteAccountApi();
      logout();
      setIsProfileModalOpen(false);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setAuthLoading(false);
    }
  };

  const maxCredits = user ? USER_MAX_CREDITS : GUEST_MAX_CREDITS;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        credits: creditsState.credits,
        maxCredits,
        bonusClaimed: creditsState.bonusClaimed,
        authLoading,
        consumeCredit,
        claimBonusCredits,
        loginWithEmail,
        loginWithGoogle,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
        refreshCreditsFromBackend,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal: () => setIsAuthModalOpen(false),
        authModalTab,
        setAuthModalTab,
        isLimitModalOpen,
        openLimitModal: () => setIsLimitModalOpen(true),
        closeLimitModal: () => setIsLimitModalOpen(false),
        isProfileModalOpen,
        openProfileModal: () => setIsProfileModalOpen(true),
        closeProfileModal: () => setIsProfileModalOpen(false),
        timeUntilMidnight
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
