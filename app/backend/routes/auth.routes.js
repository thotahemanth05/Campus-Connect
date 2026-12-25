
const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');

const { User, OTP } = require('../models');
const {
  generateTokens,
  verifyRefreshToken
} = require('../utils/jwt.utils');

const { sendOTPEmail } = require('../utils/email.service');
const { logAction, auditActions } = require('../utils/audit.utils');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

const departments = [
  'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL',
  'IT', 'AIDS', 'CSBS', 'OTHER'
];

const designations = [
  'Assistant Professor',
  'Associate Professor',
  'HOD',
  'Director',
  'Principal',
  'Lecturer'
];

// ==========================
// VALIDATION HELPERS
// ==========================

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const safeErrors = errors.array().map(error => ({
      type: error.type,
      path: error.path,
      msg: error.msg
    }));

    return res.status(400).json({
      message: safeErrors[0].msg,
      errors: safeErrors
    });
  }

  next();
};

const emailValidator = () =>
  body('email')
    .isString()
    .bail()
    .trim()
    .isLength({ min: 10, max: 100 })
    .isEmail()
    .withMessage('Please provide a valid email')
    .customSanitizer(value => value.toLowerCase());

const collegeEmailValidator = () =>
  emailValidator()
    .matches(/@mlritm\.ac\.in$/)
    .withMessage(
      'Please use your college email (@mlritm.ac.in)'
    );

const passwordValidator = (field = 'password') =>
  body(field)
    .isString()
    .bail()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .custom(value => {
      if (Buffer.byteLength(value, 'utf8') > 72) {
        throw new Error('Password is too long');
      }
      return true;
    });

const otpValidator = () =>
  body('otp')
    .isString()
    .bail()
    .matches(/^\d{6}$/)
    .withMessage('OTP must contain exactly 6 digits');

const userIdValidator = () =>
  body('userId')
    .isString()
    .bail()
    .isMongoId()
    .withMessage('Valid user ID required');

// ==========================
// ERROR HANDLING
// ==========================

const handleRouteError = (error, res, next) => {
  if (error.code === 'OTP_COOLDOWN') {
    res.set(
      'Retry-After',
      String(error.retryAfter || 60)
    );

    return res.status(429).json({
      message: error.message,
      code: 'OTP_COOLDOWN',
      retryAfter: error.retryAfter || 60
    });
  }

  return next(error);
};

// ==========================
// OTP EMAIL HELPER
// ==========================

const issueOTP = async (user, type) => {
  const { plainOTP } = await OTP.createOTP(
    user._id,
    user.email,
    type
  );

  const result = await sendOTPEmail(
    user.email,
    plainOTP,
    type
  );

  return result?.success === true;
};

const registrationResponse = async (user, res) => {
  let otpSent = false;

  try {
    otpSent = await issueOTP(
      user,
      'email_verification'
    );
  } catch (error) {
    console.error(
      'Registration OTP error:',
      error.code || error.name
    );
  }

  return res.status(201).json({
    message: otpSent
      ? 'Registration successful. Check your email for the OTP.'
      : 'Account created. Please request a new OTP after 60 seconds.',
    userId: user._id,
    email: user.email,
    otpSent
  });
};

// ==========================
// STUDENT SIGNUP
// ==========================

router.post('/signup-student', [
  body('name')
    .isString()
    .bail()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Name must be 3-50 characters'),

  collegeEmailValidator(),
  passwordValidator(),

  body('rollNo')
    .isString()
    .bail()
    .trim()
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{10}$/)
    .withMessage(
      'Roll number must be 10 alphanumeric characters'
    ),

  body('department')
    .isIn(departments)
    .withMessage('Invalid department'),

  body('section')
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 5 })
    .withMessage('Section is required'),

  body('yearOfAdmission')
    .isInt({ min: 2000, max: 2030 })
    .withMessage('Invalid year of admission'),

  body('currentYear')
    .isInt({ min: 1, max: 6 })
    .withMessage('Current year must be 1-6'),

  handleValidationErrors

], async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      rollNo,
      department,
      section,
      yearOfAdmission,
      currentYear
    } = req.body;

    if (await User.exists({ email })) {
      return res.status(400).json({
        message: 'Email already registered'
      });
    }

    if (await User.exists({ rollNo })) {
      return res.status(400).json({
        message: 'Roll number already registered'
      });
    }

    const passwordHash = await User.hashPassword(
      password
    );

    const user = await User.create({
      role: 'student',
      name,
      email,
      passwordHash,
      rollNo,
      department,
      section,
      yearOfAdmission,
      currentYear,
      approvalStatus: 'pending',
      emailVerified: false
    });

    return await registrationResponse(user, res);

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// FACULTY SIGNUP
// ==========================

router.post('/signup-faculty', [
  body('name')
    .isString()
    .bail()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Name must be 3-50 characters'),

  collegeEmailValidator(),
  passwordValidator(),

  body('facultyId')
    .isString()
    .bail()
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage('Faculty ID must be 4-20 characters'),

  body('department')
    .isIn(departments)
    .withMessage('Invalid department'),

  body('designation')
    .isIn(designations)
    .withMessage('Invalid designation'),

  handleValidationErrors

], async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      facultyId,
      department,
      designation
    } = req.body;

    if (await User.exists({ email })) {
      return res.status(400).json({
        message: 'Email already registered'
      });
    }

    if (await User.exists({ facultyId })) {
      return res.status(400).json({
        message: 'Faculty ID already registered'
      });
    }

    const passwordHash = await User.hashPassword(
      password
    );

    const user = await User.create({
      role: 'faculty',
      name,
      email,
      passwordHash,
      facultyId,
      department,
      designation,
      approvalStatus: 'pending',
      emailVerified: false
    });

    return await registrationResponse(user, res);

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// VERIFY EMAIL OTP
// ==========================

router.post('/verify-otp', [
  userIdValidator(),
  otpValidator(),
  handleValidationErrors

], async (req, res, next) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: 'User not found or inactive'
      });
    }

    if (user.emailVerified) {
      return res.json({
        message: 'Email already verified',
        emailVerified: true
      });
    }

    const otpRecord = await OTP.findOne({
      userId,
      email: user.email,
      type: 'email_verification'
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: 'OTP not found or expired'
      });
    }

    const result = await otpRecord.verifyOTP(otp);

    if (!result.valid) {
      return res.status(400).json({
        message: result.message,
        remainingAttempts: result.remainingAttempts
      });
    }

    user.emailVerified = true;
    await user.save();

    return res.json({
      message: 'Email verified successfully. Please wait for admin approval.',
      emailVerified: true
    });

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// RESEND OTP
// ==========================

router.post('/resend-otp', [
  userIdValidator(),
  handleValidationErrors

], async (req, res, next) => {
  try {
    const user = await User.findById(
      req.body.userId
    );

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: 'User not found or inactive'
      });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        message: 'Email already verified'
      });
    }

    const otpSent = await issueOTP(
      user,
      'email_verification'
    );

    if (!otpSent) {
      return res.status(503).json({
        message: 'Unable to send OTP. Please try again after 60 seconds.',
        code: 'OTP_DELIVERY_FAILED'
      });
    }

    return res.json({
      message: 'OTP sent successfully. Check your email.',
      otpSent: true
    });

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// LOGIN
// ==========================

router.post('/login', [
  emailValidator(),

  body('password')
    .isString()
    .bail()
    .notEmpty()
    .withMessage('Password is required')
    .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Invalid password'),

  handleValidationErrors

], async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    if (user.isLocked) {
      return res.status(401).json({
        message: 'Account is temporarily locked. Please try again later.',
        code: 'ACCOUNT_LOCKED'
      });
    }

    const isMatch = await user.comparePassword(
      password
    );

    if (!isMatch) {
      await user.incLoginAttempts();

      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'Account has been deactivated.',
        code: 'ACCOUNT_INACTIVE'
      });
    }

    if (!user.emailVerified) {
      return res.status(401).json({
        message: 'Please verify your email first.',
        code: 'EMAIL_NOT_VERIFIED',
        userId: user._id,
        email: user.email
      });
    }

    if (user.approvalStatus === 'pending') {
      return res.status(401).json({
        message: 'Account pending admin approval.',
        code: 'PENDING_APPROVAL'
      });
    }

    if (user.approvalStatus !== 'approved') {
      return res.status(401).json({
        message: 'Account has been rejected. Please contact admin.',
        code: 'ACCOUNT_REJECTED'
      });
    }

    const now = new Date();

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        passwordHash: user.passwordHash,
        isActive: true,
        emailVerified: true,
        approvalStatus: 'approved',
        $or: [
          { lockUntil: { $exists: false } },
          { lockUntil: null },
          { lockUntil: { $lte: now } }
        ]
      },
      {
        $set: {
          loginAttempts: 0,
          lastLogin: now
        },
        $unset: {
          lockUntil: ''
        }
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(401).json({
        message: 'Unable to log in. Please try again.'
      });
    }

    const tokens = generateTokens(updatedUser);

    await logAction(
      auditActions.USER_LOGIN,
      {
        userId: updatedUser._id,
        role: updatedUser.role
      },
      {
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    );

    return res.json({
      message: 'Login successful',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        department: updatedUser.department,
        clubId: updatedUser.clubId || null,
        approvalStatus: updatedUser.approvalStatus
      },
      ...tokens
    });

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// REFRESH TOKEN
// ==========================

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (
      typeof refreshToken !== 'string' ||
      !refreshToken.trim()
    ) {
      return res.status(401).json({
        message: 'Refresh token required'
      });
    }

    const decoded = verifyRefreshToken(
      refreshToken
    );

    if (!mongoose.isValidObjectId(decoded.userId)) {
      return res.status(401).json({
        message: 'Invalid refresh token'
      });
    }

    const user = await User.findById(
      decoded.userId
    );

    if (
      !user ||
      !user.isActive ||
      user.isLocked ||
      !user.emailVerified ||
      user.approvalStatus !== 'approved'
    ) {
      return res.status(401).json({
        message: 'Account is not eligible for access',
        code: 'ACCOUNT_UNAVAILABLE'
      });
    }

    return res.json({
      message: 'Token refreshed successfully',
      ...generateTokens(user)
    });

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Refresh token expired',
        code: 'REFRESH_EXPIRED'
      });
    }

    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'NotBeforeError'
    ) {
      return res.status(401).json({
        message: 'Invalid refresh token'
      });
    }

    return next(error);
  }
});

// ==========================
// FORGOT PASSWORD
// ==========================

router.post('/forgot-password', [
  emailValidator(),
  handleValidationErrors

], async (req, res, next) => {
  try {
    const genericMessage =
      'If an eligible account exists, a reset OTP will be sent. Check your email and wait 60 seconds before requesting another OTP.';

    const user = await User.findOne({
      email: req.body.email,
      isActive: true,
      emailVerified: true
    });

    if (user) {
      try {
        const otpSent = await issueOTP(
          user,
          'password_reset'
        );

        if (!otpSent) {
          console.warn('Password reset email delivery failed');
        }

      } catch (error) {
        if (error.code !== 'OTP_COOLDOWN') {
          console.error(
            'Password reset OTP error:',
            error.code || error.name
          );
        }
      }
    }

    // Same response regardless of account existence
    return res.json({
      message: genericMessage
    });

  } catch (error) {
    return next(error);
  }
});

// ==========================
// RESET PASSWORD
// ==========================

router.post('/reset-password', [
  emailValidator(),
  otpValidator(),
  passwordValidator('newPassword'),
  handleValidationErrors

], async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const invalidMessage =
      'Invalid or expired OTP. Please request a new OTP.';

    const user = await User.findOne({
      email,
      isActive: true,
      emailVerified: true
    });

    if (!user) {
      return res.status(400).json({
        message: invalidMessage
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      email: user.email,
      type: 'password_reset'
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: invalidMessage
      });
    }

    const result = await otpRecord.verifyOTP(otp);

    if (!result.valid) {
      return res.status(400).json({
        message: invalidMessage
      });
    }

    const passwordHash = await User.hashPassword(
      newPassword
    );

    const updated = await User.updateOne(
      {
        _id: user._id,
        email,
        isActive: true,
        emailVerified: true
      },
      {
        $set: {
          passwordHash,
          loginAttempts: 0
        },
        $unset: {
          lockUntil: ''
        }
      }
    );

    if (updated.matchedCount !== 1) {
      return res.status(400).json({
        message: 'Unable to reset password'
      });
    }

    return res.json({
      message: 'Password reset successfully. Please log in.'
    });

  } catch (error) {
    return handleRouteError(error, res, next);
  }
});

// ==========================
// LOGOUT
// ==========================

router.post('/logout', authenticate, async (
  req, res, next
) => {
  try {
    await logAction(
      auditActions.USER_LOGOUT,
      {
        userId: req.user.userId,
        role: req.user.role
      },
      {
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    );

    return res.json({
      message: 'Logged out successfully'
    });

  } catch (error) {
    return next(error);
  }
});

// ==========================
// CURRENT USER
// ==========================

router.get('/me', authenticate, async (
  req, res, next
) => {
  try {
    const user = await User.findById(
      req.user.userId
    )
      .select('-passwordHash -loginAttempts -lockUntil')
      .populate('clubId', 'name');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.json({ user });

  } catch (error) {
    return next(error);
  }
});

module.exports = router;
