// eeep-frontend/src/pages/admin/components/SuperAdminTabs/CreateSubAdminModal.js
// UPDATED - Fixed missing toast import and name fields

import React, { useState } from 'react';
import { FaTimes, FaUserPlus, FaUser, FaEnvelope } from 'react-icons/fa';
import { toast } from 'react-toastify';

const CreateSubAdminModal = ({ onClose, onCreate }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    email: '',
    username: '',
    tempPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate Name Fields - ALL REQUIRED
    if (!formData.name || !formData.name.trim()) {
      toast.error('Sub Admin Name is required');
      return;
    }
    if (!formData.fatherName || !formData.fatherName.trim()) {
      toast.error('Father Name is required');
      return;
    }
    if (!formData.grandfatherName || !formData.grandfatherName.trim()) {
      toast.error('Grandfather Name is required');
      return;
    }
    if (!formData.email || !formData.email.trim()) {
      toast.error('Email is required');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!formData.tempPassword || formData.tempPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await onCreate(formData);
    } catch (error) {
      toast.error(error.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2><FaUserPlus /> Create Sub Admin</h2>
          <button className="close-btn" onClick={onClose}><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Sub Admin Name Fields - ALL REQUIRED */}
            <div className="form-group">
              <label><FaUser /> Sub Admin Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter sub admin's full name"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label><FaUser /> Father Name *</label>
                <input
                  type="text"
                  name="fatherName"
                  value={formData.fatherName}
                  onChange={handleChange}
                  placeholder="Enter father's name"
                  required
                />
              </div>
              <div className="form-group">
                <label><FaUser /> Grandfather Name *</label>
                <input
                  type="text"
                  name="grandfatherName"
                  value={formData.grandfatherName}
                  onChange={handleChange}
                  placeholder="Enter grandfather's name"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label><FaEnvelope /> Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <small>Login credentials will be sent to this email</small>
            </div>

            <div className="form-group">
              <label>Username (Optional)</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Will be auto-generated from email"
              />
            </div>

            <div className="form-group">
              <label>🔑 Temporary Password * (min 6 characters)</label>
              <input
                type="text"
                name="tempPassword"
                value={formData.tempPassword}
                onChange={handleChange}
                required
              />
              <small>The sub admin will be required to change this on first login</small>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Sub Admin'}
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
          border-radius: 12px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow: auto;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid #e0e0e0;
          background: #f8f9fa;
        }
        .modal-header h2 {
          margin: 0;
          font-size: 1.3rem;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .close-btn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #999;
        }
        .close-btn:hover { color: #333; }
        .modal-body { padding: 20px; }
        .modal-footer {
          padding: 15px 20px;
          border-top: 1px solid #e0e0e0;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          background: #f8f9fa;
        }
        .form-group { margin-bottom: 15px; }
        .form-group label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        .form-group input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }
        .form-group input:focus {
          outline: none;
          border-color: #27ae60;
        }
        .form-group small {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          color: #666;
        }
        .form-row {
          display: flex;
          gap: 15px;
        }
        .form-row .form-group {
          flex: 1;
        }
        .btn-cancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btn-submit {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        @media (max-width: 600px) {
          .form-row { flex-direction: column; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default CreateSubAdminModal;