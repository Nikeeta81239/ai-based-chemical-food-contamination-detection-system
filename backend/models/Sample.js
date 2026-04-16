const mongoose = require('mongoose');

const sampleSchema = new mongoose.Schema({
  foodItem: {
    type: String,
    required: true,
    trim: true
  },
  reportText: {
    type: String,
    required: true,
    trim: true
  },
  detectedChemicals: [{
    name: String,
    concentration: String,
    unit: String
  }],
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Low'
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  result: {
    type: String,
    enum: ['Safe', 'Contaminated'],
    default: 'Safe'
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  analyzedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  department: {
    type: String,
    required: true
  },
  batchNumber: String,
  sampleDate: {
    type: Date,
    default: Date.now
  },
  analysisDate: Date,
  verificationDate: Date,
  aiAnalysis: {
    chemicals_detected: [String],
    risk_level: String,
    result: String,
    confidence: Number
  },
  notes: String,
  attachments: [{
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Static method to get sample statistics
sampleSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        contaminated: {
          $sum: { $cond: [{ $eq: ['$result', 'Contaminated'] }, 1, 0] }
        },
        safe: {
          $sum: { $cond: [{ $eq: ['$result', 'Safe'] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] }
        },
        approved: {
          $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] }
        },
        rejected: {
          $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] }
        },
        highRisk: {
          $sum: { $cond: [{ $eq: ['$riskLevel', 'High'] }, 1, 0] }
        },
        mediumRisk: {
          $sum: { $cond: [{ $eq: ['$riskLevel', 'Medium'] }, 1, 0] }
        },
        lowRisk: {
          $sum: { $cond: [{ $eq: ['$riskLevel', 'Low'] }, 1, 0] }
        }
      }
    }
  ]);
  
  return stats[0] || {
    total: 0,
    contaminated: 0,
    safe: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    highRisk: 0,
    mediumRisk: 0,
    lowRisk: 0
  };
};

// Static method to get monthly analysis data
sampleSchema.statics.getMonthlyData = async function() {
  return await this.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        total: { $sum: 1 },
        contaminated: {
          $sum: { $cond: [{ $eq: ['$result', 'Contaminated'] }, 1, 0] }
        },
        safe: {
          $sum: { $cond: [{ $eq: ['$result', 'Safe'] }, 1, 0] }
        }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    },
    {
      $limit: 12
    }
  ]);
};

// Static method to get department-wise data
sampleSchema.statics.getDepartmentData = async function() {
  return await this.aggregate([
    {
      $group: {
        _id: '$department',
        total: { $sum: 1 },
        contaminated: {
          $sum: { $cond: [{ $eq: ['$result', 'Contaminated'] }, 1, 0] }
        },
        safe: {
          $sum: { $cond: [{ $eq: ['$result', 'Safe'] }, 1, 0] }
        }
      }
    },
    {
      $sort: { total: -1 }
    }
  ]);
};

module.exports = mongoose.model('Sample', sampleSchema);
