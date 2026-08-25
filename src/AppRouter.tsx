import React from 'react';
import { useAuth } from './components/AuthProvider';
import { Login } from './components/Login';
import { RoleSelection } from './components/RoleSelection';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { EmployerDashboard } from './components/EmployerDashboard';

export function Main() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (!profile || !profile.role) {
    return <RoleSelection />;
  }

  if (profile.role === 'employer') {
    return <EmployerDashboard />;
  }

  return <EmployeeDashboard />;
}
