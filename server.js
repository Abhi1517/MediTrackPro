const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// =====================================================
// LOAD ENVIRONMENT VARIABLES
// =====================================================
dotenv.config();

// Validate critical environment variables
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];
const missingEnvVars = requiredEnvVars.filter(ev => !process.env[ev]);
if (missingEnvVars.length) {
  console.error(`❌ Missing environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

const app = express();

// =====================================================
// TRUST PROXY (IMPORTANT FOR RATE LIMITING)
// =====================================================
app.set('trust proxy', 1);

// =====================================================
// REQUEST LOGGING MIDDLEWARE
// =====================================================
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// =====================================================
// SECURITY MIDDLEWARE
// =====================================================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// =====================================================
// RATE LIMITING
// =====================================================
const getClientIP = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    req.ip ||
    '127.0.0.1'
  );
};

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                    // 100 requests per window
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === 'test' || req.path === '/health' || req.path === '/',
  keyGenerator: getClientIP,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Rate limit exceeded. Please try again later.',
    });
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 5,                      // 5 attempts per window
  message: 'Too many login attempts, please try again later.',
  skipSuccessfulRequests: true,
  skip: () => process.env.NODE_ENV === 'test',
  keyGenerator: getClientIP,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many login attempts. Please try again later.',
    });
  },
});

// Apply rate limiters
app.use('/api/', globalLimiter);

// =====================================================
// BODY PARSER
// =====================================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =====================================================
// STATIC FILES & UPLOADS
// =====================================================
const uploadsDir = path.join(__dirname, 'uploads');
const mediaTypes = ['medical-images', 'lab-results', 'documents'];

try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  mediaTypes.forEach(type => {
    const dir = path.join(uploadsDir, type);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  console.log('✅ Upload directories initialized');
} catch (err) {
  console.error('❌ Failed to create upload directories:', err.message);
}

app.use('/uploads', express.static(uploadsDir));

// =====================================================
// HEALTH CHECK ROUTE
// =====================================================
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API Info route
app.get('/api', (req, res) => {
  res.json({
    success: true,
    name: 'Meditrack Hospital Management System',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

// =====================================================
// ROUTES REGISTRATION
// =====================================================
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/records', require('./routes/records'));
app.use('/api/images', require('./routes/images'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/labtests', require('./routes/labtests'));
app.use('/api/beds', require('./routes/beds'));
app.use('/api/wards', require('./routes/wards'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/dev', require('./routes/dev'));

// =====================================================
// PRODUCTION - SERVE REACT BUILD
// =====================================================
if (process.env.NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, 'client/build');
  if (fs.existsSync(buildPath)) {
    app.use(express.static(buildPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(buildPath, 'index.html'));
    });
  }
}

// =====================================================
// 404 ERROR HANDLER
// =====================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// =====================================================
// GLOBAL ERROR HANDLER MIDDLEWARE
// =====================================================
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[ERROR] ${status} - ${message}`);
  if (err.stack) console.error(err.stack);

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// =====================================================
// DATABASE CONNECTION
// =====================================================
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meditrack',
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        retryWrites: true,
        w: 'majority',
      }
    );

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`❌ Database Connection Error: ${err.message}`);
    // Retry after 5 seconds
    setTimeout(() => {
      console.log('🔄 Retrying database connection...');
      connectDB();
    }, 5000);
  }
};

connectDB();

// =====================================================
// HANDLE DATABASE EVENTS
// =====================================================
mongoose.connection.on('connected', () => {
  console.log('✅ Mongoose connected to database');
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ Mongoose connection error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ Mongoose disconnected from database');
});

// =====================================================
// SERVER START
// =====================================================
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

let server;
if (NODE_ENV !== 'test') {
  server = app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log('🏥 MEDITRACK - Hospital Management System');
  console.log('='.repeat(50));
  console.log(`🚀 Server Started`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log('='.repeat(50) + '\n');
});

// =====================================================
// GRACEFUL SHUTDOWN
// =====================================================
const gracefulShutdown = async (signal) => {
  console.log(`\n⚠️ ${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    console.log('🛑 Server closed');
    try {
      await mongoose.connection.close();
      console.log('🔌 Database connection closed');
    } catch (err) {
      console.error('❌ Error closing database:', err);
    }
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown due to timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// =====================================================
// UNHANDLED EXCEPTIONS
// =====================================================
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});
}

// Export for testing
module.exports = app;