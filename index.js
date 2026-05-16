// CareBridge - Main Application Entry Point
// Creator: Raphael Tomas Malikian
// Email: rtmalikian@gmail.com
// Created using Qwen Code in Microsoft Visual Studio Code

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config.json');
const { connectDB } = require('./src/utils/database');

if (process.env.NODE_ENV === 'production') {
  const requiredSecrets = ['GOOGLE_API_KEY', 'MONGODB_URI', 'JWT_SECRET'];
  const missing = requiredSecrets.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing required production secrets: ${missing.join(', ')}`);
  }
}


// Initialize Express app
const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: config.security.corsOrigins,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve frontend
app.use('/', require('./src/api'));

// API Routes
app.use('/api/auth', require('./src/api/auth'));
app.use('/api/users', require('./src/api/users'));
app.use('/api/families', require('./src/api/families'));
app.use('/api/health', require('./src/api/health'));
app.use('/api/cultural', require('./src/api/cultural'));
app.use('/api/consent', require('./src/api/consent'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'CareBridge API',
    version: config.app.version,
    healthcareFeatures: config.healthcare,
    timestamp: new Date().toISOString()
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.status(200).json({
    status: 'Operational',
    service: 'CareBridge Multigenerational Family Health Chatbot',
    version: config.app.version,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CareBridge - Multigenerational Family Health Chatbot API',
    version: config.app.version,
    documentation: '/docs',
    health: '/health'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

// Start server
const PORT = config.app.port || process.env.PORT || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`CareBridge server running on port ${PORT}`);
  console.log(`Environment: ${config.app.environment}`);
  console.log(`Healthcare features enabled: ${config.healthcare.culturalSensitivity}`);
  console.log(`Base URL: ${config.app.baseUrl}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app;