import { Router } from 'express';
import { getWorkspaceState, saveWorkspacePartial, clearWorkspaceState } from '../services/storageService.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

const safeStr = (val, fallback = '', maxLen = 200) =>
  typeof val === 'string' ? val.slice(0, maxLen) : fallback;

function sanitizeChats(chats) {
  if (!Array.isArray(chats)) return [];
  return chats
    .slice(0, 20)
    .filter(c => c && typeof c.id === 'string')
    .map(c => ({
      id: safeStr(c.id, 'chat_1', 64),
      name: safeStr(c.name, 'Chat', 80),
      personaTag: safeStr(c.personaTag, 'Personal', 50),
      tone: safeStr(c.tone, 'flirty', 30),
      regionalVibe: safeStr(c.regionalVibe, 'delhi', 30),
      language: safeStr(c.language, 'hi_latn', 20),
      textStyle: safeStr(c.textStyle, 'natural_slang', 30),
      receivedMessage: safeStr(c.receivedMessage, '', 3500),
      userIntent: safeStr(c.userIntent, '', 1200),
      inputMode: c.inputMode === 'screenshot' ? 'screenshot' : 'text',
      detectedContext: c.detectedContext && typeof c.detectedContext === 'object'
        ? {
            sender: safeStr(c.detectedContext.sender, 'Them', 80),
            message: safeStr(c.detectedContext.message, '', 2000),
            summary: safeStr(c.detectedContext.summary, '', 500)
          }
        : null,
      conversationHistory: Array.isArray(c.conversationHistory)
        ? c.conversationHistory.slice(-50).map(m => ({
            sender: m?.sender === 'you' ? 'you' : 'them',
            text: safeStr(m?.text, '', 2000)
          }))
        : [],
      selectedSentReply: safeStr(c.selectedSentReply, '', 2000),
      isContinuingChat: Boolean(c.isContinuingChat),
      nextIncomingMessage: safeStr(c.nextIncomingMessage, '', 3500),
      nextUserIntent: safeStr(c.nextUserIntent, '', 1200),
      smartReplies: Array.isArray(c.smartReplies)
        ? c.smartReplies.slice(0, 5).map(r => ({
            text: safeStr(r?.text, '', 2000),
            tag: safeStr(r?.tag, '', 80),
            meaning: safeStr(r?.meaning, '', 500),
            isBestPick: Boolean(r?.isBestPick),
            isAiGenerated: Boolean(r?.isAiGenerated)
          }))
        : [],
      psychologyInsight: c.psychologyInsight && typeof c.psychologyInsight === 'object'
        ? {
            moodTag: safeStr(c.psychologyInsight.moodTag, '', 80),
            interestScore: Number.isFinite(Number(c.psychologyInsight.interestScore))
              ? Math.max(0, Math.min(100, Math.round(Number(c.psychologyInsight.interestScore))))
              : null,
            effortBalance: safeStr(c.psychologyInsight.effortBalance, '', 80),
            signalFlag: safeStr(c.psychologyInsight.signalFlag, '', 220),
            whatTheyThink: safeStr(c.psychologyInsight.whatTheyThink, '', 500),
            feelingNote: safeStr(c.psychologyInsight.feelingNote, '', 500),
            suggestedMove: safeStr(c.psychologyInsight.suggestedMove, '', 400),
            whatToSayNext: Array.isArray(c.psychologyInsight.whatToSayNext)
              ? c.psychologyInsight.whatToSayNext.slice(0, 3).map(s => safeStr(s, '', 160))
              : [],
            bestPickIndex: Number.isInteger(c.psychologyInsight.bestPickIndex) ? c.psychologyInsight.bestPickIndex : 0
          }
        : null,
      hasGenerated: Boolean(c.hasGenerated)
    }));
}

/**
 * GET /api/workspace
 * Loads all chats, active tab, Mind Reader state, and Opener state from the database.
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const ws = await getWorkspaceState({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    return res.json({
      success: true,
      data: ws
        ? {
            activeChatId: ws.activeChatId || 'chat_crush',
            chats: Array.isArray(ws.chats) ? ws.chats : [],
            lastPsychologyState: ws.lastPsychologyState || null,
            lastOpenerState: ws.lastOpenerState || null
          }
        : {
            activeChatId: 'chat_crush',
            chats: [],
            lastPsychologyState: null,
            lastOpenerState: null
          }
    });
  } catch (error) {
    console.error('Error fetching workspace:', error);
    return res.status(500).json({ success: false, error: 'Failed to load workspace from database.' });
  }
});

/**
 * PUT /api/workspace/chats
 * Saves all chat tabs, conversation histories, drafts, and replies directly to the database.
 */
router.put('/chats', optionalAuth, async (req, res) => {
  try {
    const { activeChatId, chats } = req.body || {};
    const sanitizedChats = sanitizeChats(chats);

    const saved = await saveWorkspacePartial({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId,
      patch: {
        activeChatId: safeStr(activeChatId, sanitizedChats[0]?.id || 'chat_crush', 64),
        chats: sanitizedChats
      }
    });

    return res.json({
      success: true,
      data: {
        activeChatId: saved?.activeChatId,
        chatsCount: saved?.chats?.length || 0
      }
    });
  } catch (error) {
    console.error('Error saving chats to database:', error);
    return res.status(500).json({ success: false, error: 'Failed to save chats.' });
  }
});

/**
 * PUT /api/workspace/psychology
 * Saves Mind Reader latest scan & input to the database.
 */
router.put('/psychology', optionalAuth, async (req, res) => {
  try {
    const { relationship, messagesText, language, replyTone, userIntent, userFeeling, report } = req.body || {};
    await saveWorkspacePartial({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId,
      patch: {
        lastPsychologyState: {
          relationship: safeStr(relationship, 'crush', 30),
          messagesText: safeStr(messagesText, '', 3500),
          language: safeStr(language, 'hi_latn', 20),
          replyTone: safeStr(replyTone, 'auto', 30),
          userIntent: safeStr(userIntent, '', 1000),
          userFeeling: safeStr(userFeeling, 'confused', 30),
          report: report && typeof report === 'object' ? report : null,
          updatedAt: new Date().toISOString()
        }
      }
    });
    return res.json({ success: true });
  } catch (error) {
    console.error('Error saving psychology state:', error);
    return res.status(500).json({ success: false, error: 'Failed to save psychology state.' });
  }
});

/**
 * PUT /api/workspace/opener
 * Saves Pehla DM / Story Opener latest state to the database.
 */
router.put('/opener', optionalAuth, async (req, res) => {
  try {
    const { categoryId, tone, language, regionalVibe, contextInput, openers } = req.body || {};
    await saveWorkspacePartial({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId,
      patch: {
        lastOpenerState: {
          categoryId: safeStr(categoryId, 'insta_story', 30),
          tone: safeStr(tone, 'flirty', 30),
          language: safeStr(language, 'hi_latn', 20),
          regionalVibe: safeStr(regionalVibe, 'delhi', 30),
          contextInput: safeStr(contextInput, '', 1500),
          openers: Array.isArray(openers) ? openers.slice(0, 5) : [],
          updatedAt: new Date().toISOString()
        }
      }
    });
    return res.json({ success: true });
  } catch (error) {
    console.error('Error saving opener state:', error);
    return res.status(500).json({ success: false, error: 'Failed to save opener state.' });
  }
});

/**
 * DELETE /api/workspace
 * Permanently clears all saved chat tabs, conversation history, Mind Reader, and Opener state for this user/guest.
 */
router.delete('/', optionalAuth, async (req, res) => {
  try {
    await clearWorkspaceState({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });
    return res.json({ success: true, message: 'Workspace history cleared from database.' });
  } catch (error) {
    console.error('Error clearing workspace state:', error);
    return res.status(500).json({ success: false, error: 'Failed to clear workspace history.' });
  }
});

export default router;
