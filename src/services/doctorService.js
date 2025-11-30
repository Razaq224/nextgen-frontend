import api from './api';

export const doctorService = {
  // Get all doctors
  getAll: async () => {
    const response = await api.get('doctors');
    return response.data;
  },

  // Get doctor by ID
  getById: async (id) => {
    const response = await api.get(`doctors/${id}`);
    return response.data;
  },

  // Create new doctor
  create: async (doctorData) => {
    const response = await api.post('doctors', doctorData);
    return response.data;
  },

  // Update doctor
  update: async (id, doctorData) => {
    const response = await api.put(`doctors/${id}`, doctorData);
    return response.data;
  },

  // Delete doctor
  delete: async (id) => {
    await api.delete(`doctors/${id}`);
  },
};


