// eeep-frontend/src/pages/admin/components/SubAdminTabs/CreateSchoolModal.js
// UPDATED - Labels: "School Name", "Admin Name", "Father Name", "Grandfather Name"

import React, { useState } from 'react';
import { FaTimes, FaSchool, FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const CreateSchoolModal = ({ onClose, onCreate, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    schoolName: '',
    address: '',
    phone: '',
    email: '',
    name: '',           // Admin Name
    fatherName: '',     // Admin Father Name
    grandfatherName: '', // Admin Grandfather Name
    adminUsername: '',
    tempPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.schoolName || !formData.schoolName.trim()) {
      toast.error('School Name is required');
      return;
    }

    if (!formData.email || !formData.email.trim()) {
      toast.error('Admin Email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Validate Admin Name Fields - ALL REQUIRED
    if (!formData.name || !formData.name.trim()) {
      toast.error('Admin Name is required');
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

    if (!formData.tempPassword || formData.tempPassword.length < 6) {
      toast.error('Temporary Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const schoolDataToSend = {
        schoolName: formData.schoolName.trim(),
        address: formData.address || null,
        phone: formData.phone || null,
        email: formData.email.trim(),
        name: formData.name.trim(),
        fatherName: formData.fatherName.trim(),
        grandfatherName: formData.grandfatherName.trim(),
        adminUsername: formData.adminUsername || formData.email.split('@')[0],
        tempPassword: formData.tempPassword
      };

      const result = await onCreate(schoolDataToSend);

      if (result && result.success) {
        toast.success(`School "${formData.schoolName}" created successfully!`);
        onClose();
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error('Error creating school:', error);
      toast.error(error.message || 'Failed to create school');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent createSchoolModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2><FaSchool /> Create New School</h2>
          <button className="closeBtn" onClick={onClose}><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modalBody">
            <div className="formSection">
              <h3>School Information</h3>

              <div className="formGroup">
                <label><FaSchool /> School Name *</label>
                <input
                  type="text"
                  name="schoolName"
                  value={formData.schoolName}
                  onChange={handleChange}
                  placeholder="Enter school name"
                  required
                />
              </div>

              <div className="formGroup">
                <label><FaMapMarkerAlt /> Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter school address (optional)"
                />
              </div>

              <div className="formGroup">
                <label><FaPhone /> Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number (optional)"
                />
              </div>
            </div>

            <div className="formSection">
              <h3>School Admin Account</h3>

              <div className="formGroup">
                <label><FaEnvelope /> Admin Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter admin email"
                  required
                />
                <small>Login credentials will be sent to this email</small>
              </div>

              {/* Admin Name Fields - ALL REQUIRED */}
              <div className="formGroup">
                <label><FaUser /> Admin Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter admin name"
                  required
                />
              </div>

              <div className="formRow">
                <div className="formGroup">
                  <label><FaUser /> Father Name *</label>
                  <input
                    type="text"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder="Enter father name"
                    required
                  />
                </div>
                <div className="formGroup">
                  <label><FaUser /> Grandfather Name *</label>
                  <input
                    type="text"
                    name="grandfatherName"
                    value={formData.grandfatherName}
                    onChange={handleChange}
                    placeholder="Enter grandfather name"
                    required
                  />
                </div>
              </div>

              <div className="formGroup">
                <label>Username (Optional)</label>
                <input
                  type="text"
                  name="adminUsername"
                  value={formData.adminUsername}
                  onChange={handleChange}
                  placeholder="Auto-generated from email if empty"
                />
              </div>

              <div className="formGroup">
                <label>🔑 Temporary Password * (min 6 characters)</label>
                <input
                  type="text"
                  name="tempPassword"
                  value={formData.tempPassword}
                  onChange={handleChange}
                  placeholder="Enter temporary password"
                  required
                />
                <small>The school admin will be required to change this on first login</small>
              </div>
            </div>
          </div>

          <div className="modalFooter">
            <button type="button" className="btnCancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btnSubmit" disabled={loading}>
              {loading ? 'Creating...' : 'Create School'}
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
        .formSection {
          margin-bottom: 25px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee;
        }
        .formSection h3 {
          margin: 0 0 15px 0;
          font-size: 1.1rem;
          color: #2c3e50;
        }
        .formGroup {
          margin-bottom: 15px;
        }
        .formGroup label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        .formGroup input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }
        .formGroup input:focus {
          outline: none;
          border-color: #27ae60;
        }
        .formGroup small {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          color: #666;
        }
        .formRow {
          display: flex;
          gap: 15px;
        }
        .formRow .formGroup {
          flex: 1;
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
        }
        .btnSubmit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        @media (max-width: 600px) {
          .formRow { flex-direction: column; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default CreateSchoolModal;