// eeep-frontend/src/pages/teacher/components/ReceivedExamsTab.js
// Teacher Received Exams Tab - Shows exam files sent from schools
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import {
  FaEye, FaCheckCircle, FaTimesCircle, FaClock, FaDownload,
  FaFilePdf, FaFileWord, FaSearch, FaFilter, FaTimes,
  FaSpinner, FaCheck, FaSchool, FaCalendarAlt, FaFileAlt
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ReceivedExamsTab = ({ onRefresh }) => {
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/receivedExams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExams(data.data || []);
        setFilteredExams(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching received exams:', error);
      toast.error('Failed to load received exams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    let filtered = [...exams];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(e =>
        (e.title || '').toLowerCase().includes(term) ||
        (e.school_name || '').toLowerCase().includes(term) ||
        (e.originalFileName || '').toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(e => e.status === statusFilter);
    }

    setFilteredExams(filtered);
  }, [searchTerm, statusFilter, exams]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge approved"><FaCheckCircle /> Approved</span>;
      case 'rejected':
        return <span className="badge rejected"><FaTimesCircle /> Rejected</span>;
      case 'pending':
        return <span className="badge pending"><FaClock /> Pending Review</span>;
      default:
        return <span className="badge pending">{status || 'Pending'}</span>;
    }
  };

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/review-exam/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'approved', feedback: '' })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Exam accepted successfully!');
        fetchExams();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error || 'Accept failed');
      }
    } catch (error) {
      toast.error('Error accepting exam');
    } finally {
      setProcessingId(null);
    }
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
      const link = document.createElement('a');
      link.href = `${API_URL.replace('/api', '')}/${fileUrl}`;
      link.download = fileName || 'exam-file';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Downloading: ${fileName || 'exam file'}`);
    } else {
      toast.error('No file available');
    }
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <FaFileAlt style={{ color: '#3498db', fontSize: '40px' }} />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') {
      return <FaFilePdf style={{ color: '#e74c3c', fontSize: '40px' }} />;
    } else if (ext === 'doc' || ext === 'docx') {
      return <FaFileWord style={{ color: '#2980b9', fontSize: '40px' }} />;
    }
    return <FaFileAlt style={{ color: '#3498db', fontSize: '40px' }} />;
  };

  const counts = {
    all: exams.length,
    pending: exams.filter(e => e.status === 'pending').length,
    approved: exams.filter(e => e.status === 'approved').length,
    rejected: exams.filter(e => e.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading received exams...</p>
      </div>
    );
  }

  return (
    <div className="received-exams-tab">
      {/* Header */}
      <div className="tab-header">
        <div className="header-title">
          <h2>📚 Received Exam Files</h2>
          <p>Review and manage exam files sent from schools</p>
        </div>
        <button className="refresh-btn" onClick={fetchExams}>
          <FaSpinner className={loading ? 'spinning' : ''} /> Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-row">
        <div className="stat-mini total">
          <span className="stat-mini-value">{counts.all}</span>
          <span className="stat-mini-label">Total Received</span>
        </div>
        <div className="stat-mini pending">
          <span className="stat-mini-value">{counts.pending}</span>
          <span className="stat-mini-label">Pending Review</span>
        </div>
        <div className="stat-mini approved">
          <span className="stat-mini-value">{counts.approved}</span>
          <span className="stat-mini-label">Approved</span>
        </div>
        <div className="stat-mini rejected">
          <span className="stat-mini-value">{counts.rejected}</span>
          <span className="stat-mini-label">Rejected</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by school name, exam title, file name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              <FaTimes />
            </button>
          )}
        </div>

        {isMobile && (
          <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
            <FaFilter /> Filters
          </button>
        )}

        <div className={`status-filters ${isMobile && !showFilters ? 'hidden' : ''}`}>
          <button
            className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All ({counts.all})
          </button>
          <button
            className={`filter-chip pending ${statusFilter === 'pending' ? 'active' : ''}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending ({counts.pending})
          </button>
          <button
            className={`filter-chip approved ${statusFilter === 'approved' ? 'active' : ''}`}
            onClick={() => setStatusFilter('approved')}
          >
            Approved ({counts.approved})
          </button>
          <button
            className={`filter-chip rejected ${statusFilter === 'rejected' ? 'active' : ''}`}
            onClick={() => setStatusFilter('rejected')}
          >
            Rejected ({counts.rejected})
          </button>
        </div>
      </div>

      {/* Exams List */}
      {filteredExams.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h4>No exam files received</h4>
          <p>Schools will send exam files here for you to review.</p>
          <button className="btn-refresh" onClick={fetchExams}>
            Refresh
          </button>
        </div>
      ) : (
        <div className="exams-list">
          {filteredExams.map((exam) => (
            <div key={exam.id} className={`exam-card ${exam.status || 'pending'}`}>
              <div className="exam-header">
                <div className="file-icon">
                  {getFileIcon(exam.originalFileName)}
                </div>
                <div className="exam-info">
                  <h3>{exam.title || 'Exam File'}</h3>
                  <div className="exam-meta">
                    <span><FaSchool /> {exam.school_name || 'Unknown School'}</span>
                    <span><FaCalendarAlt /> Received: {exam.createdAt ? new Date(exam.createdAt).toLocaleDateString() : 'Unknown'}</span>
                    <span><FaFileAlt /> {exam.originalFileName || 'No filename'}</span>
                  </div>
                  {exam.description && (
                    <p className="exam-description">{exam.description}</p>
                  )}
                </div>
                <div className="exam-status">
                  {getStatusBadge(exam.status)}
                </div>
              </div>

              {exam.feedback && (
                <div className="exam-feedback">
                  <strong>Feedback:</strong> {exam.feedback}
                </div>
              )}

              <div className="exam-actions">
                <button className="action-btn view" onClick={() => handleViewFile(exam.fileUrl)}>
                  <FaEye /> View
                </button>
                <button className="action-btn download" onClick={() => handleDownload(exam.fileUrl, exam.originalFileName)}>
                  <FaDownload /> Download
                </button>
                {exam.status === 'pending' && (
                  <button
                    className="action-btn approve"
                    onClick={() => handleApprove(exam.id)}
                    disabled={processingId === exam.id}
                  >
                    {processingId === exam.id ? <FaSpinner className="spinning" /> : <FaCheck />} Accept
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .received-exams-tab {
          padding: 24px;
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
        
        .header-title h2 {
          margin: 0 0 4px 0;
          color: #1e293b;
          font-size: 1.5rem;
        }
        
        .header-title p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }
        
        .refresh-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .refresh-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .stat-mini {
          background: white;
          padding: 16px;
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-left: 4px solid;
        }
        
        .stat-mini.total { border-left-color: #3498db; }
        .stat-mini.pending { border-left-color: #f39c12; }
        .stat-mini.approved { border-left-color: #27ae60; }
        .stat-mini.rejected { border-left-color: #e74c3c; }
        
        .stat-mini-value {
          display: block;
          font-size: 28px;
          font-weight: 700;
          color: #1e293b;
        }
        
        .stat-mini-label {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }
        
        .filters-bar {
          margin-bottom: 24px;
        }
        
        .search-box {
          position: relative;
          margin-bottom: 12px;
        }
        
        .search-box input {
          width: 100%;
          padding: 12px 40px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          background: white;
        }
        
        .search-box input:focus {
          outline: none;
          border-color: #27ae60;
        }
        
        .search-icon {
          position: absolute;
          left: 14px;
          top: 14px;
          color: #94a3b8;
        }
        
        .clear-search {
          position: absolute;
          right: 14px;
          top: 12px;
          background: none;
          border: none;
          cursor: pointer;
          color: #94a3b8;
        }
        
        .filter-toggle {
          width: 100%;
          background: white;
          border: 1px solid #e2e8f0;
          padding: 10px;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        
        .status-filters {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .status-filters.hidden {
          display: none;
        }
        
        .filter-chip {
          padding: 8px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 30px;
          background: white;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.2s;
        }
        
        .filter-chip:hover {
          transform: translateY(-1px);
        }
        
        .filter-chip.active {
          background: #27ae60;
          color: white;
          border-color: #27ae60;
        }
        
        .filter-chip.pending.active { background: #f39c12; border-color: #f39c12; }
        .filter-chip.approved.active { background: #27ae60; border-color: #27ae60; }
        .filter-chip.rejected.active { background: #e74c3c; border-color: #e74c3c; }
        
        .exams-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .exam-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-left: 4px solid;
          transition: all 0.2s;
        }
        
        .exam-card:hover {
          transform: translateX(4px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .exam-card.pending { border-left-color: #f39c12; }
        .exam-card.approved { border-left-color: #27ae60; }
        .exam-card.rejected { border-left-color: #e74c3c; }
        
        .exam-header {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        
        .file-icon {
          flex-shrink: 0;
        }
        
        .exam-info {
          flex: 1;
        }
        
        .exam-info h3 {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: #1e293b;
        }
        
        .exam-description {
          margin: 8px 0 0 0;
          font-size: 13px;
          color: #64748b;
          line-height: 1.5;
        }
        
        .exam-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          font-size: 12px;
          color: #64748b;
        }
        
        .exam-meta span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .exam-status {
          flex-shrink: 0;
        }
        
        .exam-feedback {
          background: #fef9e7;
          padding: 10px 12px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 13px;
          border-left: 3px solid #f39c12;
        }
        
        .exam-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .action-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
          color: white;
        }
        
        .action-btn.view { background: #3498db; }
        .action-btn.download { background: #27ae60; }
        .action-btn.approve { background: #27ae60; }
        .action-btn.reject { background: #e74c3c; }
        
        .action-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        .action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }
        
        .badge.approved { background: #d4edda; color: #155724; }
        .badge.pending { background: #fff3cd; color: #856404; }
        .badge.rejected { background: #f8d7da; color: #721c24; }
        
        .empty-state {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 20px;
        }
        
        .empty-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .empty-state h4 {
          margin: 0 0 8px 0;
          color: #1e293b;
        }
        
        .empty-state p {
          margin: 0;
          color: #64748b;
        }
        
        .btn-refresh {
          margin-top: 16px;
          padding: 10px 24px;
          background: #3498db;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
        }
        
        .loading-container {
          text-align: center;
          padding: 60px;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #e2e8f0;
          border-top-color: #27ae60;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .received-exams-tab { padding: 16px; }
          
          .stats-row { 
            grid-template-columns: repeat(2, 1fr); 
            gap: 12px;
          }
          
          .stat-mini { padding: 12px; }
          .stat-mini-value { font-size: 22px; }
          
          .exam-header { flex-direction: column; }
          .exam-meta { flex-direction: column; gap: 6px; }
          .exam-status { align-self: flex-start; }
          
          .exam-actions { justify-content: stretch; }
          .action-btn { flex: 1; justify-content: center; }
        }
        
        @media (max-width: 480px) {
          .stats-row { grid-template-columns: 1fr; }
          .exam-info h3 { font-size: 14px; }
          .action-btn { padding: 6px 12px; font-size: 12px; }
        }
      `}</style>
    </div>
  );
};

export default ReceivedExamsTab;
