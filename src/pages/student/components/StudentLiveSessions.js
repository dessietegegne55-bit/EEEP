// eeep-frontend/src/pages/student/components/StudentLiveSessions.js
import React, { useState, useEffect } from 'react';
import { FaVideo, FaLink, FaClock, FaUsers, FaSpinner, FaChalkboardTeacher } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentLiveSessions = ({ studentDepartment, studentGrade, primaryColor = '#27ae60' }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/student/available`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSessions(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load live sessions');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status, startTime) => {
    if (status === 'live') {
      return <span className="status-badge live">🔴 LIVE NOW</span>;
    }
    if (status === 'ended') {
      return <span className="status-badge ended">✅ Ended</span>;
    }
    const startDate = new Date(startTime);
    const now = new Date();
    if (startDate <= now) {
      return <span className="status-badge live">🔴 LIVE NOW</span>;
    }
    return <span className="status-badge scheduled">⏰ Scheduled</span>;
  };

  const handleJoinSession = async (sessionId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/${sessionId}/join`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        if (data.data.meetingLink) {
          window.open(data.data.meetingLink, '_blank');
          toast.success('Joined session successfully!');
        } else {
          toast.success(data.message);
        }
        fetchSessions(); // Refresh to update participant count
      } else {
        toast.error(data.error || 'Failed to join session');
      }
    } catch (error) {
      console.error('Error joining session:', error);
      toast.error('Failed to join session');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading live sessions...</p>
      </div>
    );
  }

  return (
    <div className="student-live-sessions">
      <div className="section-header">
        <h2><FaVideo /> Live Sessions</h2>
        <p>Join live classes hosted by your teachers</p>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          <FaVideo className="empty-icon" />
          <h3>No Live Sessions Available</h3>
          <p>Check back later for scheduled live sessions with your teachers.</p>
        </div>
      ) : (
        <div className="sessions-grid">
          {sessions.map(session => {
            const isLive = session.status === 'live' || new Date(session.startTime) <= new Date();

            return (
              <div key={session.id} className={`session-card ${session.status === 'live' ? 'live' : ''}`}>
                <div className="session-header">
                  <h3>{session.title}</h3>
                  {getStatusBadge(session.status, session.startTime)}
                </div>
                <p className="session-description">{session.description || 'No description provided'}</p>
                <div className="session-info">
                  <span><FaChalkboardTeacher /> {session.teacherName}</span>
                  <span><strong>{session.subject}</strong></span>
                  <span><FaClock /> {new Date(session.startTime).toLocaleString()}</span>
                  <span><FaUsers /> {session.currentParticipants || 0}/{session.maxParticipants || 100}</span>
                </div>
                {isLive && (
                  <div className="session-actions">
                    {session.meetingUrl && (
                      <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" className="join-btn direct-link">
                        <FaLink /> Direct Link
                      </a>
                    )}
                    <button onClick={() => handleJoinSession(session.id)} className="join-btn register">
                      <FaVideo /> Join Session
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .student-live-sessions { padding: 24px; max-width: 1200px; margin: 0 auto; background: #f8fafc; min-height: 100vh; }
        
        .section-header { margin-bottom: 24px; }
        .section-header h2 { margin: 0 0 8px 0; color: #1e293b; font-size: 24px; display: flex; align-items: center; gap: 10px; }
        .section-header p { margin: 0; color: #64748b; font-size: 14px; }
        
        .sessions-grid { display: flex; flex-direction: column; gap: 20px; }
        .session-card { background: white; border-radius: 20px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: all 0.2s; border-left: 4px solid #3498db; }
        .session-card.live { border-left-color: #e74c3c; background: linear-gradient(135deg, #fff 0%, #fff5f5 100%); }
        .session-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px; }
        .session-header h3 { margin: 0; font-size: 18px; color: #1e293b; }
        .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
        .status-badge.live { background: #e74c3c; color: white; animation: pulse 1.5s infinite; }
        .status-badge.scheduled { background: #3498db; color: white; }
        .status-badge.ended { background: #95a5a6; color: white; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        
        .session-description { color: #64748b; margin: 12px 0; font-size: 14px; }
        .session-info { display: flex; flex-wrap: wrap; gap: 20px; font-size: 13px; color: #64748b; margin: 12px 0; }
        .join-btn { display: inline-flex; align-items: center; gap: 8px; background: #e74c3c; color: white; padding: 10px 24px; border-radius: 12px; text-decoration: none; font-weight: 500; transition: all 0.2s; border: none; cursor: pointer; }
        .join-btn:hover { transform: translateY(-2px); opacity: 0.9; }
        .session-actions { display: flex; gap: 10px; flex-wrap: wrap; }
        .join-btn.direct-link { background: #3498db; }
        .join-btn.register { background: #27ae60; }
        
        .empty-state { text-align: center; padding: 60px 20px; background: white; border-radius: 20px; }
        .empty-icon { font-size: 60px; color: #cbd5e1; margin-bottom: 16px; }
        
        .loading-container { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; font-size: 40px; color: ${primaryColor}; margin-bottom: 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .student-live-sessions { padding: 16px; }
          .session-header { flex-direction: column; align-items: flex-start; }
          .session-info { flex-direction: column; gap: 8px; }
          .join-btn { width: 100%; justify-content: center; margin-bottom: 8px; }
          .session-actions { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default StudentLiveSessions;