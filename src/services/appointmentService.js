import api from './api';

export const appointmentService = {
  // Get all appointments
  getAll: async () => {
    const response = await api.get('appointments');
    return response.data;
  },

  // Get appointment by ID
  getById: async (id) => {
    const response = await api.get(`appointments/${id}`);
    return response.data;
  },

  // Get appointments by patient ID
  getByPatientId: async (patientId) => {
    const response = await api.get(`appointments/patient/${patientId}`);
    return response.data;
  },

  // Get appointments by doctor ID
  getByDoctorId: async (doctorId) => {
    const response = await api.get(`appointments/doctor/${doctorId}`);
    return response.data;
  },

  // Create new appointment
  create: async (appointmentData) => {
    const response = await api.post('appointments', appointmentData);
    return response.data;
  },

  // Update appointment (supports partial updates)
  update: async (id, appointmentData) => {
    const response = await api.put(`appointments/${id}`, appointmentData);
    return response.data;
  },

  // Delete appointment
  delete: async (id) => {
    await api.delete(`appointments/${id}`);
  },
};


