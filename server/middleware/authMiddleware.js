import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Never fall back to a predictable static secret!
let cachedDevSecret = null;
function getJwtSecret() {
  const envSecret = (process.env.JWT_SECRET || '').trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET env var must be set (min 16 chars) in production.');
  }

  if (!cachedDevSecret) {
    cachedDevSecret = crypto.randomBytes(32).toString('hex');
    console.warn('⚠️ [Auth Security] JWT_SECRET missing or too short — using ephemeral random dev secret.');
  }
  return cachedDevSecret;
}

const VALID_CLIENT_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : req.socket?.remoteAddress || '';
  return rawIp || 'unknown_ip';
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      req.user = decoded;
    } catch {
      req.user = null;
    }
  } else {
    req.user = null;
  }

  const ip = getClientIp(req);
  const rawClientId = typeof req.headers['x-client-id'] === 'string' ? req.headers['x-client-id'].trim() : '';
  const safeClientId = VALID_CLIENT_ID_RE.test(rawClientId) ? rawClientId : '';

  req.clientIp = ip;
  // Bind guest tracking to validated clientId + IP prefix so clearing headers alone won't forge someone else's bucket
  req.clientId = safeClientId ? `${safeClientId}_${crypto.createHash('sha256').update(ip).digest('hex').slice(0, 8)}` : `ip_${crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16)}`;

  next();
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Authentication required. Please login.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired token. Please login again.' });
  }
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' });
}
