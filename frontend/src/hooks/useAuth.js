import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user data from localStorage
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const hasRole = (requiredRoles) => {
    if (!user) return false;
    if (Array.isArray(requiredRoles)) {
      return requiredRoles.includes(user.role);
    }
    return user.role === requiredRoles;
  };

  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions[permission] === true;
  };

  const isAdmin = () => hasRole('admin');
  const isInspector = () => hasRole('inspector');
  const isViewer = () => hasRole('viewer');

  const canAnalyze = () => hasPermission('canAnalyze');
  const canViewReports = () => hasPermission('canViewReports');
  const canManageUsers = () => hasPermission('canManageUsers');
  const canManageSystem = () => hasPermission('canManageSystem');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  const updateUser = (userData) => {
    const updatedUser = { ...user, ...userData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!token,
    hasRole,
    hasPermission,
    isAdmin,
    isInspector,
    isViewer,
    canAnalyze,
    canViewReports,
    canManageUsers,
    canManageSystem,
    logout,
    updateUser
  };
};

export default useAuth;
