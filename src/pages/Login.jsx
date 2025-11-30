import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Stethoscope, Users, Shield, LogIn, Sparkles } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('PATIENT');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const roles = [
    {
      value: 'PATIENT',
      label: 'Patient',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      description: 'Book appointments & manage health',
    },
    {
      value: 'DOCTOR',
      label: 'Doctor',
      icon: Stethoscope,
      color: 'from-green-500 to-green-600',
      description: 'Manage appointments & prescriptions',
    },
    {
      value: 'ADMIN',
      label: 'Admin',
      icon: Shield,
      color: 'from-purple-500 to-purple-600',
      description: 'Full system administration',
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(email, password, selectedRole);

    if (result.success) {
      toast.success(`Welcome back, ${selectedRole}!`, {
        icon: '✅',
      });
      
      // Navigate based on role
      if (selectedRole === 'PATIENT') {
        navigate('/patient/dashboard');
      } else if (selectedRole === 'DOCTOR') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    } else {
      toast.error(result.error || 'Login failed', {
        icon: '❌',
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative w-full max-w-5xl">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Left Side - Branding */}
            <div className="hidden md:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-primary-600 via-primary-700 to-purple-700 text-white relative overflow-hidden">
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  backgroundRepeat: 'repeat'
                }}
              ></div>
              
              <div className="relative z-10 text-center space-y-6">
                <p className="text-2xl font-black italic text-yellow-300" style={{ 
                  textShadow: '2px 2px 8px rgba(0,0,0,0.5), 0 0 20px rgba(255,255,255,0.2)' 
                }}>
                  "Healthcare is a right,
                  <br />
                  not a privilege."
                </p>
                <div className="w-24 h-24 bg-white/20 backdrop-blur-lg rounded-3xl flex items-center justify-center mx-auto shadow-2xl transform hover:scale-110 transition-transform duration-300">
                  <Stethoscope size={48} className="text-white" />
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  NextGen Healthcare
                </h1>
                <p className="text-xl text-white/90 font-light">
                  Advanced Healthcare Management System
                </p>
                <div className="flex items-center gap-2 text-white/80">
                  <Sparkles size={20} />
                  <span className="text-sm">Powered by AI & Modern Technology</span>
                </div>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="p-8 md:p-12">
              <div className="mb-8">
                <h2 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-600">Sign in to your account</p>
              </div>

              {/* Role Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Login As
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {roles.map((roleOption) => {
                    const Icon = roleOption.icon;
                    const isSelected = selectedRole === roleOption.value;
                    return (
                      <button
                        key={roleOption.value}
                        type="button"
                        onClick={() => setSelectedRole(roleOption.value)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                          isSelected
                            ? `border-${roleOption.color.split('-')[1]}-500 bg-gradient-to-br ${roleOption.color} text-white shadow-lg`
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon size={24} className="mx-auto mb-2" />
                        <div className="text-xs font-semibold">{roleOption.label}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  {roles.find(r => r.value === selectedRole)?.description}
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white"
                    placeholder={selectedRole === 'ADMIN' ? 'Admin password' : 'Your account password'}
                    required
                  />
                  {selectedRole === 'ADMIN' ? (
                    <p className="text-xs text-gray-500 mt-1">
                      Admin: nextgenhealthcareofficial@gmail.com / admin@nextgen1986
                    </p>
                  ) : (
                    <p className="text-xs text-blue-700 mt-1">
                      Use the SAME password you set during signup.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn size={20} />
                      Sign In
                    </>
                  )}
                </button>
              </form>

              {/* Links */}
              <div className="mt-6 text-center space-y-2">
                <p className="text-sm text-gray-600">
                  New patient?{' '}
                  <a href="/signup/patient" className="text-primary-600 font-semibold hover:underline">Sign up</a>
                </p>
                <p className="text-sm text-gray-600">
                  New doctor?{' '}
                  <a href="/signup/doctor" className="text-primary-600 font-semibold hover:underline">Apply for approval</a>
                </p>
              </div>

              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                  Don't have an account?{' '}
                  <span className="text-primary-600 font-semibold cursor-pointer hover:underline">
                    Contact Administrator
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

