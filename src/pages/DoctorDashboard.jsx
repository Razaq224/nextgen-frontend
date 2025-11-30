import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { Calendar, Users, FileText, Video, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../services/appointmentService';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', 'doctor', user?.id],
    queryFn: async () => {
      if (user?.id) {
        return await appointmentService.getByDoctorId(user.id);
      }
      return [];
    },
    enabled: !!user?.id,
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: ({ id, data }) => appointmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments']);
      toast.success('Appointment updated successfully!');
      setIsPrescriptionModalOpen(false);
      setSelectedAppointment(null);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update appointment');
    },
  });

  const [prescription, setPrescription] = useState({
    diagnosis: '',
    medications: '',
    instructions: '',
  });

  const handlePrescribe = (appointment) => {
    setSelectedAppointment(appointment);
    setIsPrescriptionModalOpen(true);
  };

  const handleSubmitPrescription = (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    updateAppointmentMutation.mutate({
      id: selectedAppointment.id,
      data: {
        status: 'COMPLETED',
        reason: `${selectedAppointment.reason}\n\nPrescription:\nDiagnosis: ${prescription.diagnosis}\nMedications: ${prescription.medications}\nInstructions: ${prescription.instructions}`,
      },
    });

    setPrescription({ diagnosis: '', medications: '', instructions: '' });
  };

  const todayAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.appointmentTime);
    const today = new Date();
    return aptDate.toDateString() === today.toDateString();
  });

  const stats = [
    {
      label: 'Total Appointments',
      value: appointments.length,
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      label: "Today's Appointments",
      value: todayAppointments.length,
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      label: 'Completed',
      value: appointments.filter((apt) => apt.status === 'COMPLETED').length,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent mb-2">
          Dr. {user?.name}
        </h1>
        <p className="text-gray-600">{user?.specialization} • Manage your appointments</p>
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

      {/* Appointments List */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
          <Calendar className="text-green-600" size={28} />
          Your Appointments
        </h2>
        {isLoading ? (
          <LoadingSpinner />
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No appointments scheduled</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment, index) => (
              <div
                key={appointment.id}
                className="p-6 border-2 border-gray-200 rounded-xl hover:border-green-300 hover:shadow-lg transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                        <Users className="text-green-600" size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {appointment.patient?.name || 'Unknown Patient'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          <Clock size={14} className="inline mr-1" />
                          {new Date(appointment.appointmentTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="ml-16">
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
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
                    {appointment.status !== 'COMPLETED' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handlePrescribe(appointment)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-semibold flex items-center gap-2"
                        >
                          <FileText size={16} />
                          Prescribe
                        </button>
                        <button
                          onClick={() => navigate(`/video/${appointment.id}`)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold flex items-center gap-2 shadow"
                        >
                          <Video size={16} />
                          Video Call
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prescription Modal */}
      <Modal
        isOpen={isPrescriptionModalOpen}
        onClose={() => {
          setIsPrescriptionModalOpen(false);
          setSelectedAppointment(null);
          setPrescription({ diagnosis: '', medications: '', instructions: '' });
        }}
        title={`Prescription for ${selectedAppointment?.patient?.name || 'Patient'}`}
        size="lg"
      >
        <form onSubmit={handleSubmitPrescription} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Diagnosis *
            </label>
            <textarea
              className="input min-h-[100px]"
              value={prescription.diagnosis}
              onChange={(e) =>
                setPrescription({ ...prescription, diagnosis: e.target.value })
              }
              placeholder="Enter diagnosis"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Medications *
            </label>
            <textarea
              className="input min-h-[100px]"
              value={prescription.medications}
              onChange={(e) =>
                setPrescription({ ...prescription, medications: e.target.value })
              }
              placeholder="List medications and dosages"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Instructions *
            </label>
            <textarea
              className="input min-h-[100px]"
              value={prescription.instructions}
              onChange={(e) =>
                setPrescription({ ...prescription, instructions: e.target.value })
              }
              placeholder="Provide instructions for the patient"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsPrescriptionModalOpen(false);
                setSelectedAppointment(null);
                setPrescription({ diagnosis: '', medications: '', instructions: '' });
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {updateAppointmentMutation.isPending ? 'Saving...' : 'Complete & Prescribe'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorDashboard;


