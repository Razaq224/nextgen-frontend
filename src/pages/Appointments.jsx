import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Filter } from 'lucide-react';
import { appointmentService } from '../services/appointmentService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import Table from '../components/Table';
import LoadingSpinner from '../components/LoadingSpinner';

const Appointments = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [filterDoctorId, setFilterDoctorId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const queryClient = useQueryClient();

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: appointmentService.getAll,
  });

  const { data: patients = [], isLoading: patientsLoading } = useQuery({
    queryKey: ['patients'],
    queryFn: patientService.getAll,
  });

  const { data: doctors = [], isLoading: doctorsLoading } = useQuery({
    queryKey: ['doctors'],
    queryFn: doctorService.getAll,
  });

  const createMutation = useMutation({
    mutationFn: appointmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments']);
      toast.success('Appointment created successfully!');
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create appointment');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => appointmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments']);
      toast.success('Appointment updated successfully!');
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update appointment');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: appointmentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments']);
      toast.success('Appointment deleted successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete appointment');
    },
  });

  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    appointmentTime: '',
    reason: '',
    status: 'SCHEDULED',
  });

  const resetForm = () => {
    setFormData({
      patientId: '',
      doctorId: '',
      appointmentTime: '',
      reason: '',
      status: 'SCHEDULED',
    });
    setEditingAppointment(null);
  };

  const handleOpenModal = (appointment = null) => {
    if (appointment) {
      setEditingAppointment(appointment);
      setFormData({
        patientId: appointment.patient?.id || '',
        doctorId: appointment.doctor?.id || '',
        appointmentTime: appointment.appointmentTime
          ? new Date(appointment.appointmentTime).toISOString().slice(0, 16)
          : '',
        reason: appointment.reason || '',
        status: appointment.status || 'SCHEDULED',
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      appointmentTime: new Date(formData.appointmentTime).toISOString(),
    };

    if (editingAppointment) {
      // For updates, only send fields that are provided (partial update support)
      const updateData = {};
      if (formData.patientId) updateData.patientId = parseInt(formData.patientId);
      if (formData.doctorId) updateData.doctorId = parseInt(formData.doctorId);
      if (formData.appointmentTime) updateData.appointmentTime = submitData.appointmentTime;
      if (formData.reason) updateData.reason = formData.reason;
      if (formData.status) updateData.status = formData.status;

      updateMutation.mutate({ id: editingAppointment.id, data: updateData });
    } else {
      // For create, all fields are required
      createMutation.mutate({
        patientId: parseInt(formData.patientId),
        doctorId: parseInt(formData.doctorId),
        appointmentTime: submitData.appointmentTime,
        reason: formData.reason,
        status: formData.status,
      });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      deleteMutation.mutate(id);
    }
  };

  const isLoading = appointmentsLoading || patientsLoading || doctorsLoading;

  // Filter appointments
  let filteredAppointments = appointments;
  if (filterDoctorId) {
    filteredAppointments = filteredAppointments.filter(
      (apt) => apt.doctor?.id === parseInt(filterDoctorId)
    );
  }
  if (filterStatus) {
    filteredAppointments = filteredAppointments.filter(
      (apt) => apt.status === filterStatus
    );
  }

  const statusOptions = ['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

  const headers = ['ID', 'Patient', 'Doctor', 'Time', 'Reason', 'Status', 'Actions'];

  const renderRow = (appointment) => (
    <tr key={appointment.id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {appointment.id}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {appointment.patient?.name || 'Unknown'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {appointment.doctor?.name || 'Unknown'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {appointment.appointmentTime
          ? new Date(appointment.appointmentTime).toLocaleString()
          : 'N/A'}
      </td>
      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
        {appointment.reason || 'N/A'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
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
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex space-x-2">
          <button
            onClick={() => handleOpenModal(appointment)}
            className="text-primary-600 hover:text-primary-900"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDelete(appointment.id)}
            className="text-red-600 hover:text-red-900"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </td>
    </tr>
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
        <button
          onClick={() => handleOpenModal()}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Schedule Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <Filter size={20} className="text-gray-500" />
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Doctor
            </label>
            <select
              value={filterDoctorId}
              onChange={(e) => setFilterDoctorId(e.target.value)}
              className="input"
            >
              <option value="">All Doctors</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          {(filterDoctorId || filterStatus) && (
            <button
              onClick={() => {
                setFilterDoctorId('');
                setFilterStatus('');
              }}
              className="btn btn-secondary mt-6"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <Table
          headers={headers}
          data={filteredAppointments}
          renderRow={renderRow}
          emptyMessage="No appointments found. Click 'Schedule Appointment' to create one."
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingAppointment ? 'Edit Appointment' : 'Schedule New Appointment'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient {!editingAppointment && '*'}
            </label>
            <select
              className="input"
              value={formData.patientId}
              onChange={(e) =>
                setFormData({ ...formData, patientId: e.target.value })
              }
              required={!editingAppointment}
              disabled={patients.length === 0}
            >
              <option value="">
                {patients.length === 0 ? 'No patients available' : 'Select Patient'}
              </option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} ({patient.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Doctor {!editingAppointment && '*'}
            </label>
            <select
              className="input"
              value={formData.doctorId}
              onChange={(e) =>
                setFormData({ ...formData, doctorId: e.target.value })
              }
              required={!editingAppointment}
              disabled={doctors.length === 0}
            >
              <option value="">
                {doctors.length === 0 ? 'No doctors available' : 'Select Doctor'}
              </option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Appointment Time {!editingAppointment && '*'}
            </label>
            <input
              type="datetime-local"
              className="input"
              value={formData.appointmentTime}
              onChange={(e) =>
                setFormData({ ...formData, appointmentTime: e.target.value })
              }
              required={!editingAppointment}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reason {!editingAppointment && '*'}
            </label>
            <textarea
              className="input"
              rows="3"
              value={formData.reason}
              onChange={(e) =>
                setFormData({ ...formData, reason: e.target.value })
              }
              required={!editingAppointment}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="input"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleCloseModal}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                createMutation.isPending ||
                updateMutation.isPending ||
                patients.length === 0 ||
                doctors.length === 0
              }
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : editingAppointment
                ? 'Update'
                : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;


