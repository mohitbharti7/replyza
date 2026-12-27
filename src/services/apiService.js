/**
 * Replyza Backend API Client
 * Seamlessly communicates with the Express backend server (with Gemini AI support,
 * MongoDB / Local storage, JWT Auth, and Credits tracking).
 * Automatically falls back to client-side heuristics if the server is offline.
 */
import { analyzeIncomingAndGenerateReplies } from './messageService';

const ENV_API_ORIGIN = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const IS_VERCEL_HOST =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');
const RAW_API_ORIGIN = ENV_API_ORIGIN || (IS_VERCEL_HOST ? 'https://replyza.onrender.com' : '');
const API_BASE = RAW_API_ORIGIN ? `${RAW_API_ORIGIN}/api` : '/api';

// Persistent Client ID for Guest rate-limiting
export function getClientId() {
  let clientId = localStorage.getItem('replyza_client_id');
  if (!clientId) {
    clientId = 'client_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    localStorage.setItem('replyza_client_id', clientId);
  }
  return clientId;
}

/**
 * Privacy Guard: Masks phone numbers, email addresses, UPI IDs, and OTPs
 * before pasted text leaves the browser for AI generation.
 */
export function maskSensitivePii(text) {
  if (typeof text !== 'string' || !text) return text;
  return text
    .replace(/\b[a-zA-Z0-9._%+-]+@(okicici|okhdfcbank|okaxis|oksbi|ybl|ibl|axl|paytm|upi|icici|hdfcbank|sbi)\b/gi, '[UPI_ID]')
    .replace(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, '[EMAIL]')
    .replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b|\+\d{1,3}[\s-]?\d{3,5}[\s-]?\d{3,5}[\s-]?\d{2,5}/g, '[PHONE]')
    .replace(/\b(otp|passcode|verification code|pin)\s*(?:is|:|-)?\s*\d{4,8}\b/gi, '$1 [OTP]');
}

// Get saved JWT token
export function getAuthToken() {
  return localStorage.getItem('replyza_token') || null;
}

// Standard headers for API calls
function getHeaders(custom = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'x-client-id': getClientId(),
    ...custom
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Check if backend server is online and its configuration status
 */
export async function checkBackendStatus() {
  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      headers: getHeaders()
    });
    if (!res.ok) return { online: false, geminiConfigured: false };
    const data = await res.json();
    return {
      online: true,
      geminiConfigured: Boolean(data.geminiConfigured),
      databaseMode: data.databaseMode,
      data
    };
  } catch {
    return { online: false, geminiConfigured: false };
  }
}

/**
 * Fetch live credit balance and midnight reset time
 */
export async function fetchCreditStatus() {
  try {
    const res = await fetch(`${API_BASE}/credits/status`, {
      method: 'GET',
      headers: getHeaders()
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.warn('[ApiService] Failed to fetch credits:', err.message);
    return null;
  }
}

/**
 * Consume 1 Credit
 */
export async function consumeCreditApi() {
  try {
    const res = await fetch(`${API_BASE}/credits/consume`, {
      method: 'POST',
      headers: getHeaders()
    });
    const data = await res.json();
    return {
      success: res.ok && data.success,
      data: data.data,
      limitReached: res.status === 403
    };
  } catch (err) {
    console.warn('[ApiService] Failed to consume credit via API:', err.message);
    return { success: true, localOnly: true }; // allow local fallback if offline
  }
}

/**
 * Claim +3 Bonus Credits (for WhatsApp share)
 */
export async function claimBonusCreditsApi() {
  try {
    const res = await fetch(`${API_BASE}/credits/claim-bonus`, {
      method: 'POST',
      headers: getHeaders()
    });
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('[ApiService] Failed to claim bonus via API:', err.message);
    return { success: false, error: err.message };
  }
}

async function safeParseJson(res) {
  try {
    const text = await res.text();
    if (!text) return {};
    return JSON.parse(text);
  } catch {
    return {};
  }
}

async function fetchWithWakeRetry(url, options) {
  let res = await fetch(url, options);
  if ([502, 503, 504].includes(res.status)) {
    await new Promise(r => setTimeout(r, 2500));
    res = await fetch(url, options);
  }
  return res;
}

/**
 * Register User
 */
export async function registerUserApi(name, email, password) {
  const res = await fetchWithWakeRetry(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-client-id': getClientId() },
    body: JSON.stringify({ name, email, password })
  });
  const data = await safeParseJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || (res.status >= 500 ? 'Server is waking up — please click once more in a few seconds.' : 'Registration failed'));
  }
  if (data.data?.token) {
    localStorage.setItem('replyza_token', data.data.token);
  }
  return data.data;
}

/**
 * Login User
 */
export async function loginUserApi(email, password) {
  const res = await fetchWithWakeRetry(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-client-id': getClientId() },
    body: JSON.stringify({ email, password })
  });
  const data = await safeParseJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || (res.status >= 500 ? 'Server is waking up — please click Log In once more in a few seconds.' : 'Login failed'));
  }
  if (data.data?.token) {
    localStorage.setItem('replyza_token', data.data.token);
  }
  return data.data;
}

/**
 * Update User Profile (e.g. Name)
 */
export async function updateProfileApi(name) {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ name })
  });
  const data = await safeParseJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to update profile');
  }
  return data.data;
}

/**
 * Change Password
 */
export async function changePasswordApi(currentPassword, newPassword) {
  const res = await fetch(`${API_BASE}/auth/change-password`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ currentPassword, newPassword })
  });
  const data = await safeParseJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to change password');
  }
  return data;
}

/**
 * Delete User Account
 */
export async function deleteAccountApi() {
  const res = await fetch(`${API_BASE}/auth/account`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete account');
  }
  localStorage.removeItem('replyza_token');
  return data;
}

/**
 * Generate Smart Replies
 * Tries backend first; falls back to local client generator if backend fails.
 */
export async function fetchSmartReplies({
  incomingMessage,
  userIntent = '',
  conversationHistory = [],
  tone = 'flirty',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang',
  platform = 'whatsapp',
  userFeeling = 'chill'
}) {
  if (!incomingMessage || !incomingMessage.trim()) {
    return [];
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000); // 35s timeout for Render wakeup + AI

    const maskedIncoming = maskSensitivePii(incomingMessage.trim());
    const maskedIntent = userIntent ? maskSensitivePii(userIntent.trim()) : '';
    const maskedHistory = Array.isArray(conversationHistory)
      ? conversationHistory.map(m => ({ ...m, text: maskSensitivePii(m?.text || '') }))
      : [];

    const response = await fetch(`${API_BASE}/replies/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        incomingMessage: maskedIncoming,
        userIntent: maskedIntent,
        conversationHistory: maskedHistory,
        tone,
        regionalVibe,
        language,
        textStyle,
        userFeeling
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const result = await response.json();
      if (result.success && Array.isArray(result.data?.replies) && result.data.replies.length > 0) {
        const arr = result.data.replies;
        if (result.data.psychologyInsight) {
          arr.psychologyInsight = result.data.psychologyInsight;
        }
        return arr;
      }
    } else {
      const errData = await response.json().catch(() => ({}));
      if (response.status === 403 || errData.limitReached) {
        const limitErr = new Error(errData.error || 'Daily generation limit reached! Please claim bonus credits or sign in.');
        limitErr.limitReached = true;
        throw limitErr;
      }
      if (response.status === 429) {
        const rateErr = new Error(errData.error || 'Too many requests. Please wait a moment and try again.');
        rateErr.rateLimited = true;
        throw rateErr;
      }
    }
  } catch (err) {
    if (err.limitReached || err.rateLimited) {
      throw err;
    }
    console.warn('[ApiService] Backend call failed, using client fallback:', err.message);
  }

  // Graceful client fallback
  return analyzeIncomingAndGenerateReplies({
    incomingText: incomingMessage,
    userIntent,
    conversationHistory,
    tone,
    platform,
    toLang: language,
    regionalVibe,
    textStyle
  });
}

/**
 * Generate Smart Replies directly from Chat Screenshot
 */
export async function fetchRepliesFromScreenshot({
  imageBase64,
  mimeType = 'image/png',
  userIntent = '',
  tone = 'flirty',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang',
  userFeeling = 'chill'
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 38000); // 38s timeout for Render wakeup + vision

  const response = await fetch(`${API_BASE}/replies/generate-from-screenshot`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      imageBase64,
      mimeType,
      userIntent: userIntent ? maskSensitivePii(userIntent) : '',
      tone,
      regionalVibe,
      language,
      textStyle,
      userFeeling
    }),
    signal: controller.signal
  });

  clearTimeout(timeoutId);

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to analyze screenshot');
  }
  return result.data;
}

/**
 * Explain / Decode an incoming English or complex message in simple Hindi
 */
export async function explainIncomingMessageApi({ incomingMessage, tone = 'professional' }) {
  if (!incomingMessage || !incomingMessage.trim()) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await fetch(`${API_BASE}/replies/explain`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        incomingMessage: maskSensitivePii(incomingMessage.trim()),
        tone
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('[ApiService] Explain message failed:', err.message);
  }

  return {
    detectedTone: tone === 'flirty' ? 'Playful Teasing 😉' : 'Direct Check-in 💼',
    meaningInHindi: 'Is message me aapse direct update ya response maanga gaya hai.',
    vibeNote: 'Samne wala seedha update chahta hai. Stress lene ki zaroorat nahi hai.',
    suggestedAction: 'Time aur confirmation ke sath clear reply dein.'
  };
}

/**
 * 1-Tap Reply Tweak (shorter, spicier, polite, desi)
 */
export async function tweakReplyApi({
  originalReply,
  tweakType = 'shorter',
  incomingMessage = '',
  tone = 'friendly',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang'
}) {
  if (!originalReply || !originalReply.trim()) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await fetch(`${API_BASE}/replies/tweak`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        originalReply: maskSensitivePii(originalReply.trim()),
        tweakType,
        incomingMessage: maskSensitivePii(incomingMessage),
        tone,
        regionalVibe,
        language,
        textStyle,
        userFeeling
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data?.text) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('[ApiService] Tweak reply fallback:', err.message);
  }

  const trimmed = originalReply.trim();
  if (tweakType === 'shorter') {
    return {
      text: trimmed.split(/\s+/).slice(0, 6).join(' '),
      tag: 'Short & Punchy ⚡',
      meaning: 'Matlab: Short aur crisp version.',
      isAiGenerated: false
    };
  }
  if (tweakType === 'spicier') {
    return {
      text: `${trimmed.replace(/[.!]+$/, '')} 😉🔥`,
      tag: 'Spicier 🔥',
      meaning: 'Matlab: Thoda extra swag ke saath.',
      isAiGenerated: false
    };
  }
  return {
    text: `Hey, ${trimmed}`,
    tag: 'Polite 🙏',
    meaning: 'Matlab: Warm aur polite version.',
    isAiGenerated: false
  };
}

/**
 * Fetch all saved replies from MongoDB
 */
export async function fetchSavedRepliesApi() {
  try {
    const res = await fetch(`${API_BASE}/saved-replies`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await res.json();
    return data.success && Array.isArray(data.data) ? data.data : [];
  } catch (err) {
    console.warn('[ApiService] Failed to fetch saved replies:', err.message);
    return [];
  }
}

/**
 * Save a generated reply to MongoDB history
 */
export async function saveReplyToHistoryApi({
  text,
  tag = 'Smart Reply',
  incomingMessage = '',
  tone = 'flirty',
  regionalVibe = 'all_india',
  language = 'hi_latn',
  personName = 'General'
}) {
  try {
    const res = await fetch(`${API_BASE}/saved-replies`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        text,
        tag,
        incomingMessage,
        tone,
        regionalVibe,
        language,
        personName
      })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to save reply');
    }
    return data.data;
  } catch (err) {
    console.warn('[ApiService] Failed to save reply to history:', err.message);
    throw err;
  }
}

/**
 * Delete a saved reply from MongoDB
 */
export async function deleteSavedReplyApi(id) {
  try {
    const res = await fetch(`${API_BASE}/saved-replies/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await res.json();
    return res.ok && data.success;
  } catch (err) {
    console.warn('[ApiService] Failed to delete saved reply:', err.message);
    return false;
  }
}

/**
 * Submit Contact / Feedback Form
 */
export async function submitContactFeedbackApi({ name, email = '', subject = 'Feedback / Feature Request', message }) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, email, subject, message })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to submit feedback. Please try again.');
  }
  return data;
}

/**
 * Analyze the other person's psychology / hidden intent from messages or screenshot
 */
export async function analyzePsychologyApi({
  messagesText = '',
  imageBase64 = '',
  mimeType = 'image/png',
  relationship = 'crush',
  language = 'hi_latn',
  replyTone = 'auto',
  userIntent = '',
  userFeeling = 'confused'
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 38000);

  try {
    const response = await fetch(`${API_BASE}/replies/psychology`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        messagesText: maskSensitivePii(messagesText),
        imageBase64,
        mimeType,
        relationship,
        language,
        replyTone,
        userIntent: userIntent ? maskSensitivePii(userIntent) : '',
        userFeeling
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const result = await safeParseJson(response);
    if (response.status === 403 || result.limitReached) {
      const limitErr = new Error(result.error || 'Daily limit reached!');
      limitErr.limitReached = true;
      throw limitErr;
    }
    if (response.status === 429) {
      const rateErr = new Error(result.error || 'Too many requests. Please wait a moment.');
      rateErr.rateLimited = true;
      throw rateErr;
    }
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Could not analyze psychology right now.');
    }
    return result.data;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * Load all saved chats, Mind Reader state, and Opener state from backend Database
 */
export async function fetchWorkspaceApi() {
  try {
    const res = await fetch(`${API_BASE}/workspace`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.success ? data.data : null;
  } catch (err) {
    console.warn('[ApiService] Failed to fetch workspace:', err.message);
    return null;
  }
}

/**
 * Save all chats, conversation history, drafts, and replies to backend Database
 */
export async function saveWorkspaceChatsApi({ activeChatId, chats }) {
  try {
    const res = await fetch(`${API_BASE}/workspace/chats`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ activeChatId, chats })
    });
    return res.ok;
  } catch (err) {
    console.warn('[ApiService] Failed to save chats to DB:', err.message);
    return false;
  }
}

export async function saveWorkspacePsychologyApi(payload) {
  try {
    const res = await fetch(`${API_BASE}/workspace/psychology`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function saveWorkspaceOpenerApi(payload) {
  try {
    const res = await fetch(`${API_BASE}/workspace/opener`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function clearWorkspaceApi() {
  try {
    const res = await fetch(`${API_BASE}/workspace`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.ok;
  } catch {
    return false;
  }
}
