import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Area, AreaChart } from 'recharts';
import { TrendingUp, BarChart3, PieChartIcon, Activity, Target } from 'lucide-react';

const EMPTY_ARRAY = [];

const Charts = ({
  type = 'line',
  data = EMPTY_ARRAY,
  title = 'Chemical Trends',
  colors = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'],
  height = 300,
  animated = true
}) => {
  const [animatedData, setAnimatedData] = useState([]);

  useEffect(() => {
    if (animated && data && data.length > 0) {
      // Animate data on mount
      const timer = setTimeout(() => {
        setAnimatedData(data);
      }, 100);
      return () => clearTimeout(timer);
    } else if (data && data.length > 0) {
      setAnimatedData(data);
    }
    // If data is empty, we don't setAnimatedData to avoid loops with default empty arrays
  }, [data, animated]);


  // Mock data generators for different chart types
  const generateMockLineData = () => [
    { time: '00:00', ammonia: 25, methane: 80, ethanol: 20, hydrogenSulfide: 3 },
    { time: '04:00', ammonia: 30, methane: 95, ethanol: 25, hydrogenSulfide: 4 },
    { time: '08:00', ammonia: 45, methane: 120, ethanol: 30, hydrogenSulfide: 8 },
    { time: '12:00', ammonia: 35, methane: 110, ethanol: 28, hydrogenSulfide: 6 },
    { time: '16:00', ammonia: 40, methane: 115, ethanol: 32, hydrogenSulfide: 7 },
    { time: '20:00', ammonia: 28, methane: 90, ethanol: 22, hydrogenSulfide: 4 },
  ];

  const generateMockBarData = () => [
    { foodType: 'Vegetables', contamination: 15, samples: 120 },
    { foodType: 'Fruits', contamination: 8, samples: 95 },
    { foodType: 'Dairy', contamination: 22, samples: 80 },
    { foodType: 'Meat', contamination: 35, samples: 65 },
    { foodType: 'Grains', contamination: 12, samples: 150 },
    { foodType: 'Seafood', contamination: 28, samples: 45 },
  ];

  const generateMockPieData = () => [
    { name: 'Safe', value: 65, color: '#10b981' },
    { name: 'Moderate', value: 25, color: '#f59e0b' },
    { name: 'Dangerous', value: 10, color: '#ef4444' },
  ];

  const generateMockRadarData = () => [
    { chemical: 'Ammonia', current: 45, threshold: 50, safe: 20 },
    { chemical: 'Methane', current: 120, threshold: 150, safe: 80 },
    { chemical: 'Ethanol', current: 30, threshold: 50, safe: 25 },
    { chemical: 'Hydrogen Sulfide', current: 8, threshold: 10, safe: 3 },
    { chemical: 'CO2', current: 400, threshold: 500, safe: 350 },
    { chemical: 'VOCs', current: 150, threshold: 200, safe: 100 },
  ];

  const chartData = animatedData.length > 0 ? animatedData :
    type === 'line' ? generateMockLineData() :
      type === 'bar' ? generateMockBarData() :
        type === 'pie' ? generateMockPieData() :
          type === 'radar' ? generateMockRadarData() :
            generateMockLineData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700/50 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-white mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {type === 'line' && ' ppm'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="ammonia" stroke={colors[0]} strokeWidth={3} dot={{ r: 4, fill: colors[0] }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="methane" stroke={colors[1]} strokeWidth={3} dot={{ r: 4, fill: colors[1] }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="ethanol" stroke={colors[2]} strokeWidth={3} dot={{ r: 4, fill: colors[2] }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="hydrogenSulfide" stroke={colors[3]} strokeWidth={3} dot={{ r: 4, fill: colors[3] }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area type="monotone" dataKey="ammonia" stackId="1" stroke={colors[0]} fill={colors[0]} fillOpacity={0.4} />
              <Area type="monotone" dataKey="methane" stackId="1" stroke={colors[1]} fill={colors[1]} fillOpacity={0.4} />
              <Area type="monotone" dataKey="ethanol" stackId="1" stroke={colors[2]} fill={colors[2]} fillOpacity={0.4} />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="foodType" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="contamination" fill={colors[0]} radius={[4, 4, 0, 0]} />
              <Bar dataKey="samples" fill={colors[1]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={height / 3}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || colors[index % colors.length]} stroke="#fff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'radar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <RadarChart data={chartData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="chemical" stroke="#64748b" />
              <PolarRadiusAxis stroke="#64748b" />
              <Radar name="Current Levels" dataKey="current" stroke={colors[0]} fill={colors[0]} fillOpacity={0.5} />
              <Radar name="Threshold" dataKey="threshold" stroke={colors[1]} fill={colors[1]} fillOpacity={0.2} />
              <Radar name="Safe Level" dataKey="safe" stroke={colors[2]} fill={colors[2]} fillOpacity={0.2} />
              <Legend />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const getChartIcon = () => {
    switch (type) {
      case 'line':
      case 'area':
        return <TrendingUp className="w-5 h-5" />;
      case 'bar':
        return <BarChart3 className="w-5 h-5" />;
      case 'pie':
        return <PieChartIcon className="w-5 h-5" />;
      case 'radar':
        return <Target className="w-5 h-5" />;
      default:
        return <Activity className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-all">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-400">
            {getChartIcon()}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-white">{title}</h3>
            <p className="text-sm text-gray-400">
              {type === 'line' || type === 'area' ? 'Real-time chemical levels' :
                type === 'bar' ? 'Contamination by food type' :
                  type === 'pie' ? 'Overall safety distribution' :
                    type === 'radar' ? 'Multi-dimensional analysis' : 'Data visualization'}
            </p>
          </div>
        </div>

        {/* Animated indicator */}
        {animated && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400">Live</span>
          </div>
        )}
      </div>

      {/* Chart Container */}
      <div className={`transition-all duration-500 ${animated ? 'opacity-100' : 'opacity-0'}`}>
        {renderChart()}
      </div>

      {/* Chart Footer Stats */}
      {type === 'line' && (
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <p className="text-xs text-gray-400 mb-1">Ammonia</p>
            <p className="text-lg font-bold text-green-400">45 ppm</p>
          </div>
          <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <p className="text-xs text-gray-400 mb-1">Methane</p>
            <p className="text-lg font-bold text-yellow-400">120 ppm</p>
          </div>
          <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <p className="text-xs text-gray-400 mb-1">Ethanol</p>
            <p className="text-lg font-bold text-blue-400">30 ppm</p>
          </div>
          <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <p className="text-xs text-gray-400 mb-1">H₂S</p>
            <p className="text-lg font-bold text-red-400">8 ppm</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Charts;