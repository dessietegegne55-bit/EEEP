// eeep-frontend/src/pages/school/components/UploadStudentListModal.js
// UPDATED - Supports both local and Vercel

import React, { useState } from 'react';
import { FaUpload, FaFileExcel, FaFilePdf, FaTimes, FaSpinner, FaDownload } from 'react-icons/fa';
import { API_URL } from '../../../config/api.config';

const UploadStudentListModal = ({ onClose, onUpload }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [uploadType, setUploadType] = useState('excel'); // excel, pdf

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
      alert('Please select a file to upload');
      return;
    }

    setLoading(true);
    try {
      await onUpload({ file, type: uploadType });
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Upload Student List</h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="info-note">
              <span className="info-icon">ℹ️</span>
              <div>
                <strong>Upload student list to enable auto-approval for Grade 12 students</strong>
                <p>Students whose ID numbers match the list will be automatically approved.</p>
              </div>
            </div>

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

            {uploadType === 'excel' && (
              <div className="format-guide">
                <h4>📝 Excel/CSV Format Guide</h4>
                <p>Your file should have the following columns:</p>
                <table className="format-table">
                  <thead>
                    <tr>
                      <th>Column Name</th>
                      <th>Required</th>
                      <th>Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Name</td>
                      <td>✅ Yes</td>
                      <td>Abebe Kebede</td>
                    </tr>
                    <tr>
                      <td>Father Name</td>
                      <td>✅ Yes</td>
                      <td>Kebede Tadese</td>
                    </tr>
                    <tr>
                      <td>Grandfather Name</td>
                      <td>✅ Yes</td>
                      <td>Tadese Alemu</td>
                    </tr>
                    <tr>
                      <td>ID Number</td>
                      <td>✅ Yes</td>
                      <td>STU001</td>
                    </tr>
                    <tr>
                      <td>Grade Level</td>
                      <td>✅ Yes</td>
                      <td>12</td>
                    </tr>
                    <tr>
                      <td>Department</td>
                      <td>✅ Yes</td>
                      <td>Natural Science</td>
                    </tr>
                    <tr>
                      <td>Gender/Sex</td>
                      <td>❌ No</td>
                      <td>Male</td>
                    </tr>
                  </tbody>
                </table>
                <a href={`${API_URL.replace('/api', '')}/sample-student-list.xlsx`} download className="download-sample">
                  <FaDownload /> Download Sample Excel Template
                </a>
              </div>
            )}

            {uploadType === 'pdf' && (
              <div className="format-guide">
                <h4>📄 PDF Format Guide</h4>
                <p>For PDF uploads, our system will extract student information from the document.</p>
                <p><strong>Note:</strong> PDF processing may take longer. Manual verification by Sub Admin will be required.</p>
                <ul>
                  <li>Ensure the PDF is clearly readable</li>
                  <li>Student information should be in a table format</li>
                  <li>Include columns: Name, Father Name, Grandfather Name, ID Number, Grade, Department</li>
                </ul>
              </div>
            )}

            <div className="form-group file-upload-group">
              <label>Select File *</label>
              <div className="file-upload-area" onClick={() => document.getElementById('studentFile').click()}>
                {fileName ? (
                  <div className="file-selected">
                    {uploadType === 'excel' ? <FaFileExcel /> : <FaFilePdf />}
                    <span>{fileName}</span>
                    <button type="button" className="remove-file" onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      setFileName('');
                    }}>×</button>
                  </div>
                ) : (
                  <>
                    <FaUpload className="upload-icon" />
                    <p>Click or drag file to upload</p>
                    <small>{uploadType === 'excel' ? 'Supports: .xlsx, .xls, .csv (Max 10MB)' : 'Supports: .pdf (Max 10MB)'}</small>
                  </>
                )}
                <input
                  type="file"
                  id="studentFile"
                  accept={uploadType === 'excel' ? '.xlsx,.xls,.csv' : '.pdf'}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>
              {fileError && <div className="error-text">{fileError}</div>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading || !file}>
              {loading ? <><FaSpinner className="spinner" /> Uploading...</> : <><FaUpload /> Upload to Sub Admin</>}
            </button>
          </div>
        </form>
      </div>

      <style>{`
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
          z-index: 1000;
        }
        .modal-content {
          background: white;
          border-radius: 20px;
          max-width: 650px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e0e0e0;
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
          color: #999;
        }
        .close-btn:hover {
          color: #333;
        }
        .modal-body {
          padding: 20px;
        }
        .modal-footer {
          padding: 16px 20px;
          border-top: 1px solid #e0e0e0;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .info-note {
          display: flex;
          gap: 12px;
          padding: 15px;
          background: #e8f5e9;
          border-radius: 12px;
          margin-bottom: 20px;
        }
        .info-icon {
          font-size: 24px;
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
        .format-guide {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 20px;
        }
        .format-guide h4 {
          margin: 0 0 10px 0;
        }
        .format-table {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0;
          font-size: 13px;
        }
        .format-table th, .format-table td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        .format-table th {
          background: #e9ecef;
        }
        .download-sample {
          display: inline-block;
          margin-top: 10px;
          color: #27ae60;
          text-decoration: none;
        }
        .file-upload-area {
          border: 2px dashed #ccc;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
        }
        .file-upload-area:hover {
          border-color: #27ae60;
          background: #f8f9fa;
        }
        .file-selected {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .remove-file {
          background: #e74c3c;
          color: white;
          border: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          cursor: pointer;
        }
        .upload-icon {
          font-size: 40px;
          color: #999;
          margin-bottom: 10px;
        }
        .error-text {
          color: #e74c3c;
          font-size: 12px;
          margin-top: 5px;
        }
        .btn-cancel {
          padding: 10px 24px;
          background: #6c757d;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        .btn-submit {
          padding: 10px 28px;
          background: #27ae60;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .spinner {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 600px) {
          .upload-type-selector { flex-direction: column; }
          .modal-footer { flex-direction: column; }
          .btn-cancel, .btn-submit { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default UploadStudentListModal;