import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LabStaffDashboard from './LabStaffDashboard';
import RDResearcherDashboard from './RDResearcherDashboard';
import ControlOfficerDashboard from './ControlOfficerDashboard';
import ManagementDashboard from './ManagementDashboard';

const RoleBasedDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!user.role) {
      navigate('/login');
      return;
    }

    // Redirect to role-specific dashboard
    switch (user.role) {
      case 'lab_staff':
        navigate('/lab-staff');
        break;
      case 'rd_researcher':
        navigate('/rd-researcher');
        break;
      case 'control_officer':
        navigate('/control-officer');
        break;
      case 'management':
        navigate('/management');
        break;
      default:
        navigate('/login');
    }
  }, [user.role, navigate]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );
};

export default RoleBasedDashboard;
