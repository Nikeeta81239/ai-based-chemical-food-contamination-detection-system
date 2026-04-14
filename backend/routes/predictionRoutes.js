const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Initialize AI service
router.post('/initialize', predictionController.initialize);

// Analyze food sample using LSTM
router.post('/', protect, predictionController.analyzeFood);

// Get AI model status
router.get('/status', protect, predictionController.getModelStatus);

// Get analysis history
router.get('/history', protect, predictionController.getAnalysisHistory);

// Get specific analysis by ID
router.get('/:id', protect, predictionController.getAnalysisById);

// Get real-time sensor data for LSTM
router.get('/sensors/realtime', protect, predictionController.getRealTimeSensorData);

// Simulate sensor data (for testing)
router.post('/sensors/simulate', protect, predictionController.simulateSensorData);

// Retrain model (admin only)
router.post('/retrain', protect, authorize('admin'), predictionController.retrainModel);

module.exports = router;