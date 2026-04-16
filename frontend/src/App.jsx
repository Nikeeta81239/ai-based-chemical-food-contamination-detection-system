import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Activity, Camera, FileText, Settings, LogOut, User, Shield } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import ScanFood from './pages/ScanFood';
import Reports from './pages/Reports';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotAccess from './pages/ForgotAccess';
import RoleBasedDashboard from './pages/RoleBasedDashboard';
import LabStaffDashboard from './pages/LabStaffDashboard';
import RDResearcherDashboard from './pages/RDResearcherDashboard';
import ControlOfficerDashboard from './pages/ControlOfficerDashboard';
import ManagementDashboard from './pages/ManagementDashboard';

import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Check if specific role is required
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Role-based Protected Route Component
const RoleProtectedRoute = ({ children, allowedRoles = ['admin', 'inspector'] }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 flex items-center justify-center">
        <div className="bg-slate-800/80 backdrop-blur-lg border border-purple-500/30 rounded-2xl p-8 max-w-md text-center">
          <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-purple-200 mb-6">
            You don't have permission to access this page. This feature requires {allowedRoles.join(' or ')} privileges.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return children;
};

// Auth Layout (full screen without sidebar)
const AuthLayout = ({ children }) => {
  const token = localStorage.getItem('token');
  if (token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

// Main Layout with header bar
const MainLayout = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }, 1000);
  };

  // Check if user has permission for specific routes
  const hasPermission = (requiredRoles) => {
    if (!user) return false;
    return requiredRoles.includes(user.role);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans tracking-tight">
      {/* Header Bar Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/60 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Brand */}
            <Link to="/" className="flex items-center space-x-3.5 group">
              <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-black text-slate-800 leading-none">FoodGuard <span className="text-indigo-600">AI</span></h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Safety Intelligence</p>
              </div>
            </Link>

            {/* Navigation Items */}
            <nav className="hidden lg:flex items-center space-x-1 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-100">
              <NavItem to="/" icon={Activity} label="Dashboard" />
              <NavItem to="/scan" icon={Camera} label="Scan Food" />
              <NavItem to="/reports" icon={FileText} label="Reports" />
              {hasPermission(['admin']) && (
                <NavItem to="/admin" icon={Settings} label="Admin" badge="System" />
              )}
            </nav>

            {/* User Profile Section */}
            {user && (
              <div className="flex items-center space-x-4">
                {/* User Info */}
                <div className="hidden sm:flex items-center space-x-3 bg-slate-50 pl-1.5 pr-4 py-1.5 rounded-2xl border border-slate-100">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${user.role === 'admin' ? 'bg-gradient-to-br from-rose-400 to-pink-500' :
                    user.role === 'inspector' ? 'bg-gradient-to-br from-indigo-400 to-blue-500' :
                      'bg-gradient-to-br from-emerald-400 to-teal-500'
                    }`}>
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-slate-700">{user.name}</p>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">{user.role}</p>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100 group"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-16 md:pt-20">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            <AuthLayout>
              <Login />
            </AuthLayout>
          }
        />
        <Route
          path="/register"
          element={
            <AuthLayout>
              <Register />
            </AuthLayout>
          }
        />
        <Route
          path="/forgot-access"
          element={
            <AuthLayout>
              <ForgotAccess />
            </AuthLayout>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout>
                <RoleBasedDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ScanFood />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Reports />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <MainLayout>
                <AdminPanel />
              </MainLayout>
            </RoleProtectedRoute>
          }
        />

        {/* Role-specific Dashboard Routes */}
        <Route
          path="/lab-staff"
          element={
            <ProtectedRoute>
              <MainLayout>
                <LabStaffDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/rd-researcher"
          element={
            <ProtectedRoute>
              <MainLayout>
                <RDResearcherDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/control-officer"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ControlOfficerDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/management"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ManagementDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

const NavItem = ({ to, icon: Icon, label, badge }) => {
  return (
    <Link
      to={to}
      className="flex items-center space-x-2.5 px-5 py-2.5 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-sm transition-all group font-bold text-sm"
    >
      <Icon className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
      <div className="flex items-center space-x-2">
        <p>{label}</p>
        {badge && (
          <span className="px-2 py-0.5 bg-indigo-100 text-[9px] font-black uppercase tracking-tighter text-indigo-600 rounded-md">
            {badge}
          </span>
        )}
      </div>
    </Link>
  );
};

export default App;
