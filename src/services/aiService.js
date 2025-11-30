import api from './api';

export const aiService = {
  /**
   * Check symptoms using AI/ML service
   * @param {string} symptoms - Natural language symptom description
   * @returns {Promise} AI analysis response
   */
  checkSymptoms: async (symptoms) => {
    try {
      if (import.meta.env.DEV) {
        console.debug(
          '[AI Service] Sending symptom check request to',
          `${api.defaults.baseURL || ''}ai/symptom-check`
        );
      }
      const response = await api.post('ai/symptom-check', {
        symptoms: symptoms
      });
      if (import.meta.env.DEV) {
        console.debug('[AI Service] Received response', response.data);
      }
      return response.data;
    } catch (error) {
      console.error('Error checking symptoms:', {
        message: error.message,
        baseURL: api.defaults.baseURL,
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data
      });
      throw error;
    }
  },

  /**
   * Check if AI service is available
   * @returns {Promise<boolean>} True if service is available
   */
  checkHealth: async () => {
    try {
      const response = await api.get('ai/health');
      return response.data.status === 'healthy';
    } catch (error) {
      return false;
    }
  }
};



