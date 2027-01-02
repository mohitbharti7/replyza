import { Router } from 'express';
import {
  generateRepliesWithGemini,
  generateRepliesFromScreenshot,
  explainIncomingMessage,
  tweakReplyWithGemini,
  analyzeChatPsychologyWithGemini
} from '../services/geminiService.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { consumeCredit } from '../services/storageService.js';
import { aiGenerationLimiter, dailyIpAiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const ALLOWED_TWEAK_TYPES = new Set(['shorter', 'spicier', 'polite', 'desi']);
const ALLOWED_RELATIONSHIPS = new Set(['crush', 'friend', 'work', 'ex', 'family']);
const ALLOWED_PSYCH_TONES = new Set(['auto', 'feeling', 'logic', 'funny', 'roast', 'professional', 'flirty', 'friendly']);
const ALLOWED_USER_FEELINGS = new Set(['confused', 'hurt', 'nervous', 'awkward', 'crush', 'excited', 'boundary', 'confident', 'chill']);
const safeStr = (v, fallback = '', maxLen = 40) =>
  typeof v === 'string' ? v.trim().slice(0, maxLen) : fallback;

/**
 * POST /api/replies/generate
 * Generates 3 smart replies based on incoming message, user intent, tone, regional vibe, language, and texting style.
 * Always checks & deducts 1 credit per generation request.
 */
router.post('/generate', aiGenerationLimiter, optionalAuth, dailyIpAiLimiter, async (req, res) => {
  try {
    const {
      incomingMessage,
      userIntent = '',
      conversationHistory = [],
      tone = 'flirty',
      regionalVibe = 'delhi',
      language = 'hi_latn',
      textStyle = 'natural_slang',
      userFeeling = 'chill'
    } = req.body || {};

    if (typeof incomingMessage !== 'string' || !incomingMessage.trim()) {
      return res.status(400).json({
        success: false,
        error: 'incomingMessage is required and cannot be empty.'
      });
    }

    if (incomingMessage.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        error: 'incomingMessage is too long (max 3000 characters).'
      });
    }

    if (userIntent && (typeof userIntent !== 'string' || userIntent.length > 1000)) {
      return res.status(400).json({
        success: false,
        error: 'userIntent must be text up to 1000 characters.'
      });
    }

    const sanitizedHistory = Array.isArray(conversationHistory)
      ? conversationHistory
          .slice(-10)
          .filter(m => m && typeof m.text === 'string' && m.text.trim())
          .map(m => ({
            sender: m.sender === 'you' ? 'you' : 'them',
            text: m.text.trim().slice(0, 1000)
          }))
      : [];

    // Always consume 1 credit (never allow client skipCredit bypass)
    const creditResult = await consumeCredit({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!creditResult.allowed) {
      return res.status(403).json({
        success: false,
        limitReached: true,
        error: 'Daily generation limit reached! Please sign in or claim bonus credits.',
        data: {
          remaining: 0,
          maxCredits: creditResult.maxCredits
        }
      });
    }

    const cleanTone = safeStr(tone, 'flirty', 25);
    const cleanVibe = safeStr(regionalVibe, 'delhi', 30);
    const cleanLang = safeStr(language, 'hi_latn', 20);
    const cleanStyle = safeStr(textStyle, 'natural_slang', 30);
    const cleanFeeling = typeof userFeeling === 'string' && ALLOWED_USER_FEELINGS.has(userFeeling) ? userFeeling : 'chill';

    const { replies, psychologyInsight } = await generateRepliesWithGemini({
      incomingMessage: incomingMessage.trim(),
      userIntent: typeof userIntent === 'string' ? userIntent.trim() : '',
      conversationHistory: sanitizedHistory,
      tone: cleanTone,
      regionalVibe: cleanVibe,
      language: cleanLang,
      textStyle: cleanStyle,
      userFeeling: cleanFeeling
    });

    return res.json({
      success: true,
      data: {
        replies,
        psychologyInsight: psychologyInsight || null,
        credits: {
          remaining: creditResult.remaining,
          maxCredits: creditResult.maxCredits
        },
        meta: {
          tone: cleanTone,
          regionalVibe: cleanVibe,
          language: cleanLang,
          textStyle: cleanStyle,
          isLiveAi: replies.some(r => r.isAiGenerated)
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/replies/generate:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate replies. Please try again.'
    });
  }
});

/**
 * POST /api/replies/generate-from-screenshot
 * Reads a chat screenshot directly, detects the incoming message, and drafts 3 customized replies.
 */
router.post('/generate-from-screenshot', aiGenerationLimiter, optionalAuth, dailyIpAiLimiter, async (req, res) => {
  try {
    const {
      imageBase64,
      mimeType = 'image/png',
      userIntent = '',
      tone = 'flirty',
      regionalVibe = 'delhi',
      language = 'hi_latn',
      textStyle = 'natural_slang',
      userFeeling = 'chill'
    } = req.body || {};

    if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
      return res.status(400).json({
        success: false,
        error: 'imageBase64 is required.'
      });
    }

    if (imageBase64.length > 10_000_000) {
      return res.status(400).json({
        success: false,
        error: 'Screenshot image is too large (max ~7MB).'
      });
    }

    const cleanMime = typeof mimeType === 'string' && ALLOWED_IMAGE_MIMES.has(mimeType.toLowerCase())
      ? mimeType.toLowerCase()
      : 'image/png';

    if (userIntent && (typeof userIntent !== 'string' || userIntent.length > 1000)) {
      return res.status(400).json({
        success: false,
        error: 'userIntent must be text up to 1000 characters.'
      });
    }

    // Always consume 1 credit
    const creditResult = await consumeCredit({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!creditResult.allowed) {
      return res.status(403).json({
        success: false,
        limitReached: true,
        error: 'Daily generation limit reached! Please sign in or claim bonus credits.',
        data: {
          remaining: 0,
          maxCredits: creditResult.maxCredits
        }
      });
    }

    const cleanTone = safeStr(tone, 'flirty', 25);
    const cleanVibe = safeStr(regionalVibe, 'delhi', 30);
    const cleanLang = safeStr(language, 'hi_latn', 20);
    const cleanStyle = safeStr(textStyle, 'natural_slang', 30);
    const cleanFeeling = typeof userFeeling === 'string' && ALLOWED_USER_FEELINGS.has(userFeeling) ? userFeeling : 'chill';

    const result = await generateRepliesFromScreenshot({
      imageBase64: imageBase64.trim(),
      mimeType: cleanMime,
      userIntent: typeof userIntent === 'string' ? userIntent.trim() : '',
      tone: cleanTone,
      regionalVibe: cleanVibe,
      language: cleanLang,
      textStyle: cleanStyle,
      userFeeling: cleanFeeling
    });

    return res.json({
      success: true,
      data: {
        ...result,
        credits: {
          remaining: creditResult.remaining,
          maxCredits: creditResult.maxCredits
        },
        meta: {
          tone: cleanTone,
          regionalVibe: cleanVibe,
          language: cleanLang,
          textStyle: cleanStyle,
          isLiveAi: result.isAiGenerated
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/replies/generate-from-screenshot:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to analyze screenshot. Please try again or type the text directly.'
    });
  }
});

/**
 * POST /api/replies/explain
 * Decodes and explains an incoming English/Hinglish message in simple conversational Hindi/Hinglish
 */
router.post('/explain', aiGenerationLimiter, optionalAuth, dailyIpAiLimiter, async (req, res) => {
  try {
    const { incomingMessage, tone = 'professional' } = req.body || {};

    if (typeof incomingMessage !== 'string' || !incomingMessage.trim()) {
      return res.status(400).json({
        success: false,
        error: 'incomingMessage is required.'
      });
    }

    if (incomingMessage.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        error: 'incomingMessage is too long (max 3000 characters).'
      });
    }

    const explanation = await explainIncomingMessage({
      incomingMessage: incomingMessage.trim(),
      tone: safeStr(tone, 'professional', 25)
    });

    return res.json({
      success: true,
      data: explanation
    });
  } catch (error) {
    console.error('Error in /api/replies/explain:', error);
    return res.status(500).json({
      success: false,
      error: 'Could not decode message right now.'
    });
  }
});

/**
 * POST /api/replies/tweak
 * 1-Tap tweaks a single reply (shorter, spicier, polite, desi) without full regeneration.
 */
router.post('/tweak', aiGenerationLimiter, optionalAuth, dailyIpAiLimiter, async (req, res) => {
  try {
    const {
      originalReply,
      tweakType = 'shorter',
      incomingMessage = '',
      tone = 'friendly',
      regionalVibe = 'delhi',
      language = 'hi_latn',
      textStyle = 'natural_slang'
    } = req.body || {};

    if (typeof originalReply !== 'string' || !originalReply.trim() || originalReply.trim().length > 1500) {
      return res.status(400).json({
        success: false,
        error: 'Valid originalReply (max 1500 chars) is required.'
      });
    }

    const cleanTweak = typeof tweakType === 'string' && ALLOWED_TWEAK_TYPES.has(tweakType)
      ? tweakType
      : 'shorter';

    const tweaked = await tweakReplyWithGemini({
      originalReply: originalReply.trim(),
      tweakType: cleanTweak,
      incomingMessage: typeof incomingMessage === 'string' ? incomingMessage.trim().slice(0, 2000) : '',
      tone: safeStr(tone, 'friendly', 25),
      regionalVibe: safeStr(regionalVibe, 'delhi', 30),
      language: safeStr(language, 'hi_latn', 20),
      textStyle: safeStr(textStyle, 'natural_slang', 30)
    });

    return res.json({
      success: true,
      data: tweaked
    });
  } catch (error) {
    console.error('Error in /api/replies/tweak:', error);
    return res.status(500).json({
      success: false,
      error: 'Could not tweak reply right now.'
    });
  }
});

/**
 * POST /api/replies/psychology
 * Analyzes the other person's mindset, hidden intent, scores, flags, and best psychological move.
 */
router.post('/psychology', aiGenerationLimiter, optionalAuth, dailyIpAiLimiter, async (req, res) => {
  try {
    const {
      messagesText = '',
      imageBase64 = '',
      mimeType = 'image/png',
      relationship = 'crush',
      language = 'hi_latn',
      replyTone = 'auto',
      userIntent = '',
      userFeeling = 'confused'
    } = req.body || {};

    const hasText = typeof messagesText === 'string' && messagesText.trim().length > 0;
    const hasImage = typeof imageBase64 === 'string' && imageBase64.trim().length > 0;

    if (!hasText && !hasImage) {
      return res.status(400).json({
        success: false,
        error: 'Please paste their messages or upload a chat screenshot.'
      });
    }

    if (hasText && messagesText.trim().length > 3500) {
      return res.status(400).json({
        success: false,
        error: 'messagesText is too long (max 3500 characters).'
      });
    }

    if (hasImage && imageBase64.length > 10_000_000) {
      return res.status(400).json({
        success: false,
        error: 'Screenshot image is too large (max ~7MB).'
      });
    }

    const creditResult = await consumeCredit({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!creditResult.allowed) {
      return res.status(403).json({
        success: false,
        limitReached: true,
        error: 'Daily generation limit reached! Please sign in or claim bonus credits.',
        data: {
          remaining: 0,
          maxCredits: creditResult.maxCredits
        }
      });
    }

    const cleanRel = typeof relationship === 'string' && ALLOWED_RELATIONSHIPS.has(relationship)
      ? relationship
      : 'crush';
    const cleanTone = typeof replyTone === 'string' && ALLOWED_PSYCH_TONES.has(replyTone)
      ? replyTone
      : 'auto';
    const cleanFeeling = typeof userFeeling === 'string' && ALLOWED_USER_FEELINGS.has(userFeeling)
      ? userFeeling
      : 'confused';
    const cleanIntent = typeof userIntent === 'string' ? userIntent.trim().slice(0, 1000) : '';
    const cleanLang = safeStr(language, 'hi_latn', 20);
    const cleanMime = typeof mimeType === 'string' && ALLOWED_IMAGE_MIMES.has(mimeType.toLowerCase())
      ? mimeType.toLowerCase()
      : 'image/png';

    const report = await analyzeChatPsychologyWithGemini({
      messagesText: hasText ? messagesText.trim() : '',
      imageBase64: hasImage ? imageBase64.trim() : '',
      mimeType: cleanMime,
      relationship: cleanRel,
      language: cleanLang,
      replyTone: cleanTone,
      userIntent: cleanIntent,
      userFeeling: cleanFeeling
    });

    return res.json({
      success: true,
      data: {
        ...report,
        credits: {
          remaining: creditResult.remaining,
          maxCredits: creditResult.maxCredits
        }
      }
    });
  } catch (error) {
    console.error('Error in /api/replies/psychology:', error);
    return res.status(500).json({
      success: false,
      error: 'Could not analyze psychology right now.'
    });
  }
});

export default router;
