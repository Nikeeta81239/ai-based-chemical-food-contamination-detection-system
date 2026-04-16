import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

const SensorCard = ({ sensor, name, unit, icon: Icon, animated = false }) => {
  const [displayValue, setDisplayValue] = useState(sensor?.value || 0);
  const [status, setStatus] = useState(sensor?.status || 'normal');
  const [trend, setTrend] = useState('stable');
  const [prevValue, setPrevValue] = useState(0);

  // Sync display value and status from parent prop when NOT animated
  useEffect(() => {
    if (!animated && sensor) {
      setDisplayValue(sensor.value);
      setStatus(sensor.status || 'normal');
      // Determine trend based on value change
      const newVal = Number(sensor.value);
      const oldVal = Number(prevValue);
      if (newVal > oldVal + 1) setTrend('up');
      else if (newVal < oldVal - 1) setTrend('down');
      else setTrend('stable');
      setPrevValue(sensor.value);
    }
  }, [sensor?.value, sensor?.status, animated]);

  // Only run fluctuation animation when animated=true (sensor simulation mode)
  useEffect(() => {
    if (animated && sensor) {
      const interval = setInterval(() => {
        // Simulate real-time sensor data updates
        const variation = (Math.random() - 0.5) * 10;
        const baseValue = Number(sensor.value) || 0;
        const newValue = Math.max(0, baseValue + variation);
        setDisplayValue(newValue.toFixed(1));

        // Update status based on thresholds
        if (name === 'Ammonia') {
          if (newValue > 50) setStatus('danger');
          else if (newValue > 30) setStatus('warning');
          else setStatus('normal');
        } else if (name === 'Methane') {
          if (newValue > 150) setStatus('danger');
          else if (newValue > 100) setStatus('warning');
          else setStatus('normal');
        } else if (name === 'Ethanol') {
          if (newValue > 50) setStatus('danger');
          else if (newValue > 35) setStatus('warning');
          else setStatus('normal');
        } else if (name === 'Hydrogen Sulfide') {
          if (newValue > 10) setStatus('danger');
          else if (newValue > 5) setStatus('warning');
          else setStatus('normal');
        }

        // Update trend
        if (variation > 2) setTrend('up');
        else if (variation < -2) setTrend('down');
        else setTrend('stable');
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [animated, sensor?.value, name]);

  const getStatusClasses = () => {
    switch (status) {
      case 'danger':
        return 'bg-rose-50 border-rose-100 text-rose-700 shadow-rose-100/40';
      case 'warning':
        return 'bg-amber-50 border-amber-100 text-amber-700 shadow-amber-100/40';
      default:
        return 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-emerald-100/40';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'danger':
        return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-rose-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-emerald-500" />;
      default:
        return <Activity className="w-4 h-4 text-indigo-400" />;
    }
  };

  const getStatusBarWidth = () => {
    const val = Number(displayValue);
    // Calculate a proportional bar width based on value and type
    let maxVal = 100;
    if (name === 'Methane') maxVal = 300;
    else if (name === 'Ammonia') maxVal = 100;
    else if (name === 'Ethanol') maxVal = 80;
    else if (name === 'Hydrogen Sulfide') maxVal = 20;
    
    const percentage = Math.min((val / maxVal) * 100, 100);
    return `${Math.max(percentage, 5)}%`;
  };

  return (
    <div className={`relative p-7 rounded-3xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white ${getStatusClasses()}`}>
      {/* Subtle pulse for non-normal states */}
      {status !== 'normal' && (
        <div className={`absolute inset-0 rounded-3xl animate-pulse opacity-20 ${status === 'danger' ? 'bg-rose-400' : 'bg-amber-400'
          }`} />
      )}

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center space-x-3.5">
            <div className={`p-2.5 rounded-xl bg-white shadow-sm border border-inherit`}>
              {Icon && <Icon className="w-5 h-5" />}
            </div>
            <h3 className="font-extrabold text-slate-800 tracking-tight">{name}</h3>
          </div>
          <div className="flex items-center space-x-2.5">
            {getStatusIcon()}
          </div>
        </div>

        {/* Value Display */}
        <div className="mb-5 flex items-baseline space-x-1.5">
          <div className="text-4xl font-black text-slate-900 tracking-tighter">
            {displayValue}
          </div>
          <div className="text-sm font-black uppercase text-slate-400 tracking-widest">
            {unit}
          </div>
        </div>

        {/* Status Bar Container - now dynamic based on actual value */}
        <div className="mb-5">
          <div className="w-full bg-slate-200/50 rounded-full h-2.5 overflow-hidden border border-slate-100/50">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-out shadow-sm ${status === 'danger' ? 'bg-gradient-to-r from-rose-500 to-pink-500' :
                  status === 'warning' ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
                    'bg-gradient-to-r from-emerald-400 to-teal-500'
                }`}
              style={{
                width: getStatusBarWidth()
              }}
            />
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            {getTrendIcon()}
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{status}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-400">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        {/* Live sync indicator */}
        {animated && (
          <div className="absolute -top-1 -right-1">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SensorCard;