// eeep-frontend/src/pages/teacher/components/ProfileTab.js
// COMPLETE FIXED - Using name, fatherName, grandfatherName
// FULLY RESPONSIVE - Mobile + PC
// COMPLETE FIXED - Supports both local and production

import React, { useState } from 'react';
import {
  FaUser, FaEnvelope, FaGraduationCap, FaChalkboardTeacher,
  FaEdit, FaSave, FaTimes, FaSpinner, FaUserCircle,
  FaPhone, FaMapMarkerAlt, FaIdCard, FaCalendarAlt,
  FaCheckCircle, FaUserTie, FaUsers, FaSchool
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ProfileTab = ({ user, onRefresh, primaryColor }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Handle window resize for mobile detection
  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Profile data with camelCase and full name fields
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || '',
    phone: user?.phone || user?.teacher?.phone || '',
    address: user?.address || user?.teacher?.address || '',
    qualification: user?.teacher?.qualification || '',
    specialization: user?.teacher?.specialization || user?.specialization || '',
    department: user?.teacher?.department || 'Natural Science',
    idNumber: user?.teacher?.idNumber || user?.idNumber || '',
    joinDate: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Not specified'
  });

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  // Phone number input handler - only allow numbers, +, spaces, and hyphens
  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // Allow only numbers, +, spaces, and hyphens
    const phoneRegex = /^[0-9+\s-]*$/;

    if (phoneRegex.test(value) || value === '') {
      setProfileData({ ...profileData, phone: value });
    }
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
          name: profileData.name,
          fatherName: profileData.fatherName,
          grandfatherName: profileData.grandfatherName,
          email: profileData.email,
          phone: profileData.phone,
          address: profileData.address,
          qualification: profileData.qualification,
          specialization: profileData.specialization
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        if (onRefresh) onRefresh();
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(data.error?.message || 'Update failed');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getDepartmentIcon = () => {
    return profileData.department === 'Natural Science' ? '🔬' :
      profileData.department === 'Social Science' ? '📚' : '📖';
  };

  const getDepartmentColor = () => {
    return profileData.department === 'Natural Science' ? '#2ecc71' :
      profileData.department === 'Social Science' ? '#e67e22' : '#27ae60';
  };

  const getFullName = () => {
    return `${profileData.name} ${profileData.fatherName} ${profileData.grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  const getInitials = () => {
    const first = profileData.name?.charAt(0) || '';
    const second = profileData.fatherName?.charAt(0) || '';
    return `${first}${second}`.toUpperCase();
  };

  const getQualificationOptions = () => {
    if (profileData.department === 'Natural Science') {
      return [
        { value: '', label: 'Select Qualification' },
        { value: 'BSc', label: 'BSc (Bachelor of Science)' },
        { value: 'MSc', label: 'MSc (Master of Science)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    } else if (profileData.department === 'Social Science') {
      return [
        { value: '', label: 'Select Qualification' },
        { value: 'BA', label: 'BA (Bachelor of Arts)' },
        { value: 'MA', label: 'MA (Master of Arts)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    }
    return [
      { value: '', label: 'Select Qualification' },
      { value: 'BSc', label: 'BSc (Bachelor of Science)' },
      { value: 'MSc', label: 'MSc (Master of Science)' },
      { value: 'BA', label: 'BA (Bachelor of Arts)' },
      { value: 'MA', label: 'MA (Master of Arts)' },
      { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
    ];
  };

  const getSpecializationSuggestions = () => {
    if (profileData.department === 'Natural Science') {
      return ['Biology', 'Chemistry', 'Physics', 'Mathematics'];
    } else if (profileData.department === 'Social Science') {
      return ['History', 'Geography', 'Economics', 'Civics'];
    }
    return ['English', 'Mathematics', 'Biology', 'Chemistry', 'Physics', 'History', 'Geography', 'Economics', 'Citizenship Education'];
  };

  return (
    <div className="profile-section">
      {/* Profile Header with Avatar */}
      <div className="profile-header">
        <div className="profile-avatar" style={{ background: getDepartmentColor() }}>
          {getInitials() || <FaUserCircle size={50} />}
        </div>
        <div className="profile-title">
          <h2>{getFullName()}</h2>
          <p className="profile-role" style={{ color: primaryColor }}>
            {getDepartmentIcon()} {profileData.specialization} Teacher • {profileData.department} Department
          </p>
        </div>
        <button
          className="btn-edit-profile"
          onClick={() => setIsEditing(!isEditing)}
          style={{ background: primaryColor }}
        >
          {isEditing ? <FaTimes /> : <FaEdit />} {!isMobile && (isEditing ? 'Cancel' : 'Edit Profile')}
        </button>
      </div>

      {/* Profile Info Grid */}
      <div className="profile-info-grid">
        <div className="info-group">
          <label><FaUser /> Full Name</label>
          {isEditing ? (
            <div className="edit-fields">
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleChange}
                placeholder="First Name"
              />
              <input
                type="text"
                name="fatherName"
                value={profileData.fatherName}
                onChange={handleChange}
                placeholder="Father's Name"
              />
              <input
                type="text"
                name="grandfatherName"
                value={profileData.grandfatherName}
                onChange={handleChange}
                placeholder="Grandfather's Name"
              />
            </div>
          ) : (
            <div className="display-fields">
              <p><strong>Name:</strong> {profileData.name || 'Not provided'}</p>
              <p><strong>Father's Name:</strong> {profileData.fatherName || 'Not provided'}</p>
              <p><strong>Grandfather's Name:</strong> {profileData.grandfatherName || 'Not provided'}</p>
            </div>
          )}
        </div>

        <div className="info-group">
          <label><FaEnvelope /> Email</label>
          {isEditing ? (
            <input type="email" name="email" value={profileData.email} onChange={handleChange} />
          ) : (
            <p>{profileData.email}</p>
          )}
        </div>

        <div className="info-group">
          <label><FaPhone /> Phone Number</label>
          {isEditing ? (
            <input
              type="tel"
              name="phone"
              value={profileData.phone}
              onChange={handlePhoneChange}
              placeholder="+251 XXX XXX XXX"
              pattern="[0-9+\s-]*"
            />
          ) : (
            <p>{profileData.phone || 'Not provided'}</p>
          )}
        </div>

        <div className="info-group">
          <label><FaMapMarkerAlt /> Address</label>
          {isEditing ? (
            <textarea
              name="address"
              value={profileData.address}
              onChange={handleChange}
              rows="2"
              placeholder="Enter your address"
            />
          ) : (
            <p>{profileData.address || 'Not provided'}</p>
          )}
        </div>

        <div className="info-group">
          <label><FaGraduationCap /> Qualification</label>
          {isEditing ? (
            <select name="qualification" value={profileData.qualification} onChange={handleChange}>
              {getQualificationOptions().map(opt => (
                <option key={opt.value} value={opt.value} disabled={!opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <p>{profileData.qualification || 'Not provided'}</p>
          )}
        </div>

        <div className="info-group">
          <label><FaChalkboardTeacher /> Specialization</label>
          {isEditing ? (
            <>
              <input
                type="text"
                name="specialization"
                value={profileData.specialization}
                onChange={handleChange}
                placeholder="e.g., Biology, Mathematics, English"
                list="specializations"
              />
              <datalist id="specializations">
                {getSpecializationSuggestions().map(spec => (
                  <option key={spec} value={spec} />
                ))}
              </datalist>
              <small className="hint-text">Start typing for suggestions</small>
            </>
          ) : (
            <p className="specialization-value">{profileData.specialization || 'Not provided'}</p>
          )}
        </div>

        <div className="info-group">
          <label><FaSchool /> Department</label>
          <p style={{ color: getDepartmentColor(), fontWeight: 'bold', fontSize: '16px' }}>
            {getDepartmentIcon()} {profileData.department}
          </p>
        </div>

        {profileData.idNumber && (
          <div className="info-group">
            <label><FaIdCard /> Teacher ID</label>
            <p>{profileData.idNumber}</p>
          </div>
        )}

        <div className="info-group">
          <label><FaCalendarAlt /> Member Since</label>
          <p>{profileData.joinDate}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="profile-stats">
        <div className="stat-card-small" style={{ borderLeftColor: primaryColor }}>
          <FaCheckCircle className="stat-icon-small" style={{ color: primaryColor }} />
          <div className="stat-info-small">
            <span className="stat-label-small">Status</span>
            <span className="stat-value-small" style={{ color: primaryColor }}>Active ✓</span>
          </div>
        </div>
        <div className="stat-card-small" style={{ borderLeftColor: '#3498db' }}>
          <FaUsers className="stat-icon-small" style={{ color: '#3498db' }} />
          <div className="stat-info-small">
            <span className="stat-label-small">Role</span>
            <span className="stat-value-small">Teacher</span>
          </div>
        </div>
        <div className="stat-card-small" style={{ borderLeftColor: '#9b59b6' }}>
          <FaUserTie className="stat-icon-small" style={{ color: '#9b59b6' }} />
          <div className="stat-info-small">
            <span className="stat-label-small">Department</span>
            <span className="stat-value-small">{profileData.department}</span>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="profile-actions">
          <button className="btn-save" onClick={handleSave} disabled={loading} style={{ background: primaryColor }}>
            {loading ? <FaSpinner className="spinning" /> : <FaSave />}
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      <style>{`
        .profile-section {
          max-width: 900px;
          margin: 0 auto;
          background: white;
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        
        /* Profile Header */
        .profile-header {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 32px;
          flex-wrap: wrap;
        }
        
        .profile-avatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 40px;
          font-weight: bold;
          color: white;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .profile-title {
          flex: 1;
        }
        
        .profile-title h2 {
          margin: 0 0 8px 0;
          font-size: 24px;
          color: #1e293b;
        }
        
        .profile-role {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        
        .btn-edit-profile {
          border: none;
          padding: 10px 24px;
          border-radius: 30px;
          color: white;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }
        
        .btn-edit-profile:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }
        
        /* Profile Info Grid */
        .profile-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 24px;
        }
        
        .info-group {
          background: #f8fafc;
          padding: 16px;
          border-radius: 16px;
          transition: all 0.2s;
        }
        
        .info-group:hover {
          background: #f1f5f9;
        }
        
        .info-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #64748b;
          margin-bottom: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .info-group label svg {
          font-size: 14px;
        }
        
        .info-group p {
          margin: 0;
          font-size: 15px;
          color: #1e293b;
          font-weight: 500;
          word-break: break-word;
        }
        
        .display-fields {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .display-fields p {
          margin: 0;
          font-size: 14px;
        }
        
        .display-fields p strong {
          color: #64748b;
          font-weight: 500;
          min-width: 120px;
          display: inline-block;
        }
        
        .specialization-value {
          color: ${primaryColor};
          font-weight: 600;
        }
        
        /* Edit Fields */
        .edit-fields {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        
        .edit-fields input, 
        .info-group input, 
        .info-group select,
        .info-group textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          transition: all 0.2s;
          font-family: inherit;
        }
        
        .edit-fields input:focus, 
        .info-group input:focus, 
        .info-group select:focus,
        .info-group textarea:focus {
          outline: none;
          border-color: ${primaryColor};
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }
        
        .hint-text {
 display: block;
          margin-top: 6px;
          font-size: 11px;
          color: #94a3b8;
        }
        
        /* Profile Stats */
        .profile-stats {
          display: flex;
          gap: 16px;
          margin-top: 8px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        
        .stat-card-small {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: #f8fafc;
          border-radius: 12px;
          border-left: 3px solid;
        }
        
        .stat-icon-small {
          font-size: 24px;
        }
        
        .stat-info-small {
          display: flex;
          flex-direction: column;
        }
        
        .stat-label-small {
          font-size: 11px;
          color: #64748b;
          text-transform: uppercase;
        }
        
        .stat-value-small {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
        }
        
        /* Profile Actions */
        .profile-actions {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          text-align: right;
        }
        
        .btn-save {
          border: none;
          padding: 10px 28px;
          border-radius: 12px;
          color: white;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        
        .btn-save:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }
        
        .btn-save:disabled {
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
        
        /* =========================================== */
        /* MOBILE RESPONSIVE (max-width: 768px) */
        /* =========================================== */
        @media (max-width: 768px) {
          .profile-section {
            padding: 20px;
          }
          
          .profile-header {
            flex-direction: column;
            text-align: center;
            gap: 16px;
          }
          
          .profile-avatar {
            width: 80px;
            height: 80px;
            font-size: 32px;
          }
          
          .profile-title h2 {
            font-size: 20px;
          }
          
          .btn-edit-profile {
            padding: 8px 20px;
            font-size: 13px;
          }
          
          .profile-info-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .info-group {
            padding: 14px;
          }
          
          .display-fields p {
            font-size: 13px;
          }
          
          .display-fields p strong {
            min-width: 100px;
          }
          
          .profile-stats {
            flex-direction: column;
          }
          
          .stat-card-small {
            width: 100%;
          }
          
          .profile-actions {
            text-align: center;
          }
          
          .btn-save {
            width: 100%;
            justify-content: center;
          }
        }
        
        /* =========================================== */
        /* SMALL MOBILE (max-width: 480px) */
        /* =========================================== */
        @media (max-width: 480px) {
          .profile-section {
            padding: 16px;
          }
          
          .profile-avatar {
            width: 70px;
            height: 70px;
            font-size: 28px;
          }
          
          .profile-title h2 {
            font-size: 18px;
          }
          
          .profile-role {
            font-size: 12px;
          }
          
          .info-group {
            padding: 12px;
          }
          
          .info-group label {
            font-size: 11px;
          }
          
          .info-group p {
            font-size: 13px;
          }
          
          .edit-fields input, 
          .info-group input, 
          .info-group select,
          .info-group textarea {
            padding: 8px 10px;
            font-size: 13px;
          }
          
          .stat-value-small {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProfileTab;