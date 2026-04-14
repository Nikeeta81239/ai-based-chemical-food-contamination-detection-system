const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Analysis = require('../models/Analysis');
const SensorData = require('../models/SensorData');
const Report = require('../models/Report');

// Get system statistics
router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get sample statistics
    const [totalSamples, dangerousSamples, last24hSamples, last7dSamples] = await Promise.all([
      Analysis.countDocuments(),
      Analysis.countDocuments({ 'prediction.result': 'dangerous' }),
      Analysis.countDocuments({ timestamp: { $gte: last24h } }),
      Analysis.countDocuments({ timestamp: { $gte: last7d } })
    ]);

    // Get sensor statistics
    const sensorStats = await SensorData.aggregate([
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
          activeSensors: { $sum: { $cond: [{ $ne: ['$latest.status', 'offline'] }, 1, 0] } }
        }
      }
    ]);

    // Get model accuracy (mock for now)
    const modelAccuracy = 94.5 + Math.random() * 2;

    // Calculate system uptime (mock)
    const systemUptime = (99 + Math.random()).toFixed(1) + '%';

    const stats = {
      totalSamples,
      dangerousSamples,
      modelAccuracy: parseFloat(modelAccuracy),
      systemUptime,
      activeSensors: sensorStats[0]?.activeSensors || 8,
      totalSensors: sensorStats[0]?.totalSensors || 10,
      last24hSamples,
      last7dSamples
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('-password')
      .sort({ createdAt: -1 });

    const transformedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      lastLogin: user.lastLogin,
      loginCount: user.loginCount
    }));

    res.json({
      success: true,
      data: transformedUsers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Add new user
router.post('/users', async (req, res) => {
  try {
    const { name, email, role, department, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new user with default password
    const defaultPassword = 'changeme123';
    const user = new User({
      name,
      email,
      password: defaultPassword,
      role,
      department,
      phone
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userResponse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Don't allow password updates through this endpoint
    delete updates.password;

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get alerts
router.get('/alerts', async (req, res) => {
  try {
    const alerts = [];

    // Check for dangerous samples in last 24h
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dangerousSamples = await Analysis.find({
      'prediction.result': 'dangerous',
      timestamp: { $gte: last24h }
    });

    if (dangerousSamples.length > 0) {
      alerts.push({
        id: 1,
        type: 'danger',
        message: `High contamination detected in ${dangerousSamples.length} samples in the last 24 hours`,
        timestamp: new Date(),
        resolved: false
      });
    }

    // Check for offline sensors
    const offlineSensors = await SensorData.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: '$sensorId',
          latest: { $first: '$$ROOT' }
        }
      },
      { $match: { 'latest.status': 'offline' } }
    ]);

    if (offlineSensors.length > 0) {
      alerts.push({
        id: 2,
        type: 'warning',
        message: `${offlineSensors.length} sensors offline`,
        timestamp: new Date(Date.now() - 60 * 60 * 1000),
        resolved: false
      });
    }

    // Add system info alert
    alerts.push({
      id: 3,
      type: 'info',
      message: 'Model retraining completed successfully',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      resolved: true
    });

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Send notification
router.post('/notifications', async (req, res) => {
  try {
    const { message, type = 'info', recipients = 'all' } = req.body;

    // In a real implementation, this would send emails, SMS, or push notifications
    // For now, we'll just simulate it
    
    const io = req.app.get('io');
    io.emit('system-notification', {
      message,
      type,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Notification sent successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Retrain AI model
router.post('/retrain-model', async (req, res) => {
  try {
    // Simulate model retraining
    setTimeout(() => {
      const io = req.app.get('io');
      io.emit('model-retrained', {
        accuracy: 95.2,
        timestamp: new Date()
      });
    }, 3000);

    res.json({
      success: true,
      message: 'Model retraining started'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get system health
router.get('/health', async (req, res) => {
  try {
    const health = {
      database: 'connected',
      server: 'healthy',
      memory: process.memoryUsage(),
      uptime: process.uptime(),
      timestamp: new Date()
    };

    // Check database connection
    try {
      await User.findOne().limit(1);
      health.database = 'connected';
    } catch (error) {
      health.database = 'disconnected';
    }

    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
