const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Analysis = require('../models/Analysis');
const PDFDocument = require('pdfkit');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Get all reports with filtering
router.get('/', async (req, res) => {
  try {
    const filters = {
      foodType: req.query.foodType,
      contaminationLevel: req.query.contaminationLevel,
      location: req.query.location,
      dateRange: req.query.dateRange
    };

    const reports = await Report.getFilteredReports(filters);
    
    // Transform data for frontend
    const transformedReports = reports.map(report => ({
      id: report.reportId,
      foodType: report.sampleInfo.foodType,
      sampleSource: report.sampleInfo.sampleSource,
      location: report.sampleInfo.location,
      sensorValues: report.sensorValues,
      prediction: report.results.prediction,
      safetyScore: report.results.confidence,
      confidence: report.results.confidence,
      timestamp: report.generatedAt,
      inspector: report.inspector.name,
      aiAnalyzed: report.aiAnalyzed || false,
      analysisTime: report.analysisTime,
      detectedChemicals: report.detectedChemicals || [],
      riskLevel: report.riskLevel,
      reportText: report.reportText
    }));

    res.json({
      success: true,
      data: transformedReports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Generate report from analysis
router.post('/generate', async (req, res) => {
  try {
    const { analysisId, inspector } = req.body;

    const analysis = await Analysis.findById(analysisId);
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    const report = new Report({
      analysisId: analysis._id,
      sampleInfo: analysis.sampleInfo,
      results: analysis.prediction,
      sensorValues: analysis.sensorData,
      inspector: inspector
    });

    await report.save();

    res.status(201).json({
      success: true,
      message: 'Report generated successfully',
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Download report in specified format
router.get('/download', async (req, res) => {
  try {
    const { format = 'pdf', filters = {} } = req.query;

    const reports = await Report.getFilteredReports(filters);
    
    if (format === 'pdf') {
      const pdfBuffer = await generatePDFReport(reports);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=food-safety-reports.pdf');
      res.send(pdfBuffer);
    } else if (format === 'csv') {
      const csvBuffer = await generateCSVReport(reports);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=food-safety-reports.csv');
      res.send(csvBuffer);
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid format. Use pdf or csv'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get specific report
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findOne({ reportId: req.params.id })
      .populate('analysisId');
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update report status
router.put('/:id/status', async (req, res) => {
  try {
    const { status, reviewedBy, approvedBy } = req.body;
    
    const updateData = { status };
    if (status === 'reviewed') {
      updateData.reviewedAt = new Date();
      updateData.reviewedBy = reviewedBy;
    } else if (status === 'approved') {
      updateData.approvedAt = new Date();
      updateData.approvedBy = approvedBy;
    }
    
    const report = await Report.findOneAndUpdate(
      { reportId: req.params.id },
      updateData,
      { new: true }
    );
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Report status updated successfully',
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Generate PDF Report
async function generatePDFReport(reports) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Add content to PDF
      doc.fontSize(20).text('Food Safety Reports', { align: 'center' });
      doc.moveDown();
      
      doc.fontSize(12).text(`Generated on: ${new Date().toLocaleDateString()}`);
      doc.text(`Total Reports: ${reports.length}`);
      doc.moveDown();

      reports.forEach((report, index) => {
        if (index > 0) doc.addPage();
        
        doc.fontSize(16).text(`Report ID: ${report.reportId}`, { color: '#4f46e5' });
        doc.fontSize(12).text(`Food Type: ${report.sampleInfo.foodType}`);
        doc.text(`Sample Source: ${report.sampleInfo.sampleSource}`);
        doc.text(`Location: ${report.sampleInfo.location}`);
        doc.text(`Generated: ${report.generatedAt.toLocaleDateString()}`);
        doc.text(`Inspector: ${report.inspector.name}`);
        doc.moveDown();
        
        doc.fontSize(14).text('Standard Analysis:');
        doc.fontSize(12).text(`Prediction: ${report.results.prediction}`);
        doc.text(`Confidence: ${report.results.confidence}%`);
        doc.text(`Safety Score: ${report.results.safetyScore}%`);
        doc.text(`Contamination Type: ${report.results.contaminationType || 'None'}`);
        doc.moveDown();

        if (report.aiAnalyzed) {
          doc.fontSize(14).text('Intelligence AI Analysis (Gemini):', { color: '#8b5cf6' });
          doc.fontSize(12).text(`AI Risk Level: ${report.riskLevel}`);
          doc.text(`AI Confidence: ${report.aiAnalysis?.confidence ? (report.aiAnalysis.confidence * 100).toFixed(1) : 'N/A'}%`);
          doc.text(`Detected Chemicals: ${report.detectedChemicals.map(c => c.name).join(', ') || 'None'}`);
          doc.moveDown();
        }
        
        doc.fontSize(14).text('Sensor Values:');
        Object.entries(report.sensorValues).forEach(([sensor, value]) => {
          doc.fontSize(12).text(`${sensor}: ${value} ppm`);
        });
        doc.moveDown();
        
        if (report.results.explanation || report.reportText) {
          doc.fontSize(14).text('Analysis Explanation:');
          doc.fontSize(12).text(report.results.explanation || report.reportText, { width: 500 });
        }
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

// Generate CSV Report
async function generateCSVReport(reports) {
  const csvPath = path.join(__dirname, '../temp/reports.csv');
  
  if (!fs.existsSync(path.join(__dirname, '../temp'))) {
    fs.mkdirSync(path.join(__dirname, '../temp'));
  }

  const csvWriter = createCsvWriter({
    path: csvPath,
    header: [
      { id: 'reportId', title: 'Report ID' },
      { id: 'foodType', title: 'Food Type' },
      { id: 'sampleSource', title: 'Sample Source' },
      { id: 'location', title: 'Location' },
      { id: 'prediction', title: 'Prediction' },
      { id: 'confidence', title: 'Confidence (%)' },
      { id: 'safetyScore', title: 'Safety Score (%)' },
      { id: 'contaminationType', title: 'Contamination Type' },
      { id: 'aiRiskLevel', title: 'AI Risk Level' },
      { id: 'aiChemicals', title: 'AI Detected Chemicals' },
      { id: 'inspectorName', title: 'Inspector' },
      { id: 'generatedAt', title: 'Generated Date' },
      { id: 'ammonia', title: 'Ammonia (ppm)' },
      { id: 'methane', title: 'Methane (ppm)' },
      { id: 'ethanol', title: 'Ethanol (ppm)' },
      { id: 'hydrogenSulfide', title: 'Hydrogen Sulfide (ppm)' }
    ]
  });

  const records = reports.map(report => ({
    reportId: report.reportId,
    foodType: report.sampleInfo.foodType,
    sampleSource: report.sampleInfo.sampleSource,
    location: report.sampleInfo.location,
    prediction: report.results.prediction,
    confidence: report.results.confidence,
    safetyScore: report.results.safetyScore,
    contaminationType: report.results.contaminationType || 'None',
    aiRiskLevel: report.riskLevel || 'N/A',
    aiChemicals: report.detectedChemicals.map(c => c.name).join(', ') || (report.aiAnalyzed ? 'None' : 'Not Analyzed'),
    inspectorName: report.inspector.name,
    generatedAt: report.generatedAt.toLocaleDateString(),
    ammonia: report.sensorValues.ammonia || 0,
    methane: report.sensorValues.methane || 0,
    ethanol: report.sensorValues.ethanol || 0,
    hydrogenSulfide: report.sensorValues.hydrogenSulfide || 0
  }));

  await csvWriter.writeRecords(records);
  
  const csvBuffer = fs.readFileSync(csvPath);
  fs.unlinkSync(csvPath); // Clean up temp file
  
  return csvBuffer;
}

// Gemini AI Analysis for Report
router.post('/analyze/:id', async (req, res) => {
  try {
    const report = await Report.findOne({ reportId: req.params.id });
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Construct the prompt for Gemini
    const prompt = `Analyze food contamination in this report and return JSON only:
    Report Text: ${report.reportText}
    
    Output format:
    {
      "chemicals": [],
      "risk_level": "",
      "result": "safe | moderate | dangerous",
      "score": number
    }`;

    // Call Gemini API
    const response = await model.generateContent(prompt);
    const resultText = response.response.text();
    
    // Parse the JSON response
    let aiResult;
    try {
      // Extract JSON from the response
      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse AI response'
      });
    }

    // Update report with AI analysis
    report.aiAnalysis = {
      chemicals_detected: aiResult.chemicals || [],
      risk_level: aiResult.risk_level || 'Low',
      result: aiResult.result || 'safe',
      confidence: aiResult.score || 0.8
    };
    
    report.detectedChemicals = (aiResult.chemicals || []).map(chem => ({
      name: chem,
      concentration: 'N/A',
      unit: 'N/A'
    }));
    
    report.aiAnalyzed = true;
    report.analysisTime = new Date();
    report.riskLevel = aiResult.risk_level || 'Low';
    
    // Update results based on AI analysis
    if (aiResult.result) {
      report.results.prediction = aiResult.result === 'safe' ? 'safe' : 
                                  aiResult.result === 'moderate' ? 'moderate' : 'dangerous';
      report.results.safetyScore = aiResult.score ? Math.round(aiResult.score * 100) : 75;
      report.results.confidence = aiResult.score ? Math.round(aiResult.score * 100) : 75;
    }

    await report.save();

    res.json({
      success: true,
      message: 'Report analyzed successfully with Gemini AI',
      data: {
        chemicals: aiResult.chemicals || [],
        risk_level: aiResult.risk_level || 'Low',
        result: aiResult.result || 'safe',
        score: aiResult.score || 0.8,
        reportId: report.reportId,
        analysisTime: report.analysisTime
      }
    });

  } catch (error) {
    console.error('Gemini AI analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze report with AI',
      error: error.message
    });
  }
});

module.exports = router;