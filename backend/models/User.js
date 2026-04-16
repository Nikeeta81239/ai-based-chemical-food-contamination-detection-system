const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['lab_staff', 'rd_researcher', 'control_officer', 'management'],
    default: 'lab_staff'
  },
  department: String,
  phone: String,
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0
  },
  permissions: {
    canAnalyze: { type: Boolean, default: true },
    canViewReports: { type: Boolean, default: true },
    canManageUsers: { type: Boolean, default: false },
    canManageSystem: { type: Boolean, default: false }
  },
  accessCode: {
    code: String,
    expiresAt: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Set default permissions based on role
userSchema.pre('save', function(next) {
  if (this.isModified('role')) {
    switch (this.role) {
      case 'management':
        this.permissions = {
          canAnalyze: false,
          canViewReports: true,
          canManageUsers: true,
          canManageSystem: true
        };
        break;
      case 'control_officer':
        this.permissions = {
          canAnalyze: false,
          canViewReports: true,
          canManageUsers: false,
          canManageSystem: false
        };
        break;
      case 'rd_researcher':
        this.permissions = {
          canAnalyze: true,
          canViewReports: true,
          canManageUsers: false,
          canManageSystem: false
        };
        break;
      case 'lab_staff':
        this.permissions = {
          canAnalyze: false,
          canViewReports: false,
          canManageUsers: false,
          canManageSystem: false
        };
        break;
    }
  }
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  this.loginCount += 1;
  return this.save();
};

// Method to generate and store OTP
userSchema.methods.generateAccessCode = function() {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
  
  this.accessCode = {
    code: code,
    expiresAt: expiresAt
  };
  
  return this.save();
};

// Method to verify OTP
userSchema.methods.verifyAccessCode = function(code) {
  if (!this.accessCode || !this.accessCode.code || !this.accessCode.expiresAt) {
    return false;
  }
  
  if (new Date() > this.accessCode.expiresAt) {
    return false;
  }
  
  return this.accessCode.code === code;
};

// Method to clear OTP
userSchema.methods.clearAccessCode = function() {
  this.accessCode = undefined;
  return this.save();
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to get user statistics
userSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
        active: { $sum: { $cond: ['$isActive', 1, 0] } }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = stat;
    return acc;
  }, {});
};

module.exports = mongoose.model('User', userSchema);
