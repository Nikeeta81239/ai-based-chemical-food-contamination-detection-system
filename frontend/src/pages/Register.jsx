import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Shield, AlertTriangle, Lock, Mail, User, Activity, Zap, Beaker, Microscope, Building, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: 'Laboratory',
    role: 'inspector'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [validationErrors, setValidationErrors] = useState({});
  const navigate = useNavigate();

  const departments = [
    { value: 'Quality Control', label: 'Quality Control', icon: Shield },
    { value: 'Research', label: 'Research & Development', icon: Microscope },
    { value: 'Laboratory', label: 'Laboratory Testing', icon: Beaker },
    { value: 'Management', label: 'Management', icon: Building }
  ];

  const roles = [
    { value: 'inspector', label: 'Food Safety Inspector', description: 'Can analyze samples and view reports' },
    { value: 'viewer', label: 'Report Viewer', description: 'Can only view reports and analytics' },
    { value: 'admin', label: 'System Administrator', description: 'Full system access and user management' }
  ];

  // AI scanning animation text
  const scanningPhrases = [
    'Initializing registration protocol...',
    'Preparing secure account creation...',
    'Validating laboratory credentials...',
    'Setting up AI access permissions...',
    'Configuring security parameters...',
    'Ready for registration'
  ];

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      setScanningText(scanningPhrases[currentIndex]);
      currentIndex = (currentIndex + 1) % scanningPhrases.length;
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const [scanningText, setScanningText] = useState('');

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    } else if (formData.name.length < 3) {
      errors.name = 'Name must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain uppercase, lowercase, and number';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
    // Clear specific validation error when user starts typing
    if (validationErrors[e.target.name]) {
      setValidationErrors({
        ...validationErrors,
        [e.target.name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(data.message || 'Registration failed');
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

  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, color: 'bg-gray-500', text: 'Enter password' };
    
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    const strengthMap = {
      0: { color: 'bg-gray-500', text: 'Weak' },
      1: { color: 'bg-red-500', text: 'Weak' },
      2: { color: 'bg-orange-500', text: 'Fair' },
      3: { color: 'bg-yellow-500', text: 'Good' },
      4: { color: 'bg-green-500', text: 'Strong' },
      5: { color: 'bg-green-600', text: 'Very Strong' }
    };

    return { strength, ...strengthMap[strength] };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 relative overflow-hidden">
      {/* Animated Background Icons */}
      {backgroundIcons.map(({ Icon, delay }, index) => (
        <div
          key={index}
          className="absolute opacity-10 animate-pulse"
          style={{
            top: `${20 + (index * 15)}%`,
            right: `${10 + (index * 20)}%`,
            animationDelay: `${delay}ms`,
            animationDuration: '3s'
          }}
        >
          <Icon className="w-24 h-24 text-purple-400" />
        </div>
      ))}

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-2xl">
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
                  <User className="w-10 h-10 text-purple-400 animate-pulse" />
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

          {/* Registration Form */}
          <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Laboratory Account Registration
              </h1>
              <p className="text-purple-200 text-sm font-medium">
                Create your AI Food Safety System access
              </p>
              <div className="flex items-center justify-center mt-3 space-x-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-green-400 text-xs">Secure Registration</span>
              </div>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-6 p-3 bg-green-500/20 border border-green-500/50 rounded-lg flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                <p className="text-green-400 text-sm">{success}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-purple-200 font-medium flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Personal Information</span>
                </h3>
                
                {/* Name Field */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Dr. Jane Smith"
                    className={`w-full px-4 py-3 bg-slate-700/50 border rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                      validationErrors.name ? 'border-red-500/50' : 'border-purple-500/50'
                    }`}
                    required
                  />
                  {validationErrors.name && (
                    <p className="mt-1 text-red-400 text-xs flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{validationErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Laboratory Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="jane.smith@laboratory.com"
                      className={`w-full pl-10 pr-4 py-3 bg-slate-700/50 border rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                        validationErrors.email ? 'border-red-500/50' : 'border-purple-500/50'
                      }`}
                      required
                    />
                  </div>
                  {validationErrors.email && (
                    <p className="mt-1 text-red-400 text-xs flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{validationErrors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Department & Role */}
              <div className="space-y-4">
                <h3 className="text-purple-200 font-medium flex items-center space-x-2">
                  <Building className="w-4 h-4" />
                  <span>Department & Role</span>
                </h3>

                {/* Department Field */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Department
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  >
                    {departments.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Access Role
                  </label>
                  <div className="space-y-2">
                    {roles.map((role) => (
                      <label
                        key={role.value}
                        className="flex items-start space-x-3 p-3 bg-slate-700/30 border border-purple-500/30 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors"
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role.value}
                          checked={formData.role === role.value}
                          onChange={handleChange}
                          className="mt-1 text-purple-500 focus:ring-purple-500"
                        />
                        <div>
                          <p className="text-white font-medium">{role.label}</p>
                          <p className="text-purple-300/70 text-xs">{role.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Security Information */}
              <div className="space-y-4">
                <h3 className="text-purple-200 font-medium flex items-center space-x-2">
                  <Lock className="w-4 h-4" />
                  <span>Security Credentials</span>
                </h3>

                {/* Password Field */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Access Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className={`w-full pl-10 pr-12 py-3 bg-slate-700/50 border rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                        validationErrors.password ? 'border-red-500/50' : 'border-purple-500/50'
                      }`}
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
                  
                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-purple-300">Password Strength</span>
                        <span className={`text-xs font-medium ${passwordStrength.color.replace('bg-', 'text-')}`}>
                          {passwordStrength.text}
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                          style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  {validationErrors.password && (
                    <p className="mt-1 text-red-400 text-xs flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{validationErrors.password}</span>
                    </p>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      className={`w-full pl-10 pr-12 py-3 bg-slate-700/50 border rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                        validationErrors.confirmPassword ? 'border-red-500/50' : 'border-purple-500/50'
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {validationErrors.confirmPassword && (
                    <p className="mt-1 text-red-400 text-xs flex items-center space-x-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{validationErrors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  required
                  className="mt-1 text-purple-500 focus:ring-purple-500"
                />
                <p className="text-purple-200 text-xs leading-relaxed">
                  I agree to the laboratory security protocols and understand that all access is logged and monitored for food safety compliance.
                </p>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <User className="w-5 h-5" />
                    <span>Create Laboratory Account</span>
                  </div>
                )}
                
                {/* Button Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-6 text-center">
              <p className="text-purple-200 text-sm">
                Already have laboratory access?{' '}
                <button
                  onClick={() => navigate('/login')}
                  className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  Secure Login
                </button>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-purple-300/50 text-xs">
              © 2024 AI Food Safety System | Secure Registration Portal
            </p>
            <div className="flex items-center justify-center mt-2 space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-xs">System Online</span>
              </div>
              <div className="flex items-center space-x-1">
                <Shield className="w-3 h-3 text-purple-400" />
                <span className="text-purple-400 text-xs">Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
