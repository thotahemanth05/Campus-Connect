const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['superadmin', 'faculty', 'coordinator', 'student'],
    default: 'student'
  },
  name: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 50,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    minlength: 10,
    maxlength: 100,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please enter a valid email'
    ]
  },
  passwordHash: {
    type: String,
    required: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  // ==========================
  // STUDENT FIELDS
  // ==========================

  rollNo: {
    type: String,
    minlength: 10,
    maxlength: 10,
    trim: true,
    match: [
      /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{10}$/,
      'Roll number must be 10 alphanumeric characters'
    ]
  },
  department: {
    type: String,
    required: true,
    enum: [
      'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL',
      'IT', 'AIDS', 'CSBS', 'OTHER'
    ]
  },
  section: {
    type: String,
    minlength: 1,
    maxlength: 5,
    trim: true
  },
  yearOfAdmission: {
    type: Number,
    min: 2000,
    max: 2030
  },
  currentYear: {
    type: Number,
    min: 1,
    max: 6
  },

  // ==========================
  // FACULTY FIELDS
  // ==========================

  facultyId: {
    type: String,
    minlength: 4,
    maxlength: 20,
    sparse: true,
    trim: true
  },
  designation: {
    type: String,
    enum: [
      'Assistant Professor',
      'Associate Professor',
      'HOD',
      'Director',
      'Principal',
      'Lecturer'
    ]
  },

  // ==========================
  // CLUB ASSOCIATION
  // ==========================

  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    default: null
  },

  assignedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }],

  // ==========================
  // ACCOUNT SECURITY
  // ==========================

  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  }

}, {
  timestamps: true
});

// ==========================
// DATABASE INDEXES
// ==========================

userSchema.index(
  { rollNo: 1 },
  { unique: true, sparse: true }
);

userSchema.index({ role: 1 });
userSchema.index({ approvalStatus: 1 });
userSchema.index({ clubId: 1 });

// ==========================
// ACCOUNT LOCK STATUS
// ==========================

userSchema.virtual('isLocked').get(function () {
  return !!(
    this.lockUntil &&
    this.lockUntil > Date.now()
  );
});

// ==========================
// PASSWORD VERIFICATION
// ==========================

userSchema.methods.comparePassword = async function (
  candidatePassword
) {
  return bcrypt.compare(
    candidatePassword,
    this.passwordHash
  );
};

// ==========================
// ATOMIC LOGIN ATTEMPTS
// ==========================

userSchema.methods.incLoginAttempts = async function () {
  const now = new Date();

  const lockUntil = new Date(
    now.getTime() + 2 * 60 * 60 * 1000
  );

  return this.constructor.updateOne(
    {
      _id: this._id,
      $or: [
        { lockUntil: { $exists: false } },
        { lockUntil: null },
        { lockUntil: { $lte: now } }
      ]
    },
    [
      {
        $set: {
          loginAttempts: {
            $cond: [
              {
                $and: [
                  {
                    $ne: [
                      { $ifNull: ['$lockUntil', null] },
                      null
                    ]
                  },
                  {
                    $lte: ['$lockUntil', now]
                  }
                ]
              },
              1,
              {
                $add: [
                  { $ifNull: ['$loginAttempts', 0] },
                  1
                ]
              }
            ]
          }
        }
      },
      {
        $set: {
          lockUntil: {
            $cond: [
              { $gte: ['$loginAttempts', 5] },
              lockUntil,
              '$$REMOVE'
            ]
          }
        }
      }
    ]
  );
};

// ==========================
// PASSWORD HASHING
// ==========================

userSchema.statics.hashPassword = async function (
  password
) {
  return bcrypt.hash(password, 12);
};

module.exports = mongoose.model('User', userSchema);