import api from './api';

export const patientService = {
  // Get all patients
  getAll: async () => {
    const response = await api.get('patients');
    return response.data;
  },

  // Get patient by ID
  getById: async (id) => {
    const response = await api.get(`patients/${id}`);
    return response.data;
  },

  // Create new patient
  create: async (patientData) => {
    const response = await api.post('patients', patientData);
    return response.data;
  },

  // Update patient
  update: async (id, patientData) => {
    const response = await api.put(`patients/${id}`, patientData);
    return response.data;
  },

  // Delete patient
  delete: async (id) => {
    await api.delete(`patients/${id}`);
  },
};


