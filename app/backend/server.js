require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

const IS_VERCEL = process.env.VERCEL === '1';
const IS_PRODUCTION =
  IS_VERCEL || process.env.NODE_ENV === 'production';

const PORT = process.env.PORT || 5000;

const MONGO_URI =
  process.env.MONGO_URI ||
  (IS_PRODUCTION
    ? null
    : 'mongodb://localhost:27017/college_events');

if (!MONGO_URI) {
  throw new Error('MONGO_URI must be configured');
}

if (IS_PRODUCTION && !process.env.FRONTEND_URL) {
  throw new Error('FRONTEND_URL must be configured');
}

// ============================
// MONGOOSE CONFIGURATION
// ============================

mongoose.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
    }
    return ret;
  }
});

mongoose.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
    }
    return ret;
  }
});

// ============================
// DATABASE CONNECTION
// ============================

let connectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000
    })
      .then(() => {
        console.log('MongoDB Connected Successfully');
        return mongoose.connection;
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  return connectionPromise;
}

// ============================
// ROUTE IMPORTS
// ============================

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const clubRoutes = require('./routes/club.routes');
const eventRoutes = require('./routes/event.routes');
const registrationRoutes = require('./routes/registration.routes');
const paymentRoutes = require('./routes/payment.routes');
const reviewRoutes = require('./routes/review.routes');
const adminRoutes = require('./routes/admin.routes');
const coordinatorRoutes = require('./routes/coordinator.routes');

const { errorHandler } = require('./middleware/error.middleware');
const { requestLogger } = require('./middleware/logger.middleware');

// ============================
// SECURITY MIDDLEWARE
// ============================

app.disable('x-powered-by');

if (IS_VERCEL) {
  app.set('trust proxy', 1);
}

app.use(helmet());

// ============================
// CORS CONFIGURATION
// ============================

const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map(origin => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    const error = new Error('Origin not allowed by CORS');
    error.statusCode = 403;

    return callback(error);
  },
  credentials: true
}));

// ============================
// RATE LIMITING
// ============================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.'
  }
});

app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.'
  }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/verify-otp', authLimiter);

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many OTP requests. Please try again later.'
  }
});

app.use('/api/auth/resend-otp', otpLimiter);
app.use('/api/auth/forgot-password', otpLimiter);
app.use('/api/auth/reset-password', otpLimiter);

// ============================
// BODY PARSING AND LOGGING
// ============================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(requestLogger);

// ============================
// DATABASE MIDDLEWARE
// ============================

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.name);

    return res.status(503).json({
      message: 'Database temporarily unavailable'
    });
  }
});

// ============================
// HEALTH CHECK
// ============================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    database: 'connected',
    environment: IS_VERCEL
      ? 'vercel'
      : IS_PRODUCTION
        ? 'production'
        : 'development',
    timestamp: new Date().toISOString()
  });
});

// ============================
// API ROUTES
// ============================

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clubs', clubRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/coordinator', coordinatorRoutes);

// ============================
// ERROR HANDLING
// ============================

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

app.use(errorHandler);

// ============================
// LOCAL SERVER STARTUP
// ============================

if (!IS_VERCEL && require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log('Email service configured through SMTP');
      });
    })
    .catch(error => {
      console.error('MongoDB startup failed:', error.name);
      process.exitCode = 1;
    });
}

// ============================
// VERCEL EXPORT
// ============================

module.exports = app;