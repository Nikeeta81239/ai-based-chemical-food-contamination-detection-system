import React, { useState, useEffect } from 'react';
import { Settings, Users, Database, AlertTriangle, Shield, BrainCircuit, Wifi, WifiOff, RefreshCw, Plus, Edit2, Trash2, Send, Bell, TrendingUp, Activity } from 'lucide-react';
import Charts from '../components/Charts';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [systemStats, setSystemStats] = useState({
    totalSamples: 1247,
    dangerousSamples: 37,
    modelAccuracy: 94.5,
    systemUptime: '99.8%',
    activeSensors: 8,
    totalSensors: 10
  });
  const [sensors, setSensors] = useState([
    { id: 'SENS001', name: 'Ammonia Sensor A', location: 'Zone A', status: 'online', lastUpdate: new Date() },
    { id: 'SENS002', name: 'Methane Sensor B', location: 'Zone B', status: 'online', lastUpdate: new Date() },
    { id: 'SENS003', name: 'Ethanol Sensor C', location: 'Zone C', status: 'offline', lastUpdate: new Date(Date.now() - 3600000) },
    { id: 'SENS004', name: 'H2S Sensor D', location: 'Zone D', status: 'online', lastUpdate: new Date() },
  ]);
  const [users, setUsers] = useState([
    { id: 1, name: 'John Smith', email: 'john@example.com', role: 'admin', lastLogin: new Date() },
    { id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', role: 'inspector', lastLogin: new Date() },
    { id: 3, name: 'Mike Wilson', email: 'mike@example.com', role: 'inspector', lastLogin: new Date(Date.now() - 86400000) },
  ]);
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'danger', message: 'High contamination detected in dairy samples', timestamp: new Date(), resolved: false },
    { id: 2, type: 'warning', message: 'Sensor C offline for 1 hour', timestamp: new Date(Date.now() - 3600000), resolved: false },
    { id: 3, type: 'info', message: 'Model retraining completed successfully', timestamp: new Date(Date.now() - 7200000), resolved: true },
  ]);
  const [isRetraining, setIsRetraining] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'inspector' });
  const [notification, setNotification] = useState({ message: '', type: '' });

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setSystemStats(prev => ({
        ...prev,
        totalSamples: prev.totalSamples + Math.floor(Math.random() * 3),
        systemUptime: (99 + Math.random()).toFixed(1) + '%'
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleRetrainModel = () => {
    setIsRetraining(true);
    setTimeout(() => {
      setIsRetraining(false);
      setNotification({ message: 'Model retrained successfully! Accuracy improved to 95.2%', type: 'success' });
      setSystemStats(prev => ({ ...prev, modelAccuracy: 95.2 }));
    }, 3000);
  };

  const handleAddUser = () => {
    if (newUser.name && newUser.email) {
      const user = {
        id: users.length + 1,
        ...newUser,
        lastLogin: new Date()
      };
      setUsers([...users, user]);
      setNewUser({ name: '', email: '', role: 'inspector' });
      setShowAddUser(false);
      setNotification({ message: 'User added successfully!', type: 'success' });
    }
  };

  const handleDeleteUser = (userId) => {
    setUsers(users.filter(u => u.id !== userId));
    setNotification({ message: 'User removed successfully!', type: 'info' });
  };

  const handleSendNotification = () => {
    setNotification({ message: 'Safety notification sent to all inspectors!', type: 'success' });
  };

  const handleResolveAlert = (alertId) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const getStatusBadge = (status) => {
    const config = {
      online: { color: 'green', icon: Wifi, label: 'Online' },
      offline: { color: 'red', icon: WifiOff, label: 'Offline' }
    };
    const { color, icon: Icon, label } = config[status];
    return (
      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium bg-${color}-500/20 border border-${color}-500/50 text-${color}-400`}>
        <Icon className="w-3 h-3" />
        <span>{label}</span>
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: 'purple',
      inspector: 'blue'
    };
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${colors[role]}-500/20 border border-${colors[role]}-500/50 text-${colors[role]}400`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const tabs = [
    { id: 'overview', label: 'System Overview', icon: Activity },
    { id: 'sensors', label: 'Sensor Monitoring', icon: Wifi },
    { id: 'model', label: 'AI Model Control', icon: BrainCircuit },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'alerts', label: 'Alert Management', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2 flex items-center space-x-3">
          <Settings className="w-8 h-8 text-blue-400" />
          <span>Admin Control Panel</span>
        </h1>
        <p className="text-gray-300">System administration and monitoring center</p>
      </div>

      {/* Notification */}
      {notification.message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          notification.type === 'success' ? 'bg-green-500/20 border-green-500/50 text-green-400' :
          notification.type === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-400' :
          'bg-blue-500/20 border-blue-500/50 text-blue-400'
        }`}>
          <p className="font-medium">{notification.message}</p>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-8 bg-gray-800/50 p-1 rounded-lg max-w-2xl">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* System Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Database className="w-8 h-8 text-blue-400" />
                <span className="text-2xl font-bold text-white">{systemStats.totalSamples}</span>
              </div>
              <h3 className="text-lg font-semibold text-white">Total Samples Tested</h3>
              <p className="text-sm text-gray-400">+12% from last month</p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
                <span className="text-2xl font-bold text-red-400">{systemStats.dangerousSamples}</span>
              </div>
              <h3 className="text-lg font-semibold text-white">Dangerous Samples</h3>
              <p className="text-sm text-gray-400">Requires immediate attention</p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <BrainCircuit className="w-8 h-8 text-purple-400" />
                <span className="text-2xl font-bold text-purple-400">{systemStats.modelAccuracy}%</span>
              </div>
              <h3 className="text-lg font-semibold text-white">AI Model Accuracy</h3>
              <p className="text-sm text-gray-400">Deep learning performance</p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Activity className="w-8 h-8 text-green-400" />
                <span className="text-2xl font-bold text-green-400">{systemStats.systemUptime}</span>
              </div>
              <h3 className="text-lg font-semibold text-white">System Uptime</h3>
              <p className="text-sm text-gray-400">Last 30 days</p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Wifi className="w-8 h-8 text-blue-400" />
                <span className="text-2xl font-bold text-blue-400">{systemStats.activeSensors}/{systemStats.totalSensors}</span>
              </div>
              <h3 className="text-lg font-semibold text-white">Active Sensors</h3>
              <p className="text-sm text-gray-400">IoT device status</p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Shield className="w-8 h-8 text-yellow-400" />
                <span className="text-2xl font-bold text-yellow-400">A+</span>
              </div>
              <h3 className="text-lg font-semibold text-white">Security Status</h3>
              <p className="text-sm text-gray-400">All systems secure</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Charts
              type="area"
              title="Sample Analysis Trends"
              height={300}
              animated={true}
            />
            <Charts
              type="pie"
              title="Contamination Distribution"
              height={300}
              animated={true}
            />
          </div>
        </div>
      )}

      {/* Sensor Monitoring Tab */}
      {activeTab === 'sensors' && (
        <div className="space-y-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">IoT Sensor Devices</h2>
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-all">
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700/50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Sensor ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Location</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Last Update</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sensors.map(sensor => (
                    <tr key={sensor.id} className="border-b border-gray-700/50">
                      <td className="py-3 px-4 text-sm text-white">{sensor.id}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{sensor.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{sensor.location}</td>
                      <td className="py-3 px-4">{getStatusBadge(sensor.status)}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">
                        {sensor.lastUpdate.toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4">
                        <button className="text-blue-400 hover:text-blue-300 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AI Model Control Tab */}
      {activeTab === 'model' && (
        <div className="space-y-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6">AI Model Management</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                <h3 className="text-lg font-medium text-white mb-2">Current Model</h3>
                <p className="text-3xl font-bold text-purple-400 mb-2">v2.4.1</p>
                <p className="text-sm text-gray-400">Deep Learning CNN + LSTM</p>
                <p className="text-sm text-gray-400">Accuracy: {systemStats.modelAccuracy}%</p>
              </div>
              
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                <h3 className="text-lg font-medium text-white mb-2">Training Data</h3>
                <p className="text-3xl font-bold text-blue-400 mb-2">45.2K</p>
                <p className="text-sm text-gray-400">Samples in dataset</p>
                <p className="text-sm text-gray-400">Last updated: 2 days ago</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-white mb-2">Model Retraining</h3>
                <p className="text-sm text-gray-400">Improve accuracy with latest data</p>
              </div>
              <button
                onClick={handleRetrainModel}
                disabled={isRetraining}
                className="flex items-center space-x-2 px-6 py-3 bg-purple-500/20 border border-purple-500/50 rounded-lg text-purple-400 hover:bg-purple-500/30 transition-all disabled:opacity-50"
              >
                <BrainCircuit className={`w-5 h-5 ${isRetraining ? 'animate-pulse' : ''}`} />
                <span>{isRetraining ? 'Retraining...' : 'Retrain Model'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">User Management</h2>
              <button
                onClick={() => setShowAddUser(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add User</span>
              </button>
            </div>

            {/* Add User Form */}
            {showAddUser && (
              <div className="mb-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <h3 className="text-lg font-medium text-white mb-4">Add New User</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    className="px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="inspector">Inspector</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={handleAddUser}
                    className="px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/30 transition-all"
                  >
                    Add User
                  </button>
                  <button
                    onClick={() => setShowAddUser(false)}
                    className="px-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-gray-300 hover:bg-gray-700/70 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700/50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Role</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Last Login</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} className="border-b border-gray-700/50">
                      <td className="py-3 px-4 text-sm text-white">{user.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{user.email}</td>
                      <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">
                        {user.lastLogin.toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Alert Management Tab */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Alert Management</h2>
              <button
                onClick={handleSendNotification}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Send Notification</span>
              </button>
            </div>

            <div className="space-y-3">
              {alerts.map(alert => (
                <div key={alert.id} className={`p-4 rounded-lg border ${
                  alert.type === 'danger' ? 'bg-red-500/20 border-red-500/50' :
                  alert.type === 'warning' ? 'bg-yellow-500/20 border-yellow-500/50' :
                  'bg-blue-500/20 border-blue-500/50'
                } ${alert.resolved ? 'opacity-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className={`w-5 h-5 ${
                        alert.type === 'danger' ? 'text-red-400' :
                        alert.type === 'warning' ? 'text-yellow-400' : 'text-blue-400'
                      }`} />
                      <div>
                        <p className={`font-medium ${
                          alert.type === 'danger' ? 'text-red-400' :
                          alert.type === 'warning' ? 'text-yellow-400' : 'text-blue-400'
                        }`}>
                          {alert.message}
                        </p>
                        <p className="text-sm text-gray-400">
                          {alert.timestamp.toLocaleString()} • {alert.resolved ? 'Resolved' : 'Active'}
                        </p>
                      </div>
                    </div>
                    {!alert.resolved && (
                      <button
                        onClick={() => handleResolveAlert(alert.id)}
                        className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/30 transition-all text-sm"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;