import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, User, Stethoscope, Plus, CalendarDays, MessageSquare, Sparkles, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../services/appointmentService';
import { doctorService } from '../services/doctorService';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['appointments', user?.id],
    queryFn: async () => {
      if (user?.id) {
        return await appointmentService.getByPatientId(user.id);
      }
      return [];
    },
    enabled: !!user?.id,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ['doctors'],
    queryFn: doctorService.getAll,
  });

  const createAppointmentMutation = useMutation({
    mutationFn: appointmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments']);
      toast.success('Appointment booked successfully!', {
        icon: '✅',
      });
      setIsAppointmentModalOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to book appointment');
    },
  });

  const [formData, setFormData] = useState({
    doctorId: '',
    appointmentTime: '',
    reason: '',
  });

  const resetForm = () => {
    setFormData({ doctorId: '', appointmentTime: '', reason: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error('Patient information not found');
      return;
    }

    createAppointmentMutation.mutate({
      patientId: user.id,
      doctorId: parseInt(formData.doctorId),
      appointmentTime: new Date(formData.appointmentTime).toISOString(),
      reason: formData.reason,
      status: 'SCHEDULED',
    });
  };

  const upcomingAppointments = appointments
    .filter((apt) => new Date(apt.appointmentTime) > new Date())
    .slice(0, 3);

  const joinableAppointments = appointments.filter((apt) =>
    ['SCHEDULED', 'CONFIRMED'].includes(apt.status)
  );

  const handleQuickVideoCall = () => {
    if (joinableAppointments.length === 0) {
      toast.error('No upcoming video consultations available right now.');
      return;
    }
    navigate(`/video/${joinableAppointments[0].id}`);
  };

  const stats = [
    {
      label: 'Total Appointments',
      value: appointments.length,
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      label: 'Upcoming',
      value: upcomingAppointments.length,
      icon: Clock,
      color: 'bg-green-500',
    },
    {
      label: 'Completed',
      value: appointments.filter((apt) => apt.status === 'COMPLETED').length,
      icon: CalendarDays,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent mb-2">
            Welcome, {user?.name}
          </h1>
          <p className="text-gray-600">Manage your appointments and health records</p>
        </div>
        <button
          onClick={() => setIsAppointmentModalOpen(true)}
          className="btn btn-primary flex items-center gap-2 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all"
        >
          <Plus size={20} />
          Book Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="card hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1 font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-4 rounded-xl shadow-lg`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="card bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
          <MessageSquare className="text-primary-600" size={28} />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => navigate('/patient/symptom-checker')}
            className="p-6 bg-white rounded-xl border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all text-left group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">AI Symptom Checker</h3>
                <p className="text-sm text-gray-600">Get instant health insights</p>
              </div>
              <Sparkles className="text-blue-400 group-hover:text-blue-600 group-hover:scale-110 transition-transform" size={24} />
            </div>
          </button>
          <button
            onClick={handleQuickVideoCall}
            className="p-6 bg-white rounded-xl border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all text-left group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Video Consultation</h3>
                <p className="text-sm text-gray-600">Connect with your doctor</p>
              </div>
              <User
                className="text-purple-400 group-hover:text-purple-600 group-hover:scale-110 transition-transform"
                size={24}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Calendar className="text-primary-600" size={28} />
          Your Appointments
        </h2>
        {appointmentsLoading ? (
          <LoadingSpinner />
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No appointments yet</p>
            <button
              onClick={() => setIsAppointmentModalOpen(true)}
              className="btn btn-primary mt-4"
            >
              Book Your First Appointment
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment, index) => (
              <div
                key={appointment.id}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-primary-300 hover:shadow-lg transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                        <Stethoscope className="text-primary-600" size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {appointment.doctor?.name || 'Unknown Doctor'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {appointment.doctor?.specialization}
                        </p>
                      </div>
                    </div>
                    <div className="ml-16 space-y-1">
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <Clock size={16} />
                        {new Date(appointment.appointmentTime).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-700">{appointment.reason}</p>
                    </div>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      appointment.status === 'COMPLETED'
                        ? 'bg-green-100 text-green-800'
                        : appointment.status === 'CANCELLED'
                        ? 'bg-red-100 text-red-800'
                        : appointment.status === 'CONFIRMED'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {appointment.status}
                  </span>
                {['SCHEDULED', 'CONFIRMED'].includes(appointment.status) && (
                  <button
                    onClick={() => navigate(`/video/${appointment.id}`)}
                    className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold flex items-center gap-2 shadow"
                  >
                    <Video size={16} />
                    Join Call
                  </button>
                )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      <Modal
        isOpen={isAppointmentModalOpen}
        onClose={() => {
          setIsAppointmentModalOpen(false);
          resetForm();
        }}
        title="Book New Appointment"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Doctor *
            </label>
            <select
              className="input"
              value={formData.doctorId}
              onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
              required
            >
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Appointment Date & Time *
            </label>
            <input
              type="datetime-local"
              className="input"
              value={formData.appointmentTime}
              onChange={(e) =>
                setFormData({ ...formData, appointmentTime: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Reason for Visit *
            </label>
            <textarea
              className="input min-h-[100px]"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Describe your symptoms or reason for appointment"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsAppointmentModalOpen(false);
                resetForm();
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createAppointmentMutation.isPending}
            >
              {createAppointmentMutation.isPending ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientDashboard;


