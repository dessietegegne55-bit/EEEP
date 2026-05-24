// eeep-frontend/src/pages/student/components/StudentProfileModal.js
// COMPLETE CAMELCASE VERSION

import React, { useState } from 'react';
import { FaTimes, FaUser, FaEnvelope, FaSchool, FaGraduationCap, FaEdit, FaSave, FaIdCard, FaPhone, FaMapMarkerAlt, FaTransgender } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentProfileModal = ({ user, studentDepartment, studentGrade, studentSchool, onClose, primaryColor }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.student?.phone || '',
    address: user?.student?.address || ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(data.error?.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentIcon = () => {
    return studentDepartment === 'Natural Science' ? '🔬' : '📚';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header" style={{ borderBottomColor: primaryColor }}>
          <h2>Student Profile</h2>
          <button className="close-btn" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="modal-body">
          <div className="profile-avatar">
            <div className="avatar-circle" style={{ background: primaryColor }}>
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
            {!isEditing && (
              <button className="edit-profile-btn" onClick={() => setIsEditing(true)} style={{ background: primaryColor }}>
                <FaEdit /> Edit Profile
              </button>
            )}
          </div>

          <div className="profile-info">
            <div className="info-group">
              <label><FaUser /> Full Name</label>
              {isEditing ? (
                <div className="edit-row">
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First Name" />
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last Name" />
                </div>
              ) : (
                <p>{user?.firstName} {user?.lastName}</p>
              )}
            </div>

            <div className="info-group">
              <label><FaEnvelope /> Email</label>
              {isEditing ? (
                <input type="email" name="email" value={formData.email} onChange={handleChange} />
              ) : (
                <p>{user?.email}</p>
              )}
            </div>

            <div className="info-group">
              <label><FaPhone /> Phone</label>
              {isEditing ? (
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone number" />
              ) : (
                <p>{formData.phone || 'Not provided'}</p>
              )}
            </div>

            <div className="info-group">
              <label><FaMapMarkerAlt /> Address</label>
              {isEditing ? (
                <textarea name="address" value={formData.address} onChange={handleChange} rows="2" placeholder="Your address" />
              ) : (
                <p>{formData.address || 'Not provided'}</p>
              )}
            </div>

            <div className="info-group">
              <label><FaIdCard /> ID Number</label>
              <p>{user?.student?.idNumber || 'Not provided'}</p>
            </div>

            <div className="info-group">
              <label><FaSchool /> School</label>
              <p>{studentSchool}</p>
            </div>

            <div className="info-group">
              <label><FaGraduationCap /> Grade Level</label>
              <p>Grade {studentGrade}</p>
            </div>

            <div className="info-group">
              <label><FaTransgender /> Department</label>
              <p style={{ color: primaryColor, fontWeight: 'bold' }}>
                {getDepartmentIcon()} {studentDepartment}
              </p>
            </div>

            {isEditing && (
              <div className="profile-actions">
                <button className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
                <button className="btn-save" onClick={handleSave} disabled={loading} style={{ background: primaryColor }}>
                  <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>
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
        
        .profile-modal {
          background: white;
          border-radius: 16px;
          width: 90%;
          max-width: 500px;
          max-height: 90vh;
          overflow: auto;
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 3px solid;
        }
        
        .modal-header h2 { margin: 0; }
        .close-btn { background: none; border: none; font-size: 20px; cursor: pointer; color: #999; }
        .modal-body { padding: 20px; }
        
        .profile-avatar {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .avatar-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: white;
          margin: 0 auto 15px;
        }
        
        .edit-profile-btn {
          border: none;
          padding: 6px 15px;
          border-radius: 20px;
          color: white;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        
        .profile-info {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .info-group label {
          display: block;
          font-size: 12px;
          color: #999;
          margin-bottom: 3px;
        }
        
        .info-group p {
          margin: 0;
          font-size: 15px;
        }
        
        .edit-row {
          display: flex;
          gap: 10px;
        }
        
        .edit-row input, .info-group input, .info-group textarea {
          flex: 1;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 6px;
          width: 100%;
        }
        
        .profile-actions {
          margin-top: 10px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        
        .btn-cancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
        }
        
        .btn-save {
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default StudentProfileModal;