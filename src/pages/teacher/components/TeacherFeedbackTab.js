// eeep-frontend/src/pages/teacher/components/TeacherFeedbackTab.js
// COMPLETE - Teacher feedback management
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect, useCallback } from 'react';
import {
  FaStar, FaReply, FaCheckCircle, FaClock, FaSpinner,
  FaEnvelope, FaUserGraduate, FaSchool, FaFilter, FaSearch,
  FaEye, FaTimes, FaChartLine, FaThumbsUp, FaThumbsDown
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const TeacherFeedbackTab = ({ teacherId, teacherName, primaryColor = '#27ae60' }) => {
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    responded: 0,
    averageRating: 0,
    highestRating: 0,
    lowestRating: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState('all');

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/student-feedback`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setFeedback(data.data.feedback || []);
        setStats(data.data.stats || {
          total: 0, pending: 0, responded: 0, averageRating: 0
        });
      } else {
        toast.error(data.error?.message || 'Failed to load feedback');
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to load feedback');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const handleRespond = async () => {
    if (!responseText.trim()) {
      toast.error('Please enter a response');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/respond-to-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          feedbackId: selectedFeedback.id,
          response: responseText.trim()
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Response sent to student');
        setShowResponseModal(false);
        setResponseText('');
        setSelectedFeedback(null);
        fetchFeedback();
      } else {
        toast.error(data.error?.message || 'Failed to send response');
      }
    } catch (error) {
      console.error('Error sending response:', error);
      toast.error('Failed to send response');
    }
  };

  const getFilteredFeedback = () => {
    let filtered = [...feedback];

    if (filterStatus !== 'all') {
      filtered = filtered.filter(f => f.status === filterStatus);
    }

    if (filterRating !== 'all') {
      filtered = filtered.filter(f => f.rating === parseInt(filterRating));
    }

    if (searchTerm) {
      filtered = filtered.filter(f =>
        f.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.student?.idNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const getRatingStars = (rating) => {
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            style={{
              color: star <= rating ? '#f39c12' : '#e2e8f0',
              fontSize: '14px'
            }}
          />
        ))}
      </div>
    );
  };

  const getStatusBadge = (status) => {
    if (status === 'responded') {
      return <span className="badge responded"><FaCheckCircle /> Responded</span>;
    }
    return <span className="badge pending"><FaClock /> Pending</span>;
  };

  const filteredFeedback = getFilteredFeedback();
  const pendingCount = feedback.filter(f => f.status === 'pending').length;

  return (
    <div className="teacher-feedback">
      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card" style={{ borderTopColor: primaryColor }}>
          <div className="stat-icon" style={{ background: primaryColor }}>
            <FaEnvelope />
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Feedback</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderTopColor: '#f39c12' }}>
          <div className="stat-icon" style={{ background: '#f39c12' }}>
            <FaClock />
          </div>
          <div className="stat-info">
            <h3>{stats.pending}</h3>
            <p>Pending Response</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderTopColor: '#27ae60' }}>
          <div className="stat-icon" style={{ background: '#27ae60' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-info">
            <h3>{stats.responded}</h3>
            <p>Responded</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderTopColor: '#9b59b6' }}>
          <div className="stat-icon" style={{ background: '#9b59b6' }}>
            <FaStar />
          </div>
          <div className="stat-info">
            <h3>{stats.averageRating || 0} / 5</h3>
            <p>Average Rating</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by student name, ID, or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="responded">Responded</option>
        </select>
        <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
        <button className="clear-filters" onClick={() => {
          setFilterStatus('all');
          setFilterRating('all');
          setSearchTerm('');
        }}>
          Clear Filters
        </button>
      </div>

      {/* Feedback List */}
      {loading ? (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading feedback...</p>
        </div>
      ) : filteredFeedback.length === 0 ? (
        <div className="empty-state">
          <FaEnvelope className="empty-icon" />
          <h4>No Feedback Yet</h4>
          <p>When students send you feedback, it will appear here</p>
        </div>
      ) : (
        <div className="feedback-list">
          {filteredFeedback.map((item) => (
            <div key={item.id} className={`feedback-card ${item.status === 'pending' ? 'pending' : 'responded'}`}>
              <div className="feedback-header">
                <div className="student-info">
                  <div className="student-avatar" style={{ background: primaryColor }}>
                    {item.student?.name?.charAt(0) || 'S'}
                  </div>
                  <div className="student-details">
                    <h4>{item.student?.name || 'Student'}</h4>
                    <div className="student-meta">
                      <span className="meta-item">
                        <FaUserGraduate /> Grade {item.student?.gradeLevel || 'N/A'}
                      </span>
                      <span className="meta-item">
                        <FaSchool /> {item.student?.department || 'N/A'}
                      </span>
                      <span className="meta-item">
                        ID: {item.student?.idNumber || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="feedback-actions">
                  {getStatusBadge(item.status)}
                  {getRatingStars(item.rating)}
                  <div className="feedback-date">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="feedback-message">
                <p>{item.message}</p>
              </div>

              {item.teacherResponse && (
                <div className="teacher-response" style={{ borderLeftColor: primaryColor }}>
                  <div className="response-header">
                    <FaReply className="response-icon" />
                    <strong>Your Response:</strong>
                  </div>
                  <p>{item.teacherResponse}</p>
                  <div className="response-date">
                    {new Date(item.updatedAt).toLocaleString()}
                  </div>
                </div>
              )}

              {item.status === 'pending' && (
                <div className="feedback-footer">
                  <button
                    className="respond-btn"
                    onClick={() => {
                      setSelectedFeedback(item);
                      setResponseText('');
                      setShowResponseModal(true);
                    }}
                    style={{ background: primaryColor }}
                  >
                    <FaReply /> Respond to Student
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Response Modal */}
      {showResponseModal && selectedFeedback && (
        <>
          <div className="modal-overlay" onClick={() => setShowResponseModal(false)} />
          <div className="response-modal">
            <div className="modal-header">
              <h3>Respond to {selectedFeedback.student?.name}</h3>
              <button className="close-btn" onClick={() => setShowResponseModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="original-feedback">
                <label>Student's Feedback:</label>
                <div className="feedback-content">
                  {getRatingStars(selectedFeedback.rating)}
                  <p>{selectedFeedback.message}</p>
                </div>
              </div>
              <div className="response-input">
                <label>Your Response:</label>
                <textarea
                  rows="5"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Write your response to the student..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowResponseModal(false)}>Cancel</button>
              <button className="send-btn" onClick={handleRespond} style={{ background: primaryColor }}>
                <FaReply /> Send Response
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        .teacher-feedback { padding: 24px; max-width: 1200px; margin: 0 auto; }
        
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 28px;
        }
        
        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-top: 3px solid;
        }
        
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
        }
        
        .stat-info h3 {
          margin: 0 0 4px 0;
          font-size: 24px;
          font-weight: 700;
        }
        
        .stat-info p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }
        
        .filters-section {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        
        .search-box {
          flex: 1;
          position: relative;
          min-width: 200px;
        }
        
        .search-box input {
          width: 100%;
          padding: 10px 12px 10px 36px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 13px;
        }
        
        .search-icon {
          position: absolute;
          left: 12px;
          top: 11px;
          color: #94a3b8;
        }
        
        .filters-section select {
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: white;
          min-width: 130px;
        }
        
        .clear-filters {
          padding: 10px 16px;
          background: #f1f5f9;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          color: #475569;
        }
        
        .feedback-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        .feedback-card {
          background: white;
          border-radius: 20px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: all 0.2s;
        }
        
        .feedback-card.pending {
          border-left: 4px solid #f39c12;
        }
        
        .feedback-card.responded {
          border-left: 4px solid #27ae60;
        }
        
        .feedback-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 16px;
        }
        
        .student-info {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        
        .student-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 20px;
        }
        
        .student-details h4 {
          margin: 0 0 6px 0;
          font-size: 16px;
          font-weight: 600;
        }
        
        .student-meta {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .meta-item {
          font-size: 12px;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        
        .feedback-actions {
          text-align: right;
        }
        
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
          margin-bottom: 8px;
        }
        
        .badge.responded {
          background: #e8f5e9;
          color: #2ecc71;
        }
        
        .badge.pending {
          background: #fff3e0;
          color: #f39c12;
        }
        
        .rating-stars {
          display: inline-flex;
          gap: 2px;
          margin: 8px 0;
        }
        
        .feedback-date {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 8px;
        }
        
        .feedback-message {
          padding: 12px 0;
          border-top: 1px solid #f0f0f0;
          border-bottom: 1px solid #f0f0f0;
          margin: 12px 0;
        }
        
        .feedback-message p {
          margin: 0;
          line-height: 1.6;
          color: #475569;
        }
        
        .teacher-response {
          background: #f8fafc;
          padding: 12px 16px;
          border-radius: 12px;
          margin-bottom: 12px;
          border-left: 3px solid;
        }
        
        .response-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          font-size: 12px;
          color: #334155;
        }
        
        .response-icon {
          color: ${primaryColor};
        }
        
        .teacher-response p {
          margin: 0 0 8px 0;
          font-size: 13px;
          color: #475569;
        }
        
        .response-date {
          font-size: 10px;
          color: #94a3b8;
          text-align: right;
        }
        
        .feedback-footer {
          text-align: right;
        }
        
        .respond-btn {
          border: none;
          color: white;
          padding: 8px 20px;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .respond-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        /* Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 1999;
        }
        
        .response-modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow: auto;
          z-index: 2000;
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .modal-header h3 { margin: 0; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #94a3b8; }
        
        .modal-body { padding: 20px; }
        
        .original-feedback {
          margin-bottom: 20px;
          padding: 15px;
          background: #f8fafc;
          border-radius: 12px;
        }
        
        .original-feedback label {
          font-weight: 600;
          margin-bottom: 10px;
          display: block;
        }
        
        .feedback-content p {
          margin: 10px 0 0 0;
          color: #475569;
        }
        
        .response-input label {
          font-weight: 600;
          margin-bottom: 10px;
          display: block;
        }
        
        .response-input textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
        }
        
        .modal-footer {
          padding: 16px 20px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        
        .cancel-btn {
          padding: 8px 20px;
          background: #e2e8f0;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        
        .send-btn {
          padding: 8px 20px;
          border: none;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .loading-container {
          text-align: center;
          padding: 60px;
        }
        
        .spinner {
          animation: spin 1s linear infinite;
          font-size: 40px;
          color: ${primaryColor};
          margin-bottom: 15px;
        }
        
        .empty-state {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 20px;
        }
        
        .empty-icon {
          font-size: 60px;
          color: #cbd5e1;
          margin-bottom: 16px;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .teacher-feedback { padding: 16px; }
          .stats-cards { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .stat-card { padding: 14px; }
          .stat-icon { width: 44px; height: 44px; font-size: 20px; }
          .stat-info h3 { font-size: 20px; }
          .filters-section { flex-direction: column; }
          .search-box { width: 100%; }
          .filters-section select { width: 100%; }
          .feedback-header { flex-direction: column; }
          .feedback-actions { text-align: left; }
          .student-meta { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
};

export default TeacherFeedbackTab;