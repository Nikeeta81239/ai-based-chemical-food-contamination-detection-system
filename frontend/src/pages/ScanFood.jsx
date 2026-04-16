import React, { useState, useEffect } from 'react';
import { Camera, Beaker, AlertTriangle, CheckCircle, Activity, Zap, Eye, Upload, Play, Pause, RotateCcw } from 'lucide-react';
import SensorCard from '../components/SensorCard';
import RiskIndicator from '../components/RiskIndicator';
import { mockSensorData, mockAnalysisResult } from '../services/api';

const ScanFood = () => {
  const [isScanning, setIsScanning] = useState(false);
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

  useEffect(() => {
    let fluctuationInterval;
    if (isScanning) {
      // Create fluctuating values for "Live Telemetry" effect
      fluctuationInterval = setInterval(() => {
        setSensorData(prev => ({
          ammonia: { value: (Math.random() * 50 + 10).toFixed(1), unit: 'ppm', status: 'warning' },
          methane: { value: (Math.random() * 100 + 50).toFixed(1), unit: 'ppm', status: 'warning' },
          ethanol: { value: (Math.random() * 20 + 5).toFixed(1), unit: 'ppm', status: 'normal' },
          hydrogenSulfide: { value: (Math.random() * 10 + 2).toFixed(1), unit: 'ppm', status: 'warning' }
        }));
      }, 150);

      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            clearInterval(fluctuationInterval);
            setIsScanning(false);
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
  }, [isScanning]);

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

    setIsScanning(true);
    setScanProgress(0);
    setCurrentStep('Initializing sensors...');
    setAnalysisResult(null);
  };

  const handleTextScan = async () => {
    if (!formData.reportText) {
      alert('Please enter food report text or description');
      return;
    }

    setIsScanning(true);
    setScanProgress(0);
    setCurrentStep('Analyzing with Gemini AI...');
    setAnalysisResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/ai/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          text: formData.reportText
        })
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert('Your session has expired. Please login again.');
        window.location.href = '/login';
        return;
      }

      const data = await response.json();
      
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
          },
          timestamp: new Date()
        };
        setAnalysisResult(result);
        setScanHistory(prev => [result, ...prev.slice(0, 4)]);
      } else {
        alert('Analysis failed: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error during AI scan:', error);
      setIsScanning(false);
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
        ammonia: { value: finalSensorData.sensors.ammonia.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.ammonia.value > 50 ? 'danger' : 'warning' },
        methane: { value: finalSensorData.sensors.methane.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.methane.value > 130 ? 'danger' : 'warning' },
        ethanol: { value: finalSensorData.sensors.ethanol.value.toFixed(1), unit: 'ppm', status: 'normal' },
        hydrogenSulfide: { value: finalSensorData.sensors.hydrogenSulfide.value.toFixed(1), unit: 'ppm', status: finalSensorData.sensors.hydrogenSulfide.value > 10 ? 'danger' : 'warning' }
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
    setScanProgress(0);
    setCurrentStep('');
    setAnalysisResult(null);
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
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-200" />
            <span className="text-xs font-black uppercase tracking-widest text-slate-500">{isScanning ? 'System Active' : 'Neural Core Ready'}</span>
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
                    onClick={() => setIsScanning(false)}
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
                    <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest">Neural Processing</h3>
                    <p className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.2em] mt-1">Powered by Google Gemini</p>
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
              <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">Live Telemetry</div>
            </div>

            <div className="grid grid-cols-1 gap-8">
              <SensorCard sensor={sensorData.ammonia} name="Ammonia" unit="ppm" icon={Zap} animated={isScanning} />
              <SensorCard sensor={sensorData.methane} name="Methane" unit="ppm" icon={Activity} animated={isScanning} />
              <SensorCard sensor={sensorData.ethanol} name="Ethanol" unit="ppm" icon={Eye} animated={isScanning} />
              <SensorCard sensor={sensorData.hydrogenSulfide} name="Hydrogen Sulfide" unit="ppm" icon={AlertTriangle} animated={isScanning} />
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-4 space-y-10">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">Intelligence Output</h2>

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
                    <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">Direct Recommendations</h3>
                  </div>
                  <ul className="space-y-6">
                    {analysisResult.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-4 group">
                        <div className="w-6 h-6 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center mt-1 group-hover:bg-emerald-50 transition-colors">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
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
                          <p className="text-sm font-black text-slate-800 tracking-tight">{scan.sampleInfo.foodType}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{scan.sampleInfo.sampleSource}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-black tracking-tighter ${scan.prediction === 'dangerous' ? 'text-rose-600' :
                          scan.prediction === 'moderate' ? 'text-amber-600' : 'text-emerald-600'
                          }`}>{scan.safetyScore}%</p>
                        <p className="text-[10px] font-bold text-slate-400">{scan.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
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