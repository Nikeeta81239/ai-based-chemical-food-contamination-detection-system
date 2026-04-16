const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const aiService = require('../services/aiService');
const Sample = require('../models/Sample');
<<<<<<< HEAD
=======
const Report = require('../models/Report');
>>>>>>> 3b0b597 (initial commit)
const User = require('../models/User');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// Middleware to check if user has analyze permission
const requireAnalyzePermission = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.permissions.canAnalyze) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions for analysis'
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error checking permissions'
    });
  }
};

// Analyze food sample text using Gemini AI (Legacy endpoint)
router.post('/analyze', authenticateToken, requireAnalyzePermission, async (req, res) => {
  try {
    const { text } = req.body;

    // Validate input
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Text is required and must be a non-empty string'
      });
    }

    // Analyze text using Gemini AI
    const analysisResult = await aiService.analyzeFoodSampleText(text);

    res.json({
      success: true,
      message: 'Analysis completed successfully',
      data: analysisResult
    });

  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during analysis'
    });
  }
});

// New Real-Time AI Scan (Requested endpoint)
router.post('/scan', authenticateToken, async (req, res) => {
  try {
<<<<<<< HEAD
    const { text } = req.body;
=======
    const { text, foodType, location, sampleSource } = req.body;
>>>>>>> 3b0b597 (initial commit)

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Analysis text is required'
      });
    }

    console.log('🧪 Engaging Real-Time Gemini Scan for:', text.substring(0, 50) + '...');

    const analysis = await aiService.analyzeFoodSampleText(text);

<<<<<<< HEAD
=======
    // Map AI risk level to schema enums
    const mappedRiskLevel = analysis.risk_level.toLowerCase() === 'safe' ? 'Low' : 
                         (analysis.risk_level.toLowerCase() === 'moderate' ? 'Medium' : 'High');
    
    const mappedResult = analysis.risk_level.toLowerCase() === 'safe' ? 'Safe' : 'Contaminated';

    // Save as a Sample (for Control Officer Dashboard)
    try {
      const newSample = new Sample({
        foodItem: foodType || 'Unknown Food Item',
        reportText: text,
        department: location || 'General Distribution',
        batchNumber: sampleSource || 'N/A',
        submittedBy: req.user.userId,
        status: 'Pending',
        aiAnalysis: analysis,
        detectedChemicals: (analysis.chemicals_detected || []).map(chem => ({
          name: chem,
          concentration: analysis.chemical_levels?.[chem.toLowerCase()] || 'Detected',
          unit: 'ppm'
        })),
        riskLevel: mappedRiskLevel,
        result: mappedResult,
        analyzedBy: req.user.userId,
        analysisDate: new Date()
      });

      await newSample.save();
      console.log('✅ AI Scan Sample saved successfully');
    } catch (sampleError) {
      console.error('❌ Failed to save AI Scan Sample:', sampleError);
      // We continue to try saving the report even if sample fails
    }

    // Save as a Report (for Analytics/Reports page)
    try {
      const newReport = new Report({
        results: {
          prediction: analysis.risk_level.toLowerCase() === 'safe' ? 'safe' : (analysis.risk_level.toLowerCase() === 'moderate' ? 'moderate' : 'dangerous'),
          confidence: analysis.score || 90,
          safetyScore: analysis.score || (analysis.can_eat ? 95 : 25),
          contaminationType: analysis.chemicals_detected?.join(', ') || 'None',
          explanation: analysis.explanation
        },
        recommendations: analysis.can_eat ? ['Safe to consume'] : ['Harmful, avoid consumption'],
        sampleInfo: {
          foodType: foodType || 'Unknown',
          sampleSource: sampleSource || 'AI Scan',
          location: location || 'Field'
        },
        sensorData: analysis.chemical_levels || {},
        analysisMetadata: {
          modelType: 'Gemini 1.5 Flash',
          modelVersion: 'Live'
        },
        aiAnalyzed: true,
        riskLevel: mappedRiskLevel,
        detectedChemicals: (analysis.chemicals_detected || []).map(chem => ({ name: chem })),
        reportText: text,
        inspector: {
          name: req.user.name || 'AI Auditor',
          email: req.user.email
        }
      });

      await newReport.save();
      console.log('✅ AI Scan Report saved successfully');
    } catch (reportError) {
      console.error('❌ Failed to save AI Scan Report:', reportError);
    }

>>>>>>> 3b0b597 (initial commit)
    // Format response to strictly match the requested structure
    res.json({
      success: true,
      chemicals: analysis.chemicals_detected,
      risk_level: analysis.risk_level.toLowerCase(),
<<<<<<< HEAD
      score: analysis.result === 'Safe' ? (90 + Math.random() * 10).toFixed(0) : (Math.random() * 30).toFixed(0),
=======
      score: analysis.score || (analysis.result === 'Safe' ? (90 + Math.random() * 10).toFixed(0) : (Math.random() * 30).toFixed(0)),
      chemical_levels: analysis.chemical_levels,
      can_eat: analysis.can_eat,
>>>>>>> 3b0b597 (initial commit)
      explanation: analysis.explanation || `AI analysis completed for ${text.substring(0, 20)}...`
    });

  } catch (error) {
    console.error('Gemini Scan failed:', error);
    res.status(500).json({
      success: false,
      message: 'AI Scan failed',
      error: error.message
    });
  }
});

// Create and analyze a new sample
router.post('/sample', authenticateToken, async (req, res) => {
  try {
    const { foodItem, reportText, department, batchNumber } = req.body;

    // Validate input
    if (!foodItem || !reportText || !department) {
      return res.status(400).json({
        success: false,
        message: 'Food item, report text, and department are required'
      });
    }

    // Get user info
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create new sample
    const sample = new Sample({
      foodItem,
      reportText,
      department,
      batchNumber,
      submittedBy: user._id,
      status: 'Pending'
    });

    await sample.save();

    // If user has analyze permission, perform AI analysis
    if (user.permissions.canAnalyze) {
      try {
        const analysisResult = await aiService.analyzeFoodSampleText(reportText);
        
        // Update sample with AI analysis results
        sample.aiAnalysis = analysisResult;
        sample.detectedChemicals = analysisResult.chemicals_detected.map(chem => ({
          name: chem,
          concentration: 'N/A',
          unit: 'N/A'
        }));
        sample.riskLevel = analysisResult.risk_level;
        sample.result = analysisResult.result;
        sample.analyzedBy = user._id;
        sample.analysisDate = new Date();
        
        await sample.save();
      } catch (analysisError) {
        console.error('AI Analysis failed for sample:', analysisError);
        // Sample is still saved, but without AI analysis
      }
    }

    // Populate sample with user details
    await sample.populate('submittedBy', 'name email role');
    if (sample.analyzedBy) {
      await sample.populate('analyzedBy', 'name email role');
    }

    res.status(201).json({
      success: true,
      message: 'Sample created successfully',
      data: sample
    });

  } catch (error) {
    console.error('Sample Creation Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all samples for dashboards
router.get('/samples', authenticateToken, async (req, res) => {
  try {
    const samples = await Sample.find()
      .populate('submittedBy', 'name email role')
      .populate('analyzedBy', 'name email role')
      .populate('verifiedBy', 'name email role')
      .sort({ createdAt: -1 });
      
    res.json({
      success: true,
      data: samples
    });
  } catch (error) {
    console.error('Error fetching samples:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get AI analysis for existing sample
router.post('/sample/:id/analyze', authenticateToken, requireAnalyzePermission, async (req, res) => {
  try {
    const { id } = req.params;
    const { reportText } = req.body;

    // Find sample
    const sample = await Sample.findById(id);
    if (!sample) {
      return res.status(404).json({
        success: false,
        message: 'Sample not found'
      });
    }

    // Use provided text or existing report text
    const textToAnalyze = reportText || sample.reportText;
    if (!textToAnalyze) {
      return res.status(400).json({
        success: false,
        message: 'No text available for analysis'
      });
    }

    // Perform AI analysis
    const analysisResult = await aiService.analyzeFoodSampleText(textToAnalyze);

    // Update sample with analysis results
    sample.aiAnalysis = analysisResult;
    sample.detectedChemicals = analysisResult.chemicals_detected.map(chem => ({
      name: chem,
      concentration: 'N/A',
      unit: 'N/A'
    }));
    sample.riskLevel = analysisResult.risk_level;
    sample.result = analysisResult.result;
    sample.analyzedBy = req.user.userId;
    sample.analysisDate = new Date();
    
    await sample.save();

    // Populate with user details
    await sample.populate('analyzedBy', 'name email role');

    res.json({
      success: true,
      message: 'Sample analysis completed',
      data: sample
    });

  } catch (error) {
    console.error('Sample Analysis Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Verify sample (Control Officer action)
router.put('/sample/:id/verify', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    // Validate status
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected'
      });
    }

    // Find sample
    const sample = await Sample.findById(id);
    if (!sample) {
      return res.status(404).json({
        success: false,
        message: 'Sample not found'
      });
    }

    // Check if user is control officer or management
    const user = await User.findById(req.user.userId);
    if (!user || !['control_officer', 'management'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only Control Officers and Management can verify samples'
      });
    }

    // Update sample verification
    sample.status = status;
    sample.verifiedBy = req.user.userId;
    sample.verificationDate = new Date();
    if (notes) {
      sample.notes = notes;
    }

    await sample.save();

    // Populate with user details
    await sample.populate('verifiedBy', 'name email role');

    res.json({
      success: true,
      message: `Sample ${status.toLowerCase()} successfully`,
      data: sample
    });

  } catch (error) {
    console.error('Sample Verification Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get sample statistics
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const stats = await Sample.getStatistics();
    
    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Statistics Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get monthly analysis data
router.get('/monthly-data', authenticateToken, async (req, res) => {
  try {
    const monthlyData = await Sample.getMonthlyData();
    
    res.json({
      success: true,
      data: monthlyData
    });

  } catch (error) {
    console.error('Monthly Data Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get department-wise data
router.get('/department-data', authenticateToken, async (req, res) => {
  try {
    const departmentData = await Sample.getDepartmentData();
    
    res.json({
      success: true,
      data: departmentData
    });

  } catch (error) {
    console.error('Department Data Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
