import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import PwaInstallBanner from './components/PwaInstallBanner';
import AuthModal from './components/AuthModal';
import LimitReachedModal from './components/LimitReachedModal';
import ProfileModal from './components/ProfileModal';
import { AuthProvider } from './context/AuthContext';

// Pages
import HomePage from './pages/HomePage';
import WhatsAppIdeasPage from './pages/WhatsAppIdeasPage';
import InstagramDMIdeasPage from './pages/InstagramDMIdeasPage';
import ProfessionalMessagesPage from './pages/ProfessionalMessagesPage';
import FriendlyRomanticPage from './pages/FriendlyRomanticPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import DisclaimerPage from './pages/DisclaimerPage';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const triggerToast = (msg = 'Copied to clipboard! Ready to paste into WhatsApp / Instagram.') => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 2400);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        {/* Ambient background glows */}
        <div className="bg-ambient">
          <div className="ambient-orb-1" />
          <div className="ambient-orb-2" />
        </div>

        <div className="app-container">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage triggerToast={triggerToast} />} />
              <Route path="/whatsapp-message-ideas" element={<WhatsAppIdeasPage triggerToast={triggerToast} />} />
              <Route path="/instagram-dm-ideas" element={<InstagramDMIdeasPage triggerToast={triggerToast} />} />
              <Route path="/professional-messages" element={<ProfessionalMessagesPage triggerToast={triggerToast} />} />
              <Route path="/friendly-romantic-messages" element={<FriendlyRomanticPage triggerToast={triggerToast} />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
            </Routes>
          </main>
          <Footer />
          <Toast message={toastMessage} visible={toastVisible} />
          <PwaInstallBanner triggerToast={triggerToast} />
          <AuthModal />
          <LimitReachedModal triggerToast={triggerToast} />
          <ProfileModal triggerToast={triggerToast} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
