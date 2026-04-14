const express = require('express');
const router = express.Router();
const SensorData = require('../models/SensorData');

// Get all sensors with latest data
router.get('/', async (req, res) => {
  try {
    const latestData = await SensorData.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: '$sensorId',
          latestData: { $first: '$$ROOT' }
        }
      }
    ]);
    
    const sensors = latestData.map(item => ({
      id: item._id,
      name: `${item.latestData.sensorType.charAt(0).toUpperCase() + item.latestData.sensorType.slice(1)} Sensor ${item._id.slice(-1)}`,
      location: item.latestData.location,
      status: item.latestData.status,
      lastUpdate: item.latestData.timestamp,
      value: item.latestData.value,
      unit: item.latestData.unit
    }));
    
    res.json({
      success: true,
      data: sensors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get specific sensor data
router.get('/:sensorId', async (req, res) => {
  try {
    const { sensorId } = req.params;
    const { timeRange = '24h' } = req.query;
    
    const now = new Date();
    let startTime;
    
    switch (timeRange) {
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
    
    const data = await SensorData.find({
      sensorId,
      timestamp: { $gte: startTime }
    }).sort({ timestamp: 1 });
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update sensor status
router.put('/:sensorId', async (req, res) => {
  try {
    const { sensorId } = req.params;
    const { status, location } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (location) updateData.location = location;
    
    const result = await SensorData.updateMany(
      { sensorId },
      updateData,
      { sort: { timestamp: -1 }, limit: 1 }
    );
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to('sensor-updates').emit('sensor-status-update', {
      sensorId,
      status,
      location,
      timestamp: new Date()
    });
    
    res.json({
      success: true,
      message: 'Sensor updated successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Add new sensor reading
router.post('/', async (req, res) => {
  try {
    const {
      sensorId,
      sensorType,
      value,
      location,
      metadata = {}
    } = req.body;
    
    // Determine status based on thresholds
    let status = 'normal';
    const thresholds = {
      ammonia: { warning: 30, danger: 50 },
      methane: { warning: 100, danger: 150 },
      ethanol: { warning: 40, danger: 60 },
      hydrogenSulfide: { warning: 5, danger: 10 }
    };
    
    const threshold = thresholds[sensorType];
    if (value >= threshold.danger) {
      status = 'danger';
    } else if (value >= threshold.warning) {
      status = 'warning';
    }
    
    const sensorData = new SensorData({
      sensorId,
      sensorType,
      value,
      location,
      status,
      metadata
    });
    
    await sensorData.save();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to('sensor-updates').emit('new-sensor-data', {
      sensorId,
      sensorType,
      value,
      status,
      location,
      timestamp: sensorData.timestamp
    });
    
    res.status(201).json({
      success: true,
      message: 'Sensor data added successfully',
      data: sensorData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get sensor statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const { timeRange = '24h' } = req.query;
    
    const stats = await SensorData.getStatistics(timeRange);
    
    // Get current sensor counts
    const currentData = await SensorData.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: '$sensorId',
          latest: { $first: '$$ROOT' }
        }
      },
      {
        $group: {
          _id: null,
          totalSensors: { $sum: 1 },
          onlineSensors: {
            $sum: { $cond: [{ $ne: ['$latest.status', 'offline'] }, 1, 0] }
          },
          dangerSensors: {
            $sum: { $cond: [{ $eq: ['$latest.status', 'danger'] }, 1, 0] }
          }
        }
      }
    ]);
    
    const sensorCounts = currentData[0] || {
      totalSensors: 0,
      onlineSensors: 0,
      dangerSensors: 0
    };
    
    res.json({
      success: true,
      data: {
        statistics: stats,
        sensorCounts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;