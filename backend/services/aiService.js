const lstmModel = require('./lstmModel');
const SensorData = require('../models/SensorData');

class AIService {
  constructor() {
    this.isInitialized = false;
    this.sensorHistory = [];
    this.maxHistoryLength = 10; // Keep last 10 readings for LSTM
  }

  // Initialize AI service
  async initialize() {
    try {
      console.log('🤖 Initializing AI Service...');
      
      // Load LSTM model
      await lstmModel.loadModel();
      
      // Load recent sensor data from database
      await this.loadSensorHistory();
      
      this.isInitialized = true;
      console.log('✅ AI Service initialized successfully');
      
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize AI Service:', error);
      return false;
    }
  }

  // Load recent sensor data from database
  async loadSensorHistory() {
    try {
      const recentData = await SensorData.find()
        .sort({ timestamp: -1 })
        .limit(this.maxHistoryLength)
        .lean();
      
      // Convert to format expected by LSTM
      this.sensorHistory = recentData.map(data => ({
        temperature: data.temperature || 25,
        humidity: data.humidity || 60,
        mq2: data.sensors?.ammonia?.value || 1000,
        mq3: data.sensors?.methane?.value || 900,
        mq4: data.sensors?.ethanol?.value || 100,
        mq5: 2000, // Default value if not available
        mq135: data.sensors?.hydrogenSulfide?.value || 50,
        mq136: 300,  // Default value
        mq137: 700,  // Default value
        mq138: 60,   // Default value
        timestamp: data.timestamp
      })).reverse(); // Reverse to get chronological order
      
      console.log(`📊 Loaded ${this.sensorHistory.length} sensor readings for LSTM context`);
    } catch (error) {
      console.error('❌ Error loading sensor history:', error);
      // Initialize with default values if database is empty
      this.initializeDefaultHistory();
    }
  }

  // Initialize with default sensor history
  initializeDefaultHistory() {
    const defaultReading = {
      temperature: 25,
      humidity: 60,
      mq2: 1000,
      mq3: 900,
      mq4: 100,
      mq5: 2000,
      mq135: 50,
      mq136: 300,
      mq137: 700,
      mq138: 60,
      timestamp: new Date()
    };

    // Create 5 default readings
    this.sensorHistory = Array(5).fill(null).map((_, index) => ({
      ...defaultReading,
      timestamp: new Date(Date.now() - (4 - index) * 60000) // 5 minutes ago to now
    }));
  }

  // Add new sensor reading to history
  addSensorReading(sensorData) {
    const reading = {
      temperature: sensorData.temperature || 25,
      humidity: sensorData.humidity || 60,
      mq2: sensorData.sensors?.ammonia?.value || 1000,
      mq3: sensorData.sensors?.methane?.value || 900,
      mq4: sensorData.sensors?.ethanol?.value || 100,
      mq5: 2000,
      mq135: sensorData.sensors?.hydrogenSulfide?.value || 50,
      mq136: 300,
      mq137: 700,
      mq138: 60,
      timestamp: new Date()
    };

    this.sensorHistory.push(reading);

    // Keep only the last maxHistoryLength readings
    if (this.sensorHistory.length > this.maxHistoryLength) {
      this.sensorHistory = this.sensorHistory.slice(-this.maxHistoryLength);
    }

    console.log(`📈 Added sensor reading. History length: ${this.sensorHistory.length}`);
  }

  // Analyze food sample using LSTM
  async analyzeFoodSample(sampleInfo = {}) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      console.log('🔬 Starting food sample analysis with LSTM...');

      // Use current sensor history for analysis
      if (this.sensorHistory.length === 0) {
        throw new Error('No sensor data available for analysis');
      }

      // Perform LSTM prediction
      const lstmResult = await lstmModel.predictSafety(this.sensorHistory);

      // Enhance result with sample information
      const enhancedResult = {
        ...lstmResult,
        sampleInfo: {
          foodType: sampleInfo.foodType || 'Unknown',
          sampleSource: sampleInfo.sampleSource || 'Unknown',
          batchId: sampleInfo.batchId || 'N/A',
          collectionTime: sampleInfo.collectionTime || new Date(),
          storageConditions: sampleInfo.storageConditions || 'Unknown'
        },
        sensorData: {
          currentReading: this.sensorHistory[this.sensorHistory.length - 1],
          dataPoints: this.sensorHistory.length,
          timeRange: this.getTimeRange()
        },
        analysisMetadata: {
          modelType: 'LSTM',
          modelVersion: '1.0.0',
          analysisTime: new Date(),
          confidenceLevel: this.getConfidenceLevel(lstmResult.confidence)
        }
      };

      console.log('✅ LSTM analysis completed:', {
        prediction: enhancedResult.prediction,
        confidence: enhancedResult.confidence,
        safetyScore: enhancedResult.safetyScore
      });

      return enhancedResult;

    } catch (error) {
      console.error('❌ Error in food sample analysis:', error);
      
      // Return fallback analysis
      return this.getFallbackAnalysis(sampleInfo);
    }
  }

  // Get time range of sensor data
  getTimeRange() {
    if (this.sensorHistory.length < 2) {
      return 'Insufficient data';
    }

    const first = this.sensorHistory[0].timestamp;
    const last = this.sensorHistory[this.sensorHistory.length - 1].timestamp;
    const duration = last - first;

    if (duration < 60000) {
      return `${Math.round(duration / 1000)} seconds`;
    } else if (duration < 3600000) {
      return `${Math.round(duration / 60000)} minutes`;
    } else {
      return `${Math.round(duration / 3600000)} hours`;
    }
  }

  // Get confidence level description
  getConfidenceLevel(confidence) {
    if (confidence >= 95) return 'Very High';
    if (confidence >= 85) return 'High';
    if (confidence >= 75) return 'Medium';
    if (confidence >= 65) return 'Low';
    return 'Very Low';
  }

  // Fallback analysis if LSTM fails
  getFallbackAnalysis(sampleInfo) {
    console.log('🔄 Using fallback analysis method');

    const latestReading = this.sensorHistory[this.sensorHistory.length - 1] || {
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

    // Simple rule-based analysis
    let riskScore = 0;
    let explanation = 'Using rule-based analysis (LSTM unavailable): ';

    // Check various sensor thresholds
    if (latestReading.mq135 > 100) {
      riskScore += 30;
      explanation += `High MQ-135 (${latestReading.mq135}) indicates possible ammonia. `;
    }
    
    if (latestReading.mq137 > 800) {
      riskScore += 25;
      explanation += `Elevated MQ-137 (${latestReading.mq137}) suggests combustion gases. `;
    }
    
    if (latestReading.mq138 > 100) {
      riskScore += 25;
      explanation += `High MQ-138 (${latestReading.mq138}) indicates organic compounds. `;
    }

    let prediction, safetyScore, contaminationType;

    if (riskScore >= 60) {
      prediction = 'dangerous';
      safetyScore = 100 - riskScore;
      contaminationType = 'Chemical contamination detected';
    } else if (riskScore >= 30) {
      prediction = 'moderate';
      safetyScore = 100 - riskScore;
      contaminationType = 'Mild contamination present';
    } else {
      prediction = 'safe';
      safetyScore = 95;
      contaminationType = 'None detected';
      explanation += 'All readings within normal ranges.';
    }

    return {
      prediction,
      confidence: 70,
      safetyScore,
      contaminationType,
      explanation,
      recommendations: this.getRecommendations(prediction),
      sampleInfo: {
        foodType: sampleInfo.foodType || 'Unknown',
        sampleSource: sampleInfo.sampleSource || 'Unknown',
        batchId: sampleInfo.batchId || 'N/A',
        collectionTime: sampleInfo.collectionTime || new Date(),
        storageConditions: sampleInfo.storageConditions || 'Unknown'
      },
      sensorData: {
        currentReading: latestReading,
        dataPoints: this.sensorHistory.length,
        timeRange: this.getTimeRange()
      },
      analysisMetadata: {
        modelType: 'Rule-based',
        modelVersion: '1.0.0',
        analysisTime: new Date(),
        confidenceLevel: 'Medium'
      }
    };
  }

  // Get recommendations based on prediction
  getRecommendations(prediction) {
    switch (prediction) {
      case 'dangerous':
        return [
          '⚠️ DO NOT CONSUME - High contamination risk',
          'Immediately quarantine the food sample',
          'Report to food safety authorities',
          'Check storage conditions and supplier',
          'Dispose following safety protocols'
        ];
      
      case 'moderate':
        return [
          '⚠️ Exercise caution - Mild contamination detected',
          'Conduct additional testing if possible',
          'Monitor for changes in odor/appearance',
          'Consider shorter storage time',
          'Review storage conditions'
        ];
      
      case 'safe':
        return [
          '✅ Safe for consumption',
          'Store under recommended conditions',
          'Monitor for any changes over time',
          'Follow standard food safety protocols',
          'Record readings for trend analysis'
        ];
      
      default:
        return ['Unable to determine recommendations - insufficient data'];
    }
  }

  // Get model status and information
  getModelStatus() {
    return {
      isInitialized: this.isInitialized,
      modelType: 'LSTM',
      sensorHistoryLength: this.sensorHistory.length,
      maxHistoryLength: this.maxHistoryLength,
      lastReading: this.sensorHistory.length > 0 ? 
        this.sensorHistory[this.sensorHistory.length - 1].timestamp : null,
      capabilities: [
        'Time-series analysis with LSTM',
        'Multi-sensor data fusion',
        'Real-time prediction',
        'Confidence scoring',
        'Risk classification'
      ]
    };
  }

  // Train model with new data (admin function)
  async retrainModel(datasetPath) {
    try {
      console.log('🎓 Starting model retraining...');
      
      const result = await lstmModel.trainModel(datasetPath);
      
      console.log('✅ Model retraining completed');
      
      return {
        success: true,
        message: 'Model retrained successfully',
        trainingHistory: result
      };
      
    } catch (error) {
      console.error('❌ Model retraining failed:', error);
      
      return {
        success: false,
        message: 'Model retraining failed',
        error: error.message
      };
    }
  }
}

// Create and export singleton instance
const aiService = new AIService();

module.exports = aiService;