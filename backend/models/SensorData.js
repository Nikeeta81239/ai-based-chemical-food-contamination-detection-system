const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  sensorId: {
    type: String,
    required: true,
    index: true
  },
  sensorType: {
    type: String,
    required: true,
    enum: ['ammonia', 'methane', 'ethanol', 'hydrogenSulfide']
  },
  value: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    default: 'ppm'
  },
  status: {
    type: String,
    enum: ['normal', 'warning', 'danger'],
    default: 'normal'
  },
  location: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  metadata: {
    temperature: Number,
    humidity: Number,
    batchId: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
sensorDataSchema.index({ sensorId: 1, timestamp: -1 });
sensorDataSchema.index({ sensorType: 1, timestamp: -1 });

// Static method to get latest sensor data
sensorDataSchema.statics.getLatestData = async function(sensorId = null) {
  const query = sensorId ? { sensorId } : {};
  return await this.find(query)
    .sort({ timestamp: -1 })
    .limit(100);
};

// Static method to get sensor statistics
sensorDataSchema.statics.getStatistics = async function(timeRange = '24h') {
  const now = new Date();
  let startTime;
  
  switch(timeRange) {
    case '1h':
      startTime = new Date(now.getTime() - 60 * 60 * 1000);
      break;
    case '24h':
      startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case '7d':
      startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    default:
      startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  
  return await this.aggregate([
    { $match: { timestamp: { $gte: startTime } } },
    {
      $group: {
        _id: '$sensorType',
        avgValue: { $avg: '$value' },
        maxValue: { $max: '$value' },
        minValue: { $min: '$value' },
        count: { $sum: 1 },
        dangerCount: {
          $sum: { $cond: [{ $eq: ['$status', 'danger'] }, 1, 0] }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('SensorData', sensorDataSchema);