// eeep-frontend/src/pages/school/components/ProfileSettingsTab.js
// COMPLETE FIXED VERSION - With name, fatherName, grandfatherName

import React, { useState } from 'react';
import { FaSave, FaUser, FaSchool, FaPhone, FaEnvelope, FaMapMarkerAlt, FaLock, FaUserFriends } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ProfileSettingsTab = ({ user, schoolData, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || '',
    schoolName: schoolData?.schoolName || '',
    address: schoolData?.address || '',
    phone: schoolData?.phone || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');

      // Update user profile
      const userRes = await fetch(`${API_URL}/school/profile/user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileData.name,
          fatherName: profileData.fatherName,
          grandfatherName: profileData.grandfatherName,
          email: profileData.email
        })
      });

      // Update school profile
      const schoolRes = await fetch(`${API_URL}/school/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          schoolName: profileData.schoolName,
          address: profileData.address,
          phone: profileData.phone
        })
      });

      const userData = await userRes.json();
      const schoolDataRes = await schoolRes.json();

      if (userData.success && schoolDataRes.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        onRefresh();
      } else {
        throw new Error(userData.error?.message || schoolDataRes.error?.message || 'Update failed');
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match!' });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters!' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        throw new Error(data.error?.message || 'Password change failed');
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getUserFullName = () => {
    const { name, fatherName, grandfatherName } = profileData;
    return `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  return (
    <div className="profile-settings-tab">
      <div className="settings-header">
        <h2>⚙️ Settings</h2>
        <p>Manage your profile and security settings</p>
      </div>

      {message && (
        <div className={`alert-message ${message.type}`}>
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}

      <div className="settings-grid">
        {/* Profile Information Card */}
        <div className="settings-card">
          <div className="card-header">
            <FaUserFriends /> Profile Information
          </div>

          {!isEditing ? (
            <div className="profile-view">
              <div className="profile-field">
                <label>Full Name:</label>
                <p>{getUserFullName() || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Name:</label>
                <p>{profileData.name || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Father Name:</label>
                <p>{profileData.fatherName || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Grandfather Name:</label>
                <p>{profileData.grandfatherName || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Email:</label>
                <p>{profileData.email}</p>
              </div>
              <div className="profile-field">
                <label>School Name:</label>
                <p>{profileData.schoolName || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Address:</label>
                <p>{profileData.address || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Phone:</label>
                <p>{profileData.phone || 'Not provided'}</p>
              </div>
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                <FaUser /> Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleProfileUpdate}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Father Name</label>
                  <input
                    type="text"
                    name="fatherName"
                    value={profileData.fatherName}
                    onChange={handleProfileChange}
                  />
                </div>
                <div className="form-group">
                  <label>Grandfather Name</label>
                  <input
                    type="text"
                    name="grandfatherName"
                    value={profileData.grandfatherName}
                    onChange={handleProfileChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>School Name *</label>
                <input
                  type="text"
                  name="schoolName"
                  value={profileData.schoolName}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea
                  name="address"
                  value={profileData.address}
                  onChange={handleProfileChange}
                  rows="2"
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleProfileChange}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => {
                  setIsEditing(false);
                  setProfileData({
                    name: user?.name || '',
                    fatherName: user?.fatherName || '',
                    grandfatherName: user?.grandfatherName || '',
                    email: user?.email || '',
                    schoolName: schoolData?.schoolName || '',
                    address: schoolData?.address || '',
                    phone: schoolData?.phone || ''
                  });
                }}>Cancel</button>
                <button type="submit" className="btn-save" disabled={loading}>
                  <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Change Password Card */}
        <div className="settings-card">
          <div className="card-header">
            <FaLock /> Change Password
          </div>
          <form onSubmit={handlePasswordUpdate}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password (min 8 chars)"
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                required
              />
            </div>

            <button type="submit" className="btn-save" disabled={loading}>
              <FaLock /> Update Password
            </button>
          </form>
        </div>

        {/* School Status Card */}
        <div className="settings-card">
          <div className="card-header">
            <FaSchool /> School Status
          </div>
          <div className="status-info">
            <div className="status-item">
              <label>Verification Status:</label>
              <span className={`status-badge ${schoolData?.status === 'approved' ? 'approved' : 'pending'}`}>
                {schoolData?.status === 'approved' ? '✅ Approved' : '⏳ Pending Verification'}
              </span>
            </div>
            <div className="status-item">
              <label>Registration Date:</label>
              <span>{new Date(schoolData?.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="status-item">
              <label>School ID:</label>
              <span>{schoolData?.id || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .profile-settings-tab {
          padding: 20px;
          max-width: 1000px;
          margin: 0 auto;
        }
        
        .settings-header {
          margin-bottom: 25px;
        }
        
        .settings-header h2 {
          margin: 0 0 5px 0;
          color: #2c3e50;
        }
        
        .settings-header p {
          margin: 0;
          color: #7f8c8d;
        }
        
        .alert-message {
          padding: 12px 15px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        
        .alert-message.success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        
        .alert-message.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
        
        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 20px;
        }
        
        .settings-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .card-header {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #27ae60;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .profile-view {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .profile-field {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .profile-field label {
          font-weight: 500;
          color: #555;
        }
        
        .profile-field p {
          margin: 0;
          color: #2c3e50;
        }
        
        .edit-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 10px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 10px;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        
        .form-group input,
        .form-group textarea,
        .form-group select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }
        
        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #27ae60;
        }
        
        .form-row {
          display: flex;
          gap: 15px;
        }
        
        .form-row .form-group {
          flex: 1;
        }
        
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }
        
        .btn-cancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        
        .btn-save {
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
        
        .btn-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .status-info {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .status-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .status-item label {
          font-weight: 500;
          color: #555;
        }
        
        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
        }
        
        .status-badge.approved {
          background: #d4edda;
          color: #155724;
        }
        
        .status-badge.pending {
          background: #fff3cd;
          color: #856404;
        }
        
        @media (max-width: 768px) {
          .settings-grid {
            grid-template-columns: 1fr;
          }
          
          .form-row {
            flex-direction: column;
            gap: 0;
          }
          
          .profile-field {
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProfileSettingsTab;