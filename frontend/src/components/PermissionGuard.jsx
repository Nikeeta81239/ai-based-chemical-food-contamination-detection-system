import React from 'react';
import { useAuth } from '../hooks/useAuth';

/**
 * Component that conditionally renders children based on user roles or permissions
 */
export const RoleGuard = ({ children, allowedRoles, fallback = null }) => {
  const { hasRole } = useAuth();

  if (!hasRole(allowedRoles)) {
    return fallback;
  }

  return children;
};

/**
 * Component that conditionally renders children based on specific permissions
 */
export const PermissionGuard = ({ children, permission, fallback = null }) => {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return fallback;
  }

  return children;
};

/**
 * Component that only renders for admin users
 */
export const AdminOnly = ({ children, fallback = null }) => {
  return (
    <RoleGuard allowedRoles={['admin']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
};

/**
 * Component that renders for admin or inspector users
 */
export const StaffOnly = ({ children, fallback = null }) => {
  return (
    <RoleGuard allowedRoles={['admin', 'inspector']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
};

/**
 * Access Denied component for consistent UI
 */
export const AccessDenied = ({ message, requiredBy }) => (
  <div className="bg-slate-800/50 backdrop-blur-sm border border-red-500/30 rounded-xl p-6 text-center">
    <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
      <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">Access Denied</h3>
    <p className="text-purple-200 text-sm mb-4">
      {message || `You don't have permission to access this feature.`}
    </p>
    {requiredBy && (
      <p className="text-purple-300/70 text-xs">
        Required: {requiredBy}
      </p>
    )}
  </div>
);

/**
 * Feature card component with permission check
 */
export const FeatureCard = ({ 
  title, 
  description, 
  icon: Icon, 
  allowedRoles, 
  permission, 
  children, 
  ...props 
}) => {
  const hasAccess = allowedRoles || permission;
  
  if (hasAccess) {
    if (allowedRoles) {
      return (
        <RoleGuard allowedRoles={allowedRoles}>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 rounded-xl p-6 hover:border-purple-500/50 transition-all" {...props}>
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-purple-200 text-sm mb-4">{description}</p>
                {children}
              </div>
            </div>
          </div>
        </RoleGuard>
      );
    }
    
    if (permission) {
      return (
        <PermissionGuard permission={permission}>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 rounded-xl p-6 hover:border-purple-500/50 transition-all" {...props}>
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-purple-200 text-sm mb-4">{description}</p>
                {children}
              </div>
            </div>
          </div>
        </PermissionGuard>
      );
    }
  }

  return (
    <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-600/30 rounded-xl p-6 opacity-60" {...props}>
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 bg-slate-700/50 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 text-slate-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-400 mb-2">{title}</h3>
          <p className="text-slate-500 text-sm mb-4">{description}</p>
          <AccessDenied message="This feature requires elevated permissions." requiredBy={allowedRoles || permission} />
        </div>
      </div>
    </div>
  );
};

export default RoleGuard;
