import { Router } from 'express';
import {
  getUserCredits,
  getGuestCredits,
  consumeCredit,
  claimBonus
} from '../services/storageService.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { bonusClaimLimiter } from '../middleware/rateLimiter.js';

const router = Router();

function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = midnight - now;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

/**
 * GET /api/credits/status
 */
router.get('/status', optionalAuth, async (req, res) => {
  try {
    let creditInfo;
    if (req.user?.id) {
      creditInfo = await getUserCredits(req.user.id);
    } else {
      creditInfo = await getGuestCredits(req.clientId);
    }

    return res.json({
      success: true,
      data: {
        ...creditInfo,
        timeUntilMidnight: getTimeUntilMidnight()
      }
    });
  } catch (error) {
    console.error('Error in /api/credits/status:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve credit status.' });
  }
});

/**
 * POST /api/credits/consume
 */
router.post('/consume', optionalAuth, async (req, res) => {
  try {
    const result = await consumeCredit({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!result.allowed) {
      return res.status(403).json({
        success: false,
        error: 'Daily generation limit reached!',
        data: {
          remaining: 0,
          maxCredits: result.maxCredits,
          timeUntilMidnight: getTimeUntilMidnight()
        }
      });
    }

    return res.json({
      success: true,
      data: {
        remaining: result.remaining,
        maxCredits: result.maxCredits,
        timeUntilMidnight: getTimeUntilMidnight()
      }
    });
  } catch (error) {
    console.error('Error in /api/credits/consume:', error);
    return res.status(500).json({ success: false, error: 'Failed to consume credit.' });
  }
});

/**
 * POST /api/credits/claim-bonus
 */
router.post('/claim-bonus', bonusClaimLimiter, optionalAuth, async (req, res) => {
  try {
    const result = await claimBonus({
      userId: req.user?.id,
      clientId: req.user ? null : req.clientId
    });

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    return res.json({
      success: true,
      message: 'Bonus credits claimed successfully! (+3 Credits)',
      data: {
        credits: result.credits,
        bonusClaimed: true
      }
    });
  } catch (error) {
    console.error('Error in /api/credits/claim-bonus:', error);
    return res.status(500).json({ success: false, error: 'Failed to claim bonus.' });
  }
});

export default router;

