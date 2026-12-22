import React from 'react';
import { Copy, Briefcase } from 'lucide-react';

export default function ProfessionalMessagesPage({ triggerToast }) {
  const categories = [
    {
      title: 'Updates to Managers & Team Leads',
      desc: 'Communicate status, deadlines, and blockers with professional poise.',
      examples: [
        { hindi: 'Kaam complete ho gaya hai aap check kar lo', english: 'Good afternoon. The assigned deliverables have been completed and are ready for your review.' },
        { hindi: 'Thoda time aur lagega data verify karne mein', english: 'I am currently performing quality verification on the dataset. I anticipate sharing the final report by 4:00 PM today.' },
        { hindi: 'Client se confirmation aane ka wait hai', english: 'We are currently pending written sign-off from the client before executing the next milestone.' }
      ]
    },
    {
      title: 'Sick Leave & Time-off Requests',
      desc: 'Crisp, courteous workplace leave notifications.',
      examples: [
        { hindi: 'Aaj tabiyat kharab hai to leave chahiye', english: 'Good morning. I am feeling unwell today and will be unable to attend work. I will keep you posted on my recovery and availability.' },
        { hindi: 'Family emergency ki wajah se aaj available nahi hu', english: 'Due to an urgent family situation, I will be away from my desk today. I will address critical emails as soon as possible.' }
      ]
    },
    {
      title: 'Polite Follow-ups & Reminders',
      desc: 'Nudge colleagues or clients for responses without sounding aggressive.',
      examples: [
        { hindi: 'Sir reply nahi aaya abhi tak', english: 'Following up on my previous note. Could you kindly provide an update at your earliest convenience?' },
        { hindi: 'Meeting ka time reschedule karna padega', english: 'Due to an unforeseen schedule conflict, would it be possible to reschedule our discussion to tomorrow morning?' }
      ]
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="hero-pill-badge" style={{ marginBottom: '12px' }}>
          <Briefcase size={14} color="#3B82F6" />
          <span>Workplace Communication</span>
        </div>
        <h1 className="page-title">Professional English Messages & Email Templates</h1>
        <p className="page-subtitle">
          Articulate, workplace-ready phrases for Slack, Microsoft Teams, WhatsApp business, and professional emails.
        </p>
      </div>

      <div className="content-box">
        {categories.map((cat, i) => (
          <div key={i} style={{ marginBottom: '36px' }}>
            <h2>{cat.title}</h2>
            <p>{cat.desc}</p>
            {cat.examples.map((ex, j) => (
              <div key={j} className="example-card">
                <div className="example-text-group">
                  <div className="example-hindi">🇮🇳 Idea: "{ex.hindi}"</div>
                  <div className="example-english">✨ "{ex.english}"</div>
                </div>
                <button
                  type="button"
                  className="example-copy-btn"
                  onClick={async () => {
                    await navigator.clipboard.writeText(ex.english);
                    if (triggerToast) triggerToast();
                  }}
                >
                  <Copy size={14} />
                  <span>Copy</span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
