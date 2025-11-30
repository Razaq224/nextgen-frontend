import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { patientService } from '../services/patientService';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import Table from '../components/Table';
import LoadingSpinner from '../components/LoadingSpinner';

const Patients = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { role } = useAuth();
  const [editingPatient, setEditingPatient] = useState(null);
  const queryClient = useQueryClient();

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['patients'],
    queryFn: patientService.getAll,
  });

  const createMutation = useMutation({
    mutationFn: patientService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['patients']);
      toast.success('Patient created successfully!', {
        icon: '✅',
        style: {
          borderRadius: '10px',
          background: '#10b981',
          color: '#fff',
        },
      });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error) => {
      console.error('Create patient error:', error);
      toast.error(error.message || 'Failed to create patient', {
        icon: '❌',
        duration: 4000,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => patientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['patients']);
      toast.success('Patient updated successfully!');
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update patient');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: patientService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['patients']);
      toast.success('Patient deleted successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete patient');
    },
  });

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    email: '',
  });

  const resetForm = () => {
    setFormData({ name: '', age: '', email: '' });
    setEditingPatient(null);
  };

  const handleOpenModal = (patient = null) => {
    if (patient) {
      setEditingPatient(patient);
      setFormData({
        name: patient.name || '',
        age: patient.age || '',
        email: patient.email || '',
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
    if (editingPatient) {
      updateMutation.mutate({ id: editingPatient.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      deleteMutation.mutate(id);
    }
  };

  const headers = ['ID', 'Name', 'Age', 'Email', 'Actions'];

  const renderRow = (patient) => (
    <tr key={patient.id} className="hover:bg-gray-50 transition-colors duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
        #{patient.id}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
        {patient.name}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {patient.age} years
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {patient.email}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex space-x-3">
          <button
            onClick={() => handleOpenModal(patient)}
            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-all hover:scale-110"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDelete(patient.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all hover:scale-110"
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent mb-2">
            Patients
          </h1>
          <p className="text-gray-500">Manage patient records and information</p>
        </div>
        {role !== 'ADMIN' && (
          <button
            onClick={() => handleOpenModal()}
            className="btn btn-primary flex items-center gap-2 shadow-xl hover:shadow-2xl"
          >
            <Plus size={20} />
            Add Patient
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        <Table
          headers={headers}
          data={patients}
          renderRow={renderRow}
          emptyMessage="No patients found. Click 'Add Patient' to create one."
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingPatient ? 'Edit Patient' : 'Add New Patient'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Age *
            </label>
            <input
              type="number"
              className="input"
              value={formData.age}
              onChange={(e) =>
                setFormData({ ...formData, age: e.target.value })
              }
              required
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input
              type="email"
              className="input"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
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
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : editingPatient
                ? 'Update'
                : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Patients;

