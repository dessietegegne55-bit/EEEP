// eeep-frontend/src/pages/school/components/ModelExamsTab.js
// COMPLETE - Shows SendExamFileModal when clicking upload

import React, { useState } from 'react';
import {
  FaUpload, FaEye, FaCheckCircle, FaTimesCircle, FaClock,
  FaFilePdf, FaFileWord, FaFilePowerpoint, FaPlus, FaTrash,
  FaSpinner, FaDownload
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import SendExamFileModal from './SendExamFileModal';

const ModelExamsTab = ({ exams = [], onRefresh, schoolData, subjects = [], teachers = [] }) => {
  const [selectedExam, setSelectedExam] = useState(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge success"><FaCheckCircle /> Approved</span>;
      case 'rejected':
        return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'pending':
        return <span className="badge warning"><FaClock /> Pending Review</span>;
      default:
        return <span className="badge info"><FaClock /> Submitted</span>;
    }
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <FaFilePdf />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FaFilePdf className="file-icon pdf" />;
    if (ext === 'doc' || ext === 'docx') return <FaFileWord className="file-icon word" />;
    if (ext === 'ppt' || ext === 'pptx') return <FaFilePowerpoint className="file-icon ppt" />;
    return <FaFilePdf />;
  };

  const handleViewFile = (fileUrl) => {
    if (fileUrl) {
      window.open(`${API_URL.replace('/api', '')}/${fileUrl}`, '_blank');
    } else {
      toast.error('No file available');
    }
  };

  const handleDownload = (fileUrl, fileName) => {
    if (fileUrl) {
      window.open(`${API_URL.replace('/api', '')}/${fileUrl}`, '_blank');
      toast.success(`Downloading: ${fileName || 'file'}`);
    } else {
      toast.error('No file available');
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    if (onRefresh) await onRefresh();
    setLoading(false);
  };

  // Stats calculation
  const validExams = exams && Array.isArray(exams) ? exams.filter(e => e && typeof e === 'object') : [];
  const stats = {
    total: validExams.length,
    approved: validExams.filter(e => e.status === 'approved').length,
    pending: validExams.filter(e => e.status === 'pending').length,
    rejected: validExams.filter(e => e.status === 'rejected').length
  };

  return (
    <div className="model-exams-tab">
      {/* SendExamFileModal */}
      {showSendModal && (
        <SendExamFileModal
          onClose={() => setShowSendModal(false)}
          onSend={(newExam) => {
            setShowSendModal(false);
            if (onRefresh) onRefresh();
            toast.success('Exam sent successfully!');
          }}
          subjects={subjects}
          schoolId={schoolData?.id}
        />
      )}

      <div className="tab-header">
        <h2>📋 Model Exams Management</h2>
        <div className="stats-cards">
          <div className="stat-card total">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Sent</span>
          </div>
          <div className="stat-card approved">
            <span className="stat-value">{stats.approved}</span>
            <span className="stat-label">Approved</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card rejected">
            <span className="stat-value">{stats.rejected}</span>
            <span className="stat-label">Rejected</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="upload-btn" onClick={() => setShowSendModal(true)}>
            <FaPlus /> Send Model Exam
          </button>
          <button className="refresh-btn" onClick={handleRefresh} disabled={loading}>
            {loading ? <FaSpinner className="spinning" /> : '🔄'} Refresh
          </button>
        </div>
      </div>

      <div className="info-banner">
        <div className="info-icon">📚</div>
        <div className="info-content">
          <h4>Send Model Exams to Teachers</h4>
          <p>Upload model exam files (PDF, DOC, DOCX, PPT, PPTX). The exam will be sent to the subject teacher for review and publication.</p>
          <div className="format-example">
            <strong>Note:</strong> Make sure to select the correct subject. The teacher will review and publish the exam for students.
          </div>
        </div>
      </div>

      <div className="exams-grid">
        {validExams.length === 0 ? (
          <div className="no-data-card">
            <div className="no-data-icon">📖</div>
            <h3>No Model Exams Sent Yet</h3>
            <p>Click "Send Model Exam" to upload and send exams to teachers.</p>
            <button className="upload-btn-primary" onClick={() => setShowSendModal(true)}>
              <FaUpload /> Send Model Exam
            </button>
          </div>
        ) : (
          validExams.map((exam) => (
            <div key={exam.id} className="exam-card">
              <div className="exam-header">
                <div className="exam-icon">
                  {getFileIcon(exam.originalFileName || exam.fileName)}
                </div>
                <div className="exam-info">
                  <h3>{exam.title || 'Untitled Exam'}</h3>
                  <div className="exam-meta">
                    <span className="meta-subject">📖 {exam.subject || exam.subjectName || 'No Subject'}</span>
                    <span className="meta-teacher">👨‍🏫 {exam.teacherName || 'No Teacher'}</span>
                    <span className="meta-year">📅 {exam.year || new Date().getFullYear()}</span>
                  </div>
                </div>
                {getStatusBadge(exam.status)}
              </div>

              <div className="exam-body">
                {exam.description && (
                  <p className="exam-description">{exam.description}</p>
                )}
                <div className="exam-details">
                  <div className="detail-item">
                    <span className="detail-label">Sent Date:</span>
                    <span>{exam.createdAt ? new Date(exam.createdAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">File Size:</span>
                    <span>{exam.fileSize ? (exam.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'N/A'}</span>
                  </div>
                </div>
                {exam.feedback && (
                  <div className="exam-feedback">
                    <strong>Teacher Feedback:</strong>
                    <p>{exam.feedback}</p>
                  </div>
                )}
              </div>

              <div className="exam-footer">
                <button className="action-btn view" onClick={() => handleViewFile(exam.fileUrl)}>
                  <FaEye /> View
                </button>
                <button className="action-btn download" onClick={() => handleDownload(exam.fileUrl, exam.originalFileName)}>
                  <FaDownload /> Download
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Exam Details Modal */}
      {selectedExam && (
        <div className="modal-overlay" onClick={() => setSelectedExam(null)}>
          <div className="modal-content exam-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedExam.title}</h2>
              <button className="close-btn" onClick={() => setSelectedExam(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <label>Status:</label>
                {getStatusBadge(selectedExam.status)}
              </div>
              <div className="detail-section">
                <label>Description:</label>
                <p>{selectedExam.description || 'No description'}</p>
              </div>
              <div className="detail-section">
                <label>Subject:</label>
                <p>{selectedExam.subject || selectedExam.subjectName}</p>
              </div>
              <div className="detail-section">
                <label>Teacher:</label>
                <p>{selectedExam.teacherName || 'Not assigned'}</p>
              </div>
              <div className="detail-section">
                <label>Year:</label>
                <p>{selectedExam.year || new Date().getFullYear()}</p>
              </div>
              {selectedExam.feedback && (
                <div className="detail-section feedback">
                  <label>Teacher Feedback:</label>
                  <p className="feedback-text">{selectedExam.feedback}</p>
                </div>
              )}
              {selectedExam.fileUrl && (
                <div className="detail-section">
                  <label>File:</label>
                  <a href={`${API_URL.replace('/api', '')}/${selectedExam.fileUrl}`} target="_blank" rel="noopener noreferrer" className="download-link">
                    Download Exam File
                  </a>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-close" onClick={() => setSelectedExam(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .model-exams-tab {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
          background: #f8fafc;
          min-height: 100vh;
        }
        
        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        
        .tab-header h2 {
          margin: 0;
          color: #1e293b;
          font-size: 1.5rem;
        }
        
        .stats-cards {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .stat-card {
          background: white;
          padding: 10px 20px;
          border-radius: 12px;
          text-align: center;
          min-width: 80px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .stat-card.total { border-left: 3px solid #3498db; }
        .stat-card.approved { border-left: 3px solid #27ae60; }
        .stat-card.pending { border-left: 3px solid #f39c12; }
        .stat-card.rejected { border-left: 3px solid #e74c3c; }
        
        .stat-value {
          display: block;
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
        }
        
        .stat-label {
          font-size: 11px;
          color: #64748b;
        }
        
        .header-actions {
          display: flex;
          gap: 10px;
        }
        
        .upload-btn {
          background: #27ae60;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .upload-btn:hover {
          transform: translateY(-2px);
          background: #1e8449;
        }
        
        .refresh-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .refresh-btn:hover {
          transform: translateY(-2px);
          background: #2980b9;
        }
        
        .info-banner {
          background: linear-gradient(135deg, #e8f8f5 0%, #d4f5e6 100%);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 24px;
          display: flex;
          gap: 20px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        
        .info-icon {
          font-size: 48px;
        }
        
        .info-content {
          flex: 1;
        }
        
        .info-content h4 {
          margin: 0 0 8px 0;
          color: #1e293b;
        }
        
        .info-content p {
          margin: 0 0 12px 0;
          color: #475569;
        }
        
        .format-example {
          background: white;
          padding: 10px 15px;
          border-radius: 10px;
          font-size: 13px;
          color: #64748b;
        }
        
        .exams-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 20px;
        }
        
        .exam-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          overflow: hidden;
          transition: all 0.3s;
        }
        
        .exam-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }
        
        .exam-header {
          padding: 18px 20px;
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          flex-wrap: wrap;
        }
        
        .exam-icon {
          font-size: 36px;
          color: #27ae60;
        }
        
        .exam-info {
          flex: 1;
        }
        
        .exam-info h3 {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: #1e293b;
        }
        
        .exam-meta {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .meta-subject, .meta-teacher, .meta-year {
          font-size: 11px;
          padding: 3px 10px;
          border-radius: 20px;
          background: #f1f5f9;
          color: #475569;
        }
        
        .exam-body {
          padding: 16px 20px;
        }
        
        .exam-description {
          font-size: 13px;
          color: #475569;
          margin: 0 0 12px 0;
          line-height: 1.5;
        }
        
        .exam-details {
          margin-top: 12px;
        }
        
        .detail-item {
          font-size: 12px;
          color: #64748b;
          margin-bottom: 6px;
        }
        
        .detail-label {
          font-weight: 600;
          margin-right: 8px;
        }
        
        .exam-feedback {
          margin-top: 12px;
          padding: 10px;
          background: #fef9e7;
          border-radius: 8px;
          font-size: 12px;
        }
        
        .exam-feedback strong {
          color: #f39c12;
        }
        
        .exam-feedback p {
          margin: 5px 0 0 0;
          color: #475569;
        }
        
        .exam-footer {
          padding: 14px 20px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          gap: 10px;
          background: #f8fafc;
        }
        
        .action-btn {
          padding: 7px 14px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;
          color: white;
        }
        
        .action-btn.view { background: #3498db; }
        .action-btn.download { background: #27ae60; }
        
        .action-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          flex-shrink: 0;
        }
        
        .badge.success { background: #d4edda; color: #155724; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        
        .no-data-card {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 20px;
        }
        
        .no-data-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .upload-btn-primary {
          background: #27ae60;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-weight: 600;
          margin-top: 16px;
        }
        
        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
        }
        
        .modal-content {
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow: auto;
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .modal-header h2 {
          margin: 0;
          font-size: 1.3rem;
        }
        
        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #94a3b8;
        }
        
        .modal-body {
          padding: 20px;
        }
        
        .detail-section {
          margin-bottom: 16px;
        }
        
        .detail-section label {
          display: block;
          font-weight: 600;
          font-size: 12px;
          color: #64748b;
          margin-bottom: 4px;
        }
        
        .detail-section p {
          margin: 0;
          font-size: 14px;
          color: #1e293b;
        }
        
        .detail-section.feedback {
          background: #fef9e7;
          padding: 12px;
          border-radius: 10px;
        }
        
        .download-link {
          display: inline-block;
          background: #27ae60;
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 13px;
        }
        
        .modal-footer {
          padding: 16px 20px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: flex-end;
        }
        
        .btn-close {
          padding: 8px 20px;
          background: #e2e8f0;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .model-exams-tab { padding: 12px; }
          .stats-cards { width: 100%; justify-content: space-between; }
          .header-actions { width: 100%; }
          .upload-btn, .refresh-btn { flex: 1; justify-content: center; }
          .exams-grid { grid-template-columns: 1fr; }
          .info-banner { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default ModelExamsTab;