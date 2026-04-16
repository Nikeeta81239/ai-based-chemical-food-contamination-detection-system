import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle, XCircle, AlertTriangle, FileText, Search, Filter, Eye, Clock, User } from 'lucide-react';

const ControlOfficerDashboard = () => {
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSample, setSelectedSample] = useState(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('analyzed');
  const [showDetails, setShowDetails] = useState(false);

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

  const handleVerify = async (sample, action) => {
    setSelectedSample(sample);
    setShowDetails(true);
    setVerificationNotes('');
  };

  const performVerification = async (status) => {
    if (!selectedSample) return;

    setIsVerifying(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/ai/sample/${selectedSample._id}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          notes: verificationNotes
        })
      });

      const data = await response.json();
      if (data.success) {
        setSamples(samples.map(s => s._id === selectedSample._id ? data.data : s));
        setShowDetails(false);
        setSelectedSample(null);
        setVerificationNotes('');
      }
    } catch (error) {
      console.error('Error verifying sample:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  const filteredSamples = samples.filter(sample => {
    const matchesSearch = sample.foodItem.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sample.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'analyzed' && sample.analyzedBy && !sample.verifiedBy) ||
                         (filterStatus === 'verified' && sample.verifiedBy) ||
                         sample.status === filterStatus;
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Control Officer Dashboard</h1>
        <p className="text-gray-600">Verify and approve food contamination analysis results</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Shield className="h-6 w-6 text-blue-600" />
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
              <p className="text-sm font-medium text-gray-600">Awaiting Verification</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.analyzedBy && !s.verifiedBy).length}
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
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.status === 'Approved').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">
                {samples.filter(s => s.status === 'Rejected').length}
              </p>
            </div>
          </div>
        </div>
      </div>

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
              <option value="analyzed">Awaiting Verification</option>
              <option value="verified">Verified</option>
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
                        onClick={() => handleVerify(sample)}
                        disabled={!sample.analyzedBy || sample.verifiedBy}
                        className="text-blue-600 hover:text-blue-900 disabled:text-gray-400"
                        title="Verify Sample"
                      >
                        <Shield className="h-5 w-5" />
                      </button>
                      <button className="text-indigo-600 hover:text-indigo-900" title="View Details">
                        <Eye className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Modal */}
      {showDetails && selectedSample && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Sample Verification</h2>
                <p className="text-gray-600">{selectedSample.foodItem} - {selectedSample.department}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sample Details */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Sample Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Food Item:</span>
                    <span className="font-medium">{selectedSample.foodItem}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Department:</span>
                    <span className="font-medium">{selectedSample.department}</span>
                  </div>
                  {selectedSample.batchNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Batch Number:</span>
                      <span className="font-medium">{selectedSample.batchNumber}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Submitted By:</span>
                    <span className="font-medium">{selectedSample.submittedBy.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Analyzed By:</span>
                    <span className="font-medium">{selectedSample.analyzedBy?.name || 'Not analyzed'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{new Date(selectedSample.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Report Text:</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg text-sm">
                    {selectedSample.reportText}
                  </p>
                </div>
              </div>

              {/* AI Analysis Results */}
              <div>
                <h3 className="text-lg font-semibold mb-3">AI Analysis Results</h3>
                {selectedSample.aiAnalysis ? (
                  <div className="space-y-3">
                    <div className={`p-3 rounded-lg ${getRiskColor(selectedSample.aiAnalysis.risk_level)}`}>
                      <p className="font-semibold">Risk Level: {selectedSample.aiAnalysis.risk_level}</p>
                      <p className="font-semibold">Result: {selectedSample.aiAnalysis.result}</p>
                      <p className="text-sm">Confidence: {(selectedSample.aiAnalysis.confidence * 100).toFixed(1)}%</p>
                    </div>
                    
                    {selectedSample.aiAnalysis.chemicals_detected.length > 0 && (
                      <div className="p-3 bg-red-50 rounded-lg">
                        <p className="font-semibold text-red-800 mb-2">Chemicals Detected:</p>
                        <ul className="list-disc list-inside text-red-700">
                          {selectedSample.aiAnalysis.chemicals_detected.map((chemical, index) => (
                            <li key={index}>{chemical}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {selectedSample.aiAnalysis.chemicals_detected.length === 0 && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="font-semibold text-green-800">No harmful chemicals detected</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-40 flex items-center justify-center bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No AI analysis available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Verification Notes */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Verification Notes</h3>
              <textarea
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Add notes about this verification..."
              />
            </div>

            {/* Verification Actions */}
            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => performVerification('Approved')}
                disabled={isVerifying}
                className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>{isVerifying ? 'Processing...' : 'Approve'}</span>
                </div>
              </button>
              <button
                onClick={() => performVerification('Rejected')}
                disabled={isVerifying}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <div className="flex items-center justify-center space-x-2">
                  <XCircle className="h-5 w-5" />
                  <span>{isVerifying ? 'Processing...' : 'Reject'}</span>
                </div>
              </button>
              <button
                onClick={() => setShowDetails(false)}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlOfficerDashboard;
