import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '@/lib/api';

interface VideoSession {
  _id: string;
  scheduledStartTime: string;
  status: string;
  appointment: {
    _id: string;
    preferredDate: string;
    preferredTime: string;
    patientName: string;
    doctor: {
      _id: string;
      specialization: string;
      user: {
        name: string;
      };
    };
    patient: {
      _id: string;
      name: string;
    };
  };
}

export const useVideoConsultations = () => {
  const [upcomingConsultations, setUpcomingConsultations] = useState<VideoSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUpcoming = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiFetch<{ sessions: VideoSession[] }>('/api/video-consultation/upcoming');
      setUpcomingConsultations(response.sessions || []);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch upcoming consultations');
      setUpcomingConsultations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcoming();
    
    // Poll for updates every minute
    const interval = setInterval(fetchUpcoming, 60000);
    
    return () => clearInterval(interval);
  }, [fetchUpcoming]);

  const getNextConsultation = useCallback(() => {
    if (upcomingConsultations.length === 0) return null;
    
    const now = new Date();
    const upcoming = upcomingConsultations.filter(
      session => new Date(session.scheduledStartTime) > now
    );
    
    return upcoming.length > 0 ? upcoming[0] : null;
  }, [upcomingConsultations]);

  const canJoinConsultation = useCallback((session: VideoSession) => {
    const scheduledTime = new Date(session.scheduledStartTime);
    const now = new Date();
    const timeDiff = scheduledTime.getTime() - now.getTime();
    const minutesUntil = Math.floor(timeDiff / 60000);
    
    // Can join 5 minutes before until 15 minutes after start
    return minutesUntil <= 5 && minutesUntil >= -15;
  }, []);

  return {
    upcomingConsultations,
    loading,
    error,
    refresh: fetchUpcoming,
    getNextConsultation,
    canJoinConsultation
  };
};

export default useVideoConsultations;
