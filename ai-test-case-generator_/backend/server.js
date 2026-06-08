const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const generateRoutes = require('./routes/generate');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Security
app.use(helmet());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '50kb' }));

// Rate limiting — generous for dev, tighten for prod
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment.' }
});
app.use('/api/', limiter);

// Routes
app.use('/api/generate', generateRoutes);

// Health check
app.get('/health', (req, res) => res.json({
  status: 'ok',
  version: '2.0.0',
  timestamp: new Date().toISOString(),
  ai: 'Groq — llama-3.3-70b-versatile'
}));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🧪 AI Test Case Generator v2.0`);
  console.log(`🚀 Backend running → http://localhost:${PORT}`);
  console.log(`🤖 AI: Groq llama-3.3-70b-versatile`);
  console.log(`📋 API: POST http://localhost:${PORT}/api/generate\n`);
});

module.exports = app;
