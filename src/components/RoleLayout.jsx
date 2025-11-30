import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, Stethoscope, Calendar, Shield, User, Sparkles } from 'lucide-react';

const RoleLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    if (role === 'PATIENT') {
      return [
        { path: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/patient/symptom-checker', label: 'AI Symptom Checker', icon: Sparkles },
        { path: '/patient/appointments', label: 'My Appointments', icon: Calendar },
        { path: '/patient/profile', label: 'Profile', icon: User },
      ];
    } else if (role === 'DOCTOR') {
      return [
        { path: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/doctor/appointments', label: 'Appointments', icon: Calendar },
        { path: '/doctor/prescriptions', label: 'Prescriptions', icon: Stethoscope },
      ];
    } else {
      // ADMIN
      return [
        { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/admin/patients', label: 'Patients', icon: Users },
        { path: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
        { path: '/admin/appointments', label: 'Appointments', icon: Calendar },
        { path: '/admin/doctor-approvals', label: 'Doctor Approvals', icon: Shield },
      ];
    }
  };

  const navItems = getNavItems();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getRoleColor = () => {
    if (role === 'PATIENT') return 'from-blue-600 to-blue-700';
    if (role === 'DOCTOR') return 'from-green-600 to-green-700';
    return 'from-purple-600 to-purple-700';
  };

  const getRoleLabel = () => {
    if (role === 'PATIENT') return 'Patient Portal';
    if (role === 'DOCTOR') return 'Doctor Portal';
    return 'Admin Portal';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white shadow-2xl border-r border-gray-100 z-40 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${getRoleColor()} rounded-xl flex items-center justify-center shadow-lg`}>
              {role === 'PATIENT' ? (
                <Users className="text-white" size={24} />
              ) : role === 'DOCTOR' ? (
                <Stethoscope className="text-white" size={24} />
              ) : (
                <Shield className="text-white" size={24} />
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                NextGen Healthcare
              </h1>
              <p className="text-xs text-gray-500">{getRoleLabel()}</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
            </div>
          </div>
        </div>

        <nav className="mt-2 px-3 py-4 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 mx-2 rounded-xl text-gray-700 transition-all duration-200 mb-1 ${
                  active
                    ? `bg-gradient-to-r ${getRoleColor()} text-white shadow-lg transform scale-105`
                    : 'hover:bg-gray-50 hover:text-primary-600'
                }`}
              >
                <Icon size={20} className="mr-3" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="px-3 py-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3 mx-2 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200"
          >
            <LogOut size={20} className="mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ml-64">
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
};

export default RoleLayout;


