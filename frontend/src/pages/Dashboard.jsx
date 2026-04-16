import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Shield, Bell, RefreshCw, TrendingUp, Eye, Zap, Users, Settings, Database } from 'lucide-react';
import SensorCard from '../components/SensorCard';
import RiskIndicator from '../components/RiskIndicator';
import Charts from '../components/Charts';
import { AdminOnly, StaffOnly, FeatureCard } from '../components/PermissionGuard';
import { useAuth } from '../hooks/useAuth';
import { mockSensorData, mockAnalysisResult } from '../services/api';

import io from 'socket.io-client';

const Dashboard = () => {
  const [sensorData, setSensorData] = useState(mockSensorData);
  const [analysisResult, setAnalysisResult] = useState(mockAnalysisResult);
  const [stats, setStats] = useState({
    totalSamples: '0',
    safePercentage: '0%',
    moderateRisk: '0%',
    dangerousRisk: '0%'
  });
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchInitialData();
    // Connect to Socket.IO backend
    const socket = io('http://localhost:5000');

    socket.on('connect', () => {
      console.log('🔌 Connected to real-time sync server');
      socket.emit('join-sensor-room');
    });

    // Listen for real-time sensor updates
    socket.on('new-sensor-data', (data) => {
      console.log('📡 Live Sensor Update:', data);
      
      setSensorData(prev => ({
        ...prev,
        [data.sensorType]: {
          value: data.value,
          unit: 'ppm',
          status: data.status,
          timestamp: new Date(data.timestamp)
        }
      }));
      
      setLastUpdate(new Date());

      // If status is warning or danger, add to alerts
      if (data.status === 'danger' || data.status === 'warning') {
        const newAlert = {
          id: Date.now(),
          type: data.status,
          message: `${data.status.toUpperCase()}: High ${data.sensorType} at ${data.location}`,
          timestamp: new Date()
        };
        setAlerts(prev => [newAlert, ...prev.slice(0, 4)]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      // Fetch current sensor states
      const sensorRes = await fetch('/api/sensors', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const sensorDataJson = await sensorRes.json();
      
      if (sensorDataJson.success) {
        const newData = { ...sensorData };
        sensorDataJson.data.forEach(s => {
          const type = s.id.split('-')[0]; // Assuming ID format contains type
          if (newData[type]) {
            newData[type] = {
              value: s.value,
              unit: s.unit,
              status: s.status,
              timestamp: new Date(s.lastUpdate)
            };
          }
        });
        setSensorData(newData);
      }

      // Fetch sample statistics
      const statsRes = await fetch('/api/ai/statistics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsJson = await statsRes.json();
      
      if (statsJson.success) {
        const { total, safe, mediumRisk, highRisk } = statsJson.data;
        setStats({
          totalSamples: total.toLocaleString(),
          safePercentage: total > 0 ? `${Math.round((safe / total) * 100)}%` : '0%',
          moderateRisk: total > 0 ? `${Math.round((mediumRisk / total) * 100)}%` : '0%',
          dangerousRisk: total > 0 ? `${Math.round((highRisk / total) * 100)}%` : '0%'
        });
      }
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    await fetchInitialData();
  };

  const getOverallStatus = () => {
    const values = Object.values(sensorData);
    const hasDanger = values.some(s => s.status === 'danger');
    const hasWarning = values.some(s => s.status === 'warning');

    if (hasDanger) return { status: 'danger', color: 'red', icon: AlertTriangle };
    if (hasWarning) return { status: 'warning', color: 'yellow', icon: AlertTriangle };
    return { status: 'safe', color: 'green', icon: Shield };
  };

  const overallStatus = getOverallStatus();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Dashboard Top Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-5">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Overview</h1>
                <p className="text-slate-500 font-medium flex items-center mt-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse mr-2" />
                  Real-time monitoring and analysis
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="bg-slate-50 px-5 py-3 rounded-xl border border-slate-100">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">Last Sync</p>
                <p className="text-slate-700 font-bold">{lastUpdate.toLocaleTimeString()}</p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className="p-4 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6 md:p-10 space-y-10">
        {/* Status Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className={`p-8 rounded-3xl border shadow-sm transition-all ${overallStatus.status === 'danger' ? 'bg-rose-50 border-rose-100 shadow-rose-100/50' :
              overallStatus.status === 'warning' ? 'bg-amber-50 border-amber-100 shadow-amber-100/50' :
                'bg-emerald-50 border-emerald-100 shadow-emerald-100/50'
              }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center space-x-5">
                  <div className={`p-4 rounded-2xl shadow-inner ${overallStatus.status === 'danger' ? 'bg-white text-rose-600' :
                    overallStatus.status === 'warning' ? 'bg-white text-amber-600' :
                      'bg-white text-emerald-600'
                    }`}>
                    <overallStatus.icon className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight capitalize">
                      System {overallStatus.status}
                    </h2>
                    <p className="text-slate-500 font-medium">
                      {overallStatus.status === 'danger' ? 'Immediate quarantine required' :
                        overallStatus.status === 'warning' ? 'Vigilance advised' :
                          'All chemicals in safe range'}
                    </p>
                  </div>
                </div>

                <div className="bg-white/60 backdrop-blur-sm self-start sm:self-center px-6 py-3 rounded-2xl border border-white">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5 text-center">Safety Integrity</p>
                  <p className={`text-4xl font-black text-center ${overallStatus.status === 'danger' ? 'text-rose-600' :
                    overallStatus.status === 'warning' ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                    {overallStatus.status === 'danger' ? '23' :
                      overallStatus.status === 'warning' ? '58' : '92'}<span className="text-xl">%</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Alerts Panel */}
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-extrabold text-slate-800 text-lg flex items-center tracking-tight">
                <Bell className="w-5 h-5 text-indigo-500 mr-2.5" />
                <span>System Alerts</span>
              </h3>
              <span className="w-7 h-7 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-xs font-black">
                {alerts.length}
              </span>
            </div>

            <div className="space-y-3 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-slate-100 rounded-2xl">
                  <p className="text-slate-400 font-bold text-sm">Clear Skies</p>
                </div>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className={`p-4 rounded-xl border text-sm transition-all hover:scale-[1.02] ${alert.type === 'danger' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                    'bg-amber-50 border-amber-100 text-amber-700'
                    }`}>
                    <p className="font-bold mb-1">{alert.message}</p>
                    <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">{alert.timestamp.toLocaleTimeString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-10 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <SensorCard
            sensor={sensorData.ammonia}
            name="Ammonia"
            unit="ppm"
            icon={Zap}
            animated={true}
          />
          <SensorCard
            sensor={sensorData.methane}
            name="Methane"
            unit="ppm"
            icon={Activity}
            animated={true}
          />
          <SensorCard
            sensor={sensorData.ethanol}
            name="Ethanol"
            unit="ppm"
            icon={Eye}
            animated={true}
          />
          <SensorCard
            sensor={sensorData.hydrogenSulfide}
            name="Hydrogen Sulfide"
            unit="ppm"
            icon={AlertTriangle}
            animated={true}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          {/* Risk Indicator */}
          <div className="lg:col-span-5">
            <RiskIndicator
              riskLevel={analysisResult.prediction}
              confidence={analysisResult.confidence}
              safetyScore={analysisResult.safetyScore}
              contaminationType={analysisResult.contaminationType}
              explanation={analysisResult.explanation}
              size="medium"
              animated={true}
            />
          </div>

          {/* Charts */}
          <div className="lg:col-span-7 space-y-10">
            <Charts
              type="line"
              title="Predictive Chemical Concentration"
              height={320}
              animated={true}
              colors={['#4f46e5', '#f59e0b', '#3b82f6', '#ef4444']}
            />

            <Charts
              type="radar"
              title="Multi-Sensor Performance Map"
              height={320}
              animated={true}
              colors={['#8b5cf6', '#10b981', '#f43f5e']}
            />
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Samples Tested', value: stats.totalSamples, color: 'indigo' },
            { label: 'Safe Products', value: stats.safePercentage, color: 'emerald' },
            { label: 'Moderate Risk', value: stats.moderateRisk, color: 'amber' },
            { label: 'Dangerous', value: stats.dangerousRisk, color: 'rose' }
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-100 rounded-3xl p-8 text-center shadow-sm hover:shadow-md transition-all">
              <p className={`text-4xl font-black text-slate-800 tracking-tighter mb-1`}>{stat.value}</p>
              <p className="text-xs font-black uppercase text-slate-400 tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Admin Only Features */}
      <AdminOnly>
        <div className="max-w-7xl mx-auto px-6 md:px-10 mt-20 mb-10">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
              <Settings className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">System Administration</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <FeatureCard
              title="User Management"
              description="Control access permissions and monitor auditor activity"
              icon={Users}
              allowedRoles={['admin']}
            >
              <div className="flex items-center justify-between mt-6 px-1">
                <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Active Auditors</span>
                <span className="text-slate-800 font-black text-lg">24</span>
              </div>
              <button className="w-full mt-6 py-4 bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200">
                Manage Directory
              </button>
            </FeatureCard>

            <FeatureCard
              title="Global Config"
              description="Adjust neural thresholds and sampling frequencies"
              icon={Settings}
              allowedRoles={['admin']}
            >
              <div className="flex items-center justify-between mt-6 px-1">
                <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">System Health</span>
                <span className="text-emerald-600 font-black text-sm uppercase tracking-widest flex items-center">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2 animate-pulse" />
                  Optimal
                </span>
              </div>
              <button className="w-full mt-6 py-4 bg-white border border-slate-200 text-slate-800 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                Edit Parameters
              </button>
            </FeatureCard>

            <FeatureCard
              title="Intelligence Ledger"
              description="Verify blockchain hashes and database integrity"
              icon={Database}
              allowedRoles={['admin']}
            >
              <div className="flex items-center justify-between mt-6 px-1">
                <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Last Ledger Sync</span>
                <span className="text-slate-800 font-black text-lg">2h ago</span>
              </div>
              <button className="w-full mt-6 py-4 bg-white border border-slate-200 text-slate-800 font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                Review Ledger
              </button>
            </FeatureCard>
          </div>
        </div>
      </AdminOnly>

      {/* Staff Only Features */}
      <StaffOnly>
        <div className="max-w-7xl mx-auto px-6 md:px-10 mt-10 mb-20">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600">
              <Activity className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Advanced Field Intelligence</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Contamination Velocity</h3>
                <TrendingUp className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <Charts type="area" title="Velocity Report" height={220} animated={true} colors={['#6366f1']} />
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Category Distribution</h3>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <Charts type="pie" title="Share of Risk" height={220} animated={true} />
              </div>
            </div>
          </div>
        </div>
      </StaffOnly>
    </div>
  );
};

export default Dashboard;