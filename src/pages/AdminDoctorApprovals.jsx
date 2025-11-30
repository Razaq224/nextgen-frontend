import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Check, X, Stethoscope } from 'lucide-react';

const AdminDoctorApprovals = () => {
  const { listPendingDoctors, approveDoctor, rejectDoctor } = useAuth();
  const pending = listPendingDoctors();

  const handleApprove = async (email) => {
    await approveDoctor(email);
    window.location.reload();
  };

  const handleReject = (email) => {
    rejectDoctor(email);
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center text-white">
          <Stethoscope size={20} />
        </div>
        <h1 className="text-3xl font-bold">Doctor Approval Requests</h1>
      </div>

      {pending.length === 0 ? (
        <div className="card text-center">
          <p className="text-gray-600">No pending requests</p>
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Qualifications</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Specialization</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Experience</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {pending.map(req => (
                  <tr key={req.email}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{req.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{req.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{req.qualifications || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{req.specialization || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{req.experienceYears || 0} years</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button onClick={()=>handleApprove(req.email)} className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1"><Check size={16}/>Approve</button>
                        <button onClick={()=>handleReject(req.email)} className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1"><X size={16}/>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctorApprovals;


