// eeep-frontend/src/pages/student/components/StudentRecentExams.js
// COMPLETE CAMELCASE VERSION

import React from 'react';
import { FaClock, FaCheckCircle, FaHourglassHalf, FaPlay, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const StudentRecentExams = ({ exams, department, showAll = false, primaryColor }) => {
  const navigate = useNavigate();

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FaCheckCircle className="status-icon completed" style={{ color: primaryColor }} />;
      case 'inProgress':
      case 'in_progress':
        return <FaHourglassHalf className="status-icon in-progress" style={{ color: '#f39c12' }} />;
      default:
        return <FaClock className="status-icon pending" style={{ color: '#999' }} />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'inProgress':
      case 'in_progress': return 'In Progress';
      default: return 'Not Started';
    }
  };

  const handleStartExam = (examId) => {
    navigate(`/dashboard/student/exam/${examId}`);
  };

  const handleReviewExam = (examId) => {
    navigate(`/dashboard/student/exam/result/${examId}`);
  };

  if (!exams || exams.length === 0) {
    return (
      <div className="recent-exams">
        <h3>Recent Exams</h3>
        <div className="empty-state">
          <p>No exams available yet.</p>
        </div>
      </div>
    );
  }

  const displayExams = showAll ? exams : exams.slice(0, 5);

  return (
    <div className="recent-exams">
      <div className="section-header">
        <h3>Recent Exams</h3>
        {!showAll && exams.length > 5 && (
          <button className="view-all" onClick={() => navigate('/dashboard/student/exams')} style={{ color: primaryColor }}>
            View All
          </button>
        )}
      </div>
      <div className="exams-list">
        {displayExams.map((exam) => (
          <div key={exam.id} className="exam-item">
            <div className="exam-info">
              <h4>{exam.title}</h4>
              <p>{exam.subject} • {exam.duration} min • {exam.totalMarks} marks</p>
              <div className="exam-status">
                {getStatusIcon(exam.studentStatus)}
                <span>{getStatusText(exam.studentStatus)}</span>
                {exam.score && <span className="score">Score: {exam.score}/{exam.totalMarks}</span>}
              </div>
            </div>
            <div className="exam-action">
              {exam.studentStatus === 'completed' ? (
                <button className="btn-review" onClick={() => handleReviewExam(exam.id)} style={{ background: primaryColor }}>
                  <FaEye /> Review
                </button>
              ) : exam.studentStatus === 'inProgress' || exam.studentStatus === 'in_progress' ? (
                <button className="btn-resume" onClick={() => handleStartExam(exam.id)} style={{ background: primaryColor }}>
                  <FaPlay /> Resume
                </button>
              ) : (
                <button className="btn-start" onClick={() => handleStartExam(exam.id)} style={{ background: primaryColor }}>
                  <FaPlay /> Start
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .recent-exams {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .section-header h3 { margin: 0; }
        .view-all { background: none; border: none; cursor: pointer; font-size: 13px; }
        
        .exams-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .exam-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          border: 1px solid #f0f0f0;
          border-radius: 8px;
          transition: all 0.2s;
        }
        
        .exam-item:hover {
          background: #f8f9fa;
          border-color: #ddd;
        }
        
        .exam-info h4 {
          margin: 0 0 5px 0;
          font-size: 15px;
        }
        
        .exam-info p {
          margin: 0 0 8px 0;
          font-size: 12px;
          color: #666;
        }
        
        .exam-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }
        
        .score { color: #27ae60; font-weight: 500; }
        
        .btn-start, .btn-resume, .btn-review {
          border: none;
          padding: 6px 16px;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        
        .empty-state {
          text-align: center;
          padding: 40px;
          color: #999;
        }
      `}</style>
    </div>
  );
};

export default StudentRecentExams;