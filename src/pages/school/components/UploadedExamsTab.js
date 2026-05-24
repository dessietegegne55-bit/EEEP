// eeep-frontend/src/pages/school/components/UploadedExamsTab.js
// COMPLETE - Supports both local and Vercel

import React, { useState } from 'react';
import {
  FaEye, FaEdit, FaTrash, FaDownload, FaSearch, FaFilter,
  FaFilePdf, FaFileWord, FaFilePowerpoint, FaSpinner,
  FaCheckCircle, FaClock, FaTimesCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const UploadedExamsTab = ({ exams, onRefresh, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState({});
  const [selectedExam, setSelectedExam] = useState(null);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'sent':
      case 'completed':
      case 'approved':
        return <span className="badge success"><FaCheckCircle /> Sent to Teacher</span>;
      case 'pending':
        return <span className="badge pending"><FaClock /> Pending</span>;
      case 'rejected':
        return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'viewed':
        return <span className="badge info"><FaEye /> Viewed</span>;
      default:
        return <span className="badge info">{status || 'Sent'}</span>;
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
    window.open(`${API_URL.replace('/api', '')}/${fileUrl}`, '_blank');
  };

  const handleDelete = async (exam) => {
    if (window.confirm(`Are you sure you want to delete "${exam.title}"? This action cannot be undone.`)) {
      setLoading(prev => ({ ...prev, [exam.id]: true }));
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/school/exam-file/${exam.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          toast.success('Exam file deleted successfully');
          onRefresh();
        } else {
          toast.error(data.error?.message || 'Failed to delete');
        }
      } catch (error) {
        toast.error('Error deleting exam: ' + error.message);
      } finally {
        setLoading(prev => ({ ...prev, [exam.id]: false }));
      }
    }
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = searchTerm === '' ||
      exam.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.subjectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.teacherName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || exam.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: exams.length,
    sent: exams.filter(e => e.status === 'sent' || e.status === 'approved').length,
    pending: exams.filter(e => e.status === 'pending').length,
    viewed: exams.filter(e => e.status === 'viewed').length
  };

  return (
    <div className="uploaded-exams-tab">
      <div className="tab-header">
        <h2>📁 Uploaded Exam Files</h2>
        <div className="stats-summary">
          <span className="stat total">📊 Total: {stats.total}</span>
          <span className="stat sent">✅ Sent: {stats.sent}</span>
          <span className="stat pending">⏳ Pending: {stats.pending}</span>
          <span className="stat viewed">👁️ Viewed: {stats.viewed}</span>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by exam title, subject or teacher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="sent">Sent to Teacher</option>
            <option value="pending">Pending</option>
            <option value="viewed">Viewed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {exams.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No Exam Files Uploaded Yet</h3>
          <p>Click "Send File" to upload and send exam files to teachers.</p>
        </div>
      ) : (
        <div className="exams-grid">
          {filteredExams.map(exam => (
            <div key={exam.id} className="exam-card">
              <div className="exam-header">
                <div className="exam-icon">{getFileIcon(exam.fileName)}</div>
                <div className="exam-title-section">
                  <h3>{exam.title}</h3>
                  <p className="exam-subject">{exam.subjectName}</p>
                </div>
                {getStatusBadge(exam.status)}
              </div>

              <div className="exam-body">
                <div className="exam-meta">
                  <div className="meta-item">
                    <label>Teacher:</label>
                    <span>{exam.teacherName || 'Not assigned'}</span>
                  </div>
                  <div className="meta-item">
                    <label>Year:</label>
                    <span>{exam.year}</span>
                  </div>
                  <div className="meta-item">
                    <label>Sent Date:</label>
                    <span>{new Date(exam.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {exam.description && (
                  <p className="exam-description">{exam.description}</p>
                )}

                {exam.teacherFeedback && (
                  <div className="teacher-feedback">
                    <strong>Teacher Feedback:</strong>
                    <p>{exam.teacherFeedback}</p>
                  </div>
                )}
              </div>

              <div className="exam-footer">
                <button className="action-btn view" onClick={() => handleViewFile(exam.fileUrl)}>
                  <FaEye /> View File
                </button>
                <button className="action-btn download" onClick={() => window.open(`${API_URL.replace('/api', '')}/${exam.fileUrl}`, '_blank')}>
                  <FaDownload /> Download
                </button>
                <button className="action-btn edit" onClick={() => onEdit && onEdit(exam)}>
                  <FaEdit /> Edit
                </button>
                <button
                  className="action-btn delete"
                  onClick={() => handleDelete(exam)}
                  disabled={loading[exam.id]}
                >
                  {loading[exam.id] ? <FaSpinner className="spinning" /> : <FaTrash />}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .uploaded-exams-tab {
          padding: 20px;
        }
        
        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }
        
        .tab-header h2 {
          margin: 0;
          color: #2c3e50;
        }
        
        .stats-summary {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .stat {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 13px;
        }
        
        .stat.total {
          background: #e3f2fd;
          color: #1976d2;
        }
        
        .stat.sent {
          background: #e8f5e9;
          color: #388e3c;
        }
        
        .stat.pending {
          background: #fff3e0;
          color: #f57c00;
        }
        
        .stat.viewed {
          background: #f3e5f5;
          color: #7b1fa2;
        }
        
        .filters-bar {
          display: flex;
          gap: 15px;
          margin-bottom: 25px;
          flex-wrap: wrap;
        }
        
        .search-box {
          flex: 1;
          position: relative;
        }
        
        .search-box input {
          width: 100%;
          padding: 10px 10px 10px 35px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 14px;
        }
        
        .search-icon, .filter-icon {
          position: absolute;
          left: 10px;
          top: 12px;
          color: #999;
        }
        
        .filter-group {
          position: relative;
        }
        
        .filter-group select {
          padding: 10px 30px 10px 35px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 14px;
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
          transition: transform 0.3s, box-shadow 0.3s;
        }
        
        .exam-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.12);
        }
        
        .exam-header {
          padding: 16px 20px;
          background: linear-gradient(135deg, #f8f9fa 0%, #fff 100%);
          border-bottom: 1px solid #eee;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        
        .exam-icon {
          font-size: 36px;
        }
        
        .exam-title-section {
          flex: 1;
        }
        
        .exam-title-section h3 {
          margin: 0 0 4px 0;
          font-size: 16px;
          color: #2c3e50;
        }
        
        .exam-subject {
          margin: 0;
          font-size: 12px;
          color: #7f8c8d;
        }
        
        .exam-body {
          padding: 16px 20px;
        }
        
        .exam-meta {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-bottom: 12px;
        }
        
        .meta-item {
          font-size: 12px;
        }
        
        .meta-item label {
          color: #7f8c8d;
          margin-right: 5px;
        }
        
        .meta-item span {
          color: #2c3e50;
          font-weight: 500;
        }
        
        .exam-description {
          font-size: 13px;
          color: #555;
          margin: 12px 0 0 0;
          line-height: 1.4;
        }
        
        .teacher-feedback {
          margin-top: 12px;
          padding: 10px;
          background: #fef9e7;
          border-radius: 8px;
          font-size: 12px;
        }
        
        .teacher-feedback strong {
          color: #f39c12;
        }
        
        .teacher-feedback p {
          margin: 5px 0 0 0;
          color: #555;
        }
        
        .exam-footer {
          padding: 12px 20px;
          border-top: 1px solid #eee;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          background: #f8f9fa;
        }
        
        .action-btn {
          padding: 6px 12px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          transition: all 0.3s;
        }
        
        .action-btn.view {
          background: #3498db;
          color: white;
        }
        
        .action-btn.view:hover {
          background: #2980b9;
        }
        
        .action-btn.download {
          background: #27ae60;
          color: white;
        }
        
        .action-btn.download:hover {
          background: #1e8449;
        }
        
        .action-btn.edit {
          background: #f39c12;
          color: white;
        }
        
        .action-btn.edit:hover {
          background: #e67e22;
        }
        
        .action-btn.delete {
          background: #e74c3c;
          color: white;
        }
        
        .action-btn.delete:hover:not(:disabled) {
          background: #c0392b;
        }
        
        .action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          white-space: nowrap;
        }
        
        .badge.success {
          background: #d4edda;
          color: #155724;
        }
        
        .badge.pending {
          background: #fff3cd;
          color: #856404;
        }
        
        .badge.error {
          background: #f8d7da;
          color: #721c24;
        }
        
        .badge.info {
          background: #d1ecf1;
          color: #0c5460;
        }
        
        .empty-state {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 16px;
        }
        
        .empty-icon {
          font-size: 60px;
          color: #ccc;
          margin-bottom: 15px;
        }
        
        .empty-state h3 {
          margin: 0 0 10px 0;
        }
        
        .empty-state p {
          color: #7f8c8d;
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .exams-grid {
            grid-template-columns: 1fr;
          }
          
          .exam-footer {
            flex-wrap: wrap;
          }
          
          .action-btn {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default UploadedExamsTab;