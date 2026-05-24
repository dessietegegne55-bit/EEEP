// eeep-frontend/src/pages/admin/components/shared/ProfileSettingsTab.js
// FIXED - Uses name, fatherName, grandfatherName

import React, { useState } from 'react';
import { FaUser, FaEnvelope, FaLock, FaSave, FaUserCircle, FaKey, FaEye, FaEyeSlash, FaBell, FaMoon, FaLanguage, FaGlobe, FaMobile } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const ProfileSettingsTab = ({ user, onRefresh }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // FIXED: Use name, fatherName, grandfatherName
  const [formData, setFormData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    examReminders: true,
    darkMode: false,
    language: 'english',
    twoFactorAuth: false
  });

  // Get full name from name, fatherName, grandfatherName
  const getFullName = () => {
    const name = formData.name || '';
    const fatherName = formData.fatherName || '';
    const grandfatherName = formData.grandfatherName || '';
    return `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePreferenceChange = (e) => {
    const { name, type, checked, value } = e.target;
    setPreferences({
      ...preferences,
      [name]: type === 'checkbox' ? checked : value
    });
    toast.success(`${name} preference updated`);
  };

  // Update Profile - FIXED to send correct fields
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          fatherName: formData.fatherName,
          grandfatherName: formData.grandfatherName,
          email: formData.email
        })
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
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Change Password
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (!formData.currentPassword) {
      toast.error('Please enter current password');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (formData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL.replace('/api', '')}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Password changed successfully!');
        setFormData({
          ...formData,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        toast.error(data.error?.message || 'Password change failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const isSuperAdmin = user?.role === 'superadmin';
  const roleColor = isSuperAdmin ? '#f39c12' : '#3498db';

  return (
    <div className="profileSettingsTab">
      {/* Profile Header */}
      <div className="profileHeader">
        <div className="profileAvatar" style={{ color: roleColor }}>
          <FaUserCircle />
        </div>
        <h2>{getFullName()}</h2>
        <p className="roleBadge" style={{ background: roleColor }}>
          {isSuperAdmin ? '👑 Super Administrator' : '👥 Sub Administrator'}
        </p>
        <p className="profileEmail">{formData.email}</p>
      </div>

      <div className="settingsGrid">
        {/* Profile Information Card - FIXED fields */}
        <div className="settingsCard">
          <div className="cardHeader">
            <FaUser /> Profile Information
          </div>
          <form onSubmit={handleProfileUpdate}>
            <div className="formGroup">
              <label><FaUser /> Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Your full name"
              />
            </div>
            <div className="formRow">
              <div className="formGroup">
                <label><FaUser /> Father Name</label>
                <input
                  type="text"
                  name="fatherName"
                  value={formData.fatherName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Father's name"
                />
              </div>
              <div className="formGroup">
                <label><FaUser /> Grandfather Name</label>
                <input
                  type="text"
                  name="grandfatherName"
                  value={formData.grandfatherName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Grandfather's name"
                />
              </div>
            </div>
            <div className="formGroup">
              <label><FaEnvelope /> Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            {!isEditing ? (
              <button type="button" className="btnEdit" onClick={() => setIsEditing(true)}>
                <FaUser /> Edit Profile
              </button>
            ) : (
              <div className="formActions">
                <button type="button" className="btnCancel" onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="btnSave" disabled={loading}>
                  <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Change Password Card */}
        <div className="settingsCard">
          <div className="cardHeader">
            <FaKey /> Change Password
          </div>
          <form onSubmit={handlePasswordUpdate}>
            <div className="formGroup">
              <label>Current Password</label>
              <div className="passwordInputWrapper">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  className="passwordToggle"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="formRow">
              <div className="formGroup">
                <label>New Password</label>
                <div className="passwordInputWrapper">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password (min 8 chars)"
                    required
                  />
                  <button
                    type="button"
                    className="passwordToggle"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
              <div className="formGroup">
                <label>Confirm Password</label>
                <div className="passwordInputWrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm new password"
                    required
                  />
                  <button
                    type="button"
                    className="passwordToggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            <div className="passwordHint">
              <small>Password must contain uppercase, lowercase, and numbers (min 8 characters)</small>
            </div>

            <button type="submit" className="btnSave" disabled={loading}>
              <FaLock /> {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Notification Preferences Card */}
        <div className="settingsCard">
          <div className="cardHeader">
            <FaBell /> Notification Preferences
          </div>
          <div className="preferenceItem">
            <div className="preferenceInfo">
              <span>Email Notifications</span>
              <p>Receive email updates about system activities</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                name="emailNotifications"
                checked={preferences.emailNotifications}
                onChange={handlePreferenceChange}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="preferenceItem">
            <div className="preferenceInfo">
              <span>Exam Reminders</span>
              <p>Get reminders about upcoming exams and deadlines</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                name="examReminders"
                checked={preferences.examReminders}
                onChange={handlePreferenceChange}
              />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="preferenceItem">
            <div className="preferenceInfo">
              <span>Two-Factor Authentication</span>
              <p>Add an extra layer of security to your account</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                name="twoFactorAuth"
                checked={preferences.twoFactorAuth}
                onChange={handlePreferenceChange}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Appearance Card */}
        <div className="settingsCard">
          <div className="cardHeader">
            <FaMoon /> Appearance
          </div>
          <div className="preferenceItem">
            <div className="preferenceInfo">
              <span>Dark Mode</span>
              <p>Switch between light and dark theme</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                name="darkMode"
                checked={preferences.darkMode}
                onChange={handlePreferenceChange}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Language Card */}
        <div className="settingsCard">
          <div className="cardHeader">
            <FaLanguage /> Language Preference
          </div>
          <div className="formGroup">
            <select name="language" value={preferences.language} onChange={handlePreferenceChange}>
              <option value="english">🇬🇧 English</option>
              <option value="amharic">🇪🇹 አማርኛ (Amharic)</option>
              <option value="afaan_oromo">🇪🇹 Afaan Oromo</option>
            </select>
          </div>
        </div>
      </div>

      <style>{`
        .profileSettingsTab { padding: 20px; max-width: 1200px; margin: 0 auto; }
        .profileHeader { text-align: center; margin-bottom: 30px; }
        .profileAvatar { font-size: 80px; }
        .profileHeader h2 { margin: 10px 0 5px 0; color: #2c3e50; }
        .roleBadge { display: inline-block; padding: 4px 12px; border-radius: 20px; color: white; font-size: 12px; margin-bottom: 10px; }
        .profileEmail { color: #7f8c8d; margin: 0; }
        .settingsGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; }
        .settingsCard { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .cardHeader { font-size: 18px; font-weight: 600; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #27ae60; display: flex; align-items: center; gap: 10px; }
        .formRow { display: flex; gap: 15px; margin-bottom: 15px; }
        .formRow .formGroup { flex: 1; }
        .formGroup { margin-bottom: 15px; }
        .formGroup label { display: block; font-weight: 500; margin-bottom: 5px; color: #333; }
        .formGroup input, .formGroup select { width: 100%; padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
        .formGroup input:focus, .formGroup select:focus { outline: none; border-color: #27ae60; }
        .passwordInputWrapper { position: relative; }
        .passwordInputWrapper input { padding-right: 40px; }
        .passwordToggle { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #999; }
        .passwordHint { margin-bottom: 15px; }
        .formActions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 15px; }
        .btnEdit { background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btnCancel { background: #6c757d; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
        .btnSave { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btnSave:disabled { opacity: 0.6; cursor: not-allowed; }
        .preferenceItem { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
        .preferenceItem:last-child { border-bottom: none; }
        .preferenceInfo span { font-weight: 500; display: block; margin-bottom: 5px; }
        .preferenceInfo p { margin: 0; font-size: 12px; color: #7f8c8d; }
        .switch { position: relative; display: inline-block; width: 50px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: 0.4s; border-radius: 24px; }
        .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: white; transition: 0.4s; border-radius: 50%; }
        input:checked + .slider { background-color: #27ae60; }
        input:checked + .slider:before { transform: translateX(26px); }
        @media (max-width: 768px) {
          .settingsGrid { grid-template-columns: 1fr; }
          .formRow { flex-direction: column; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default ProfileSettingsTab;