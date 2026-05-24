// eeep-frontend/src/pages/student/components/StudentSettingsTab.js
import React, { useState } from 'react';
import { FaUser, FaEnvelope, FaLock, FaSave, FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentSettingsTab = ({ user, onRefresh, primaryColor = '#27ae60' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || ''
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

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(profileData)
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Update failed');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword) {
      toast.error('Please enter current password');
      return;
    }
    if (!passwordData.newPassword) {
      toast.error('Please enter new password');
      return;
    }
    if (!passwordData.confirmPassword) {
      toast.error('Please confirm new password');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Password changed successfully!');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(data.error?.message || data.message || 'Password change failed');
      }
    } catch (error) {
      console.error('Password change error:', error);
      toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const fullName = `${profileData.name} ${profileData.fatherName} ${profileData.grandfatherName}`.trim();

  return (
    <div className="student-settings">
      <div className="settings-card">
        <div className="card-header">
          <FaUser /> Profile Information
        </div>

        {!isEditing ? (
          <div className="profile-view">
            <div className="info-row"><label>Full Name:</label><p>{fullName || 'Not set'}</p></div>
            <div className="info-row"><label>Name:</label><p>{profileData.name || 'Not set'}</p></div>
            <div className="info-row"><label>Father Name:</label><p>{profileData.fatherName || 'Not set'}</p></div>
            <div className="info-row"><label>Grandfather Name:</label><p>{profileData.grandfatherName || 'Not set'}</p></div>
            <div className="info-row"><label>Email:</label><p>{profileData.email}</p></div>
            <button className="btn-edit" onClick={() => setIsEditing(true)} style={{ background: primaryColor }}>
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
            <div className="form-group"><label>Name</label><input type="text" name="name" value={profileData.name} onChange={handleProfileChange} /></div>
            <div className="form-group"><label>Father Name</label><input type="text" name="fatherName" value={profileData.fatherName} onChange={handleProfileChange} /></div>
            <div className="form-group"><label>Grandfather Name</label><input type="text" name="grandfatherName" value={profileData.grandfatherName} onChange={handleProfileChange} /></div>
            <div className="form-group"><label>Email</label><input type="email" name="email" value={profileData.email} onChange={handleProfileChange} /></div>
            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
              <button type="submit" className="btn-save" disabled={loading} style={{ background: primaryColor }}>
                {loading ? <FaSpinner className="spinning" /> : <FaSave />} Save
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="settings-card">
        <div className="card-header"><FaLock /> Change Password</div>
        <form onSubmit={(e) => { e.preventDefault(); handleChangePassword(); }}>
          <div className="form-group">
            <label>Current Password</label>
            <div className="password-input">
              <input type={showCurrentPassword ? 'text' : 'password'} name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordChange} />
              <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>{showCurrentPassword ? <FaEyeSlash /> : <FaEye />}</button>
            </div>
          </div>
          <div className="form-group">
            <label>New Password</label>
            <div className="password-input">
              <input type={showNewPassword ? 'text' : 'password'} name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} placeholder="At least 8 characters" />
              <button type="button" onClick={() => setShowNewPassword(!showNewPassword)}>{showNewPassword ? <FaEyeSlash /> : <FaEye />}</button>
            </div>
            {passwordData.newPassword && passwordData.newPassword.length < 8 && (
              <small style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                Password must be at least 8 characters
              </small>
            )}
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} placeholder="Re-enter new password" />
            {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
              <small style={{ color: '#e74c3c', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                Passwords do not match
              </small>
            )}
          </div>
          <button type="submit" className="btn-save-password" disabled={loading} style={{ background: primaryColor }}>
            {loading ? <FaSpinner className="spinning" /> : <FaLock />} Update Password
          </button>
        </form>
      </div>

      <style>{`
        .student-settings { max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
        
        .settings-card { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .card-header { font-size: 18px; font-weight: 600; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid ${primaryColor}; display: flex; align-items: center; gap: 10px; }
        
        .profile-view .info-row { margin-bottom: 15px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
        .profile-view label { font-weight: 600; color: #7f8c8d; font-size: 12px; display: block; margin-bottom: 4px; }
        .profile-view p { margin: 0; font-size: 15px; color: #2c3e50; }
        
        .btn-edit { padding: 10px 20px; border: none; border-radius: 10px; cursor: pointer; color: white; font-size: 14px; width: 100%; margin-top: 10px; }
        .btn-edit:hover { opacity: 0.9; transform: translateY(-1px); }
        
        .form-group { margin-bottom: 18px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; color: #2c3e50; }
        .form-group input { width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 10px; font-size: 14px; }
        .form-group input:focus { outline: none; border-color: ${primaryColor}; }
        
        .password-input { position: relative; display: flex; align-items: center; }
        .password-input input { flex: 1; padding-right: 45px; }
        .password-input button { position: absolute; right: 12px; background: none; border: none; cursor: pointer; color: #95a5a6; }
        
        .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; }
        .btn-cancel { padding: 8px 20px; background: #e0e0e0; border: none; border-radius: 10px; cursor: pointer; }
        .btn-save, .btn-save-password { padding: 10px 20px; border: none; border-radius: 10px; cursor: pointer; color: white; display: flex; align-items: center; gap: 8px; }
        .btn-save:hover, .btn-save-password:hover { opacity: 0.9; transform: translateY(-1px); }
        
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .student-settings { padding: 16px; }
          .settings-card { padding: 16px; }
          .form-actions { flex-direction: column-reverse; }
          .btn-cancel, .btn-save, .btn-save-password { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default StudentSettingsTab;