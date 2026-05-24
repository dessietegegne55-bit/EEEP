// eeep-frontend/src/pages/admin/components/SubAdminTabs/SubmitSuggestionModal.js
// FIXED - Uses correct API endpoint

import React, { useState } from 'react';
import { FaTimes, FaPaperPlane, FaLightbulb, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const SubmitSuggestionModal = ({ onClose, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    category: 'general'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }
    if (!formData.message.trim()) {
      toast.error('Please enter your suggestion');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title,
          message: formData.message,
          category: formData.category
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('✅ Suggestion sent to Super Admin!');
        onClose();
        if (onRefresh) onRefresh();
      } else {
        throw new Error(data.error?.message || 'Failed to submit');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent suggestionModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2><FaLightbulb /> Submit Suggestion to Super Admin</h2>
          <button className="closeBtn" onClick={onClose}><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modalBody">
            <div className="infoBox">
              <p>💡 Have an idea to improve the system? Share your suggestion with the Super Admin.</p>
              <p>Your suggestion will be reviewed and you'll receive a response.</p>
            </div>

            <div className="formGroup">
              <label>Suggestion Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option value="general">💡 General</option>
                <option value="feature">✨ New Feature Request</option>
                <option value="improvement">⚡ System Improvement</option>
                <option value="bug">🐛 Bug Report</option>
                <option value="security">🔒 Security Concern</option>
              </select>
            </div>

            <div className="formGroup">
              <label>Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Brief title of your suggestion"
                required
              />
            </div>

            <div className="formGroup">
              <label>Suggestion Details *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="6"
                placeholder="Describe your suggestion in detail..."
                required
              />
            </div>
          </div>

          <div className="modalFooter">
            <button type="button" className="btnCancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btnSubmit" disabled={loading}>
              {loading ? <FaSpinner className="spinner" /> : <FaPaperPlane />}
              {loading ? ' Sending...' : ' Send to Super Admin'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modalOverlay {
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
        .modalContent {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow: auto;
        }
        .modalHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid #e0e0e0;
          background: #f8f9fa;
          border-radius: 12px 12px 0 0;
        }
        .modalHeader h2 {
          margin: 0;
          font-size: 1.3rem;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .closeBtn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #999;
        }
        .closeBtn:hover { color: #333; }
        .modalBody { padding: 20px; }
        .modalFooter {
          padding: 15px 20px;
          border-top: 1px solid #e0e0e0;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          background: #f8f9fa;
          border-radius: 0 0 12px 12px;
        }
        .infoBox {
          background: #e8f8f5;
          padding: 12px 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border-left: 4px solid #27ae60;
          font-size: 13px;
        }
        .infoBox p { margin: 0 0 5px 0; }
        .infoBox p:last-child { margin-bottom: 0; }
        .formGroup {
          margin-bottom: 15px;
        }
        .formGroup label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        .formGroup input, .formGroup select, .formGroup textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }
        .formGroup input:focus, .formGroup select:focus, .formGroup textarea:focus {
          outline: none;
          border-color: #27ae60;
        }
        .formGroup textarea {
          resize: vertical;
          font-family: inherit;
        }
        .btnCancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btnSubmit {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .btnSubmit:disabled {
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
      `}</style>
    </div>
  );
};

export default SubmitSuggestionModal;