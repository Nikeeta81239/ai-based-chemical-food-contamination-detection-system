import React, { useState } from 'react';
import { Mail, ArrowLeft, Shield, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ForgotAccess = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [step, setStep] = useState('email'); // 'email', 'sent', 'verify'
  const [accessCode, setAccessCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const navigate = useNavigate();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/forgot-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setStep('sent');
      } else {
        setError(data.message || 'Failed to send access code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setIsVerifying(true);
    setError('');

    try {
      const response = await fetch('/api/auth/verify-access-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, code: accessCode })
      });

      const data = await response.json();

      if (data.success) {
        setStep('verified');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(data.message || 'Invalid access code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  const handleResendCode = () => {
    setStep('email');
    setSuccess(false);
    setError('');
    setAccessCode('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-500/10 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-pink-500/10 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-blue-500/10 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">
          {/* Back Button */}
          <button
            onClick={handleBackToLogin}
            className="mb-6 flex items-center space-x-2 text-purple-300 hover:text-purple-200 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to Login</span>
          </button>

          {/* Email Step */}
          {step === 'email' && (
            <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto mb-4 relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-2 bg-slate-800 rounded-full flex items-center justify-center">
                    <Mail className="w-8 h-8 text-purple-400" />
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">
                  Reset Access Code
                </h1>
                <p className="text-purple-200 text-sm">
                  Enter your email to receive a secure access code
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-6">
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@lab.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-700/50 border border-purple-500/50 rounded-lg text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Mail className="w-5 h-5" />
                      <span>Send Access Code</span>
                    </div>
                  )}
                </button>
              </form>

              {/* Security Notice */}
              <div className="mt-6 p-4 bg-slate-700/30 border border-purple-500/20 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Shield className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-purple-200 text-xs font-medium mb-1">
                      Security Information
                    </p>
                    <p className="text-purple-300/70 text-xs leading-relaxed">
                      A secure 6-digit access code will be sent to your email. 
                      This code will expire in 5 minutes for security purposes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sent Step */}
          {step === 'sent' && (
            <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 shadow-2xl text-center">
              <div className="w-20 h-20 mx-auto mb-4 relative">
                <div className="absolute inset-0 bg-green-500/20 rounded-full animate-pulse"></div>
                <div className="absolute inset-2 bg-slate-800 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">
                Access Code Sent
              </h2>
              <p className="text-purple-200 text-sm mb-6">
                We've sent a 6-digit access code to:
              </p>
              <div className="bg-slate-700/50 border border-purple-500/30 rounded-lg p-3 mb-6">
                <p className="text-purple-300 font-mono">{email}</p>
              </div>
              
              <div className="space-y-4">
                <button
                  onClick={() => setStep('verify')}
                  className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold rounded-lg shadow-lg transition-all duration-300"
                >
                  Enter Access Code
                </button>
                
                <button
                  onClick={handleResendCode}
                  className="w-full py-2 px-4 text-purple-400 hover:text-purple-300 text-sm transition-colors"
                >
                  Didn't receive? Resend code
                </button>
              </div>

              <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Clock className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-purple-200 text-xs font-medium mb-1">
                      Expiration Notice
                    </p>
                    <p className="text-purple-300/70 text-xs leading-relaxed">
                      The access code will expire in 5 minutes for security reasons.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Verify Step */}
          {step === 'verify' && (
            <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto mb-4 relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-2 bg-slate-800 rounded-full flex items-center justify-center">
                    <Shield className="w-8 h-8 text-purple-400" />
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">
                  Verify Access Code
                </h1>
                <p className="text-purple-200 text-sm">
                  Enter the 6-digit code sent to your email
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleVerifySubmit} className="space-y-6">
                <div>
                  <label className="block text-purple-200 text-sm font-medium mb-2">
                    Access Code
                  </label>
                  <input
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/50 rounded-lg text-white text-center text-2xl font-mono placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    maxLength={6}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifying || accessCode.length !== 6}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifying ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Verifying...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle className="w-5 h-5" />
                      <span>Verify Code</span>
                    </div>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={handleResendCode}
                  className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
                >
                  Didn't receive code? Resend
                </button>
              </div>
            </div>
          )}

          {/* Verified Step */}
          {step === 'verified' && (
            <div className="bg-slate-800/80 backdrop-blur-lg border border-green-500/30 rounded-2xl p-8 shadow-2xl text-center">
              <div className="w-20 h-20 mx-auto mb-4 relative">
                <div className="absolute inset-0 bg-green-500/20 rounded-full animate-pulse"></div>
                <div className="absolute inset-2 bg-slate-800 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">
                Access Verified!
              </h2>
              <p className="text-purple-200 text-sm mb-4">
                Your access code has been successfully verified.
              </p>
              <p className="text-purple-300 text-sm">
                Redirecting you to login page...
              </p>
              
              <div className="mt-6">
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Security Verified</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotAccess;
