import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import GuestUsage from '../models/GuestUsage.js';
import SavedReply from '../models/SavedReply.js';
import ContactMessage from '../models/ContactMessage.js';
import WorkspaceState from '../models/WorkspaceState.js';
import { getIsMongoConnected } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Local DB file path
const DATA_DIR = path.join(__dirname, '../data');
const LOCAL_DB_PATH = path.join(DATA_DIR, 'db.json');

// Constants
export const GUEST_MAX_CREDITS = 50;
export const USER_MAX_CREDITS = 100;
export const BONUS_CREDITS_AMOUNT = 20;

export function getTodayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// Ensure local data directory and db file exist
function initLocalDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initialData = { users: [], guests: [] };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function readLocalDB() {
  initLocalDB();
  try {
    const content = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading local db:', err);
    return { users: [], guests: [] };
  }
}

function writeLocalDB(data) {
  initLocalDB();
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing local db:', err);
  }
}

// -------------------------------------------------------------
// USER OPERATIONS
// -------------------------------------------------------------

export async function findUserByEmail(email) {
  const cleanEmail = email.trim().toLowerCase();
  if (getIsMongoConnected()) {
    return await User.findOne({ email: cleanEmail });
  }
  const db = readLocalDB();
  return db.users.find(u => u.email === cleanEmail) || null;
}

export async function findUserById(id) {
  if (getIsMongoConnected()) {
    return await User.findById(id).select('-password');
  }
  const db = readLocalDB();
  const user = db.users.find(u => u.id === id || u._id === id);
  if (user) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
  return null;
}

export async function createUser({ name, email, passwordHash }) {
  const cleanEmail = email.trim().toLowerCase();
  const today = getTodayString();

  if (getIsMongoConnected()) {
    const newUser = new User({
      name: name.trim(),
      email: cleanEmail,
      password: passwordHash,
      credits: USER_MAX_CREDITS,
      lastCreditDate: today,
      bonusClaimed: false
    });
    return await newUser.save();
  }

  const db = readLocalDB();
  const newUser = {
    id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    name: name.trim(),
    email: cleanEmail,
    password: passwordHash,
    credits: USER_MAX_CREDITS,
    lastCreditDate: today,
    bonusClaimed: false,
    role: 'user',
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeLocalDB(db);
  const { password, ...safeUser } = newUser;
  return safeUser;
}

export async function findUserByIdWithPassword(id) {
  if (getIsMongoConnected()) {
    return await User.findById(id);
  }
  const db = readLocalDB();
  return db.users.find(u => u.id === id || u._id === id) || null;
}

export async function updateUserProfile(id, { name }) {
  const trimmedName = name.trim();
  if (getIsMongoConnected()) {
    const updated = await User.findByIdAndUpdate(
      id,
      { name: trimmedName },
      { new: true }
    ).select('-password');
    return updated;
  }

  const db = readLocalDB();
  const index = db.users.findIndex(u => u.id === id || u._id === id);
  if (index !== -1) {
    db.users[index].name = trimmedName;
    writeLocalDB(db);
    const { password, ...safeUser } = db.users[index];
    return safeUser;
  }
  return null;
}

export async function updateUserPassword(id, passwordHash) {
  if (getIsMongoConnected()) {
    const updated = await User.findByIdAndUpdate(id, { password: passwordHash });
    return Boolean(updated);
  }

  const db = readLocalDB();
  const index = db.users.findIndex(u => u.id === id || u._id === id);
  if (index !== -1) {
    db.users[index].password = passwordHash;
    writeLocalDB(db);
    return true;
  }
  return false;
}

export async function deleteUserAccount(id) {
  if (getIsMongoConnected()) {
    try {
      await SavedReply.deleteMany({ userId: id });
    } catch (e) {
      console.warn('Error deleting user saved replies:', e);
    }
    const deleted = await User.findByIdAndDelete(id);
    return Boolean(deleted);
  }

  const db = readLocalDB();
  const initialLength = db.users.length;
  db.users = db.users.filter(u => u.id !== id && u._id !== id);
  writeLocalDB(db);
  return db.users.length < initialLength;
}

// -------------------------------------------------------------
// CREDITS & LIMITS OPERATIONS
// -------------------------------------------------------------

/**
 * Get or sync Credits for a Logged-in User (with Midnight reset logic)
 */
export async function getUserCredits(userId) {
  const today = getTodayString();

  if (getIsMongoConnected()) {
    let user = await User.findById(userId);
    if (!user) return null;

    // Midnight reset check
    if (user.lastCreditDate !== today) {
      user.credits = USER_MAX_CREDITS;
      user.lastCreditDate = today;
      user.bonusClaimed = false;
      await user.save();
    }

    return {
      credits: user.credits,
      maxCredits: USER_MAX_CREDITS,
      bonusClaimed: user.bonusClaimed,
      isLoggedIn: true
    };
  }

  // Local fallback
  const db = readLocalDB();
  const userIndex = db.users.findIndex(u => u.id === userId || u._id === userId);
  if (userIndex === -1) return null;

  const user = db.users[userIndex];
  if (user.lastCreditDate !== today) {
    user.credits = USER_MAX_CREDITS;
    user.lastCreditDate = today;
    user.bonusClaimed = false;
    db.users[userIndex] = user;
    writeLocalDB(db);
  }

  return {
    credits: user.credits,
    maxCredits: USER_MAX_CREDITS,
    bonusClaimed: user.bonusClaimed,
    isLoggedIn: true
  };
}

/**
 * Get or sync Credits for an Anonymous/Guest Client
 */
export async function getGuestCredits(clientId) {
  const today = getTodayString();

  if (getIsMongoConnected()) {
    let guest = await GuestUsage.findOne({ clientId });
    if (!guest) {
      guest = new GuestUsage({
        clientId,
        credits: GUEST_MAX_CREDITS,
        lastCreditDate: today,
        bonusClaimed: false
      });
      await guest.save();
    } else if (guest.lastCreditDate !== today) {
      guest.credits = GUEST_MAX_CREDITS;
      guest.lastCreditDate = today;
      guest.bonusClaimed = false;
      await guest.save();
    }

    return {
      credits: guest.credits,
      maxCredits: GUEST_MAX_CREDITS,
      bonusClaimed: guest.bonusClaimed,
      isLoggedIn: false
    };
  }

  // Local DB
  const db = readLocalDB();
  let guest = db.guests.find(g => g.clientId === clientId);
  if (!guest) {
    guest = {
      clientId,
      credits: GUEST_MAX_CREDITS,
      lastCreditDate: today,
      bonusClaimed: false,
      updatedAt: new Date().toISOString()
    };
    db.guests.push(guest);
    writeLocalDB(db);
  } else if (guest.lastCreditDate !== today) {
    guest.credits = GUEST_MAX_CREDITS;
    guest.lastCreditDate = today;
    guest.bonusClaimed = false;
    writeLocalDB(db);
  }

  return {
    credits: guest.credits,
    maxCredits: GUEST_MAX_CREDITS,
    bonusClaimed: guest.bonusClaimed,
    isLoggedIn: false
  };
}

/**
 * Deduct 1 Credit
 */
export async function consumeCredit({ userId = null, clientId = null }) {
  // Never block during local development or from localhost
  if (process.env.NODE_ENV === 'development' || clientId === '::1' || clientId === '127.0.0.1' || clientId === 'localhost') {
    return { allowed: true, remaining: 100, maxCredits: 100 };
  }

  const today = getTodayString();

  if (userId) {
    if (getIsMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) return { allowed: false, remaining: 0 };
      if (user.lastCreditDate !== today) {
        user.credits = USER_MAX_CREDITS;
        user.lastCreditDate = today;
        user.bonusClaimed = false;
      }
      if (user.credits <= 0) {
        return { allowed: false, remaining: 0, maxCredits: USER_MAX_CREDITS };
      }
      user.credits -= 1;
      await user.save();
      return { allowed: true, remaining: user.credits, maxCredits: USER_MAX_CREDITS };
    }

    const db = readLocalDB();
    const userIndex = db.users.findIndex(u => u.id === userId || u._id === userId);
    if (userIndex === -1) return { allowed: false, remaining: 0 };
    const user = db.users[userIndex];
    if (user.lastCreditDate !== today) {
      user.credits = USER_MAX_CREDITS;
      user.lastCreditDate = today;
      user.bonusClaimed = false;
    }
    if (user.credits <= 0) {
      return { allowed: false, remaining: 0, maxCredits: USER_MAX_CREDITS };
    }
    user.credits -= 1;
    db.users[userIndex] = user;
    writeLocalDB(db);
    return { allowed: true, remaining: user.credits, maxCredits: USER_MAX_CREDITS };
  }

  if (clientId) {
    if (getIsMongoConnected()) {
      let guest = await GuestUsage.findOne({ clientId });
      if (!guest) {
        guest = new GuestUsage({
          clientId,
          credits: GUEST_MAX_CREDITS,
          lastCreditDate: today
        });
      } else if (guest.lastCreditDate !== today) {
        guest.credits = GUEST_MAX_CREDITS;
        guest.lastCreditDate = today;
        guest.bonusClaimed = false;
      }

      if (guest.credits <= 0) {
        return { allowed: false, remaining: 0, maxCredits: GUEST_MAX_CREDITS };
      }
      guest.credits -= 1;
      await guest.save();
      return { allowed: true, remaining: guest.credits, maxCredits: GUEST_MAX_CREDITS };
    }

    const db = readLocalDB();
    let guest = db.guests.find(g => g.clientId === clientId);
    if (!guest) {
      guest = { clientId, credits: GUEST_MAX_CREDITS, lastCreditDate: today, bonusClaimed: false };
      db.guests.push(guest);
    } else if (guest.lastCreditDate !== today) {
      guest.credits = GUEST_MAX_CREDITS;
      guest.lastCreditDate = today;
      guest.bonusClaimed = false;
    }

    if (guest.credits <= 0) {
      return { allowed: false, remaining: 0, maxCredits: GUEST_MAX_CREDITS };
    }
    guest.credits -= 1;
    writeLocalDB(db);
    return { allowed: true, remaining: guest.credits, maxCredits: GUEST_MAX_CREDITS };
  }

  return { allowed: false, remaining: 0 };
}

/**
 * Claim Bonus (+3 credits for share)
 */
export async function claimBonus({ userId = null, clientId = null }) {
  if (userId) {
    if (getIsMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) return { success: false, error: 'User not found' };
      if (user.bonusClaimed) return { success: false, error: 'Bonus already claimed for today' };
      user.credits += BONUS_CREDITS_AMOUNT;
      user.bonusClaimed = true;
      await user.save();
      return { success: true, credits: user.credits, bonusClaimed: true };
    }

    const db = readLocalDB();
    const userIndex = db.users.findIndex(u => u.id === userId || u._id === userId);
    if (userIndex === -1) return { success: false, error: 'User not found' };
    const user = db.users[userIndex];
    if (user.bonusClaimed) return { success: false, error: 'Bonus already claimed for today' };
    user.credits += BONUS_CREDITS_AMOUNT;
    user.bonusClaimed = true;
    db.users[userIndex] = user;
    writeLocalDB(db);
    return { success: true, credits: user.credits, bonusClaimed: true };
  }

  if (clientId) {
    if (getIsMongoConnected()) {
      let guest = await GuestUsage.findOne({ clientId });
      if (!guest) return { success: false, error: 'Guest not found' };
      if (guest.bonusClaimed) return { success: false, error: 'Bonus already claimed for today' };
      guest.credits += BONUS_CREDITS_AMOUNT;
      guest.bonusClaimed = true;
      await guest.save();
      return { success: true, credits: guest.credits, bonusClaimed: true };
    }

    const db = readLocalDB();
    let guest = db.guests.find(g => g.clientId === clientId);
    if (!guest) return { success: false, error: 'Guest not found' };
    if (guest.bonusClaimed) return { success: false, error: 'Bonus already claimed for today' };
    guest.credits += BONUS_CREDITS_AMOUNT;
    guest.bonusClaimed = true;
    writeLocalDB(db);
    return { success: true, credits: guest.credits, bonusClaimed: true };
  }

  return { success: false, error: 'Invalid client' };
}

// -------------------------------------------------------------
// SAVED REPLIES & HISTORY OPERATIONS
// -------------------------------------------------------------

/**
 * Save a reply to MongoDB / Local DB
 */
export async function createSavedReply({
  userId = null,
  clientId = null,
  text,
  tag = 'Smart Reply',
  incomingMessage = '',
  tone = 'flirty',
  regionalVibe = 'all_india',
  language = 'hi_latn',
  personName = 'General'
}) {
  if (getIsMongoConnected()) {
    const saved = new SavedReply({
      userId,
      clientId: userId ? null : clientId,
      text: text.trim(),
      tag,
      incomingMessage: incomingMessage ? incomingMessage.trim() : '',
      tone,
      regionalVibe,
      language,
      personName
    });
    return await saved.save();
  }

  // Local DB
  const db = readLocalDB();
  if (!db.savedReplies) db.savedReplies = [];

  const newSaved = {
    id: 'saved_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    userId,
    clientId: userId ? null : clientId,
    text: text.trim(),
    tag,
    incomingMessage: incomingMessage ? incomingMessage.trim() : '',
    tone,
    regionalVibe,
    language,
    personName,
    createdAt: new Date().toISOString()
  };

  db.savedReplies.unshift(newSaved);
  writeLocalDB(db);
  return newSaved;
}

/**
 * Get all saved replies for current user or guest
 */
export async function getSavedReplies({ userId = null, clientId = null }) {
  if (getIsMongoConnected()) {
    const query = userId ? { userId } : { clientId };
    return await SavedReply.find(query).sort({ createdAt: -1 }).limit(100);
  }

  const db = readLocalDB();
  if (!db.savedReplies) db.savedReplies = [];

  if (userId) {
    return db.savedReplies.filter(r => r.userId === userId);
  }
  return db.savedReplies.filter(r => r.clientId === clientId);
}

/**
 * Delete a saved reply
 */
export async function deleteSavedReply({ id, userId = null, clientId = null }) {
  if (getIsMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const query = { _id: id };
    if (userId) query.userId = userId;
    else if (clientId) query.clientId = clientId;
    else return false;

    const result = await SavedReply.findOneAndDelete(query);
    return Boolean(result);
  }

  const db = readLocalDB();
  if (!db.savedReplies) return false;

  const initialLength = db.savedReplies.length;
  db.savedReplies = db.savedReplies.filter(r => {
    const matchId = (r.id === id || r._id === id);
    if (!matchId) return true;
    if (userId && r.userId !== userId) return true;
    if (clientId && r.clientId !== clientId) return true;
    return false;
  });

  writeLocalDB(db);
  return db.savedReplies.length < initialLength;
}

// -------------------------------------------------------------
// CONTACT / FEEDBACK MESSAGES
// -------------------------------------------------------------

export async function createContactMessage({ name, email = '', subject = 'Feedback / Feature Request', message, clientIp = '' }) {
  if (getIsMongoConnected()) {
    const doc = new ContactMessage({
      name: name.trim().slice(0, 80),
      email: email.trim().slice(0, 120),
      subject: subject.trim().slice(0, 100),
      message: message.trim().slice(0, 2000),
      clientIp
    });
    return await doc.save();
  }

  const db = readLocalDB();
  if (!db.contacts) db.contacts = [];
  const entry = {
    id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    name: name.trim().slice(0, 80),
    email: email.trim().slice(0, 120),
    subject: subject.trim().slice(0, 100),
    message: message.trim().slice(0, 2000),
    clientIp,
    createdAt: new Date().toISOString()
  };
  db.contacts.unshift(entry);
  writeLocalDB(db);
  return entry;
}

// -------------------------------------------------------------
// WORKSPACE / FULL CHAT THREADS DATABASE STORAGE
// -------------------------------------------------------------

export async function getWorkspaceState({ userId = null, clientId = null }) {
  if (getIsMongoConnected()) {
    const query = userId ? { userId } : clientId ? { clientId } : null;
    if (!query) return null;
    return await WorkspaceState.findOne(query).lean();
  }

  const db = readLocalDB();
  if (!db.workspaces) db.workspaces = [];
  if (userId) {
    return db.workspaces.find(w => w.userId === userId) || null;
  }
  if (clientId) {
    return db.workspaces.find(w => !w.userId && w.clientId === clientId) || null;
  }
  return null;
}

export async function saveWorkspacePartial({ userId = null, clientId = null, patch = {} }) {
  const cleanPatch = { ...patch, updatedAt: new Date().toISOString() };

  if (getIsMongoConnected()) {
    const query = userId ? { userId } : clientId ? { clientId } : null;
    if (!query) return null;
    return await WorkspaceState.findOneAndUpdate(
      query,
      {
        $set: {
          ...cleanPatch,
          userId: userId || null,
          clientId: userId ? null : clientId
        }
      },
      { upsert: true, new: true }
    ).lean();
  }

  const db = readLocalDB();
  if (!db.workspaces) db.workspaces = [];

  const idx = userId
    ? db.workspaces.findIndex(w => w.userId === userId)
    : db.workspaces.findIndex(w => !w.userId && w.clientId === clientId);

  if (idx >= 0) {
    db.workspaces[idx] = {
      ...db.workspaces[idx],
      ...cleanPatch
    };
    writeLocalDB(db);
    return db.workspaces[idx];
  }

  const created = {
    id: 'ws_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    userId: userId || null,
    clientId: userId ? null : clientId,
    activeChatId: 'chat_crush',
    chats: [],
    lastPsychologyState: null,
    lastOpenerState: null,
    ...cleanPatch
  };
  db.workspaces.unshift(created);
  writeLocalDB(db);
  return created;
}

export async function clearWorkspaceState({ userId = null, clientId = null }) {
  if (getIsMongoConnected()) {
    const query = userId ? { userId } : clientId ? { clientId } : null;
    if (!query) return false;
    await WorkspaceState.deleteMany(query);
    return true;
  }

  const db = readLocalDB();
  if (!db.workspaces) return true;
  db.workspaces = db.workspaces.filter(w => {
    if (userId) return w.userId !== userId;
    if (clientId) return !(!w.userId && w.clientId === clientId);
    return true;
  });
  writeLocalDB(db);
  return true;
}

