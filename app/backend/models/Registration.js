
const mongoose = require('mongoose');
const crypto = require('crypto');

const registrationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'free', 'failed', 'refunded'],
    default: 'pending'
  },

  // Payment gateway details
  paymentGateway: {
    type: String,
    enum: ['razorpay', 'demo', null],
    default: null
  },
  razorpayOrderId: {
    type: String,
    default: null
  },
  razorpayPaymentId: {
    type: String,
    default: null
  },

  // Ticket details
  ticketId: {
    type: String,
    unique: true,
    sparse: true
  },
  qrCode: {
    type: String
  },

  // Registration timing
  registeredAt: {
    type: Date,
    default: Date.now
  },
  confirmedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },

  // Attendance
  attended: {
    type: Boolean,
    default: false
  },
  attendedAt: {
    type: Date
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Amount paid
  amountPaid: {
    type: Number,
    default: 0
  },

  // Pending registration expiry
  expiresAt: {
    type: Date
  },

  // Metadata
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  }
}, {
  timestamps: true
});

// Prevent duplicate active registrations.
// Cancelled and refunded registrations are retained.
registrationSchema.index(
  { userId: 1, eventId: 1 },
  {
    name: 'unique_active_registration',
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ['pending', 'confirmed']
      }
    }
  }
);

// Additional indexes
registrationSchema.index({ eventId: 1, status: 1 });
registrationSchema.index({ razorpayOrderId: 1 });
registrationSchema.index({ razorpayPaymentId: 1 });
registrationSchema.index({ status: 1, paymentStatus: 1 });

// Generate a unique ticket ID
registrationSchema.pre('save', function(next) {
  if (this.isNew && !this.ticketId) {
    const timestamp = Date.now()
      .toString(36)
      .toUpperCase();

    const random = crypto.randomBytes(8)
      .toString('hex')
      .toUpperCase();

    this.ticketId = `TCK-${timestamp}-${random}`;
  }

  next();
});

// Confirm registration
registrationSchema.methods.confirm = async function(
  paymentId = null
) {
  this.status = 'confirmed';

  this.paymentStatus =
    this.paymentStatus === 'free' ? 'free' : 'paid';

  this.confirmedAt = new Date();
  this.expiresAt = undefined;

  if (paymentId) {
    this.razorpayPaymentId = paymentId;
  }

  return this.save();
};

// Mark attendance
registrationSchema.methods.markAttendance = async function(
  markedByUserId
) {
  this.attended = true;
  this.attendedAt = new Date();
  this.markedBy = markedByUserId;

  return this.save();
};

// Cancel registration
registrationSchema.methods.cancel = async function() {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.qrCode = null;
  this.expiresAt = undefined;

  return this.save();
};

module.exports = mongoose.model(
  'Registration',
  registrationSchema
);
