// eeep-frontend/src/pages/teacher/components/SettingsTab.js
// COMPLETE FIXED - Using name, fatherName, grandfatherName
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaGraduationCap, FaChalkboardTeacher, FaSave, FaEdit, FaTimes, FaEye, FaEyeSlash, FaBell, FaMoon, FaLanguage, FaSpinner, FaCheckCircle, FaUserFriends } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const SettingsTab = ({ user, onRefresh, primaryColor = '#27ae60' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('english');

  // Get teacher data from user
  const teacherDepartment = user?.teacher?.department || user?.department || 'Both';
  const teacherSubject = user?.teacher?.specialization || user?.specialization || '';
  const currentQualification = user?.teacher?.qualification || 'MSc';

  // Get full name from name, fatherName, grandfatherName
  const getFullName = () => {
    const name = profileData.name || '';
    const fatherName = profileData.fatherName || '';
    const grandfatherName = profileData.grandfatherName || '';
    return `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  // Dynamic qualification options based on department
  const getQualificationOptions = () => {
    if (teacherDepartment === 'Natural Science') {
      return [
        { value: 'BSc', label: 'BSc (Bachelor of Science)' },
        { value: 'MSc', label: 'MSc (Master of Science)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    } else if (teacherDepartment === 'Social Science') {
      return [
        { value: 'BA', label: 'BA (Bachelor of Arts)' },
        { value: 'MA', label: 'MA (Master of Arts)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    }
    return [
      { value: 'BSc', label: 'BSc (Bachelor of Science)' },
      { value: 'MSc', label: 'MSc (Master of Science)' },
      { value: 'BA', label: 'BA (Bachelor of Arts)' },
      { value: 'MA', label: 'MA (Master of Arts)' },
      { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
    ];
  };

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || '',
    qualification: currentQualification,
    specialization: teacherSubject,
    department: teacherDepartment
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    examReminders: true,
    darkMode: false,
    language: 'english'
  });

  const qualificationOptions = getQualificationOptions();

  // Load preferences from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('teacherDarkMode');
    if (savedDarkMode !== null) {
      setDarkMode(savedDarkMode === 'true');
      setPreferences(prev => ({ ...prev, darkMode: savedDarkMode === 'true' }));
    }
    const savedLanguage = localStorage.getItem('teacherLanguage');
    if (savedLanguage) {
      setLanguage(savedLanguage);
      setPreferences(prev => ({ ...prev, language: savedLanguage }));
    }
  }, []);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePreferenceChange = (e) => {
    const { name, type, checked, value } = e.target;
    const newValue = type === 'checkbox' ? checked : value;

    setPreferences({
      ...preferences,
      [name]: newValue
    });

    if (name === 'darkMode') {
      setDarkMode(checked);
      localStorage.setItem('teacherDarkMode', checked);
      if (checked) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    }
    if (name === 'language') {
      setLanguage(value);
      localStorage.setItem('teacherLanguage', value);
    }

    toast.success(`${name.replace(/([A-Z])/g, ' $1').trim()} updated`);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      console.log('📤 Updating profile:', profileData);

      // Update user profile (using name, fatherName, grandfatherName)
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileData.name,
          fatherName: profileData.fatherName,
          grandfatherName: profileData.grandfatherName,
          email: profileData.email,
          qualification: profileData.qualification,
          specialization: profileData.specialization
        })
      });

      const data = await response.json();
      console.log('📥 Update response:', data);

      if (data.success) {
        toast.success('✅ Profile updated successfully!');
        setIsEditing(false);

        // Update local user data
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        storedUser.name = profileData.name;
        storedUser.fatherName = profileData.fatherName;
        storedUser.grandfatherName = profileData.grandfatherName;
        storedUser.email = profileData.email;
        if (storedUser.teacher) {
          storedUser.teacher.qualification = profileData.qualification;
          storedUser.teacher.specialization = profileData.specialization;
        }
        localStorage.setItem('user', JSON.stringify(storedUser));

        if (onRefresh) onRefresh();
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(data.error?.message || 'Update failed');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!passwordData.currentPassword) {
      toast.error('Please enter current password');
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
        toast.success('✅ Password changed successfully!');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(data.error?.message || 'Password change failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentColor = () => {
    if (teacherDepartment === 'Natural Science') return '#2ecc71';
    if (teacherDepartment === 'Social Science') return '#e67e22';
    return primaryColor;
  };

  const getDepartmentIcon = () => {
    if (teacherDepartment === 'Natural Science') return '🔬';
    if (teacherDepartment === 'Social Science') return '📚';
    return '📖';
  };

  const getQualificationHint = () => {
    if (teacherDepartment === 'Natural Science') {
      return 'Natural Science teachers can have: BSc, MSc, PhD';
    } else if (teacherDepartment === 'Social Science') {
      return 'Social Science teachers can have: BA, MA, PhD';
    }
    return 'Teachers can have any qualification';
  };

  const fullName = getFullName();

  return (
    <div className="teacher-settings-tab">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar" style={{ background: getDepartmentColor() }}>
          {profileData.name?.charAt(0) || 'T'}
        </div>
        <h2>{fullName || 'Teacher'}</h2>
        <div className="teacher-badges">
          <span className="badge department" style={{ background: getDepartmentColor() }}>
            {getDepartmentIcon()} {teacherDepartment}
          </span>
          <span className="badge subject">{teacherSubject}</span>
          <span className="badge qualification">{profileData.qualification}</span>
        </div>
      </div>

      <div className="settings-grid">
        {/* Profile Information Card */}
        <div className="settings-card">
          <div className="card-header"><FaUserFriends /> Profile Information</div>

          {!isEditing ? (
            <div className="profile-view">
              <div className="info-row">
                <label><FaUser /> Full Name:</label>
                <p>{fullName || 'Not provided'}</p>
              </div>
              <div className="info-row">
                <label><FaUser /> Name:</label>
                <p>{profileData.name || 'Not provided'}</p>
              </div>
              <div className="info-row">
                <label><FaUser /> Father Name:</label>
                <p>{profileData.fatherName || 'Not provided'}</p>
              </div>
              <div className="info-row">
                <label><FaUser /> Grandfather Name:</label>
                <p>{profileData.grandfatherName || 'Not provided'}</p>
              </div>
              <div className="info-row">
                <label><FaEnvelope /> Email:</label>
                <p>{profileData.email}</p>
              </div>
              <div className="info-row">
                <label>Department:</label>
                <p style={{ color: getDepartmentColor(), fontWeight: 'bold' }}>{profileData.department}</p>
              </div>
              <div className="info-row">
                <label><FaChalkboardTeacher /> Specialization:</label>
                <p>{profileData.specialization}</p>
              </div>
              <div className="info-row">
                <label><FaGraduationCap /> Qualification:</label>
                <p>{profileData.qualification}</p>
              </div>
              <button className="btn-edit" onClick={() => setIsEditing(true)} style={{ background: primaryColor }}>
                <FaEdit /> Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label>Name *</label>
                <input type="text" name="name" value={profileData.name} onChange={handleProfileChange} placeholder="Your name" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Father Name</label>
                  <input type="text" name="fatherName" value={profileData.fatherName} onChange={handleProfileChange} placeholder="Father's name" />
                </div>
                <div className="form-group">
                  <label>Grandfather Name</label>
                  <input type="text" name="grandfatherName" value={profileData.grandfatherName} onChange={handleProfileChange} placeholder="Grandfather's name" />
                </div>
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" name="email" value={profileData.email} onChange={handleProfileChange} required />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input type="text" value={profileData.department} disabled className="disabled-field" />
                <small>Department cannot be changed</small>
              </div>
              <div className="form-group">
                <label>Specialization *</label>
                <input type="text" name="specialization" value={profileData.specialization} onChange={handleProfileChange} required />
              </div>
              <div className="form-group">
                <label>Qualification *</label>
                <select name="qualification" value={profileData.qualification} onChange={handleProfileChange} required>
                  {qualificationOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <small className="hint-text">{getQualificationHint()}</small>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsEditing(false)}>
                  <FaTimes /> Cancel
                </button>
                <button type="submit" className="btn-save" disabled={loading} style={{ background: primaryColor }}>
                  {loading ? <><FaSpinner className="spinning" /> Saving...</> : <><FaSave /> Save Changes</>}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Change Password Card */}
        <div className="settings-card">
          <div className="card-header"><FaEyeSlash /> Change Password</div>
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label>Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                />
                <button type="button" className="password-toggle" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                  {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password (min 8 chars)"
                    required
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowNewPassword(!showNewPassword)}>
                    {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    required
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>
            <div className="password-hint">
              <small>Password must be at least 8 characters long</small>
            </div>
            <button type="submit" className="btn-save-password" disabled={loading} style={{ background: primaryColor }}>
              {loading ? <FaSpinner className="spinning" /> : <FaSave />} {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Notification Preferences Card */}
        <div className="settings-card">
          <div className="card-header"><FaBell /> Notification Preferences</div>
          <div className="preference-item">
            <div className="preference-info">
              <span>Email Notifications</span>
              <p>Receive email updates about system activities</p>
            </div>
            <label className="switch">
              <input type="checkbox" name="emailNotifications" checked={preferences.emailNotifications} onChange={handlePreferenceChange} />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="preference-item">
            <div className="preference-info">
              <span>Exam Reminders</span>
              <p>Get reminders about upcoming exams and deadlines</p>
            </div>
            <label className="switch">
              <input type="checkbox" name="examReminders" checked={preferences.examReminders} onChange={handlePreferenceChange} />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Appearance Card */}
        <div className="settings-card">
          <div className="card-header"><FaMoon /> Appearance</div>
          <div className="preference-item">
            <div className="preference-info">
              <span>Dark Mode</span>
              <p>Switch between light and dark theme</p>
            </div>
            <label className="switch">
              <input type="checkbox" name="darkMode" checked={preferences.darkMode} onChange={handlePreferenceChange} />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Language Card */}
        <div className="settings-card">
          <div className="card-header"><FaLanguage /> Language</div>
          <div className="form-group">
            <select name="language" value={preferences.language} onChange={handlePreferenceChange}>
              <option value="english">English</option>
              <option value="amharic">አማርኛ (Amharic)</option>
              <option value="afaan_oromo">Afaan Oromo</option>
            </select>
          </div>
        </div>
      </div>

      <style>{`
        .teacher-settings-tab { max-width: 1200px; margin: 0 auto; padding: 20px; }
        
        .profile-header { text-align: center; margin-bottom: 30px; padding: 30px; background: white; border-radius: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .profile-avatar { width: 100px; height: 100px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: bold; color: white; margin: 0 auto 15px; }
        .teacher-badges { display: flex; gap: 10px; justify-content: center; margin-top: 15px; flex-wrap: wrap; }
        .badge { padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; color: white; }
        .badge.subject { background: #3498db; }
        .badge.qualification { background: #9b59b6; }
        
        .settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 25px; }
        .settings-card { background: white; border-radius: 20px; padding: 25px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); transition: all 0.3s ease; }
        .settings-card:hover { transform: translateY(-3px); box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .card-header { font-size: 18px; font-weight: 600; color: #2c3e50; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid #27ae60; display: flex; align-items: center; gap: 10px; }
        
        .profile-view .info-row { margin-bottom: 15px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
        .profile-view label { font-weight: 600; color: #7f8c8d; font-size: 12px; display: block; margin-bottom: 4px; }
        .profile-view p { margin: 0; font-size: 15px; color: #2c3e50; }
        
        .form-group { margin-bottom: 18px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; color: #2c3e50; font-size: 13px; }
        .form-group input, .form-group select { width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 10px; font-size: 14px; }
        .form-group input:focus, .form-group select:focus { outline: none; border-color: #27ae60; box-shadow: 0 0 0 3px rgba(39,174,96,0.1); }
        .disabled-field { background: #f8f9fa; color: #95a5a6; cursor: not-allowed; }
        
        .form-row { display: flex; gap: 15px; }
        .form-row .form-group { flex: 1; }
        
        .password-input-wrapper { position: relative; display: flex; align-items: center; }
        .password-input-wrapper input { flex: 1; padding-right: 45px; }
        .password-toggle { position: absolute; right: 12px; background: none; border: none; cursor: pointer; color: #95a5a6; font-size: 16px; }
        .password-toggle:hover { color: #27ae60; }
        .password-hint { margin-top: -10px; margin-bottom: 15px; }
        
        .hint-text { display: block; font-size: 11px; color: #95a5a6; margin-top: 4px; }
        
        .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; }
        .btn-edit, .btn-save, .btn-cancel, .btn-save-password { padding: 10px 20px; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; transition: all 0.3s ease; }
        .btn-edit { color: white; width: 100%; justify-content: center; }
        .btn-edit:hover { opacity: 0.85; transform: translateY(-1px); }
        .btn-save, .btn-save-password { color: white; }
        .btn-save:hover, .btn-save-password:hover { opacity: 0.85; transform: translateY(-1px); }
        .btn-cancel { background: #e0e0e0; color: #2c3e50; }
        .btn-cancel:hover { background: #d0d0d0; }
        
        .preference-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
        .preference-item:last-child { border-bottom: none; }
        .preference-info span { font-weight: 500; color: #2c3e50; }
        .preference-info p { margin: 4px 0 0; font-size: 12px; color: #7f8c8d; }
        
        .switch { position: relative; display: inline-block; width: 50px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: 0.4s; border-radius: 34px; }
        .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: white; transition: 0.4s; border-radius: 50%; }
        input:checked + .slider { background-color: #27ae60; }
        input:checked + .slider:before { transform: translateX(26px); }
        
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        /* Dark Mode Styles */
        body.dark-mode .settings-card,
        body.dark-mode .profile-header { background: #2d2d2d; color: #fff; }
        body.dark-mode .card-header { color: #fff; border-bottom-color: #27ae60; }
        body.dark-mode .info-row p { color: #ddd; }
        body.dark-mode .form-group input,
        body.dark-mode .form-group select { background: #3d3d3d; border-color: #555; color: #fff; }
        body.dark-mode .disabled-field { background: #3d3d3d; color: #aaa; }
        
        @media (max-width: 768px) { 
          .settings-grid { grid-template-columns: 1fr; } 
          .form-row { flex-direction: column; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default SettingsTab;