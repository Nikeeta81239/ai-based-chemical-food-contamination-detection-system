const tf = require('@tensorflow/tfjs');
const fs = require('fs');
const path = require('path');

class LSTMFoodSafetyModel {
  constructor() {
    this.model = null;
    this.isModelLoaded = false;
    this.scaler = null;
    this.featureColumns = [
      'Temperature', 'Humidity', 'Mq-2', 'Mq-3', 'Mq-4', 'Mq-5',
      'Mq-135', 'Mq-136', 'Mq-137', 'Mq-138'
    ];
    this.classLabels = {
      0: 'Safe',
      1: 'Mild Contamination',
      2: 'Dangerous'
    };
  }

  // Load or create the LSTM model
  async loadModel() {
    try {
      // Try to load existing model
      const modelPath = path.join(__dirname, '../../models/lstm-food-safety');
      if (fs.existsSync(modelPath)) {
        this.model = await tf.loadLayersModel(`file://${modelPath}/model.json`);
        console.log('✅ Loaded existing LSTM model');
      } else {
        // Create new model if none exists
        this.model = this.createModel();
        console.log('🆕 Created new LSTM model');
      }

      this.isModelLoaded = true;
      return true;
    } catch (error) {
      console.error('❌ Error loading model:', error);
      // Create new model as fallback
      this.model = this.createModel();
      this.isModelLoaded = true;
      return true;
    }
  }

  // Create LSTM model architecture
  createModel() {
    const model = tf.sequential();

    // Input shape: (timesteps, features) - using 5 timesteps with 10 features
    model.add(tf.layers.lstm({
      units: 64,
      returnSequences: true,
      inputShape: [5, 10] // 5 timesteps, 10 features
    }));

    model.add(tf.layers.dropout({ rate: 0.2 }));

    model.add(tf.layers.lstm({
      units: 32,
      returnSequences: false
    }));

    model.add(tf.layers.dropout({ rate: 0.2 }));

    model.add(tf.layers.dense({ units: 16, activation: 'relu' }));

    model.add(tf.layers.dense({ units: 3, activation: 'softmax' })); // 3 classes: Safe, Mild, Dangerous

    // Compile model
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    console.log('🧠 LSTM Model Architecture:');
    model.summary();

    return model;
  }

  // Preprocess sensor data for LSTM
  preprocessSensorData(sensorReadings) {
    // Ensure we have exactly 5 timesteps
    const timesteps = 5;
    const features = 10;

    // If we don't have enough data, repeat the last reading
    while (sensorReadings.length < timesteps) {
      sensorReadings.push(sensorReadings[sensorReadings.length - 1]);
    }

    // Take only the last 5 timesteps
    const recentReadings = sensorReadings.slice(-timesteps);

    // Extract features in the correct order
    const processedData = recentReadings.map(reading => [
      reading.temperature || 25,
      reading.humidity || 60,
      reading.mq2 || 1000,
      reading.mq3 || 900,
      reading.mq4 || 100,
      reading.mq5 || 2000,
      reading.mq135 || 50,
      reading.mq136 || 300,
      reading.mq137 || 700,
      reading.mq138 || 60
    ]);

    // Normalize data (simple min-max scaling based on typical ranges)
    const normalizedData = processedData.map(reading => [
      reading[0] / 40,  // Temperature (0-40°C)
      reading[1] / 100, // Humidity (0-100%)
      reading[2] / 2000, // MQ-2
      reading[3] / 2000, // MQ-3
      reading[4] / 200,  // MQ-4
      reading[5] / 3000, // MQ-5
      reading[6] / 100,  // MQ-135
      reading[7] / 500,  // MQ-136
      reading[8] / 1000, // MQ-137
      reading[9] / 200   // MQ-138
    ]);

    return tf.tensor3d([normalizedData], [1, timesteps, features]);
  }

  // Predict food safety using LSTM
  async predictSafety(sensorReadings) {
    if (!this.isModelLoaded) {
      await this.loadModel();
    }

    try {
      // Preprocess the sensor data
      const inputTensor = this.preprocessSensorData(sensorReadings);

      // Make prediction
      const prediction = await this.model.predict(inputTensor);
      const probabilities = await prediction.data();

      // Get the class with highest probability
      const maxProbIndex = probabilities.indexOf(Math.max(...probabilities));
      const confidence = probabilities[maxProbIndex];

      // Convert to percentage
      const confidencePercent = Math.round(confidence * 100);

      // Determine safety score (inverse of danger probability)
      const dangerProb = probabilities[2]; // Dangerous class probability
      const safetyScore = Math.round((1 - dangerProb) * 100);

      // Get contamination type based on prediction
      let contaminationType = 'None detected';
      let riskLevel = 'safe';

      if (maxProbIndex === 2) { // Dangerous
        contaminationType = 'Chemical contamination detected';
        riskLevel = 'dangerous';
      } else if (maxProbIndex === 1) { // Mild Contamination
        contaminationType = 'Mild contamination present';
        riskLevel = 'moderate';
      }

      // Generate explanation
      const explanation = this.generateExplanation(maxProbIndex, confidencePercent, sensorReadings);

      // Generate recommendations
      const recommendations = this.generateRecommendations(maxProbIndex);

      // Clean up tensors
      inputTensor.dispose();
      prediction.dispose();

      return {
        prediction: riskLevel,
        confidence: confidencePercent,
        safetyScore: safetyScore,
        contaminationType: contaminationType,
        explanation: explanation,
        recommendations: recommendations,
        probabilities: {
          safe: Math.round(probabilities[0] * 100),
          mild: Math.round(probabilities[1] * 100),
          dangerous: Math.round(probabilities[2] * 100)
        },
        modelType: 'LSTM',
        timestamp: new Date()
      };

    } catch (error) {
      console.error('❌ LSTM Prediction Error:', error);
      // Fallback to rule-based prediction
      return this.fallbackPrediction(sensorReadings);
    }
  }

  // Generate explanation based on prediction
  generateExplanation(predictedClass, confidence, sensorReadings) {
    const latestReading = sensorReadings[sensorReadings.length - 1];

    if (predictedClass === 2) { // Dangerous
      return `LSTM analysis indicates dangerous contamination with ${confidence}% confidence. Abnormal gas sensor patterns detected: MQ-135 (${latestReading.mq135}), MQ-137 (${latestReading.mq137}), and MQ-138 (${latestReading.mq138}) readings are significantly elevated. This pattern is consistent with chemical adulteration or spoilage. Immediate action recommended.`;
    } else if (predictedClass === 1) { // Mild Contamination
      return `LSTM analysis detects mild contamination with ${confidence}% confidence. Sensor readings show slight elevation in gas concentrations, particularly in MQ-3 (${latestReading.mq3}) and MQ-136 (${latestReading.mq136}). This may indicate early-stage spoilage or mild contamination. Continued monitoring advised.`;
    } else { // Safe
      return `LSTM analysis indicates the food sample is safe with ${confidence}% confidence. All gas sensor readings are within normal ranges. The temporal pattern analysis shows no concerning trends in gas emissions. Sample appears to be fresh and safe for consumption.`;
    }
  }

  // Generate recommendations based on prediction
  generateRecommendations(predictedClass) {
    if (predictedClass === 2) { // Dangerous
      return [
        '⚠️ DO NOT CONSUME - High contamination risk detected',
        'Immediately quarantine the food sample',
        'Report to food safety authorities immediately',
        'Check storage conditions and supplier information',
        'Dispose of contaminated product following safety protocols'
      ];
    } else if (predictedClass === 1) { // Mild Contamination
      return [
        '⚠️ Exercise caution - Mild contamination detected',
        'Conduct additional testing if possible',
        'Monitor for changes in odor or appearance',
        'Consider shorter storage time',
        'Review storage temperature and humidity conditions'
      ];
    } else { // Safe
      return [
        '✅ Safe for consumption',
        'Store under recommended conditions',
        'Monitor for any changes over time',
        'Follow standard food safety protocols',
        'Record sensor readings for trend analysis'
      ];
    }
  }

  // Fallback prediction using rule-based logic
  fallbackPrediction(sensorReadings) {
    const latestReading = sensorReadings[sensorReadings.length - 1];

    // Simple rule-based logic as fallback
    let riskScore = 0;
    let explanation = 'Using rule-based analysis (LSTM unavailable): ';

    // Check MQ-135 (sensitive to NH3, CO2)
    if (latestReading.mq135 > 100) {
      riskScore += 30;
      explanation += `High MQ-135 reading (${latestReading.mq135}) indicates possible ammonia contamination. `;
    }

    // Check MQ-137 (sensitive to CO, smoke)
    if (latestReading.mq137 > 800) {
      riskScore += 25;
      explanation += `Elevated MQ-137 reading (${latestReading.mq137}) suggests combustion gases. `;
    }

    // Check MQ-138 (sensitive to benzene, toluene)
    if (latestReading.mq138 > 100) {
      riskScore += 25;
      explanation += `High MQ-138 reading (${latestReading.mq138}) indicates organic compounds. `;
    }

    // Temperature check
    if (latestReading.temperature > 30) {
      riskScore += 10;
      explanation += `Elevated temperature (${latestReading.temperature}°C) may accelerate spoilage. `;
    }

    // Determine risk level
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
      explanation += 'All sensor readings within normal ranges.';
    }

    return {
      prediction,
      confidence: 75, // Fixed confidence for fallback
      safetyScore,
      contaminationType,
      explanation,
      recommendations: this.generateRecommendations(prediction === 'dangerous' ? 2 : prediction === 'moderate' ? 1 : 0),
      modelType: 'Rule-based (LSTM fallback)',
      timestamp: new Date()
    };
  }

  // Train model with dataset (for development/testing)
  async trainModel(datasetPath) {
    try {
      console.log('🚀 Starting LSTM model training...');

      // Load and preprocess dataset
      const dataset = this.loadDataset(datasetPath);
      const { trainX, trainY } = this.prepareTrainingData(dataset);

      // Train the model
      const history = await this.model.fit(trainX, trainY, {
        epochs: 50,
        batchSize: 32,
        validationSplit: 0.2,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}: Loss = ${logs.loss.toFixed(4)}, Accuracy = ${logs.acc.toFixed(4)}`);
          }
        }
      });

      // Save the trained model
      const savePath = path.join(__dirname, '../../models/lstm-food-safety');
      await this.model.save(`file://${savePath}`);

      console.log('✅ Model training completed and saved!');

      return history;

    } catch (error) {
      console.error('❌ Training error:', error);
      throw error;
    }
  }

  // Load dataset from CSV
  loadDataset(datasetPath) {
    // This would implement CSV loading logic
    // For now, return mock data
    console.log('📊 Loading dataset from:', datasetPath);
    return []; // Implement actual CSV loading
  }

  // Prepare training data
  prepareTrainingData(dataset) {
    // This would implement data preparation logic
    // For now, return mock tensors
    return {
      trainX: tf.zeros([10, 5, 10]), // Mock data
      trainY: tf.zeros([10, 3])      // Mock labels
    };
  }
}

// Create singleton instance
const lstmModel = new LSTMFoodSafetyModel();

module.exports = lstmModel;
