import React, { useState, useEffect, useRef } from 'react';
import { Camera, Beaker, AlertTriangle, CheckCircle, Activity, Zap, Eye, Upload, Play, Pause, RotateCcw, Shield, AlertCircle } from 'lucide-react';
import SensorCard from '../components/SensorCard';
import RiskIndicator from '../components/RiskIndicator';
import { mockSensorData, mockAnalysisResult } from '../services/api';

const ScanFood = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanMode, setScanMode] = useState(null); // 'sensor' or 'ai'
  const [scanProgress, setScanProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [formData, setFormData] = useState({
    foodType: '',
    sampleSource: '',
    location: '',
    reportText: ''
  });
  const [sensorData, setSensorData] = useState({
    ammonia: { value: 0, unit: 'ppm', status: 'normal' },
    methane: { value: 0, unit: 'ppm', status: 'normal' },
    ethanol: { value: 0, unit: 'ppm', status: 'normal' },
    hydrogenSulfide: { value: 0, unit: 'ppm', status: 'normal' }
  });
  const [analysisResult, setAnalysisResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [canEat, setCanEat] = useState(null); // true, false, or null

  const foodTypes = [
    'Vegetables', 'Fruits', 'Dairy Products', 'Meat',
    'Seafood', 'Grains', 'Processed Food', 'Beverages'
  ];

  const scanSteps = [
    'Initializing sensors...',
    'Calibrating equipment...',
    'Collecting sensor data...',
    'Analyzing chemical composition...',
    'Running AI contamination detection...',
    'Generating safety report...'
  ];

  const aiScanSteps = [
    'Connecting to Gemini AI...',
    'Analyzing food description...',
    'Detecting chemical markers...',
    'Estimating contamination levels...',
    'Computing safety score...',
    'Generating intelligence report...'
  ];

  // Only run the sensor fluctuation effect for SENSOR mode scans
  useEffect(() => {
    let fluctuationInterval;
<<<<<<< HEAD
    if (isScanning) {
=======
    let progressInterval;

    if (isScanning && scanMode === 'sensor') {
>>>>>>> 3b0b597 (initial commit)
      // Create fluctuating values for "Live Telemetry" effect
      fluctuationInterval = setInterval(() => {
        setSensorData(prev => ({
          ammonia: { value: (Math.random() * 50 + 10).toFixed(1), unit: 'ppm', status: 'warning' },
          methane: { value: (Math.random() * 100 + 50).toFixed(1), unit: 'ppm', status: 'warning' },
          ethanol: { value: (Math.random() * 20 + 5).toFixed(1), unit: 'ppm', status: 'normal' },
          hydrogenSulfide: { value: (Math.random() * 10 + 2).toFixed(1), unit: 'ppm', status: 'warning' }
        }));
      }, 150);

<<<<<<< HEAD
      const progressInterval = setInterval(() => {
=======
      progressInterval = setInterval(() => {
>>>>>>> 3b0b597 (initial commit)
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            clearInterval(fluctuationInterval);
            setIsScanning(false);
            setScanMode(null);
            completeScan();
            return 100;
          }
          const newProgress = prev + 5;
          setCurrentStep(scanSteps[Math.floor((newProgress / 100) * (scanSteps.length - 1))]);
          return newProgress;
        });
      }, 150);

      return () => {
        clearInterval(progressInterval);
        clearInterval(fluctuationInterval);
      };
    }
  }, [isScanning, scanMode]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const startScan = () => {
    if (!formData.foodType || !formData.sampleSource) {
      alert('Please fill in all required fields');
      return;
    }

    setScanMode('sensor');
    setIsScanning(true);
    setScanProgress(0);
    setCurrentStep('Initializing sensors...');
    setAnalysisResult(null);
    setCanEat(null);
  };

<<<<<<< HEAD
=======
  const getStatusForGas = (name, value) => {
    const v = Number(value);
    if (name === 'ammonia') {
      if (v > 50) return 'danger';
      if (v > 25) return 'warning';
      return 'normal';
    }
    if (name === 'methane') {
      if (v > 100) return 'danger';
      if (v > 50) return 'warning';
      return 'normal';
    }
    if (name === 'ethanol') {
      if (v > 30) return 'danger';
      if (v > 15) return 'warning';
      return 'normal';
    }
    if (name === 'hydrogen_sulfide') {
      if (v > 10) return 'danger';
      if (v > 5) return 'warning';
      return 'normal';
    }
    return 'normal';
  };

>>>>>>> 3b0b597 (initial commit)
  const handleTextScan = async () => {
    if (!formData.reportText) {
      alert('Please enter food report text or description');
      return;
    }

<<<<<<< HEAD
    setIsScanning(true);
    setScanProgress(0);
    setCurrentStep('Analyzing with Gemini AI...');
    setAnalysisResult(null);

    try {
      const token = localStorage.getItem('token');
=======
    // Set AI mode - this will NOT trigger the sensor fluctuation useEffect
    setScanMode('ai');
    setIsScanning(true);
    setScanProgress(10);
    setCurrentStep('Connecting to Gemini AI...');
    setAnalysisResult(null);
    setCanEat(null);

    try {
      // Animate progress steps while waiting for API
      setScanProgress(20);
      setCurrentStep('Analyzing food description...');

      const token = localStorage.getItem('token');
      
      // Start progress animation for AI scan
      let progressStep = 20;
      const aiProgressInterval = setInterval(() => {
        progressStep = Math.min(progressStep + 8, 85);
        setScanProgress(progressStep);
        const stepIdx = Math.floor((progressStep / 100) * (aiScanSteps.length - 1));
        setCurrentStep(aiScanSteps[stepIdx]);
      }, 400);

>>>>>>> 3b0b597 (initial commit)
      const response = await fetch('/api/ai/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
<<<<<<< HEAD
          text: formData.reportText
        })
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
=======
          text: formData.reportText,
          foodType: formData.foodType,
          location: formData.location,
          sampleSource: formData.sampleSource
        })
      });

      // Stop the progress animation
      clearInterval(aiProgressInterval);

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsScanning(false);
        setScanMode(null);
>>>>>>> 3b0b597 (initial commit)
        alert('Your session has expired. Please login again.');
        window.location.href = '/login';
        return;
      }

      const data = await response.json();
      
<<<<<<< HEAD
      // Simulate progress for visual effect
      setScanProgress(100);
      setIsScanning(false);

      if (data.success) {
        const result = {
          prediction: data.risk_level,
          confidence: 95,
          safetyScore: data.score,
          contaminationType: data.chemicals.join(', ') || 'No specific chemicals identified',
          explanation: data.explanation,
          recommendations: data.risk_level === 'safe' ? ['Safe for use'] : ['Quarantine sample', 'Notify supervisor'],
          analysisMetadata: {
            modelType: 'Gemini 1.5 Pro',
            modelVersion: 'Experimental'
          },
          sampleInfo: {
            foodType: formData.foodType || 'Text Analysis',
            sampleSource: formData.sampleSource || 'Rapid Check'
=======
      // Set progress to 100% and show final step 
      setScanProgress(100);
      setCurrentStep('Intelligence report ready!');

      if (data.success) {
        // Extract chemical levels from AI response
        const levels = data.chemical_levels || {};
        const ammoniaVal = Number(levels.ammonia || 0);
        const methaneVal = Number(levels.methane || 0);
        const ethanolVal = Number(levels.ethanol || 0);
        const h2sVal = Number(levels.hydrogen_sulfide || 0);

        // Update sensor cards with REAL AI-estimated values
        setSensorData({
          ammonia: { 
            value: ammoniaVal.toFixed(1), 
            unit: 'ppm', 
            status: getStatusForGas('ammonia', ammoniaVal)
          },
          methane: { 
            value: methaneVal.toFixed(1), 
            unit: 'ppm', 
            status: getStatusForGas('methane', methaneVal)
          },
          ethanol: { 
            value: ethanolVal.toFixed(1), 
            unit: 'ppm', 
            status: getStatusForGas('ethanol', ethanolVal)
          },
          hydrogenSulfide: { 
            value: h2sVal.toFixed(1), 
            unit: 'ppm', 
            status: getStatusForGas('hydrogen_sulfide', h2sVal)
          }
        });

        // Set eat/don't eat verdict
        const eatSafe = data.can_eat === true;
        setCanEat(eatSafe);

        const safetyScore = Number(data.score) || 0;

        // Build recommendations based on can_eat and risk level
        let recommendations;
        if (eatSafe) {
          recommendations = [
            '✅ SAFE TO EAT — No harmful contamination detected',
            'Store under recommended conditions to maintain freshness',
            'Follow standard food safety protocols',
            'Record this batch as cleared for consumption'
          ];
        } else {
          recommendations = [
            '🚫 DO NOT EAT — Contamination risk is too high',
            'Immediately quarantine the food sample',
            'Notify quality control officer and supervisor',
            'Check the batch origin and supplier records',
            'Dispose of contaminated product following safety protocols'
          ];
        }

        const result = {
          prediction: data.risk_level,
          confidence: 95,
          safetyScore: safetyScore,
          contaminationType: data.chemicals && data.chemicals.length > 0 ? data.chemicals.join(', ') : 'No specific chemicals identified',
          explanation: data.explanation,
          recommendations: recommendations,
          analysisMetadata: {
            modelType: 'Gemini 1.5 Pro',
            modelVersion: 'Advanced Intelligence'
          },
          sampleInfo: {
            foodType: formData.foodType || 'Text Analysis',
            sampleSource: formData.sampleSource || 'AI Intelligence Scan'
>>>>>>> 3b0b597 (initial commit)
          },
          timestamp: new Date()
        };
        setAnalysisResult(result);
        setScanHistory(prev => [result, ...prev.slice(0, 4)]);
      } else {
        alert('Analysis failed: ' + (data.message || 'Unknown error'));
      }
<<<<<<< HEAD
    } catch (error) {
      console.error('Error during AI scan:', error);
      setIsScanning(false);
=======

      // Stop scanning AFTER all state updates
      setIsScanning(false);
      setScanMode(null);

    } catch (error) {
      console.error('Error during AI scan:', error);
      setIsScanning(false);
      setScanMode(null);
>>>>>>> 3b0b597 (initial commit)
      alert('Network error. Check if backend is running.');
    }
  };

  const completeScan = async () => {
    try {
      // Final specific values to send to AI based on food type
      const isRiskType = ['Meat', 'Seafood', 'Dairy Products'].includes(formData.foodType);
      const riskFactor = isRiskType ? Math.random() : 0.2;
      
      const finalSensorData = {
        temperature: 24 + (Math.random() * 4),
        humidity: 55 + (Math.random() * 15),
        sensors: {
          ammonia: { value: (riskFactor > 0.7 ? 60 + Math.random() * 40 : 20 + Math.random() * 20) },
          methane: { value: (riskFactor > 0.7 ? 150 + Math.random() * 100 : 80 + Math.random() * 40) },
          ethanol: { value: (riskFactor > 0.7 ? 40 + Math.random() * 20 : 15 + Math.random() * 10) },
          hydrogenSulfide: { value: (riskFactor > 0.7 ? 12 + Math.random() * 8 : 4 + Math.random() * 3) }
        }
      };

      // Set final visual sensors
      setSensorData({
<<<<<<< HEAD
        ammonia: { value: finalSensorData.sensors.ammonia.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.ammonia.value > 50 ? 'danger' : 'warning' },
        methane: { value: finalSensorData.sensors.methane.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.methane.value > 130 ? 'danger' : 'warning' },
        ethanol: { value: finalSensorData.sensors.ethanol.value.toFixed(1), unit: 'ppm', status: 'normal' },
        hydrogenSulfide: { value: finalSensorData.sensors.hydrogenSulfide.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.hydrogenSulfide.value > 10 ? 'danger' : 'warning' }
=======
        ammonia: { value: finalSensorData.sensors.ammonia.value.toFixed(1), unit: 'ppm', status: getStatusForGas('ammonia', finalSensorData.sensors.ammonia.value) },
        methane: { value: finalSensorData.sensors.methane.value.toFixed(1), unit: 'ppm', status: getStatusForGas('methane', finalSensorData.sensors.methane.value) },
        ethanol: { value: finalSensorData.sensors.ethanol.value.toFixed(1), unit: 'ppm', status: getStatusForGas('ethanol', finalSensorData.sensors.ethanol.value) },
        hydrogenSulfide: { value: finalSensorData.sensors.hydrogenSulfide.value.toFixed(1), unit: 'ppm', status: getStatusForGas('hydrogen_sulfide', finalSensorData.sensors.hydrogenSulfide.value) }
>>>>>>> 3b0b597 (initial commit)
      });

      const token = localStorage.getItem('token');
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sampleInfo: formData,
          sensorData: finalSensorData
        })
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert('Your session has expired or is invalid. You will be redirected to the login page to refresh your access.');
        window.location.href = '/login';
        return;
      }

      const data = await response.json();
      
      if (data.success) {
<<<<<<< HEAD
=======
        const isSafe = data.data?.prediction === 'safe';
        setCanEat(isSafe);
>>>>>>> 3b0b597 (initial commit)
        setAnalysisResult(data.data);
        setScanHistory(prev => [data.data, ...prev.slice(0, 4)]);
      } else {
        alert('Analysis failed: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error during scan completion:', error);
      alert('Network error. Please make sure the backend server (port 5000) is running.');
    }
  };

  const resetScan = () => {
    setIsScanning(false);
    setScanMode(null);
    setScanProgress(0);
    setCurrentStep('');
    setAnalysisResult(null);
    setCanEat(null);
    setSensorData({
      ammonia: { value: 0, unit: 'ppm', status: 'normal' },
      methane: { value: 0, unit: 'ppm', status: 'normal' },
      ethanol: { value: 0, unit: 'ppm', status: 'normal' },
      hydrogenSulfide: { value: 0, unit: 'ppm', status: 'normal' }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center space-x-5">
            <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Field Analysis</p>
              <h1 className="text-4xl font-black text-slate-800 tracking-tight">Intelligence Scanner</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4 bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm">
            <div className={`w-3 h-3 rounded-full animate-pulse shadow-sm ${isScanning ? 'bg-indigo-500 shadow-indigo-200' : 'bg-emerald-500 shadow-emerald-200'}`} />
            <span className="text-xs font-black uppercase tracking-widest text-slate-500">
              {isScanning ? (scanMode === 'ai' ? 'AI Intelligence Active' : 'Sensor Scan Active') : 'Neural Core Ready'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column - Input Form */}
          <div className="lg:col-span-4 space-y-10">
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
              <div className="flex items-center space-x-3 mb-8">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <Beaker className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight">Sample Protocol</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5 ml-1">
                    Commodity Category
                  </label>
                  <select
                    name="foodType"
                    value={formData.foodType}
                    onChange={handleInputChange}
                    disabled={isScanning}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all disabled:opacity-50"
                  >
                    <option value="">Select Category</option>
                    {foodTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5 ml-1">
                    Origin / Supplier
                  </label>
                  <input
                    type="text"
                    name="sampleSource"
                    value={formData.sampleSource}
                    onChange={handleInputChange}
                    disabled={isScanning}
                    placeholder="Source Identifier"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5 ml-1">
                    Warehouse Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    disabled={isScanning}
                    placeholder="Storage Node"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all disabled:opacity-50"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-indigo-400 ml-1">
                      Text Intelligence Area
                    </label>
                    <div className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[8px] font-black uppercase tracking-tighter">Gemini 1.5 Pro</div>
                  </div>
                  <textarea
                    name="reportText"
                    value={formData.reportText}
                    onChange={handleInputChange}
                    disabled={isScanning}
                    placeholder="Paste food report or describe traces here (e.g., 'Milk contains lead and pesticide traces')..."
                    className="w-full px-5 py-4 bg-slate-50 border border-indigo-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all disabled:opacity-50 min-h-[120px] text-sm"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-4 mt-10">
                {!isScanning ? (
                  <>
                    <button
                      onClick={handleTextScan}
                      className="w-full flex items-center justify-center space-x-3 px-6 py-5 bg-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Engage AI Intelligence</span>
                    </button>
                    <button
                      onClick={startScan}
                      className="w-full flex items-center justify-center space-x-3 px-6 py-5 bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                    >
                      <Play className="w-4 h-4" />
                      <span>Simulate Sensor Scan</span>
                    </button>
                  </>
                ) : (
                  <button
<<<<<<< HEAD
                    onClick={() => setIsScanning(false)}
=======
                    onClick={() => { setIsScanning(false); setScanMode(null); }}
>>>>>>> 3b0b597 (initial commit)
                    className="w-full flex items-center justify-center space-x-3 px-6 py-5 bg-rose-500 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-rose-600 transition-all shadow-xl shadow-rose-200"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Abort Process</span>
                  </button>
                )}
                <button
                  onClick={resetScan}
                  disabled={isScanning}
                  className="w-full py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:bg-slate-50 transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Refresh System</span>
                </button>
              </div>
            </div>

            {/* Scan Progress */}
            {isScanning && (
              <div className="bg-white border border-indigo-100 rounded-[2.5rem] p-10 shadow-lg shadow-indigo-100/50 animate-in fade-in slide-in-from-bottom-5">
                <div className="flex items-center justify-between mb-8">
                  <div>
<<<<<<< HEAD
                    <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest">Neural Processing</h3>
                    <p className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.2em] mt-1">Powered by Google Gemini</p>
=======
                    <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest">
                      {scanMode === 'ai' ? 'AI Intelligence Processing' : 'Neural Processing'}
                    </h3>
                    <p className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.2em] mt-1">
                      {scanMode === 'ai' ? 'Powered by Google Gemini' : 'LSTM Sensor Analysis'}
                    </p>
>>>>>>> 3b0b597 (initial commit)
                  </div>
                  <div className="flex space-x-1">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`w-1 h-1 rounded-full bg-indigo-500 animate-bounce delay-${i * 100}`} />
                    ))}
                  </div>
                </div>

                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest">
                  <span>{currentStep}</span>
                  <span className="text-indigo-600">{scanProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/50 mb-10">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-out shadow-sm shadow-indigo-200"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>

                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-slate-100 rounded-full" />
                    <div className="absolute top-0 left-0 w-20 h-20 border-4 border-indigo-600 rounded-full animate-spin border-t-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-indigo-600" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Middle Column - Sensor Data */}
          <div className="lg:col-span-4 space-y-10">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-black text-slate-800 tracking-tight">Active Sensor Array</h2>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                isScanning && scanMode === 'sensor' 
                  ? 'bg-amber-50 text-amber-600 border-amber-100' 
                  : analysisResult 
                    ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
              }`}>
                {isScanning && scanMode === 'sensor' ? 'Live Telemetry' : analysisResult ? 'AI Estimated' : 'Standby'}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
              <SensorCard sensor={sensorData.ammonia} name="Ammonia" unit="ppm" icon={Zap} animated={isScanning && scanMode === 'sensor'} />
              <SensorCard sensor={sensorData.methane} name="Methane" unit="ppm" icon={Activity} animated={isScanning && scanMode === 'sensor'} />
              <SensorCard sensor={sensorData.ethanol} name="Ethanol" unit="ppm" icon={Eye} animated={isScanning && scanMode === 'sensor'} />
              <SensorCard sensor={sensorData.hydrogenSulfide} name="Hydrogen Sulfide" unit="ppm" icon={AlertTriangle} animated={isScanning && scanMode === 'sensor'} />
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-4 space-y-10">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Intelligence Output</h2>

            {/* VERDICT BADGE - Eat or Don't Eat */}
            {canEat !== null && (
              <div className={`p-6 rounded-3xl border-2 flex items-center space-x-5 shadow-lg transition-all duration-500 ${
                canEat 
                  ? 'bg-emerald-50 border-emerald-200 shadow-emerald-100/50' 
                  : 'bg-rose-50 border-rose-200 shadow-rose-100/50'
              }`}>
                <div className={`p-3 rounded-2xl ${canEat ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                  {canEat ? <Shield className="w-8 h-8 text-white" /> : <AlertCircle className="w-8 h-8 text-white" />}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Final Verdict</p>
                  <p className={`text-2xl font-black tracking-tight ${canEat ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {canEat ? '✅ SAFE TO EAT' : '🚫 DO NOT EAT'}
                  </p>
                </div>
              </div>
            )}

            {analysisResult ? (
              <div className="space-y-10">
                <RiskIndicator
                  riskLevel={analysisResult.prediction}
                  confidence={analysisResult.confidence}
                  safetyScore={analysisResult.safetyScore}
                  contaminationType={analysisResult.contaminationType}
                  explanation={analysisResult.explanation}
                  modelType={analysisResult.analysisMetadata?.modelType}
                  size="small"
                  animated={true}
                />

                {/* Recommendations */}
                <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm animate-in fade-in zoom-in-95 duration-500">
                  <div className="flex items-center space-x-3 mb-8">
                    <div className={`p-2 rounded-xl ${canEat ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {canEat ? <CheckCircle className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                    </div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">Direct Recommendations</h3>
                  </div>
                  <ul className="space-y-6">
                    {analysisResult.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-4 group">
                        <div className={`w-6 h-6 border rounded-lg flex items-center justify-center mt-1 transition-colors ${
                          canEat 
                            ? 'bg-slate-50 border-slate-100 group-hover:bg-emerald-50' 
                            : 'bg-rose-50 border-rose-100 group-hover:bg-rose-100'
                        }`}>
                          {canEat 
                            ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                            : <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                          }
                        </div>
                        <span className="text-sm font-semibold text-slate-600 leading-relaxed group-hover:text-slate-800 transition-colors">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-100 border-dashed rounded-[2.5rem] p-16 text-center shadow-inner flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                  <RotateCcw className="w-8 h-8 text-slate-300 animate-pulse" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Core analysis idle</p>
                <p className="text-[10px] font-bold text-slate-300 mt-2">Initialize scan to generate results</p>
              </div>
            )}

            {/* Recent History Inline */}
            {scanHistory.length > 0 && (
              <div className="pt-10">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 ml-1">Recent Intelligence Scans</h3>
                <div className="space-y-4">
                  {scanHistory.map((scan, index) => (
                    <div key={index} className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:translate-x-1 transition-all">
                      <div className="flex items-center space-x-4">
                        <div className={`w-2.5 h-2.5 rounded-full ${scan.prediction === 'dangerous' ? 'bg-rose-500 shadow-rose-200' :
                          scan.prediction === 'moderate' ? 'bg-amber-500 shadow-amber-200' : 'bg-emerald-500 shadow-emerald-200'
                          } shadow-lg`} />
                        <div>
                          <p className="text-sm font-black text-slate-800 tracking-tight">{scan.sampleInfo?.foodType || 'Unknown'}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{scan.sampleInfo?.sampleSource || 'Unknown'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-black tracking-tighter ${scan.prediction === 'dangerous' ? 'text-rose-600' :
                          scan.prediction === 'moderate' ? 'text-amber-600' : 'text-emerald-600'
                          }`}>{scan.safetyScore}%</p>
                        <p className="text-[10px] font-bold text-slate-400">{scan.timestamp ? new Date(scan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanFood;