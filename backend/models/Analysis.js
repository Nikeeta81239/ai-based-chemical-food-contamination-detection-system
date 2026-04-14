const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  sampleInfo: {
    foodType: {
      type: String,
      required: true
    },
    sampleSource: {
      type: String,
      required: true
    },
    location: String,
    notes: String,
    batchId: String
  },
  sensorData: {
    ammonia: { value: Number, unit: { type: String, default: 'ppm' } },
    methane: { value: Number, unit: { type: String, default: 'ppm' } },
    ethanol: { value: Number, unit: { type: String, default: 'ppm' } },
    hydrogenSulfide: { value: Number, unit: { type: String, default: 'ppm' } }
  },
  prediction: {
    result: {
      type: String,
      enum: ['safe', 'moderate', 'dangerous'],
      required: true
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    safetyScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    contaminationType: String,
    explanation: String,
    recommendations: [String]
  },
  modelInfo: {
    version: String,
    accuracy: Number,
    processingTime: Number
  },
  inspector: {
    id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    name: String
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
analysisSchema.index({ 'prediction.result': 1, timestamp: -1 });
analysisSchema.index({ 'sampleInfo.foodType': 1, timestamp: -1 });
analysisSchema.index({ status: 1 });

// Static method to get analysis statistics
analysisSchema.statics.getStatistics = async function() {
  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const [totalStats, recentStats, weeklyStats] = await Promise.all([
    this.aggregate([
      {
        $group: {
          _id: '$prediction.result',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$prediction.confidence' },
          avgSafetyScore: { $avg: '$prediction.safetyScore' }
        }
      }
    ]),
    this.aggregate([
      { $match: { timestamp: { $gte: last24h } } },
      {
        $group: {
          _id: '$prediction.result',
          count: { $sum: 1 }
        }
      }
    ]),
    this.aggregate([
      { $match: { timestamp: { $gte: last7d } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          safe: { $sum: { $cond: [{ $eq: ["$prediction.result", "safe"] }, 1, 0] } },
          moderate: { $sum: { $cond: [{ $eq: ["$prediction.result", "moderate"] }, 1, 0] } },
          dangerous: { $sum: { $cond: [{ $eq: ["$prediction.result", "dangerous"] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ])
  ]);
  
  return {
    total: totalStats,
    last24h: recentStats,
    weeklyTrend: weeklyStats
  };
};

// Static method to get food type distribution
analysisSchema.statics.getFoodTypeDistribution = async function() {
  return await this.aggregate([
    {
      $group: {
        _id: '$sampleInfo.foodType',
        total: { $sum: 1 },
        safe: { $sum: { $cond: [{ $eq: ["$prediction.result", "safe"] }, 1, 0] } },
        moderate: { $sum: { $cond: [{ $eq: ["$prediction.result", "moderate"] }, 1, 0] } },
        dangerous: { $sum: { $cond: [{ $eq: ["$prediction.result", "dangerous"] }, 1, 0] } }
      }
    },
    { $sort: { total: -1 } }
  ]);
};

module.exports = mongoose.model('Analysis', analysisSchema);
