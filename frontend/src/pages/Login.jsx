import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Shield, AlertTriangle, Lock, Mail, User, Activity, Zap, Beaker, Microscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanningText, setScanningText] = useState('');
  const navigate = useNavigate();

  // AI scanning animation text
  const scanningPhrases = [
    'Initializing AI Security Protocol...',
    'Scanning biometric patterns...',
    'Analyzing food safety database...',
    'Verifying laboratory credentials...',
    'Establishing secure connection...',
    'AI authentication complete'
  ];

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      setScanningText(scanningPhrases[currentIndex]);
      currentIndex = (currentIndex + 1) % scanningPhrases.length;
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error on input
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        // Store token and user data
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        
        // Redirect to dashboard
        navigate('/dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const backgroundIcons = [
    { Icon: Microscope, delay: 0 },
    { Icon: Beaker, delay: 500 },
    { Icon: Zap, delay: 1000 },
    { Icon: Activity, delay: 1500 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 relative overflow-hidden">
      {/* Animated Background Icons */}
      {backgroundIcons.map(({ Icon, delay }, index) => (
        <div
          key={index}
          className="absolute opacity-10 animate-pulse"
          style={{
            top: `${20 + (index * 15)}%`,
            left: `${10 + (index * 20)}%`,
            animationDelay: `${delay}ms`,
            animationDuration: '3s'
          }}
        >
          <Icon className="w-24 h-24 text-purple-400" />
        </div>
      ))}

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">
          {/* AI Scanner Animation */}
          <div className="mb-8 text-center">
            <div className="relative inline-block">
              <div className="w-24 h-24 mx-auto mb-4 relative">
                {/* Scanning Ring */}
                <div className="absolute inset-0 rounded-full border-4 border-purple-500/30 animate-ping"></div>
                <div className="absolute inset-2 rounded-full border-4 border-purple-500/50 animate-ping" style={{ animationDelay: '0.5s' }}></div>
                <div className="absolute inset-4 rounded-full border-4 border-purple-500/70 animate-ping" style={{ animationDelay: '1s' }}></div>
                
                {/* Center Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Shield className="w-10 h-10 text-purple-400 animate-pulse" />
                </div>
              </div>
              
              {/* Scanning Text */}
              <div className="h-6 overflow-hidden">
                <p className="text-purple-300 text-sm font-mono animate-pulse">
                  {scanningText}
                </p>
              </div>
            </div>
          </div>

          {/* Login Form */}
          <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                AI Food Safety Monitoring System
              </h1>
              <p className="text-purple-200 text-sm font-medium">
                Secure Laboratory Access
              </p>
              <div className="flex items-center justify-center mt-3 space-x-2">
                <Lock className="w-4 h-4 text-green-400" />
                <span className="text-green-400 text-xs">256-bit Encryption</span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label className="block text-purple-200 text-sm font-medium mb-2">
                  Laboratory ID
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@lab.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-700/50 border border-purple-500/50 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-purple-200 text-sm font-medium mb-2">
                  Access Code
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your secure password"
                    className="w-full pl-10 pr-12 py-3 bg-slate-700/50 border border-purple-500/50 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 bg-slate-700 border-purple-500/50 rounded text-purple-500 focus:ring-purple-500 focus:ring-2"
                  />
                  <span className="text-purple-200 text-sm">Remember session</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-access')}
                  className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
                >
                  Forgot access code?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Authenticating...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Shield className="w-5 h-5" />
                    <span>Secure Login</span>
                  </div>
                )}
                
                {/* Button Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </button>
            </form>

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-slate-700/30 border border-purple-500/20 rounded-lg">
              <div className="flex items-start space-x-2">
                <Shield className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-purple-200 text-xs font-medium mb-1">
                    Security Notice
                  </p>
                  <p className="text-purple-300/70 text-xs leading-relaxed">
                    This system uses AI-powered authentication and end-to-end encryption. 
                    All access attempts are logged and monitored for security purposes.
                  </p>
                </div>
              </div>
            </div>

            {/* Register Link */}
            <div className="mt-6 text-center">
              <p className="text-purple-200 text-sm">
                Need laboratory access?{' '}
                <button
                  onClick={() => navigate('/register')}
                  className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  Request Account
                </button>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-purple-300/50 text-xs">
              © 2024 AI Food Safety System | Secure Laboratory Portal
            </p>
            <div className="flex items-center justify-center mt-2 space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-xs">System Online</span>
              </div>
              <div className="flex items-center space-x-1">
                <Activity className="w-3 h-3 text-purple-400" />
                <span className="text-purple-400 text-xs">AI Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
