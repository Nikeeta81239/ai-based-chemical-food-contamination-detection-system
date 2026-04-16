const aiService = require('../services/aiService');
const SensorData = require('../models/SensorData');
const Report = require('../models/Report');
const Sample = require('../models/Sample');

class PredictionController {
  // Initialize AI service on server start
  async initialize(req, res) {
    try {
      const success = await aiService.initialize();
      
      if (success) {
        res.status(200).json({
          success: true,
          message: 'AI Service initialized successfully',
          data: aiService.getModelStatus()
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to initialize AI Service'
        });
      }
    } catch (error) {
      console.error('Initialization error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during initialization',
        error: error.message
      });
    }
  }

  // Analyze food sample using LSTM
  async analyzeFood(req, res) {
    try {
      const { sampleInfo, sensorData } = req.body;

      console.log('🔬 Received food analysis request:', {
        sampleInfo,
        hasSensorData: !!sensorData
      });

      // Add sensor data to AI service history if provided
      if (sensorData) {
        aiService.addSensorReading(sensorData);
        
        // Save sensor data to database
        await this.saveSensorData(sensorData);
      }

      // Perform LSTM analysis
      const analysisResult = await aiService.analyzeFoodSample(sampleInfo);

      // Save analysis result to database
      const savedReport = await this.saveAnalysisReport(analysisResult, sampleInfo, req.user.id);

      console.log('✅ Analysis completed:', {
        prediction: analysisResult.prediction,
        confidence: analysisResult.confidence,
        reportId: savedReport._id
      });

      res.status(200).json({
        success: true,
        message: 'Food analysis completed successfully',
        data: {
          ...analysisResult,
          reportId: savedReport._id,
          timestamp: new Date()
        }
      });

    } catch (error) {
      console.error('❌ Analysis error:', error);
      res.status(500).json({
        success: false,
        message: 'Error during food analysis',
        error: error.message
      });
    }
  }

  // Get AI model status
  async getModelStatus(req, res) {
    try {
      const status = aiService.getModelStatus();
      
      res.status(200).json({
        success: true,
        data: status
      });
    } catch (error) {
      console.error('Status error:', error);
      res.status(500).json({
        success: false,
        message: 'Error getting model status',
        error: error.message
      });
    }
  }

  // Retrain model with new dataset (admin only)
  async retrainModel(req, res) {
    try {
      const { datasetPath } = req.body;

      if (!datasetPath) {
        return res.status(400).json({
          success: false,
          message: 'Dataset path is required'
        });
      }

      console.log('🎓 Starting model retraining with dataset:', datasetPath);

      const result = await aiService.retrainModel(datasetPath);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: result.message,
          data: result.trainingHistory
        });
      } else {
        res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

    } catch (error) {
      console.error('❌ Retraining error:', error);
      res.status(500).json({
        success: false,
        message: 'Error during model retraining',
        error: error.message
      });
    }
  }

  // Get analysis history
  async getAnalysisHistory(req, res) {
    try {
      const { limit = 10, offset = 0, foodType, prediction } = req.query;

      // Build query
      const query = {};
      if (foodType) query['sampleInfo.foodType'] = foodType;
      if (prediction) query.prediction = prediction;

      const reports = await Report.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(parseInt(offset))
        .lean();

      const total = await Report.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          reports,
          pagination: {
            total,
            limit: parseInt(limit),
            offset: parseInt(offset),
            pages: Math.ceil(total / parseInt(limit))
          }
        }
      });

    } catch (error) {
      console.error('History error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching analysis history',
        error: error.message
      });
    }
  }

  // Get specific analysis by ID
  async getAnalysisById(req, res) {
    try {
      const { id } = req.params;

      const report = await Report.findById(id).lean();

      if (!report) {
        return res.status(404).json({
          success: false,
          message: 'Analysis report not found'
        });
      }

      res.status(200).json({
        success: true,
        data: report
      });

    } catch (error) {
      console.error('Get analysis error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching analysis',
        error: error.message
      });
    }
  }

  // Save sensor data to database
  async saveSensorData(sensorData) {
    try {
      const sensorEntry = new SensorData({
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        sensors: {
          ammonia: { value: sensorData.sensors?.ammonia?.value || 0, unit: 'ppm' },
          methane: { value: sensorData.sensors?.methane?.value || 0, unit: 'ppm' },
          ethanol: { value: sensorData.sensors?.ethanol?.value || 0, unit: 'ppm' },
          hydrogenSulfide: { value: sensorData.sensors?.hydrogenSulfide?.value || 0, unit: 'ppm' }
        },
        timestamp: new Date()
      });

      await sensorEntry.save();
      console.log('💾 Sensor data saved to database');
      
    } catch (error) {
      console.error('❌ Error saving sensor data:', error);
      // Don't throw error, just log it
    }
  }

  // Save analysis report to database
  async saveAnalysisReport(analysisResult, sampleInfo, userId = null) {
    try {
      const report = new Report({
        results: {
          prediction: analysisResult.prediction,
          confidence: analysisResult.confidence,
          safetyScore: analysisResult.safetyScore,
          contaminationType: analysisResult.contaminationType,
          explanation: analysisResult.explanation
        },
        recommendations: analysisResult.recommendations,
        sampleInfo: {
          ...sampleInfo,
          ...analysisResult.sampleInfo
        },
        sensorData: analysisResult.sensorData,
        analysisMetadata: analysisResult.analysisMetadata,
        createdAt: new Date()
      });

      const savedReport = await report.save();
      console.log('📋 Analysis report saved to database');

      // Also create a Sample entry for the Control Officer Dashboard
      const sample = new Sample({
        foodItem: sampleInfo.foodType || 'Sensor Sample',
        reportText: sampleInfo.reportText || `Sensor scan for ${sampleInfo.foodType}`,
        department: sampleInfo.location || 'Sensor Test Lab',
        batchNumber: sampleInfo.sampleSource || 'N/A',
        submittedBy: userId,
        analyzedBy: userId,
        status: 'Pending',
        aiAnalysis: {
          result: analysisResult.prediction === 'safe' ? 'Safe' : (analysisResult.prediction === 'moderate' ? 'Moderate' : 'Dangerous'),
          risk_level: analysisResult.prediction === 'safe' ? 'Low' : (analysisResult.prediction === 'moderate' ? 'Medium' : 'High'),
          confidence: analysisResult.confidence / 100,
          chemicals_detected: analysisResult.contaminationType ? analysisResult.contaminationType.split(', ') : []
        },
        riskLevel: analysisResult.prediction === 'safe' ? 'Low' : (analysisResult.prediction === 'moderate' ? 'Medium' : 'High'),
        result: analysisResult.prediction === 'safe' ? 'Safe' : 'Contaminated',
        analysisDate: new Date()
      });

      await sample.save();
      console.log('📦 Sample record created for dashboard');
      
      return savedReport;
      
    } catch (error) {
      console.error('❌ Error saving analysis report:', error);
      // Don't throw error, just log it
      return null;
    }
  }

  // Get real-time sensor data for LSTM input
  async getRealTimeSensorData(req, res) {
    try {
      const recentData = await SensorData.find()
        .sort({ timestamp: -1 })
        .limit(10)
        .lean();

      // Format for LSTM input
      const formattedData = recentData.map(data => ({
        temperature: data.temperature,
        humidity: data.humidity,
        mq2: data.sensors?.ammonia?.value || 1000,
        mq3: data.sensors?.methane?.value || 900,
        mq4: data.sensors?.ethanol?.value || 100,
        mq5: 2000,
        mq135: data.sensors?.hydrogenSulfide?.value || 50,
        mq136: 300,
        mq137: 700,
        mq138: 60,
        timestamp: data.timestamp
      })).reverse();

      res.status(200).json({
        success: true,
        data: {
          sensorReadings: formattedData,
          count: formattedData.length,
          timeRange: formattedData.length > 1 ? 
            `${Math.round((formattedData[formattedData.length - 1].timestamp - formattedData[0].timestamp) / 60000)} minutes` : 
            'Insufficient data'
        }
      });

    } catch (error) {
      console.error('Real-time data error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching real-time sensor data',
        error: error.message
      });
    }
  }

  // Simulate sensor data for testing
  async simulateSensorData(req, res) {
    try {
      const { count = 5, variation = 'normal' } = req.body;

      const simulatedData = [];
      const baseReading = {
        temperature: 25,
        humidity: 60,
        mq2: 1000,
        mq3: 900,
        mq4: 100,
        mq5: 2000,
        mq135: 50,
        mq136: 300,
        mq137: 700,
        mq138: 60
      };

      for (let i = 0; i < count; i++) {
        const reading = { ...baseReading };
        
        // Add variation based on type
        switch (variation) {
          case 'contaminated':
            reading.mq135 += Math.random() * 100 + 50;
            reading.mq137 += Math.random() * 200 + 100;
            reading.mq138 += Math.random() * 80 + 40;
            reading.temperature += Math.random() * 5;
            break;
          
          case 'mild':
            reading.mq135 += Math.random() * 50 + 20;
            reading.mq137 += Math.random() * 100 + 50;
            reading.temperature += Math.random() * 2;
            break;
          
          default: // normal
            reading.mq2 += (Math.random() - 0.5) * 200;
            reading.mq3 += (Math.random() - 0.5) * 200;
            reading.temperature += (Math.random() - 0.5) * 4;
            reading.humidity += (Math.random() - 0.5) * 10;
        }

        reading.timestamp = new Date(Date.now() - (count - i - 1) * 60000);
        simulatedData.push(reading);

        // Add to AI service
        aiService.addSensorReading({
          temperature: reading.temperature,
          humidity: reading.humidity,
          sensors: {
            ammonia: { value: reading.mq2 },
            methane: { value: reading.mq3 },
            ethanol: { value: reading.mq4 },
            hydrogenSulfide: { value: reading.mq135 }
          }
        });
      }

      res.status(200).json({
        success: true,
        message: `Generated ${count} simulated sensor readings`,
        data: {
          readings: simulatedData,
          variation,
          count
        }
      });

    } catch (error) {
      console.error('Simulation error:', error);
      res.status(500).json({
        success: false,
        message: 'Error simulating sensor data',
        error: error.message
      });
    }
  }
}

// Create and export controller instance
const predictionController = new PredictionController();

module.exports = predictionController;