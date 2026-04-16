import React, { useState, useEffect } from 'react';
import { Microscope, Brain, FileText, AlertTriangle, CheckCircle, Clock, Search, Filter, Play, Download } from 'lucide-react';

const RDResearcherDashboard = () => {
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSample, setSelectedSample] = useState(null);
  const [analysisText, setAnalysisText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending');
  const [analysisResult, setAnalysisResult] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchSamples();
  }, []);

  const fetchSamples = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/ai/samples', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setSamples(data.data);
      }
    } catch (error) {
      console.error('Error fetching samples:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (sample) => {
    setSelectedSample(sample);
    setAnalysisText(sample.reportText);
    setAnalysisResult(null);
  };

  const performAnalysis = async () => {
    if (!analysisText.trim()) return;

    setIsAnalyzing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text: analysisText })
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisResult(data.data);
        
        // Update sample with analysis
        await updateSampleAnalysis(selectedSample._id, data.data);
      }
    } catch (error) {
      console.error('Error performing analysis:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateSampleAnalysis = async (sampleId, analysisData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/ai/sample/${sampleId}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reportText: analysisText })
      });

      const data = await response.json();
      if (data.success) {
        setSamples(samples.map(s => s._id === sampleId ? data.data : s));
        setSelectedSample(data.data);
      }
    } catch (error) {
      console.error('Error updating sample:', error);
    }
  };

  const filteredSamples = samples.filter(sample => {
    const matchesSearch = sample.foodItem.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sample.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || sample.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      case 'Approved': return 'text-green-600 bg-green-100';
      case 'Rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">R&D Researcher Dashboard</h1>
        <p className="text-gray-600">Analyze food samples using AI-powered chemical detection</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Microscope className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Samples</p>
              <p className="text-2xl font-bold text-gray-900">{samples.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Analysis</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.status === 'Pending' && !s.analyzedBy).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Analyzed</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.analyzedBy).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Contaminated</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.result === 'Contaminated').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Panel */}
      {selectedSample && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Sample Analysis</h2>
              <p className="text-gray-600">{selectedSample.foodItem} - {selectedSample.department}</p>
            </div>
            <button
              onClick={() => setSelectedSample(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Section */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Sample Report Text</h3>
              <textarea
                value={analysisText}
                onChange={(e) => setAnalysisText(e.target.value)}
                className="w-full h-40 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter sample description for AI analysis..."
              />
              <button
                onClick={performAnalysis}
                disabled={isAnalyzing || !analysisText.trim()}
                className="mt-3 flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                <span>{isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}</span>
              </button>
            </div>

            {/* Results Section */}
            <div>
              <h3 className="text-lg font-semibold mb-3">AI Analysis Results</h3>
              {analysisResult ? (
                <div className="space-y-3">
                  <div className={`p-3 rounded-lg ${getRiskColor(analysisResult.risk_level)}`}>
                    <p className="font-semibold">Risk Level: {analysisResult.risk_level}</p>
                    <p className="font-semibold">Result: {analysisResult.result}</p>
                    <p className="text-sm">Confidence: {(analysisResult.confidence * 100).toFixed(1)}%</p>
                  </div>
                  
                  {analysisResult.chemicals_detected.length > 0 && (
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="font-semibold text-red-800 mb-2">Chemicals Detected:</p>
                      <ul className="list-disc list-inside text-red-700">
                        {analysisResult.chemicals_detected.map((chemical, index) => (
                          <li key={index}>{chemical}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysisResult.chemicals_detected.length === 0 && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="font-semibold text-green-800">No harmful chemicals detected</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Run analysis to see results</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search samples..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending Analysis</option>
              <option value="analyzed">Analyzed</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Samples Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Food Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Analyzed By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSamples.map((sample) => (
                <tr key={sample._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{sample.foodItem}</div>
                    {sample.batchNumber && (
                      <div className="text-xs text-gray-500">Batch: {sample.batchNumber}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{sample.department}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(sample.status)}`}>
                      {sample.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(sample.riskLevel)}`}>
                      {sample.riskLevel || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {sample.analyzedBy ? sample.analyzedBy.name : 'Not analyzed'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(sample.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAnalyze(sample)}
                        className="text-purple-600 hover:text-purple-900"
                        title="Analyze with AI"
                      >
                        <Brain className="h-5 w-5" />
                      </button>
                      <button className="text-indigo-600 hover:text-indigo-900" title="View Details">
                        <FileText className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RDResearcherDashboard;
