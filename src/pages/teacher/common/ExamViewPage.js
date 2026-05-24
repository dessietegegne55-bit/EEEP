// eeep-frontend/src/pages/teacher/common/ExamViewPage.js
// COMPLETE FIXED - Back button returns to ExamsTab with correct exam type

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  FaArrowLeft, FaEdit, FaTrash, FaCheckCircle,
  FaClock, FaBook, FaGraduationCap, FaQuestionCircle,
  FaSpinner, FaFileAlt, FaPlay, FaUsers,
  FaStar, FaCalendarAlt, FaSchool, FaInfoCircle,
  FaChevronDown, FaChevronUp, FaChartLine, FaTimesCircle, FaDownload
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import usePageTitle from '../../../hooks/usePageTitle';
import { API_URL } from '../../../config/api.config';

const ExamViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [isMobile, setIsMobile] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState({});

  // Get return state from navigation for back button
  const returnState = location.state?.returnState;

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  usePageTitle('Exam Details', exam?.title || 'Exam Details');

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExam(data.data);
        if (data.data.questions) {
          const expanded = {};
          data.data.questions.forEach((_, idx) => {
            expanded[idx] = !isMobile;
          });
          setExpandedQuestions(expanded);
        }
      } else {
        toast.error(data.error?.message || 'Failed to load exam');
        handleBack();
      }
    } catch (error) {
      console.error('Error fetching exam:', error);
      toast.error('Failed to load exam');
      handleBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('⚠️ Are you sure you want to delete this exam? This action cannot be undone.\n\nAll student attempts and data will be permanently deleted.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Exam deleted successfully');
        // Navigate back to teacher dashboard exams tab
        navigate('/dashboard/teacher', { state: { refresh: true, activeTab: 'exams' } });
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete exam');
    }
  };

  const handlePublish = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}/publish`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('✅ Exam published! Students can now take this exam.');
        fetchExam();
      } else {
        toast.error(data.error?.message || 'Publish failed');
      }
    } catch (error) {
      console.error('Publish error:', error);
      toast.error('Failed to publish exam');
    }
  };

  const handleArchive = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}/archive`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Exam archived successfully');
        fetchExam();
      } else {
        toast.error(data.error?.message || 'Archive failed');
      }
    } catch (error) {
      console.error('Archive error:', error);
      toast.error('Failed to archive exam');
    }
  };

  // Preview Exam - opens student view with preview mode
  const handlePreviewExam = () => {
    window.open(`/dashboard/student/exam/${id}?preview=true`, '_blank');
  };

  // FIXED: Back button restores ExamsTab state
  const handleBack = () => {
    if (returnState) {
      // Navigate back with the saved state
      navigate('/dashboard/teacher', {
        state: {
          activeTab: 'exams',
          examsTabState: returnState
        }
      });
    } else {
      // Fallback: just go back
      navigate(-1);
    }
  };

  const toggleQuestionExpand = (index) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getExamTypeLabel = (type) => {
    switch (type) {
      case 'past':
        return { label: 'Past Exam', icon: '📜', color: '#f39c12', bg: '#FFF5E8' };
      case 'model':
        return { label: 'Model Exam', icon: '📝', color: '#2ecc71', bg: '#E8F8F0' };
      case 'mock':
        return { label: 'Mock Exam', icon: '🧪', color: '#9b59b6', bg: '#F4ECF7' };
      case 'quiz':
        return { label: 'Quiz', icon: '❓', color: '#e74c3c', bg: '#FEF2F0' };
      default:
        return { label: 'Exam', icon: '📚', color: '#3498db', bg: '#E8F4FD' };
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'published') {
      return <span className="status-badge published"><FaCheckCircle /> Published</span>;
    }
    if (status === 'archived') {
      return <span className="status-badge archived"><FaClock /> Archived</span>;
    }
    return <span className="status-badge draft">📝 Draft</span>;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading exam details...</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="error-container">
        <div className="error-icon">❌</div>
        <h2>Exam Not Found</h2>
        <p>The exam you're looking for doesn't exist or has been deleted.</p>
        <button className="btn-back" onClick={handleBack}>
          <FaArrowLeft /> Back to Exams
        </button>
      </div>
    );
  }

  const examType = getExamTypeLabel(exam.type);

  return (
    <div className="exam-view-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
          <button className="btn-back" onClick={handleBack}>
            <FaArrowLeft /> {!isMobile && 'Back to Exams'}
          </button>
        </div>
        <div className="header-title">
          <div className="exam-type-icon" style={{ background: examType.color }}>
            {examType.icon}
          </div>
          <div className="title-info">
            <h1>{exam.title}</h1>
            <div className="exam-meta">
              <span className="exam-type-badge" style={{ background: examType.color, color: 'white' }}>
                {examType.icon} {examType.label}
              </span>
              {getStatusBadge(exam.status)}
            </div>
          </div>
        </div>
        <div className="action-buttons">
          <button className="btn-edit" onClick={() => navigate(`/dashboard/teacher/exam/edit/${exam.id}`, { state: { from: 'view' } })}>
            <FaEdit /> {!isMobile && 'Edit'}
          </button>
          {exam.status === 'published' ? (
            <button className="btn-archive" onClick={handleArchive}>
              <FaClock /> {!isMobile && 'Archive'}
            </button>
          ) : exam.status === 'draft' && (
            <button className="btn-publish" onClick={handlePublish}>
              <FaCheckCircle /> {!isMobile && 'Publish'}
            </button>
          )}
          <button className="btn-preview" onClick={handlePreviewExam} style={{ background: '#8e44ad' }}>
            <FaPlay /> {!isMobile && 'Preview'}
          </button>
          <button className="btn-delete" onClick={handleDelete}>
            <FaTrash /> {!isMobile && 'Delete'}
          </button>
        </div>
      </div>

      {/* Exam Type Description Banner */}
      <div className="exam-type-banner" style={{ background: examType.bg, borderLeftColor: examType.color }}>
        <span className="banner-icon">{examType.icon}</span>
        <div className="banner-content">
          <strong>{examType.label}</strong>
          <span> - {exam.type === 'past' ? 'National Ethiopian Entrance Exam Paper' :
            exam.type === 'model' ? 'Practice exam from preparatory schools' :
              exam.type === 'mock' ? 'Full-length simulation exam' : 'Chapter/Unit quiz'}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>
          <FaInfoCircle /> {!isMobile && 'Information'}
        </button>
        <button className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`} onClick={() => setActiveTab('questions')}>
          <FaQuestionCircle /> {!isMobile ? `Questions (${exam.questions?.length || 0})` : `Q (${exam.questions?.length || 0})`}
        </button>
        <button className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
          <FaChartLine /> {!isMobile && 'Statistics'}
        </button>
      </div>

      {/* Exam Information Tab */}
      {activeTab === 'info' && (
        <div className="exam-details">
          <div className="detail-card">
            <h3><FaBook /> Exam Information</h3>
            <div className="details-grid">
              <div className="detail-row">
                <strong>Subject:</strong>
                <span>{exam.subject?.name || exam.subject}</span>
              </div>
              <div className="detail-row">
                <strong>Department:</strong>
                <span>{exam.department}</span>
              </div>
              <div className="detail-row">
                <strong>Grade Level:</strong>
                <span>Grade {exam.gradeLevel || 12}</span>
              </div>
              <div className="detail-row">
                <strong><FaClock /> Duration:</strong>
                <span>{exam.duration} minutes</span>
              </div>
              <div className="detail-row">
                <strong><FaStar /> Total Marks:</strong>
                <span>{exam.totalMarks}</span>
              </div>
              <div className="detail-row">
                <strong><FaCheckCircle /> Passing Marks:</strong>
                <span>{exam.passingMarks || exam.totalMarks / 2}</span>
              </div>
              {exam.year && (
                <div className="detail-row">
                  <strong><FaCalendarAlt /> Year:</strong>
                  <span>{exam.year}</span>
                </div>
              )}
              {exam.schoolName && (
                <div className="detail-row">
                  <strong><FaSchool /> School:</strong>
                  <span>{exam.schoolName}</span>
                </div>
              )}
              {exam.unit && exam.unit !== 'General' && (
                <div className="detail-row">
                  <strong>Unit:</strong>
                  <span>{exam.unit}</span>
                </div>
              )}
              <div className="detail-row">
                <strong>Created:</strong>
                <span>{new Date(exam.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            {exam.description && (
              <div className="description-section">
                <strong>📖 Description:</strong>
                <p>{exam.description}</p>
              </div>
            )}
            {exam.instructions && (
              <div className="instructions-section">
                <strong>📋 Instructions for Students:</strong>
                <p>{exam.instructions}</p>
              </div>
            )}
          </div>

          {exam.fileUrl && (
            <div className="detail-card">
              <h3><FaDownload /> Exam File</h3>
              <div className="file-info">
                <FaFileAlt className="file-icon" />
                <div className="file-details">
                  <span>{exam.fileUrl.split('/').pop()}</span>
                  <small>Exam file attached</small>
                </div>
                <a href={`${API_URL.replace('/api', '')}${exam.fileUrl}`} download className="download-link">
                  <FaDownload /> Download
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div className="questions-container">
          {exam.questions?.length === 0 ? (
            <div className="empty-questions">
              <FaQuestionCircle className="empty-icon" />
              <h4>No Questions Added</h4>
              <p>This exam doesn't have any questions yet.</p>
              <button className="btn-edit" onClick={() => navigate(`/dashboard/teacher/exam/edit/${exam.id}`)}>
                <FaEdit /> Add Questions
              </button>
            </div>
          ) : (
            <div className="questions-list">
              {exam.questions?.map((q, index) => {
                const isExpanded = expandedQuestions[index] !== false;
                return (
                  <div key={q.id} className="question-card">
                    <div className="question-header" onClick={() => toggleQuestionExpand(index)}>
                      <div className="question-number">
                        <span className="num-badge">{index + 1}</span>
                        <span className="question-marks">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                      </div>
                      <div className="question-type-info">
                        <span className={`question-type-badge ${q.questionType}`}>
                          {q.questionType === 'multipleChoice' && 'Multiple Choice'}
                          {q.questionType === 'trueFalse' && 'True/False'}
                          {q.questionType === 'fillBlank' && 'Fill in Blank'}
                          {q.questionType === 'workOut' && 'Work Out'}
                        </span>
                        {isMobile && (
                          <button className="expand-btn">
                            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <>
                        <p className="question-text">{q.questionText}</p>

                        {q.options && q.options.length > 0 && (
                          <div className="options-list">
                            <strong>Options:</strong>
                            <div className="options-grid">
                              {q.options.map((opt, optIndex) => (
                                <div key={optIndex} className={`option-item ${opt === q.correctAnswer ? 'correct' : ''}`}>
                                  <span className="option-letter">{String.fromCharCode(65 + optIndex)}.</span>
                                  <span className="option-text">{opt}</span>
                                  {opt === q.correctAnswer && <span className="correct-badge">✓ Correct</span>}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {q.questionType === 'trueFalse' && (
                          <div className="true-false-answer">
                            <strong>Correct Answer:</strong>
                            <span className="correct-value">{q.correctAnswer === 'true' ? '✓ True' : '✗ False'}</span>
                          </div>
                        )}

                        {q.questionType === 'fillBlank' && (
                          <div className="blank-answer">
                            <strong>Correct Answer:</strong>
                            <span className="correct-value">{q.correctAnswer}</span>
                          </div>
                        )}

                        {q.questionType === 'workOut' && (
                          <div className="workout-answer">
                            <strong>📝 Sample Answer / Rubric:</strong>
                            <p>{q.correctAnswer}</p>
                          </div>
                        )}

                        {q.explanation && (
                          <div className="explanation-section">
                            <strong>💡 Explanation:</strong>
                            <p>{q.explanation}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'stats' && (
        <div className="stats-container">
          <div className="stats-card">
            <h3><FaChartLine /> Exam Statistics</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-icon"><FaUsers /></div>
                <div className="stat-info">
                  <span className="stat-value">{exam.attempts?.total || 0}</span>
                  <span className="stat-label">Total Attempts</span>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon" style={{ background: '#27ae60' }}><FaCheckCircle /></div>
                <div className="stat-info">
                  <span className="stat-value">{exam.attempts?.passed || 0}</span>
                  <span className="stat-label">Passed</span>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon" style={{ background: '#e74c3c' }}><FaTimesCircle /></div>
                <div className="stat-info">
                  <span className="stat-value">{exam.attempts?.failed || 0}</span>
                  <span className="stat-label">Failed</span>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon"><FaStar /></div>
                <div className="stat-info">
                  <span className="stat-value">{exam.attempts?.averageScore || 0}%</span>
                  <span className="stat-label">Average Score</span>
                </div>
              </div>
            </div>
            {exam.attempts?.passRate !== undefined && (
              <div className="pass-rate">
                <div className="pass-rate-label">Pass Rate</div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${exam.attempts.passRate}%`, background: examType.color }}></div>
                </div>
                <div className="pass-rate-value">{exam.attempts.passRate}%</div>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .exam-view-page {
          min-height: 100vh;
          background: #f5f7fa;
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
        }
        
        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 60vh;
          text-align: center;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #e2e8f0;
          border-top-color: #27ae60;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }
        
        .error-icon {
          font-size: 60px;
          margin-bottom: 20px;
        }
        
        .page-header {
          background: white;
          border-radius: 20px;
          padding: 20px 24px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .header-left {
          display: flex;
          align-items: center;
        }
        
        .btn-back {
          background: #64748b;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }
        
        .btn-back:hover {
          background: #475569;
          transform: translateY(-1px);
        }
        
        .header-title {
          display: flex;
          align-items: center;
          gap: 16px;
          flex: 1;
        }
        
        .exam-type-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          color: white;
          flex-shrink: 0;
        }
        
        .title-info {
          flex: 1;
        }
        
        .header-title h1 {
          margin: 0 0 6px 0;
          font-size: 1.4rem;
          color: #1e293b;
        }
        
        .exam-meta {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .exam-type-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
        }
        
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
        }
        
        .status-badge.published { background: #d4edda; color: #155724; }
        .status-badge.draft { background: #f1f5f9; color: #64748b; }
        .status-badge.archived { background: #fff3cd; color: #856404; }
        
        .action-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .btn-edit, .btn-publish, .btn-archive, .btn-preview, .btn-delete {
          padding: 8px 16px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
          color: white;
        }
        
        .btn-edit { background: #f39c12; }
        .btn-publish { background: #27ae60; }
        .btn-archive { background: #9b59b6; }
        .btn-preview { background: #8e44ad; }
        .btn-delete { background: #e74c3c; }
        
        .btn-edit:hover, .btn-publish:hover, .btn-archive:hover, 
        .btn-preview:hover, .btn-delete:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        .exam-type-banner {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 20px;
          border-radius: 12px;
          margin-bottom: 20px;
          border-left: 4px solid;
        }
        
        .banner-icon {
          font-size: 24px;
        }
        
        .banner-content strong {
          font-size: 14px;
        }
        
        .tabs-container {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          background: white;
          padding: 6px;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .tab-btn {
          flex: 1;
          padding: 12px 20px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #64748b;
          border-radius: 12px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .tab-btn:hover {
          background: #f1f5f9;
          color: #27ae60;
        }
        
        .tab-btn.active {
          background: #27ae60;
          color: white;
        }
        
        .exam-details {
          display: grid;
          gap: 24px;
        }
        
        .detail-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .detail-card h3 {
          margin: 0 0 20px 0;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #1e293b;
          font-size: 18px;
        }
        
        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 12px;
        }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: #f8fafc;
          border-radius: 12px;
        }
        
        .detail-row strong {
          color: #64748b;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .detail-row span {
          font-weight: 500;
          color: #1e293b;
        }
        
        .description-section, .instructions-section {
          margin-top: 20px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 12px;
        }
        
        .description-section p, .instructions-section p {
          margin: 8px 0 0 0;
          line-height: 1.5;
          color: #475569;
        }
        
        .file-info {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: #e8f8f5;
          border-radius: 12px;
          flex-wrap: wrap;
        }
        
        .file-icon {
          font-size: 32px;
          color: #27ae60;
        }
        
        .file-details {
          flex: 1;
        }
        
        .file-details span {
          display: block;
          font-weight: 500;
          color: #1e293b;
        }
        
        .file-details small {
          font-size: 11px;
          color: #64748b;
        }
        
        .download-link {
          background: #3498db;
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }
        
        .download-link:hover {
          background: #2980b9;
          transform: translateY(-1px);
        }
        
        .questions-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .question-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-left: 4px solid #27ae60;
          transition: all 0.2s;
        }
        
        .question-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .question-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          cursor: pointer;
          flex-wrap: wrap;
          gap: 10px;
        }
        
        .question-number {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .num-badge {
          background: #27ae60;
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
        }
        
        .question-marks {
          font-size: 12px;
          color: #64748b;
        }
        
        .question-type-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .question-type-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 500;
        }
        
        .question-type-badge.multipleChoice { background: #e3f2fd; color: #1976d2; }
        .question-type-badge.trueFalse { background: #e8f5e9; color: #2ecc71; }
        .question-type-badge.fillBlank { background: #fff3e0; color: #f39c12; }
        .question-type-badge.workOut { background: #fce4ec; color: #e74c3c; }
        
        .expand-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 4px 8px;
        }
        
        .question-text {
          font-size: 15px;
          line-height: 1.5;
          margin: 12px 0;
          color: #1e293b;
        }
        
        .options-list {
          margin: 12px 0;
          padding: 12px;
          background: #f8fafc;
          border-radius: 12px;
        }
        
        .options-list strong {
          display: block;
          margin-bottom: 8px;
          font-size: 12px;
        }
        
        .options-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .option-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 8px;
          background: white;
        }
        
        .option-item.correct {
          background: #d4edda;
          border-left: 3px solid #27ae60;
        }
        
        .option-letter {
          font-weight: bold;
          min-width: 28px;
          color: #27ae60;
        }
        
        .option-text {
          flex: 1;
        }
        
        .correct-badge {
          font-size: 11px;
          color: #27ae60;
        }
        
        .true-false-answer, .blank-answer, .workout-answer, .explanation-section {
          margin-top: 12px;
          padding: 12px;
          border-radius: 10px;
        }
        
        .true-false-answer { background: #e8f8f5; }
        .blank-answer { background: #fff3e0; }
        .workout-answer { background: #fce4ec; }
        .explanation-section { background: #e8f4fd; }
        
        .correct-value {
          font-weight: bold;
          color: #27ae60;
          margin-left: 8px;
        }
        
        .stats-container {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .stats-card h3 {
          margin: 0 0 20px 0;
          font-size: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .stat-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 16px;
        }
        
        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #27ae60;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 20px;
        }
        
        .stat-info {
          display: flex;
          flex-direction: column;
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #1e293b;
        }
        
        .stat-label {
          font-size: 12px;
          color: #64748b;
        }
        
        .pass-rate {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
        }
        
        .pass-rate-label {
          font-size: 13px;
          margin-bottom: 8px;
          color: #475569;
        }
        
        .progress-bar {
          background: #e2e8f0;
          border-radius: 10px;
          height: 8px;
          overflow: hidden;
        }
        
        .progress-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 0.3s;
        }
        
        .pass-rate-value {
          text-align: right;
          font-size: 12px;
          margin-top: 6px;
          color: #64748b;
        }
        
        .empty-questions {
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
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .exam-view-page { padding: 12px; }
          
          .page-header { 
            flex-direction: column; 
            align-items: stretch;
            padding: 16px;
          }
          
          .header-left { justify-content: space-between; }
          
          .header-title { 
            flex-direction: column; 
            align-items: flex-start;
            text-align: center;
          }
          
          .exam-type-icon { 
            width: 48px; 
            height: 48px; 
            font-size: 24px;
            margin: 0 auto;
          }
          
          .header-title h1 { font-size: 1.2rem; text-align: center; }
          .exam-meta { justify-content: center; }
          
          .action-buttons { 
            justify-content: center;
            width: 100%;
          }
          
          .action-buttons button { 
            padding: 6px 12px; 
            font-size: 12px;
          }
          
          .exam-type-banner { padding: 10px 16px; }
          .banner-icon { font-size: 20px; }
          
          .tabs-container { 
            flex-wrap: wrap;
          }
          
          .tab-btn { 
            padding: 10px 16px; 
            font-size: 12px;
          }
          
          .details-grid { 
            grid-template-columns: 1fr; 
          }
          
          .detail-row { 
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
            text-align: left;
          }
          
          .stats-grid { 
            grid-template-columns: 1fr; 
          }
          
          .question-header { 
            flex-direction: column;
            align-items: stretch;
          }
          
          .question-number { 
            justify-content: space-between;
          }
          
          .question-type-info { 
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default ExamViewPage;