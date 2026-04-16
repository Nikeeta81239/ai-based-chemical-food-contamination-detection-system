import React, { useState, useEffect } from 'react';
import { FileText, Download, Filter, Calendar, Search, BarChart3, TrendingUp, AlertTriangle, CheckCircle, Eye, ChevronDown, X, Trash2, Brain, Loader2 } from 'lucide-react';
import Charts from '../components/Charts';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [filters, setFilters] = useState({
    foodType: '',
    contaminationLevel: '',
    location: '',
    dateRange: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analyzingReports, setAnalyzingReports] = useState(new Set());

  // Fetch reports from API
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reports', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        // Transform API data to match component structure
        const transformedReports = data.data.map(report => ({
          id: report.id,
          foodType: report.foodType,
          sampleSource: report.sampleSource,
          location: report.location,
          sensorValues: report.sensorValues || { ammonia: 0, methane: 0, ethanol: 0, hydrogenSulfide: 0 },
          prediction: report.prediction,
          safetyScore: report.safetyScore,
          confidence: report.confidence,
          timestamp: new Date(report.timestamp),
          inspector: report.inspector,
<<<<<<< HEAD
          aiAnalyzed: report.aiAnalyzed || false,
          analysisTime: report.analysisTime,
          detectedChemicals: report.detectedChemicals || [],
          riskLevel: report.riskLevel,
          reportText: report.reportText || 'Sample report text for analysis'
=======
          aiAnalyzed: report.aiAnalyzed,
          analysisTime: report.analysisTime,
          detectedChemicals: report.detectedChemicals || [],
          riskLevel: report.riskLevel,
          reportText: report.reportText
>>>>>>> 3b0b597 (initial commit)
        }));
        setReports(transformedReports);
        setFilteredReports(transformedReports);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  useEffect(() => {
    let filtered = reports;

    // Apply filters
    if (filters.foodType) {
      filtered = filtered.filter(r => r.foodType === filters.foodType);
    }
    if (filters.contaminationLevel) {
      filtered = filtered.filter(r => r.prediction === filters.contaminationLevel);
    }
    if (filters.location) {
      filtered = filtered.filter(r => r.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        default:
          break;
      }
      filtered = filtered.filter(r => r.timestamp >= filterDate);
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.foodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.sampleSource.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.inspector.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredReports(filtered);
  }, [filters, searchTerm, reports]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      foodType: '',
      contaminationLevel: '',
      location: '',
      dateRange: 'all'
    });
    setSearchTerm('');
  };

  const analyzeWithGemini = async (reportId) => {
    try {
      setAnalyzingReports(prev => new Set(prev).add(reportId));
      
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reports/analyze/${reportId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        // Update the report in state with AI analysis results
        setReports(prev => prev.map(report => {
          if (report.id === reportId) {
            return {
              ...report,
              prediction: data.data.result === 'safe' ? 'safe' : 
                       data.data.result === 'moderate' ? 'moderate' : 'dangerous',
              safetyScore: Math.round(data.data.score * 100),
              confidence: Math.round(data.data.score * 100),
              aiAnalyzed: true,
              analysisTime: new Date(data.data.analysisTime),
              detectedChemicals: data.data.chemicals.map(chem => ({
                name: chem,
                concentration: 'N/A',
                unit: 'N/A'
              })),
              riskLevel: data.data.risk_level
            };
          }
          return report;
        }));
      } else {
        console.error('AI analysis failed:', data.message);
      }
    } catch (error) {
      console.error('Error analyzing report:', error);
    } finally {
      setAnalyzingReports(prev => {
        const newSet = new Set(prev);
        newSet.delete(reportId);
        return newSet;
      });
    }
  };

  const deleteReport = (id) => {
    if (window.confirm(`Are you sure you want to delete report ${id}?`)) {
      setReports(prev => prev.filter(r => r.id !== id));
      setFilteredReports(prev => prev.filter(r => r.id !== id));
    }
  };

  const exportFilteredData = (format) => {
    setIsLoading(true);
    
    setTimeout(() => {
      try {
        if (format === 'csv') {
          const headers = ['Report ID', 'Food Type', 'Source', 'Location', 'Status', 'Safety Score', 'Precision', 'Date', 'Auditor'];
          const csvContent = [
            headers.join(','),
            ...filteredReports.map(r => [
              r.id,
              r.foodType,
              `"${r.sampleSource}"`,
              `"${r.location}"`,
              r.prediction,
              `${r.safetyScore}%`,
              `${r.confidence}%`,
              r.timestamp.toLocaleDateString(),
              `"${r.inspector}"`
            ].join(','))
          ].join('\n');

          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
          const link = document.createElement('a');
          const url = URL.createObjectURL(blob);
          link.setAttribute('href', url);
          link.setAttribute('download', `food_safety_report_${new Date().getTime()}.csv`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (format === 'pdf') {
          // Trigger browser print for PDF
          window.print();
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Export failed:', error);
        setIsLoading(false);
        alert('Export failed. Please try again.');
      }
    }, 1000);
  };


  const getStatusBadge = (prediction) => {
    const config = {
      safe: { color: 'emerald', icon: CheckCircle, label: 'Verified Safe' },
      moderate: { color: 'amber', icon: AlertTriangle, label: 'Moderate Risk' },
      dangerous: { color: 'rose', icon: AlertTriangle, label: 'Hazardous' }
    };
    const safePrediction = prediction?.toLowerCase() || 'unknown';
    const badgeConfig = config[safePrediction] || { color: 'slate', icon: AlertTriangle, label: prediction || 'Unknown' };
    const { color, icon: Icon, label } = badgeConfig;
    
    return (
      <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-${color}-50 border border-${color}-100 text-${color}-700 shadow-sm`}>
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
      </span>
    );
  };

  const getSafetyScoreColor = (score) => {
    if (score >= 70) return 'text-emerald-600';
    if (score >= 40) return 'text-amber-600';
    return 'text-rose-600';
  };

  // Calculate chart data from reports
  const getBarChartData = () => {
    const categories = ['Vegetables', 'Fruits', 'Dairy Products', 'Meat', 'Seafood'];
    return categories.map(cat => {
      const catReports = reports.filter(r => r.foodType === cat);
      const contaminationCount = catReports.filter(r => r.prediction !== 'safe').length;
      return {
        foodType: cat,
        contamination: contaminationCount,
        samples: catReports.length
      };
    });
  };

  const getPieChartData = () => {
    const safe = reports.filter(r => r.prediction === 'safe').length;
    const moderate = reports.filter(r => r.prediction === 'moderate').length;
    const dangerous = reports.filter(r => r.prediction === 'dangerous').length;
    
    return [
      { name: 'Safe', value: safe, color: '#10b981' },
      { name: 'Moderate', value: moderate, color: '#f59e0b' },
      { name: 'Hazardous', value: dangerous, color: '#ef4444' }
    ];
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center space-x-5">
            <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Data Intelligence</p>
              <h1 className="text-4xl font-black text-slate-800 tracking-tight">Analytics & Reports</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm text-right">
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Records</p>
              <p className="text-lg font-black text-slate-800">{reports.length}</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-4 rounded-2xl transition-all ${showFilters ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-slate-600 border border-slate-100 shadow-sm hover:bg-slate-50'}`}
            >
              <Filter className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Audits', value: reports.length, icon: FileText, color: 'indigo' },
            { label: 'Safe Samples', value: reports.filter(r => r.prediction === 'safe').length, icon: CheckCircle, color: 'emerald' },
            { label: 'Moderate Risk', value: reports.filter(r => r.prediction === 'moderate').length, icon: AlertTriangle, color: 'amber' },
            { label: 'Hazardous', value: reports.filter(r => r.prediction === 'dangerous').length, icon: AlertTriangle, color: 'rose' }
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={`w-2 h-2 rounded-full bg-${stat.color}-500 animate-pulse`} />
              </div>
              <p className="text-xs font-black uppercase text-slate-400 tracking-widest mb-1">{stat.label}</p>
              <p className={`text-4xl font-black text-slate-800 tracking-tighter`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters and Search Container */}
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm mb-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center space-x-6 flex-1">
              <div className="relative flex-1 lg:max-w-md">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Query report ID, category, or auditor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 placeholder:text-slate-400 transition-all font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => exportFilteredData('csv')}
                disabled={isLoading || filteredReports.length === 0}
                className="flex items-center space-x-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 font-extrabold text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-emerald-500" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={() => exportFilteredData('pdf')}
                disabled={isLoading || filteredReports.length === 0}
                className="flex items-center space-x-3 px-6 py-4 bg-slate-900 text-white font-extrabold text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Expandable Luxury Filters */}
          {showFilters && (
            <div className="mt-10 pt-10 border-t border-slate-100 animate-in slide-in-from-top-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Category</label>
                  <select
                    value={filters.foodType}
                    onChange={(e) => handleFilterChange('foodType', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  >
                    <option value="">All Commodities</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Dairy Products">Dairy Products</option>
                    <option value="Meat">Meat</option>
                    <option value="Seafood">Seafood</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Risk Integrity</label>
                  <select
                    value={filters.contaminationLevel}
                    onChange={(e) => handleFilterChange('contaminationLevel', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  >
                    <option value="">All Risk Levels</option>
                    <option value="safe">Verified Safe</option>
                    <option value="moderate">Moderate Risk</option>
                    <option value="dangerous">Hazardous</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Node Location</label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    placeholder="Search by facility..."
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Temporal Window</label>
                  <select
                    value={filters.dateRange}
                    onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  >
                    <option value="all">Complete History</option>
                    <option value="today">Today's Audits</option>
                    <option value="week">Past 7 Days</option>
                    <option value="month">Last 30 Days</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="flex items-center space-x-2 px-6 py-3 bg-rose-50 border border-rose-100 text-rose-600 font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-rose-100 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          <Charts
            type="bar"
            data={getBarChartData()}
            title="Intelligence Distribution by Category"
            height={320}
            animated={true}
            colors={['#4f46e5', '#10b981', '#f59e0b', '#ef4444']}
          />
          <Charts
            type="pie"
            data={getPieChartData()}
            title="Global Safety Integrity Ratio"
            height={320}
            animated={true}
            colors={['#10b981', '#f59e0b', '#ef4444']}
          />
        </div>

        {/* Reports Table Integrated in Card */}
        <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-500">
          <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                <Eye className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">Intelligence History History <span className="text-slate-400 font-medium ml-2">— {filteredReports.length} Records</span></h2>
            </div>
            <div className="flex space-x-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse delay-75" />
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse delay-150" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Commodity</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Origin</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Node</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Integrity Status</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Precision</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Status</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Auditor</th>
                  <th className="px-8 py-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/80 transition-all group">
                    <td className="px-8 py-6 whitespace-nowrap text-sm font-black text-slate-800">{report.id}</td>
                    <td className="px-8 py-6 whitespace-nowrap text-sm font-bold text-slate-600">{report.foodType}</td>
                    <td className="px-8 py-6 whitespace-nowrap text-xs font-semibold text-slate-500">{report.sampleSource}</td>
                    <td className="px-8 py-6 whitespace-nowrap text-xs font-semibold text-slate-500">{report.location}</td>
                    <td className="px-8 py-6 whitespace-nowrap">{getStatusBadge(report.prediction)}</td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <span className={`text-lg font-black tracking-tighter ${getSafetyScoreColor(report.safetyScore)}`}>
                        {report.safetyScore}%
                      </span>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-xs font-black text-slate-400 tracking-widest">{report.confidence}%</td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      {report.aiAnalyzed ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-xs font-bold text-emerald-600">Analyzed</span>
                          {report.analysisTime && (
                            <span className="text-xs text-slate-400">
                              {new Date(report.analysisTime).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">Not Analyzed</span>
                      )}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-xs font-bold text-slate-500">
                      {report.timestamp.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-sm font-extrabold text-slate-700">{report.inspector}</td>
                    <td className="px-8 py-6 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => analyzeWithGemini(report.id)}
                          disabled={analyzingReports.has(report.id)}
                          className={`p-2.5 rounded-xl transition-all ${
                            analyzingReports.has(report.id)
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-indigo-50 border border-indigo-100 text-indigo-600 hover:bg-indigo-100 hover:shadow-md'
                          }`}
                        >
                          {analyzingReports.has(report.id) ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Brain className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-indigo-600 opacity-40 group-hover:opacity-100 transition-all hover:bg-white hover:shadow-md"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteReport(report.id)}
                          className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-rose-500 opacity-40 group-hover:opacity-100 transition-all hover:bg-rose-50 hover:border-rose-200 hover:shadow-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {filteredReports.length === 0 && (
              <div className="text-center py-24 bg-slate-50/30">
                <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <FileText className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">No Intelligence Records Found</p>
                <p className="text-xs font-bold text-slate-300 mt-2">Try adjusting your filters or search parameters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;