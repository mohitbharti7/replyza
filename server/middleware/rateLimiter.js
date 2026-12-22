import rateLimit from 'express-rate-limit';

/**
 * 1. Global API Limiter
 * Guards all /api/* routes against aggressive crawling and DDoS spikes.
 * Limit: 300 requests per 15 minutes per IP.
 */
export const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP. Please slow down and try again later.'
  },
  handler: (req, res, next, options) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'Too many requests. Please wait a few minutes before trying again.'
    });
  }
});

/**
 * 2. AI Generation Limiter
 * Protects Gemini API quota & prevents scraping or spam generations.
 * Limit: 20 requests per 1 minute per IP.
 */
export const aiGenerationLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'You are generating replies too quickly! Please wait 60 seconds before trying again.'
    });
  }
});

/**
 * 2b. Daily Per-IP AI Abuse Guard
 * Stops a single IP from bypassing guest credit limits by spoofing x-client-id headers.
 * Limit: 160 AI calls per 24 hours per IP (still generous for normal users, blocks bots).
 */
export const dailyIpAiLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 160,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => Boolean(req.user?.id), // Authenticated users are governed by per-account DB credits
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'Daily guest AI limit reached for this network. Please log in to continue!'
    });
  }
});

/**
 * 3. Auth Endpoints Limiter (Login & Register)
 * Guards against brute-force attacks and credential stuffing.
 * Limit: 10 attempts per 15 minutes per IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'Too many login or registration attempts. Please try again after 15 minutes.'
    });
  }
});

/**
 * 4. Sensitive Account Actions Limiter (Change Password / Delete Account)
 * Limit: 6 attempts per 15 minutes per IP.
 */
export const sensitiveActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'Too many password or account modification attempts. Please try again after 15 minutes.'
    });
  }
});

/**
 * 5. Bonus Claim Limiter
 * Protects credit bonus abuse.
 * Limit: 10 attempts per hour per IP.
 */
export const bonusClaimLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      rateLimited: true,
      error: 'Too many bonus claim attempts. Please try again later.'
    });
  }
});
