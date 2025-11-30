import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { appointmentService } from '../services/appointmentService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import VideoCall from '../components/VideoCall';
import { AlertTriangle } from 'lucide-react';

const VideoCallPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const {
    data: appointment,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentService.getById(appointmentId),
    enabled: !!appointmentId,
  });

  const goBack = () => {
    if (user?.role === 'DOCTOR') {
      navigate('/doctor/dashboard');
    } else {
      navigate('/patient/dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !appointment) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
        <AlertTriangle className="text-red-500" size={38} />
        <p className="text-lg font-semibold text-gray-800">Appointment not found</p>
        <button onClick={goBack} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isAuthorized =
    user &&
    ((user.role === 'PATIENT' && appointment.patient?.id === user.id) ||
      (user.role === 'DOCTOR' && appointment.doctor?.id === user.id));

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
        <AlertTriangle className="text-red-500" size={38} />
        <p className="text-lg font-semibold text-gray-800">
          You are not authorized to join this video consultation.
        </p>
        <button onClick={goBack} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const peerName =
    user.role === 'PATIENT'
      ? appointment.doctor?.name || 'Doctor'
      : appointment.patient?.name || 'Patient';

  return (
    <div className="min-h-[calc(100vh-4rem)] -mx-4 md:-mx-8">
      <VideoCall
        appointmentId={appointmentId}
        peerDisplayName={peerName}
        onLeave={goBack}
        key={`${appointmentId}-${location.key}`}
      />
    </div>
  );
};

export default VideoCallPage;

