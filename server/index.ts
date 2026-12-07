import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import panchayatRoutes from './routes/panchayat.js';
import citizenRoutes from './routes/citizen.js';
import { loadDatabase } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for Render, Vercel deployments, and local dev
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
}));
app.options('*', cors());

// Parse JSON and form bodies
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Initialize and seed database
try {
  loadDatabase();
  console.log('[Server] Database initialized successfully.');
} catch (error) {
  console.error('[Server] Failed to initialize database:', error);
}

// API Health Check (supports GET & HEAD for UptimeRobot)
app.head('/api/health', (_req, res) => {
  res.status(200).end();
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    service: 'GramEase Full-Stack Backend',
    url: 'https://gramease.site',
    apiUrl: 'https://gramease.onrender.com',
    environment: process.env.NODE_ENV || 'development',
    renderCompatible: true
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/panchayat', panchayatRoutes);
app.use('/api/citizen', citizenRoutes);

// Catch-all for unknown /api/* routes so they always return JSON (never HTML)
app.all('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve frontend in production or when dist folder exists
const distPath = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  console.log(`[Server] Serving production frontend build from: ${distPath}`);
  app.use(express.static(distPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.log('[Server] Running in API mode (dist folder not found yet; run `npm run build` for full static bundle).');
  app.get('/', (_req, res) => {
    res.send(`
      <html>
        <head><title>GramEase API</title></head>
        <body style="font-family: system-ui, sans-serif; padding: 40px; background: #0f172a; color: #f8fafc;">
          <h1>🚀 GramEase Backend API is Online</h1>
          <p>Render-compatible full-stack backend is active on port <code>${PORT}</code>.</p>
          <ul>
            <li><a style="color: #38bdf8" href="/api/health">Health Check</a></li>
            <li><a style="color: #38bdf8" href="/api/auth/panchayats">Public Panchayats API</a></li>
          </ul>
        </body>
      </html>
    `);
  });
}

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred.',
    error: process.env.NODE_ENV === 'production' ? undefined : err.message
  });
});

app.listen(Number(PORT), '0.0.0.0', 2048, () => {
  console.log(`===================================================`);
  console.log(`🚀 GramEase Backend running on port ${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`✨ Default Logins:`);
  console.log(`   - Admin:     admin@gramease.gov.in / admin123`);
  console.log(`   - Panchayat: panchayat1@gramease.gov.in / panchayat123`);
  console.log(`   - Citizen:   rahul@gmail.com / citizen123`);
  console.log(`===================================================`);
});

export default app;
