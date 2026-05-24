// eeep-frontend/src/pages/student/components/StudentFeedbackTab.js
// UPDATED - Send feedback to teachers with teacher list

import React, { useState, useEffect } from 'react';
import {
  FaStar, FaPaperPlane, FaSpinner, FaChalkboardTeacher,
  FaBook, FaFileAlt, FaQuestionCircle, FaUserTie,
  FaCheckCircle, FaTimesCircle, FaReply, FaEnvelope,
  FaUserGraduate, FaSchool, FaFilter, FaSearch, FaClock
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentFeedbackTab = ({ studentId, studentName, studentEmail, primaryColor = '#27ae60' }) => {
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('teacher');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [loading, setLoading] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const feedbackTypes = [
    { value: 'teacher', label: 'To Teacher', icon: <FaChalkboardTeacher />, description: 'Send feedback directly to your teacher' },
    { value: 'general', label: 'General Feedback', icon: <FaEnvelope />, description: 'General suggestions or comments about the platform' }
  ];

  // Fetch teachers list
  useEffect(() => {
    fetchTeachers();
    fetchFeedbackHistory();
  }, []);

  // Filter teachers when search or department filter changes
  useEffect(() => {
    let filtered = [...teachers];

    if (searchTerm) {
      filtered = filtered.filter(t =>
        (t.teacher_name || t.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.specialization || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterDepartment !== 'all') {
      filtered = filtered.filter(t => t.department === filterDepartment);
    }

    setFilteredTeachers(filtered);
  }, [searchTerm, filterDepartment, teachers]);

  const fetchTeachers = async () => {
    setLoadingTeachers(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/teachers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        const teachersList = data.data || [];
        setTeachers(teachersList);
        setFilteredTeachers(teachersList);
      } else {
        toast.error('Failed to load teachers list');
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
      toast.error('Failed to load teachers');
    } finally {
      setLoadingTeachers(false);
    }
  };

  const fetchFeedbackHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/my-feedback`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setFeedbackHistory(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching feedback history:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (feedbackType === 'teacher' && !selectedTeacherId) {
      toast.error('Please select a teacher');
      return;
    }

    if (!feedback.trim()) {
      toast.error('Please enter your feedback');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let endpoint = `${API_URL}/student/send-feedback-to-teacher`;
      let body = {
        teacherId: selectedTeacherId,
        subject: 'General Feedback',
        message: feedback,
        rating: null
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Feedback sent to teacher successfully!');
        setFeedback('');
        setSelectedTeacherId('');
        fetchFeedbackHistory();
      } else {
        toast.error(data.error?.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find(t => t.teacher_id === parseInt(teacherId) || t.id === parseInt(teacherId));
    if (teacher) {
      const name = teacher.teacher_name || teacher.name || '';
      const fatherName = teacher.fatherName || '';
      const fullName = `${name} ${fatherName}`.trim();
      return fullName || 'Teacher';
    }
    return 'Teacher';
  };

  const getStatusBadge = (status) => {
    if (status === 'responded') {
      return <span className="status-badge responded"><FaReply /> Responded</span>;
    }
    return <span className="status-badge pending"><FaClock /> Pending</span>;
  };

  // Get unique departments for filter
  const departments = ['all', ...new Set(teachers.map(t => t.department).filter(Boolean))];

  return (
    <div className="student-feedback">
      <div className="feedback-container">
        {/* Left Column - Submit Feedback */}
        <div className="feedback-card submit-card">
          <h2>📝 Send Feedback to Teacher</h2>
          <p>Share your thoughts about lessons, materials, or exams with your teacher</p>

          <form onSubmit={handleSubmit}>
            {/* Teacher Selection */}
            <div className="form-group">
              <label>Select Teacher <span className="required">*</span></label>

              {/* Search and Filter */}
              <div className="teacher-search">
                <div className="search-box">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search teacher by name or subject..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="department-filter"
                >
                  {departments.map(dept => (
                    <option key={dept} value={dept}>
                      {dept === 'all' ? 'All Departments' : dept}
                    </option>
                  ))}
                </select>
              </div>

              {loadingTeachers ? (
                <div className="loading-teachers">
                  <FaSpinner className="spinning" /> Loading teachers...
                </div>
              ) : (
                <div className="teachers-list">
                  {filteredTeachers.length === 0 ? (
                    <div className="no-teachers">
                      <p>No teachers found</p>
                    </div>
                  ) : (
                    filteredTeachers.map((teacher) => {
                      const teacherFullName = `${teacher.teacher_name || teacher.name || ''} ${teacher.fatherName || ''}`.trim();
                      const isSelected = selectedTeacherId === (teacher.teacher_id?.toString() || teacher.id?.toString());
                      return (
                        <div
                          key={teacher.teacher_id || teacher.id}
                          className={`teacher-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => setSelectedTeacherId(teacher.teacher_id?.toString() || teacher.id?.toString())}
                          style={{ borderColor: isSelected ? primaryColor : '#e2e8f0' }}
                        >
                          <div className="teacher-avatar" style={{ background: primaryColor }}>
                            {teacherFullName.charAt(0) || 'T'}
                          </div>
                          <div className="teacher-info">
                            <div className="teacher-name">{teacherFullName || teacher.name || 'Teacher'}</div>
                            <div className="teacher-details">
                              <span className="teacher-subject">{teacher.specialization || 'General'}</span>
                              <span className="teacher-department">{teacher.department}</span>
                            </div>
                          </div>
                          {isSelected && <FaCheckCircle className="selected-icon" style={{ color: primaryColor }} />}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Feedback Message */}
            <div className="form-group">
              <label>Your Message <span className="required">*</span></label>
              <textarea
                rows="5"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write your feedback to the teacher... What did you like? What could be improved?"
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading} style={{ background: primaryColor }}>
              {loading ? <FaSpinner className="spinning" /> : <FaPaperPlane />}
              {loading ? 'Sending...' : 'Send Feedback to Teacher'}
            </button>
          </form>
        </div>

        {/* Right Column - Feedback History */}
        <div className="feedback-card history-card">
          <div className="history-header">
            <h3><FaReply /> My Feedback History</h3>
            <button className="toggle-history" onClick={() => setShowHistory(!showHistory)}>
              {showHistory ? 'Hide' : 'Show'} History ({feedbackHistory.length})
            </button>
          </div>

          {showHistory && (
            <div className="history-list">
              {feedbackHistory.length === 0 ? (
                <div className="empty-history">
                  <FaEnvelope className="empty-icon" />
                  <p>No feedback submitted yet</p>
                  <small>Your feedback to teachers will appear here</small>
                </div>
              ) : (
                feedbackHistory.map((item, index) => (
                  <div key={index} className="history-item">
                    <div className="history-header-info">
                      <div className="history-type">
                        <FaChalkboardTeacher />
                        <span>To: {getTeacherName(item.teacherId)}</span>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>
                    <div className="history-message">{item.message}</div>
                    <div className="history-date">{new Date(item.createdAt).toLocaleDateString()}</div>
                    {item.teacherResponse && (
                      <div className="teacher-response" style={{ borderLeftColor: primaryColor }}>
                        <strong><FaReply /> Teacher Response:</strong>
                        <p>{item.teacherResponse}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .student-feedback { 
          padding: 24px; 
          max-width: 1400px; 
          margin: 0 auto; 
          background: #f8fafc;
          min-height: 100vh;
        }
        
        .feedback-container {
          display: grid;
          grid-template-columns: 1fr 0.8fr;
          gap: 24px;
        }
        
        .feedback-card {
          background: white;
          border-radius: 24px;
          padding: 28px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        
        .submit-card h2 { margin: 0 0 8px 0; color: #1e293b; }
        .submit-card p { margin: 0 0 24px 0; color: #64748b; }
        
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 500; color: #334155; font-size: 14px; }
        .required { color: #e74c3c; margin-left: 4px; }
        
        .teacher-search {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        
        .search-box {
          flex: 1;
          position: relative;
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
          font-size: 14px;
        }
        
        .department-filter {
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: white;
          min-width: 140px;
        }
        
        .teachers-list {
          max-height: 300px;
          overflow-y: auto;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 8px;
        }
        
        .teachers-list::-webkit-scrollbar { width: 4px; }
        .teachers-list::-webkit-scrollbar-track { background: #f1f5f9; }
        .teachers-list::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
        .teacher-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px;
          margin-bottom: 8px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        
        .teacher-card:hover {
          transform: translateX(4px);
        }
        
        .teacher-card.selected {
          background: ${primaryColor}08;
        }
        
        .teacher-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 18px;
          flex-shrink: 0;
        }
        
        .teacher-info {
          flex: 1;
        }
        
        .teacher-name {
          font-weight: 600;
          font-size: 14px;
          color: #1e293b;
        }
        
        .teacher-details {
          display: flex;
          gap: 8px;
          margin-top: 4px;
        }
        
        .teacher-subject {
          font-size: 11px;
          color: ${primaryColor};
          background: ${primaryColor}15;
          padding: 2px 8px;
          border-radius: 12px;
        }
        
        .teacher-department {
          font-size: 11px;
          color: #64748b;
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 12px;
        }
        
        .selected-icon {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 18px;
        }
        
        .loading-teachers {
          text-align: center;
          padding: 20px;
          color: #64748b;
        }
        
        .no-teachers {
          text-align: center;
          padding: 30px;
          color: #94a3b8;
        }
        
        textarea {
          width: 100%;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
        }
        
        textarea:focus {
          outline: none;
          border-color: ${primaryColor};
          box-shadow: 0 0 0 3px ${primaryColor}20;
        }
        
        .submit-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 12px;
          color: white;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .submit-btn:hover { transform: translateY(-2px); opacity: 0.9; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        /* History Card */
        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 10px;
        }
        
        .history-header h3 {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 18px;
        }
        
        .toggle-history {
          background: #f1f5f9;
          border: none;
          padding: 6px 16px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 13px;
          color: #475569;
        }
        
        .history-list {
          max-height: 500px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .history-list::-webkit-scrollbar { width: 4px; }
        .history-list::-webkit-scrollbar-track { background: #f1f5f9; }
        .history-list::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
        .history-item {
          padding: 16px;
          background: #f8fafc;
          border-radius: 16px;
          transition: all 0.2s;
        }
        
        .history-item:hover { background: #f1f5f9; }
        
        .history-header-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .history-type {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #334155;
        }
        
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
        }
        
        .status-badge.responded {
          background: #e8f5e9;
          color: #2ecc71;
        }
        
        .status-badge.pending {
          background: #fff3e0;
          color: #f39c12;
        }
        
        .history-message {
          font-size: 13px;
          color: #475569;
          line-height: 1.5;
          margin-bottom: 8px;
        }
        
        .history-date { font-size: 10px; color: #94a3b8; }
        
        .teacher-response {
          margin-top: 12px;
          padding: 10px 12px;
          background: white;
          border-left: 3px solid;
          border-radius: 10px;
          font-size: 12px;
        }
        
        .teacher-response strong {
          display: block;
          margin-bottom: 6px;
          font-size: 11px;
          color: #334155;
        }
        
        .teacher-response p {
          margin: 0;
          color: #475569;
          line-height: 1.5;
        }
        
        .empty-history {
          text-align: center;
          padding: 40px;
          color: #94a3b8;
        }
        
        .empty-icon {
          font-size: 48px;
          margin-bottom: 12px;
          opacity: 0.5;
        }
        
        .empty-history p { margin: 0; }
        .empty-history small { font-size: 11px; }
        
        @media (max-width: 1100px) {
          .feedback-container { grid-template-columns: 1fr; }
        }
        
        @media (max-width: 768px) {
          .student-feedback { padding: 16px; }
          .feedback-card { padding: 20px; }
          .stars .star { font-size: 24px; }
          .history-header { flex-direction: column; align-items: flex-start; }
          .teacher-search { flex-direction: column; }
          .department-filter { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default StudentFeedbackTab;