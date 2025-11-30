import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Stethoscope, Calendar, ArrowRight } from 'lucide-react';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const { data: patients = [], isLoading: patientsLoading } = useQuery({
    queryKey: ['patients'],
    queryFn: patientService.getAll,
  });

  const { data: doctors = [], isLoading: doctorsLoading } = useQuery({
    queryKey: ['doctors'],
    queryFn: doctorService.getAll,
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: appointmentService.getAll,
  });

  const isLoading = patientsLoading || doctorsLoading || appointmentsLoading;

  const upcomingAppointments = appointments
    .filter((apt) => apt.status === 'SCHEDULED')
    .slice(0, 5);

  const stats = [
    {
      label: 'Total Patients',
      value: patients.length,
      icon: Users,
      color: 'bg-blue-500',
      link: '/admin/patients',
    },
    {
      label: 'Total Doctors',
      value: doctors.length,
      icon: Stethoscope,
      color: 'bg-green-500',
      link: '/admin/doctor-approvals',
    },
    {
      label: 'Total Appointments',
      value: appointments.length,
      icon: Calendar,
      color: 'bg-purple-500',
      link: '/admin/appointments',
    },
    {
      label: 'Upcoming Appointments',
      value: upcomingAppointments.length,
      icon: Calendar,
      color: 'bg-orange-500',
      link: '/admin/appointments',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">Manage all system resources and data</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.link}
              className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-l-4 border-transparent hover:border-primary-500 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1 font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-4 rounded-xl shadow-lg`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="card bg-gradient-to-br from-white to-gray-50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-lg">
            <Calendar className="text-white" size={20} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/doctor-approvals"
            className="flex items-center justify-between p-5 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-2xl hover:border-green-400 hover:from-green-100 hover:to-green-200 transition-all duration-300 cursor-pointer group shadow-md hover:shadow-xl transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Stethoscope className="text-white" size={24} />
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-green-700">Approve Doctors</span>
            </div>
            <ArrowRight size={20} className="text-green-400 group-hover:text-green-600 group-hover:translate-x-2 transition-all" />
          </Link>
          <Link
            to="/admin/doctors"
            className="flex items-center justify-between p-5 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl hover:border-blue-400 hover:from-blue-100 hover:to-blue-200 transition-all duration-300 cursor-pointer group shadow-md hover:shadow-xl transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Users className="text-white" size={24} />
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-blue-700">Manage Doctors</span>
            </div>
            <ArrowRight size={20} className="text-blue-400 group-hover:text-blue-600 group-hover:translate-x-2 transition-all" />
          </Link>
          <Link
            to="/admin/appointments"
            className="flex items-center justify-between p-5 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-2xl hover:border-purple-400 hover:from-purple-100 hover:to-purple-200 transition-all duration-300 cursor-pointer group shadow-md hover:shadow-xl transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Calendar className="text-white" size={24} />
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-purple-700">Manage Appointments</span>
            </div>
            <ArrowRight size={20} className="text-purple-400 group-hover:text-purple-600 group-hover:translate-x-2 transition-all" />
          </Link>
        </div>
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Recent Appointments</h2>
          <div className="space-y-3">
            {upcomingAppointments.map((appointment, index) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div>
                  <p className="font-medium">
                    {appointment.patient?.name || 'Unknown Patient'}
                  </p>
                  <p className="text-sm text-gray-500">
                    with {appointment.doctor?.name || 'Unknown Doctor'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(appointment.appointmentTime).toLocaleString()}
                  </p>
                </div>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {appointment.status}
                </span>
              </div>
            ))}
          </div>
          <Link
            to="/admin/appointments"
            className="block text-center mt-4 text-primary-600 hover:text-primary-700 font-medium"
          >
            View All Appointments →
          </Link>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;


