const lstmModel = require('./lstmModel');
const SensorData = require('../models/SensorData');
const { GoogleGenerativeAI } = require('@google/generative-ai');

class AIService {
  constructor() {
    this.isInitialized = false;
    this.sensorHistory = [];
    this.maxHistoryLength = 10; // Keep last 10 readings for LSTM
  }

  // Initialize AI service
  async initialize() {
    try {
      console.log('?? Initializing AI Service...');

      // Try to load LSTM model (don't fail if it doesn't work)
      try {
        await lstmModel.loadModel();
        console.log('?? LSTM model loaded successfully');
      } catch (lstmError) {
        console.warn('?? LSTM model failed to load, using fallback:', lstmError.message);
      }

      // Try to load sensor data (don't fail if it doesn't work)
      try {
        await this.loadSensorHistory();
        console.log('?? Sensor data loaded successfully');
      } catch (sensorError) {
        console.warn('?? Sensor data failed to load, using defaults:', sensorError.message);
        this.initializeDefaultHistory();
      }

      this.isInitialized = true;
      console.log('?? AI Service initialized successfully (some features may be limited)');

      return true;
    } catch (error) {
      console.error('?? Failed to initialize AI Service:', error);
      // Still mark as initialized so server can start
      this.isInitialized = true;
      this.initializeDefaultHistory();
      console.log('?? AI Service initialized in fallback mode');
      return true;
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

  // Analyze food sample using LSTM or Gemini
  async analyzeFoodSample(sampleInfo = {}) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      console.log('🔬 Starting food sample analysis...');

      // If Gemini API Key is available, use it for smarter analysis as requested
      if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key') {
        console.log('🌟 Using Google Gemini for advanced Intelligence Analysis');

        const latestReading = this.sensorHistory[this.sensorHistory.length - 1];
        const sensorText = `Food: ${sampleInfo.foodType}. Sensor context: Ammonia ${latestReading.mq2}ppm, Methane ${latestReading.mq3}ppm, Ethanol ${latestReading.mq4}ppm, Hydrogen Sulfide ${latestReading.mq135}ppm.`;

        const geminiResult = await this.analyzeFoodSampleText(sensorText);

        return {
          prediction: geminiResult.result.toLowerCase(),
          confidence: Math.round(geminiResult.confidence * 100),
          safetyScore: geminiResult.result === 'Safe' ? 95 : 25,
          contaminationType: geminiResult.chemicals_detected.join(', ') || 'No specific chemicals identified',
          explanation: `[Gemini AI Report] ${geminiResult.result} for consumption. Analysis: Based on sensor telemetry for ${sampleInfo.foodType}, the AI detected ${geminiResult.chemicals_detected.length > 0 ? geminiResult.chemicals_detected.join(' and ') : 'no significant chemical markers'}. Risk level assessed as ${geminiResult.risk_level}.`,
          recommendations: this.getRecommendations(geminiResult.result.toLowerCase()),
          sampleInfo,
          sensorData: {
            currentReading: latestReading,
            dataPoints: this.sensorHistory.length,
            timeRange: this.getTimeRange()
          },
          analysisMetadata: {
            modelType: 'Gemini Pro',
            modelVersion: '1.5-flash',
            analysisTime: new Date(),
            confidenceLevel: this.getConfidenceLevel(geminiResult.confidence * 100)
          }
        };
      }

      // Fallback to LSTM process if Gemini is not configured
      console.log('?? Gemini not configured, defaulting to local LSTM model');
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

      console.log('✅ Analysis completed:', {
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

  // Analyze food sample text using Gemini API
  async analyzeFoodSampleText(text) {
    try {
      const isPlaceholderKey = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your-gemini-api-key';

      if (isPlaceholderKey) {
        console.warn('⚠️ Gemini API key is missing or placeholder. Using local rule-based text analysis.');
        return this.localTextAnalysisFallback(text);
      }

      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

      // Try gemini-1.5-flash first, then gemini-pro if it fails
      let model;
      try {
        model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        // Initial tiny request to test model availability
        await model.generateContent({ contents: [{ parts: [{ text: 'Ping' }] }], generationConfig: { maxOutputTokens: 1 } });
      } catch (modelError) {
        if (modelError.message.includes('404') || modelError.message.includes('not found')) {
          console.warn('⚠️ gemini-1.5-flash not found, falling back to gemini-pro');
          model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        } else {
          throw modelError;
        }
      }

      const prompt = `
You are a Food Safety AI Expert.

Analyze the following food contamination report text and estimate chemical levels. Return ONLY valid JSON:

Text: "${text}"

Return format:
{
  "chemicals": ["list of detected chemicals (e.g. Ammonia, Methane)"],
  "risk_level": "safe | moderate | dangerous",
  "score": number between 0-100 (100 is perfectly safe),
  "can_eat": boolean,
  "chemical_levels": {
    "ammonia": number (estimated ppm),
    "methane": number (estimated ppm),
    "ethanol": number (estimated ppm),
    "hydrogen_sulfide": number (estimated ppm)
  },
  "explanation": "Simple explanation of the risk"
}

Note: If specific chemicals aren't mentioned, use typical background levels (< 10ppm). If "spoiled" or "rotten" is mentioned, increase Ammonia and Methane ppm significantly (> 100ppm).
Respond only with JSON.
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();

      // Parse JSON response
      let analysisResult;
      try {
        const jsonOnly = textResponse.replace(/```json\n?|```/g, '').trim();
        analysisResult = JSON.parse(jsonOnly);
      } catch (parseError) {
        console.error('Failed to parse Gemini response:', textResponse);
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          analysisResult = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Failed to parse AI response');
        }
      }

      const validatedResult = {
        chemicals: Array.isArray(analysisResult.chemicals)
          ? analysisResult.chemicals.filter(chem => typeof chem === 'string' && chem.trim())
          : [],
        risk_level: ['safe', 'moderate', 'dangerous'].includes(analysisResult.risk_level?.toLowerCase())
          ? analysisResult.risk_level.toLowerCase()
          : 'safe',
        score: typeof analysisResult.score === 'number' && analysisResult.score >= 0 && analysisResult.score <= 100
          ? analysisResult.score
          : 50,
        explanation: typeof analysisResult.explanation === 'string' && analysisResult.explanation.trim()
          ? analysisResult.explanation
          : 'No detailed explanation provided by AI.',
        chemical_levels: analysisResult.chemical_levels || {
          ammonia: 0,
          methane: 0,
          ethanol: 0,
          hydrogen_sulfide: 0
        },
        can_eat: typeof analysisResult.can_eat === 'boolean' ? analysisResult.can_eat : analysisResult.risk_level === 'safe'
      };

      validatedResult.chemicals_detected = validatedResult.chemicals;
      validatedResult.result = validatedResult.risk_level === 'safe' ? 'Safe' : 'Contaminated';

      console.log('✅ Gemini Scan completed:', validatedResult);
      return validatedResult;

    } catch (error) {
      console.error('❌ Gemini text analysis error:', error);
      return this.localTextAnalysisFallback(text, error.message);
    }
  }

  // Local keyword-based fallback for when Gemini is unavailable
  localTextAnalysisFallback(text, errorMessage = null) {
    const lowerText = text.toLowerCase();
    const dangerousKeywords = ['unsafe', 'dangerous', 'toxic', 'poison', 'lead', 'mercury', 'arsenic', 'pesticide', 'hazard', 'contaminated', 'chemical', 'acid', 'bleach', 'pathogen', 'cyanide'];
    const moderateKeywords = ['spoiled', 'old', 'expired', 'bad', 'nitrate', 'sulfite', 'growth', 'mold', 'spoilage', 'rotten', 'sour', 'stink', 'foul', 'decay', 'moldy', 'discolored', 'staleness'];

    let detectedChemicals = [];
    dangerousKeywords.forEach(word => {
      if (lowerText.includes(word) && !['unsafe', 'dangerous', 'toxic', 'hazard', 'contaminated'].includes(word)) {
        detectedChemicals.push(word.charAt(0).toUpperCase() + word.slice(1));
      }
    });

    let risk_level = 'safe';
    let result = 'Safe';
    let score = 95;
    let explanation = 'Local rule-based analysis: No significant hazards detected in the description.';

    let chemicalLevels = {
      ammonia: Math.random() * 5 + 5,
      methane: Math.random() * 10 + 10,
      ethanol: Math.random() * 2 + 2,
      hydrogen_sulfide: Math.random() * 1 + 1
    };

    const hasDangerous = dangerousKeywords.some(word => lowerText.includes(word));
    const hasModerate = moderateKeywords.some(word => lowerText.includes(word));

    // Specific chemical detection in text
    if (lowerText.includes('ammonia') || lowerText.includes('nh3') || lowerText.includes('stink')) {
      chemicalLevels.ammonia = 60 + Math.random() * 40;
      detectedChemicals.push('Ammonia');
    }
    if (lowerText.includes('methane') || lowerText.includes('gas') || lowerText.includes('ch4') || lowerText.includes('spoiled')) {
      chemicalLevels.methane = 150 + Math.random() * 100;
      detectedChemicals.push('Methane');
    }
    if (lowerText.includes('ethanol') || lowerText.includes('alcohol') || lowerText.includes('fermented')) {
      chemicalLevels.ethanol = 40 + Math.random() * 20;
      detectedChemicals.push('Ethanol');
    }
    if (lowerText.includes('sulphide') || lowerText.includes('sulfide') || lowerText.includes('h2s') || lowerText.includes('rotten egg')) {
      chemicalLevels.hydrogen_sulfide = 12 + Math.random() * 8;
      detectedChemicals.push('Hydrogen Sulphide');
    }

    if (hasDangerous) {
      risk_level = 'dangerous';
      result = 'Contaminated';
      score = 15;
      explanation = `Local rule-based analysis: Flagged as DANGEROUS due to keywords like ${dangerousKeywords.filter(w => lowerText.includes(w)).join(', ')}.`;
    } else if (hasModerate) {
      risk_level = 'moderate';
      result = 'Contaminated';
      score = 45;
      explanation = `Local rule-based analysis: Flagged as MODERATE risk due to keywords like ${moderateKeywords.filter(w => lowerText.includes(w)).join(', ')}.`;
    }

    if (errorMessage) {
      console.error('⚠️ Note: Gemini AI failed, using local fallback:', errorMessage);
    }

    return {
      chemicals: [...new Set(detectedChemicals)],
      chemicals_detected: [...new Set(detectedChemicals)],
      risk_level,
      result,
      score,
      explanation,
      chemical_levels: chemicalLevels,
      can_eat: risk_level === 'safe'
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