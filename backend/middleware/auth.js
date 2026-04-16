const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// Middleware to check if user has specific permission
const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!user.permissions[permission]) {
        return res.status(403).json({
          success: false,
          message: `Insufficient permissions. Required: ${permission}`
        });
      }

      req.userDetails = user;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error checking permissions'
      });
    }
  };
};

// Middleware to check if user has specific role
const requireRole = (roles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const allowedRoles = Array.isArray(roles) ? roles : [roles];
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Required roles: ${allowedRoles.join(', ')}`
        });
      }

      req.userDetails = user;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error checking role'
      });
    }
  };
};

// Middleware for Lab Staff
const requireLabStaff = requireRole(['lab_staff']);

// Middleware for R&D Researcher
const requireRDResearcher = requireRole(['rd_researcher']);

// Middleware for Control Officer
const requireControlOfficer = requireRole(['control_officer', 'management']);

// Middleware for Management
const requireManagement = requireRole(['management']);

// Middleware for anyone who can analyze (R&D Researcher)
const requireAnalyzePermission = requirePermission('canAnalyze');

// Middleware for anyone who can view reports (Control Officer, Management, R&D Researcher)
const requireViewReportsPermission = requirePermission('canViewReports');

// Middleware for anyone who can manage users (Management)
const requireManageUsersPermission = requirePermission('canManageUsers');

// Middleware for anyone who can manage system (Management)
const requireManageSystemPermission = requirePermission('canManageSystem');

// Middleware to check if user is active
const requireActiveUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    req.userDetails = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error checking user status'
    });
  }
};

// Combine authentication and active user check
const authenticateAndActivate = [authenticateToken, requireActiveUser];

module.exports = {
  authenticateToken,
  requirePermission,
  requireRole,
  requireLabStaff,
  requireRDResearcher,
  requireControlOfficer,
  requireManagement,
  requireAnalyzePermission,
  requireViewReportsPermission,
  requireManageUsersPermission,
  requireManageSystemPermission,
  requireActiveUser,
  authenticateAndActivate
};
