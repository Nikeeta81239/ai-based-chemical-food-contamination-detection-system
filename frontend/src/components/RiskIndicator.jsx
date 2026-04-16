import React from 'react';
import { AlertTriangle, Shield, Info, CheckCircle, Zap, Activity } from 'lucide-react';

const RiskIndicator = ({
  riskLevel = 'safe',
  confidence = 0,
  safetyScore = 100,
  contaminationType = null,
  explanation = '',
  modelType = 'LSTM Neural Core',
  size = 'large',
  animated = false
}) => {
  const getRiskConfig = () => {
    switch (riskLevel.toLowerCase()) {
      case 'dangerous':
        return {
          color: 'rose',
          bgColor: 'bg-rose-50',
          borderColor: 'border-rose-100',
          textColor: 'text-rose-700',
          accentColor: 'text-rose-600',
          icon: AlertTriangle,
          label: 'Immediate Hazard',
          gradient: 'from-rose-500 to-pink-500'
        };
      case 'moderate':
      case 'warning':
        return {
          color: 'amber',
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-100',
          textColor: 'text-amber-700',
          accentColor: 'text-amber-600',
          icon: AlertTriangle,
          label: 'Moderate Risk',
          gradient: 'from-amber-400 to-yellow-500'
        };
      default:
        return {
          color: 'emerald',
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-100',
          textColor: 'text-emerald-700',
          accentColor: 'text-emerald-600',
          icon: Shield,
          label: 'Verified Safe',
          gradient: 'from-emerald-400 to-teal-500'
        };
    }
  };

  const config = getRiskConfig();
  const Icon = config.icon;

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'p-6';
      case 'medium':
        return 'p-8';
      default:
        return 'p-10';
    }
  };

  const getSafetyScoreColor = () => {
    if (safetyScore >= 70) return 'text-emerald-600';
    if (safetyScore >= 40) return 'text-amber-600';
    return 'text-rose-600';
  };

  const getConfidenceLevel = () => {
    if (confidence >= 80) return { label: 'High Precision', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (confidence >= 60) return { label: 'Moderate Precision', color: 'text-amber-600', bg: 'bg-amber-100' };
    return { label: 'Low Precision', color: 'text-rose-600', bg: 'bg-rose-100' };
  };

  const precision = getConfidenceLevel();

  return (
    <div className={`relative rounded-[2.5rem] border bg-white shadow-xl shadow-slate-200/50 transition-all duration-300 ${config.borderColor} ${getSizeClasses()}`}>
      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div className="flex items-center space-x-5">
            <div className={`p-4 rounded-2xl ${config.bgColor} ${config.borderColor} border shadow-inner`}>
              <Icon className={`w-8 h-8 ${config.accentColor}`} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">AI Intelligence Report</p>
              <h3 className={`font-black text-3xl tracking-tight text-slate-800`}>
                {config.label}
              </h3>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className={`px-5 py-2 rounded-2xl ${precision.bg} ${precision.color} flex items-center space-x-2`}>
              <div className={`w-2 h-2 rounded-full bg-current animate-pulse`} />
              <span className="font-extrabold text-xs uppercase tracking-wider">{confidence}% Confidence</span>
            </div>
            <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-indigo-100/50">
              Engine: {modelType}
            </div>
          </div>
        </div>

        {/* Score & Meter Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center mb-10">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-black text-slate-500 uppercase tracking-widest">Safety Integrity</span>
              <span className={`text-4xl font-black ${getSafetyScoreColor()} tracking-tighter`}>
                {safetyScore}<span className="text-xl">%</span>
              </span>
            </div>

            <p className="text-slate-500 leading-relaxed font-medium mt-4 bg-slate-50 p-6 rounded-3xl border border-slate-100 italic">
              "System has analyzed the chemical composition and determined a safety rating based on complex LSTM neural predictions."
            </p>
          </div>

          <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="84"
                stroke="currentColor"
                strokeWidth="16"
                fill="none"
                className="text-slate-100"
              />
              <circle
                cx="96"
                cy="96"
                r="84"
                stroke="url(#riskGradient)"
                strokeWidth="16"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 84}`}
                strokeDashoffset={`${2 * Math.PI * 84 * (1 - safetyScore / 100)}`}
                className="transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" className="text-emerald-400" stopColor="currentColor" />
                  <stop offset="100%" className="text-indigo-500" stopColor="currentColor" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
              <span className={`text-5xl font-black text-slate-800 tracking-tighter`}>
                {safetyScore}
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Score</span>
            </div>
          </div>
        </div>

        {/* Detailed Insights */}
        <div className="space-y-6">
          {contaminationType && (
            <div className="group transition-all">
              <div className="flex items-center space-x-2.5 mb-2.5 px-1">
                <Info className="w-4 h-4 text-indigo-500" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-500">Contamination Category</span>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 rounded-[1.5rem] px-6 py-4 transition-all group-hover:shadow-md group-hover:shadow-indigo-100/50">
                <p className="text-indigo-900 font-extrabold text-lg flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-indigo-600" />
                  {contaminationType}
                </p>
              </div>
            </div>
          )}

          {explanation && (
            <div className="group transition-all">
              <div className="flex items-center space-x-2.5 mb-2.5 px-1">
                <Activity className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-500">Neural Network Explanation</span>
              </div>
              <p className="text-slate-600 leading-relaxed font-semibold bg-white border border-slate-100 rounded-[1.5rem] px-6 py-5 shadow-sm transition-all group-hover:shadow-md group-hover:border-slate-200">
                {explanation}
              </p>
            </div>
          )}
        </div>

        {/* Unified Legend Bar */}
        <div className="mt-10 pt-10 border-t border-slate-100">
          <div className="grid grid-cols-3 gap-4">
            {['Safe', 'Moderate', 'Dangerous'].map((lvl) => {
              const isActive = lvl.toLowerCase() === (riskLevel === 'warning' ? 'moderate' : riskLevel.toLowerCase());
              return (
                <div key={lvl} className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${isActive ?
                  (lvl === 'Safe' ? 'bg-emerald-50 border-emerald-500/20 text-emerald-700' :
                    lvl === 'Moderate' ? 'bg-amber-50 border-amber-500/20 text-amber-700' :
                      'bg-rose-50 border-rose-500/20 text-rose-700') :
                  'bg-white border-transparent text-slate-300'
                  }`}>
                  <CheckCircle className={`w-5 h-5 mb-2 ${isActive ? 'opacity-100' : 'opacity-20'}`} />
                  <span className="text-[10px] font-black uppercase tracking-wider">{lvl}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskIndicator;