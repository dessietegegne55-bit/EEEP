// eeep-frontend/src/pages/school/components/UploadStudentListTab.js
// COMPLETE FIXED - Removed duplicate imports

import React, { useState } from 'react';
import {
  FaUpload, FaFileExcel, FaFilePdf, FaTimes, FaSpinner, FaDownload,
  FaTrash, FaCheckCircle, FaExclamationTriangle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const UploadStudentListTab = ({ onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [uploadType, setUploadType] = useState('excel');
  const [uploadHistory, setUploadHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchUploadHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/upload-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setUploadHistory(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching upload history:', error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const allowedExcelTypes = ['.xlsx', '.xls', '.csv'];
      const allowedPdfTypes = ['.pdf'];
      const fileExtension = '.' + selectedFile.name.split('.').pop().toLowerCase();

      if (uploadType === 'excel' && !allowedExcelTypes.includes(fileExtension)) {
        setFileError('Please upload an Excel file (.xlsx, .xls) or CSV file');
        setFile(null);
        setFileName('');
        return;
      }

      if (uploadType === 'pdf' && !allowedPdfTypes.includes(fileExtension)) {
        setFileError('Please upload a PDF file');
        setFile(null);
        setFileName('');
        return;
      }

      if (selectedFile.size > 10 * 1024 * 1024) {
        setFileError('File size must be less than 10MB');
        setFile(null);
        setFileName('');
        return;
      }

      setFileError('');
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', uploadType);

      const response = await fetch(`${API_URL}/school/upload-student-list`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message || 'Student list uploaded successfully!');
        setFile(null);
        setFileName('');
        const fileInput = document.getElementById('studentListFile');
        if (fileInput) fileInput.value = '';
        if (onRefresh) onRefresh();
        fetchUploadHistory();
      } else {
        toast.error(data.error?.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileName('');
    const fileInput = document.getElementById('studentListFile');
    if (fileInput) fileInput.value = '';
  };

  const getFileIcon = () => {
    if (!fileName) return <FaUpload />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FaFilePdf />;
    return <FaFileExcel />;
  };

  return (
    <div className="upload-student-list-tab">
      <div className="tab-header">
        <h2>📋 Upload Student List</h2>
        <button
          className="history-btn"
          onClick={() => {
            setShowHistory(!showHistory);
            if (!showHistory) fetchUploadHistory();
          }}
        >
          {showHistory ? '📤 Hide History' : '📜 View Upload History'}
        </button>
      </div>

      {showHistory && (
        <div className="upload-history">
          <h4>Recent Uploads</h4>
          {uploadHistory.length === 0 ? (
            <p>No upload history found</p>
          ) : (
            <table className="history-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {uploadHistory.map((upload, idx) => (
                  <tr key={idx}>
                    <td>{upload.fileName}</td>
                    <td>{upload.type?.toUpperCase()}</td>
                    <td>
                      <span className={`status-badge ${upload.status}`}>
                        {upload.status === 'completed' && <FaCheckCircle />}
                        {upload.status === 'pending' && <FaSpinner className="spinning" />}
                        {upload.status === 'failed' && <FaExclamationTriangle />}
                        {upload.status}
                      </span>
                    </td>
                    <td>{new Date(upload.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="upload-container">
        <div className="info-box">
          <div className="info-icon">ℹ️</div>
          <div className="info-content">
            <strong>Student List Upload Guide</strong>
            <p>Upload an Excel or CSV file containing student information. Required columns:</p>
            <ul>
              <li><strong>Name</strong> - Student's full name</li>
              <li><strong>Father Name</strong> - Student's father name</li>
              <li><strong>Grandfather Name</strong> - Student's grandfather name</li>
              <li><strong>ID Number</strong> - Unique student ID</li>
              <li><strong>Grade Level</strong> - 9, 10, 11, or 12</li>
              <li><strong>Department</strong> - Natural Science or Social Science</li>
            </ul>
            <a href={`${API_URL.replace('/api', '')}/sample-student-list.xlsx`} download className="sample-link">
              <FaDownload /> Download Sample Excel Template
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="upload-type-selector">
            <button
              type="button"
              className={`type-btn ${uploadType === 'excel' ? 'active' : ''}`}
              onClick={() => {
                setUploadType('excel');
                setFile(null);
                setFileName('');
                setFileError('');
              }}
            >
              <FaFileExcel /> Excel/CSV Format
            </button>
            <button
              type="button"
              className={`type-btn ${uploadType === 'pdf' ? 'active' : ''}`}
              onClick={() => {
                setUploadType('pdf');
                setFile(null);
                setFileName('');
                setFileError('');
              }}
            >
              <FaFilePdf /> PDF Format
            </button>
          </div>

          <div className="file-upload-area" onClick={() => document.getElementById('studentListFile')?.click()}>
            {!fileName ? (
              <div className="upload-placeholder">
                <FaUpload className="upload-icon" />
                <p>Click to upload {uploadType === 'excel' ? 'Excel/CSV' : 'PDF'} file</p>
                <small>Max size: 10MB</small>
              </div>
            ) : (
              <div className="file-preview">
                <div className="file-icon">{getFileIcon()}</div>
                <div className="file-info">
                  <span className="file-name">{fileName}</span>
                  <span className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
                <button type="button" className="remove-file" onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                  <FaTimes />
                </button>
              </div>
            )}
            <input
              type="file"
              id="studentListFile"
              accept={uploadType === 'excel' ? '.xlsx,.xls,.csv' : '.pdf'}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </div>
          {fileError && <div className="error-text">{fileError}</div>}

          <button type="submit" className="submit-btn" disabled={loading || !file}>
            {loading ? <><FaSpinner className="spinning" /> Uploading...</> : <><FaUpload /> Upload Student List</>}
          </button>
        </form>
      </div>

      <style>{`
        .upload-student-list-tab {
          padding: 20px;
          max-width: 800px;
          margin: 0 auto;
        }
        
        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 12px;
        }
        
        .tab-header h2 {
          margin: 0;
          color: #2c3e50;
        }
        
        .history-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .upload-history {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 24px;
        }
        
        .upload-history h4 {
          margin: 0 0 12px 0;
        }
        
        .history-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .history-table th, .history-table td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #e0e0e0;
        }
        
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
        }
        
        .status-badge.completed {
          background: #d4edda;
          color: #155724;
        }
        
        .status-badge.pending {
          background: #fff3cd;
          color: #856404;
        }
        
        .status-badge.failed {
          background: #f8d7da;
          color: #721c24;
        }
        
        .info-box {
          background: #e8f5e9;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .info-icon {
          font-size: 32px;
        }
        
        .info-content {
          flex: 1;
        }
        
        .info-content ul {
          margin: 10px 0;
          padding-left: 20px;
        }
        
        .sample-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #27ae60;
          text-decoration: none;
          margin-top: 8px;
        }
        
        .upload-type-selector {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .type-btn {
          flex: 1;
          padding: 12px;
          border: 2px solid #e0e0e0;
          background: white;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s;
        }
        
        .type-btn.active {
          border-color: #27ae60;
          background: #e8f5e9;
          color: #27ae60;
        }
        
        .file-upload-area {
          border: 2px dashed #cbd5e1;
          border-radius: 12px;
          padding: 40px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          margin-bottom: 16px;
        }
        
        .file-upload-area:hover {
          border-color: #27ae60;
          background: #f8fafc;
        }
        
        .upload-placeholder .upload-icon {
          font-size: 48px;
          color: #94a3b8;
          margin-bottom: 12px;
        }
        
        .file-preview {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        
        .file-icon {
          font-size: 40px;
          color: #27ae60;
        }
        
        .file-info {
          flex: 1;
          text-align: left;
        }
        
        .file-name {
          display: block;
          font-weight: 500;
          word-break: break-all;
        }
        
        .file-size {
          font-size: 12px;
          color: #94a3b8;
        }
        
        .remove-file {
          background: #fee2e2;
          color: #e74c3c;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .error-text {
          color: #e74c3c;
          font-size: 13px;
          margin-top: -8px;
          margin-bottom: 16px;
        }
        
        .submit-btn {
          width: 100%;
          padding: 12px;
          background: #27ae60;
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s;
        }
        
        .submit-btn:hover:not(:disabled) {
          background: #1e8449;
          transform: translateY(-2px);
        }
        
        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 600px) {
          .upload-student-list-tab {
            padding: 12px;
          }
          
          .info-box {
            flex-direction: column;
          }
          
          .upload-type-selector {
            flex-direction: column;
          }
          
          .tab-header {
            flex-direction: column;
            text-align: center;
          }
          
          .history-table {
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default UploadStudentListTab;