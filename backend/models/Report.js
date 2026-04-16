const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  analysisId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis',
    required: false
  },
  sampleInfo: {
    foodType: String,
    sampleSource: String,
    location: String
  },
  results: {
    prediction: String,
    confidence: Number,
    safetyScore: Number,
    contaminationType: String,
    explanation: String
  },
  // AI Analysis Fields
  reportText: {
    type: String,
    required: true
  },
  detectedChemicals: [{
    name: String,
    concentration: String,
    unit: String
  }],
  aiAnalyzed: {
    type: Boolean,
    default: false
  },
  analysisTime: Date,
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High']
  },
  aiAnalysis: {
    chemicals_detected: [String],
    risk_level: String,
    result: String,
    confidence: Number
  },
  sensorValues: {
    ammonia: Number,
    methane: Number,
    ethanol: Number,
    hydrogenSulfide: Number
  },
  inspector: {
    name: String,
    email: String
  },
  status: {
    type: String,
    enum: ['generated', 'reviewed', 'approved'],
    default: 'generated'
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  approvedAt: Date,
  reviewedBy: String,
  approvedBy: String
}, {
  timestamps: true
});

// Index for efficient queries
reportSchema.index({ reportId: 1 });
reportSchema.index({ 'sampleInfo.foodType': 1 });
reportSchema.index({ 'results.prediction': 1 });
reportSchema.index({ generatedAt: -1 });

// Pre-save middleware to generate report ID
reportSchema.pre('save', async function(next) {
  if (!this.reportId) {
    const count = await this.constructor.countDocuments();
    this.reportId = `RPT${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

// Static method to get reports with filters
reportSchema.statics.getFilteredReports = async function(filters = {}) {
  const query = {};
  
  if (filters.foodType) {
    query['sampleInfo.foodType'] = filters.foodType;
  }
  
  if (filters.contaminationLevel) {
    query['results.prediction'] = filters.contaminationLevel;
  }
  
  if (filters.location) {
    query['sampleInfo.location'] = { $regex: filters.location, $options: 'i' };
  }
  
  if (filters.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    let startDate;
    
    switch (filters.dateRange) {
      case 'today':
        startDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
    }
    
    if (startDate) {
      query.generatedAt = { $gte: startDate };
    }
  }
  
  return await this.find(query)
    .sort({ generatedAt: -1 })
    .populate('analysisId');
};

module.exports = mongoose.model('Report', reportSchema);