const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const otpSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    otpHash: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['email_verification', 'password_reset', 'login'],
      default: 'email_verification'
    },
    expiresAt: {
      type: Date,
      required: true
    },
    attempts: {
      type: Number,
      default: 0
    },
    maxAttempts: {
      type: Number,
      default: MAX_ATTEMPTS
    },
    isUsed: {
      type: Boolean,
      default: false
    },
    usedAt: Date,
    resetToken: String,
    lastSentAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// ==========================
// DATABASE INDEXES
// ==========================

otpSchema.index(
  { userId: 1, type: 1 },
  {
    unique: true,
    name: 'userId_type_unique'
  }
);

otpSchema.index({ email: 1 });

otpSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// ==========================
// VERIFY OTP
// ==========================

otpSchema.methods.verifyOTP = async function (otp) {
  const enteredOTP = String(otp);

  if (!/^\d{6}$/.test(enteredOTP)) {
    return {
      valid: false,
      message: 'OTP must contain exactly 6 digits.'
    };
  }

  if (this.isUsed) {
    return {
      valid: false,
      message: 'OTP has already been used.'
    };
  }

  if (this.expiresAt <= new Date()) {
    return {
      valid: false,
      message: 'OTP has expired. Please request a new OTP.'
    };
  }

  const OTP = this.constructor;

  // Atomically reserve one verification attempt
  const updatedOTP = await OTP.findOneAndUpdate(
    {
      _id: this._id,
      otpHash: this.otpHash,
      isUsed: false,
      expiresAt: { $gt: new Date() },
      $expr: {
        $lt: ['$attempts', '$maxAttempts']
      }
    },
    {
      $inc: { attempts: 1 }
    },
    {
      new: true
    }
  );

  if (!updatedOTP) {
    return {
      valid: false,
      message: 'OTP is unavailable or maximum attempts reached.'
    };
  }

  const isMatch = await bcrypt.compare(
    enteredOTP,
    updatedOTP.otpHash
  );

  if (!isMatch) {
    return {
      valid: false,
      message: 'Invalid OTP.',
      remainingAttempts: Math.max(
        0,
        updatedOTP.maxAttempts - updatedOTP.attempts
      )
    };
  }

  // Atomically consume the OTP
  const consumedOTP = await OTP.findOneAndUpdate(
    {
      _id: updatedOTP._id,
      otpHash: updatedOTP.otpHash,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    },
    {
      $set: {
        isUsed: true,
        usedAt: new Date()
      }
    },
    {
      new: true
    }
  );

  if (!consumedOTP) {
    return {
      valid: false,
      message: 'OTP is no longer valid.'
    };
  }

  return {
    valid: true,
    message: 'OTP verified successfully.'
  };
};

// ==========================
// CREATE OTP
// ==========================

otpSchema.statics.createOTP = async function (
  userId,
  email,
  type = 'email_verification'
) {
  const now = new Date();

  const cooldownLimit = new Date(
    now.getTime() - OTP_COOLDOWN_MS
  );

  // Cryptographically secure six-digit OTP
  const plainOTP = crypto
    .randomInt(100000, 1000000)
    .toString();

  const otpHash = await bcrypt.hash(plainOTP, 10);

  try {
    const otpDoc = await this.findOneAndUpdate(
      {
        userId,
        type,
        $or: [
          { lastSentAt: { $lte: cooldownLimit } },
          { lastSentAt: { $exists: false } }
        ]
      },
      {
        $set: {
          email,
          otpHash,
          expiresAt: new Date(
            now.getTime() + OTP_EXPIRY_MS
          ),
          attempts: 0,
          maxAttempts: MAX_ATTEMPTS,
          isUsed: false,
          lastSentAt: now
        },
        $unset: {
          usedAt: '',
          resetToken: ''
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return {
      otpDoc,
      plainOTP
    };

  } catch (error) {
    // Unique index prevents concurrent OTP creation
    if (error.code === 11000) {
      const existingOTP = await this.findOne({
        userId,
        type
      });

      const lastSentAt =
        existingOTP?.lastSentAt?.getTime() ||
        now.getTime();

      const retryAfter = Math.max(
        1,
        Math.ceil(
          (lastSentAt + OTP_COOLDOWN_MS - Date.now()) / 1000
        )
      );

      const cooldownError = new Error(
        `Please wait ${retryAfter} seconds before requesting another OTP.`
      );

      cooldownError.statusCode = 429;
      cooldownError.code = 'OTP_COOLDOWN';
      cooldownError.retryAfter = retryAfter;

      throw cooldownError;
    }

    throw error;
  }
};

module.exports = mongoose.model('OTP', otpSchema);