
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const otpSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  email: {
    type: String,
    required: true
  },
  otpHash: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: [
      'email_verification',
      'password_reset',
      'login'
    ],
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
    default: 5
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  usedAt: {
    type: Date
  },
  resetToken: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes
otpSchema.index({ userId: 1, type: 1 });
otpSchema.index({ email: 1 });

otpSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Verify OTP securely
otpSchema.methods.verifyOTP = async function(otp) {
  const OTP = this.constructor;

  if (!/^\d{6}$/.test(String(otp))) {
    return {
      valid: false,
      message: 'OTP must contain 6 digits'
    };
  }

  if (this.isUsed) {
    return {
      valid: false,
      message: 'OTP already used'
    };
  }

  if (this.expiresAt <= new Date()) {
    return {
      valid: false,
      message: 'OTP expired'
    };
  }

  // Atomically reserve a verification attempt
  const otpRecord = await OTP.findOneAndUpdate(
    {
      _id: this._id,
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

  if (!otpRecord) {
    return {
      valid: false,
      message: 'OTP expired, already used or maximum attempts exceeded'
    };
  }

  // Compare OTP with stored hash
  const isValid = await bcrypt.compare(
    String(otp),
    otpRecord.otpHash
  );

  if (!isValid) {
    return {
      valid: false,
      message: 'Invalid OTP'
    };
  }

  // Atomically mark OTP as used
  const verifiedOTP = await OTP.findOneAndUpdate(
    {
      _id: otpRecord._id,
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

  if (!verifiedOTP) {
    return {
      valid: false,
      message: 'OTP already used or expired'
    };
  }

  return {
    valid: true,
    message: 'OTP verified successfully'
  };
};

// Create a secure OTP
otpSchema.statics.createOTP = async function(
  userId,
  email,
  type = 'email_verification'
) {
  // Cryptographically secure 6-digit OTP
  const otp = crypto.randomInt(
    100000,
    1000000
  ).toString();

  // Hash OTP before storing
  const otpHash = await bcrypt.hash(otp, 10);

  // Remove previous OTPs for this user and type
  await this.deleteMany({
    userId,
    type
  });

  // Create new OTP
  const otpDoc = await this.create({
    userId,
    email,
    otpHash,
    type,
    expiresAt: new Date(
      Date.now() + 5 * 60 * 1000
    ),
    attempts: 0,
    maxAttempts: 5,
    isUsed: false
  });

  return {
    otpDoc,
    plainOTP: otp
  };
};

module.exports = mongoose.model('OTP', otpSchema);
