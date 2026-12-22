import { Router } from 'express';
import {
  createSavedReply,
  getSavedReplies,
  deleteSavedReply
} from '../services/storageService.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

/**
 * GET /api/saved-replies
 * Get all saved replies for current logged-in user or guest
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const replies = await getSavedReplies({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    return res.json({
      success: true,
      data: replies
    });
  } catch (error) {
    console.error('Error fetching saved replies:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch saved replies.' });
  }
});

/**
 * POST /api/saved-replies
 * Save a new reply
 */
router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      text,
      tag = 'Smart Reply',
      incomingMessage = '',
      tone = 'flirty',
      regionalVibe = 'all_india',
      language = 'hi_latn',
      personName = 'General'
    } = req.body || {};

    if (typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
      return res.status(400).json({ success: false, error: 'Valid reply text (max 2000 chars) is required.' });
    }

    const safeStr = (val, fallback, maxLen) =>
      typeof val === 'string' ? val.trim().slice(0, maxLen) : fallback;

    const saved = await createSavedReply({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId,
      text: text.trim().slice(0, 2000),
      tag: safeStr(tag, 'Smart Reply', 80),
      incomingMessage: safeStr(incomingMessage, '', 2000),
      tone: safeStr(tone, 'flirty', 30),
      regionalVibe: safeStr(regionalVibe, 'all_india', 40),
      language: safeStr(language, 'hi_latn', 20),
      personName: safeStr(personName, 'General', 80)
    });

    return res.status(201).json({
      success: true,
      message: 'Reply saved to history!',
      data: saved
    });
  } catch (error) {
    console.error('Error saving reply:', error);
    return res.status(500).json({ success: false, error: 'Failed to save reply.' });
  }
});

/**
 * DELETE /api/saved-replies/:id
 * Delete a saved reply
 */
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
      return res.status(400).json({ success: false, error: 'Invalid reply ID.' });
    }
    const deleted = await deleteSavedReply({
      id,
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Saved reply not found.' });
    }

    return res.json({
      success: true,
      message: 'Saved reply removed.'
    });
  } catch (error) {
    console.error('Error deleting saved reply:', error);
    return res.status(500).json({ success: false, error: 'Failed to delete saved reply.' });
  }
});

export default router;

