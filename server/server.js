import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables directly from server/.env (and fallback to root .env if present)
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

import { connectDB, getIsMongoConnected } from './config/db.js';
import replyRoutes from './routes/replyRoutes.js';
import authRoutes from './routes/authRoutes.js';
import creditRoutes from './routes/creditRoutes.js';
import savedReplyRoutes from './routes/savedReplyRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';
import { globalApiLimiter } from './middleware/rateLimiter.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Security: Enable trust proxy (essential for accurate client IPs behind Vercel/Render/Railway proxies)
app.set('trust proxy', 1);

// Security: Hide framework fingerprint
app.disable('x-powered-by');

// Connect to Database (MongoDB Atlas with automatic local fallback)
connectDB();

// Security: Harden HTTP Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Strict CORS configuration (comma-separated CLIENT_URL allowlist; dev allows localhost)
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (same-origin server health checks / curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== 'production') {
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
    }
    return callback(new Error('CORS origin not allowed'));
  },
  credentials: true
}));

// Keep global JSON limit tight (1MB) and allow 12MB only for screenshot vision uploads
app.use('/api/replies/generate-from-screenshot', express.json({ limit: '12mb' }));
app.use('/api/replies/psychology', express.json({ limit: '12mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Apply Global Rate Limiting across all API routes
app.use('/api', globalApiLimiter);

// Request logging for development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  const hasApiKey = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY.trim() !== '' &&
    process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  );

  res.json({
    status: 'ok',
    service: 'Replyza API Server',
    geminiConfigured: hasApiKey,
    databaseMode: getIsMongoConnected() ? 'MongoDB Atlas (Cloud)' : 'Local Embedded Storage',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/replies', replyRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/saved-replies', savedReplyRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/workspace', workspaceRoutes);

// Serve built frontend in production (or redirect root '/' to Vite dev URL locally)
const distDir = path.join(__dirname, '../dist');
const distIndex = path.join(distDir, 'index.html');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distIndex)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.sendFile(distIndex);
  });
} else {
  app.get('/', (req, res) => {
    const devClientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    return res.redirect(devClientUrl);
  });
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.url}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error occurred.'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 Replyza Backend Server is running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`✨ AI Reply API: http://localhost:${PORT}/api/replies/generate`);
  console.log(`🔐 Auth API:     http://localhost:${PORT}/api/auth`);
  console.log(`💳 Credits API:  http://localhost:${PORT}/api/credits/status`);
  console.log(`===============================================`);
});
