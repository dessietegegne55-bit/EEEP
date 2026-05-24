// eeep-frontend/src/pages/school/components/ComposeMessageModal.js
// FIXED - Correct recipient types and teacher fetching

import React, { useState, useEffect } from 'react';
import { FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ComposeMessageModal = ({ onClose, onSend }) => {
  const [loading, setLoading] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [formData, setFormData] = useState({
    recipientType: 'subadmin',
    recipientId: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');

      // Fetch teachers only (superadmin and subadmin don't need fetching - send to ALL)
      const teacherRes = await fetch(`${API_URL}/school/teachers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const teacherData = await teacherRes.json();

      if (teacherData.success) {
        setTeachers(teacherData.data || []);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
      toast.error('Failed to load teachers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.recipientType === 'specific_teacher' && !formData.recipientId) {
      toast.error('Please select a teacher');
      return;
    }

    if (!formData.subject || !formData.subject.trim()) {
      toast.error('Please enter a subject');
      return;
    }

    if (!formData.message || !formData.message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setLoading(true);
    try {
      let recipientData = {
        subject: formData.subject,
        message: formData.message,
        recipientType: formData.recipientType
      };

      if (formData.recipientType === 'specific_teacher') {
        recipientData.teacherId = formData.recipientId;
      }

      await onSend(recipientData);
      onClose();
    } catch (error) {
      // Error already handled in parent
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content compose-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✉️ New Message</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Send to *</label>
              <div className="recipient-type-buttons">
                <button
                  type="button"
                  className={`type-btn ${formData.recipientType === 'superadmin' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'superadmin', recipientId: '' })}
                >
                  👑 Super Admin
                </button>
                <button
                  type="button"
                  className={`type-btn ${formData.recipientType === 'subadmin' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'subadmin', recipientId: '' })}
                >
                  📧 Sub Admins
                </button>
                <button
                  type="button"
                  className={`type-btn ${formData.recipientType === 'all_teachers' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'all_teachers', recipientId: '' })}
                >
                  👨‍🏫 All Teachers
                </button>
                <button
                  type="button"
                  className={`type-btn ${formData.recipientType === 'specific_teacher' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'specific_teacher', recipientId: '' })}
                >
                  🎯 Specific Teacher
                </button>
              </div>
              {formData.recipientType === 'superadmin' && (
                <small className="hint-text">✅ Message will be sent to ALL super admins</small>
              )}
              {formData.recipientType === 'subadmin' && (
                <small className="hint-text">✅ Message will be sent to ALL sub admins</small>
              )}
              {formData.recipientType === 'all_teachers' && (
                <small className="hint-text">✅ Message will be sent to ALL teachers</small>
              )}
            </div>

            {formData.recipientType === 'specific_teacher' && (
              <div className="form-group">
                <label>Select Teacher *</label>
                <select
                  value={formData.recipientId}
                  onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })}
                  required
                >
                  <option value="">-- Select Teacher --</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.specialization || 'Teacher'}
                    </option>
                  ))}
                </select>
                {teachers.length === 0 && (
                  <small className="hint-text error">⚠️ No teachers available</small>
                )}
              </div>
            )}

            <div className="form-group">
              <label>Subject *</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Enter message subject"
                required
              />
            </div>

            <div className="form-group">
              <label>Message *</label>
              <textarea
                rows="6"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Type your message here..."
                required
              ></textarea>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? <><FaSpinner className="spinning" /> Sending...</> : '✉️ Send Message'}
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
          z-index: 2000;
        }
        
        .compose-modal {
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow: auto;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e2e8f0;
          background: linear-gradient(135deg, #f8fafc, #ffffff);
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
          transition: all 0.2s;
        }
        
        .close-btn:hover {
          color: #e74c3c;
          transform: scale(1.1);
        }
        
        .modal-body {
          padding: 20px;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #334155;
          font-size: 14px;
        }
        
        .recipient-type-buttons {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        
        .type-btn {
          padding: 10px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
        }
        
        .type-btn.active {
          background: #27ae60;
          border-color: #27ae60;
          color: white;
        }
        
        .type-btn:hover:not(.active) {
          border-color: #27ae60;
          background: #f0fdf4;
        }
        
        select, input, textarea {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          transition: all 0.2s;
          font-family: inherit;
        }
        
        select:focus, input:focus, textarea:focus {
          outline: none;
          border-color: #27ae60;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }
        
        textarea {
          resize: vertical;
        }
        
        .hint-text {
          display: block;
          margin-top: 6px;
          font-size: 11px;
          color: #27ae60;
          font-weight: 500;
        }
        
        .hint-text.error {
          color: #e74c3c;
        }
        
        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 16px 20px;
          border-top: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        
        .btn-cancel {
          padding: 10px 24px;
          background: #e2e8f0;
          color: #475569;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .btn-cancel:hover {
          background: #cbd5e1;
        }
        
        .btn-submit {
          padding: 10px 28px;
          background: #27ae60;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.2s;
        }
        
        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          background: #1e8449;
          box-shadow: 0 4px 12px rgba(39,174,96,0.3);
        }
        
        .btn-submit:disabled {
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
          .recipient-type-buttons {
            grid-template-columns: 1fr;
          }
          
          .modal-footer {
            flex-direction: column;
          }
          
          .btn-cancel, .btn-submit {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default ComposeMessageModal;