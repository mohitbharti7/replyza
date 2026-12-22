import { Router } from 'express';
import { createContactMessage } from '../services/storageService.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { getClientIp } from '../middleware/authMiddleware.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * Stores user feedback / contact form submissions in MongoDB or local DB.
 */
router.post('/', authLimiter, async (req, res) => {
  try {
    const { name, email = '', subject = 'Feedback / Feature Request', message } = req.body || {};

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({ success: false, error: 'Please enter a valid name (max 80 chars).' });
    }

    if (typeof message !== 'string' || !message.trim() || message.trim().length < 3 || message.trim().length > 2000) {
      return res.status(400).json({ success: false, error: 'Message must be between 3 and 2000 characters.' });
    }

    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    if (cleanEmail && (cleanEmail.length > 120 || !EMAIL_REGEX.test(cleanEmail))) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    const cleanSubject = typeof subject === 'string' && subject.trim()
      ? subject.trim().slice(0, 100)
      : 'Feedback / Feature Request';

    const saved = await createContactMessage({
      name: name.trim(),
      email: cleanEmail,
      subject: cleanSubject,
      message: message.trim(),
      clientIp: getClientIp(req)
    });

    return res.status(201).json({
      success: true,
      message: 'Feedback received! Thank you for reaching out.',
      data: {
        id: saved.id || saved._id
      }
    });
  } catch (error) {
    console.error('Error in /api/contact:', error);
    return res.status(500).json({ success: false, error: 'Could not submit your message right now.' });
  }
});

export default router;
