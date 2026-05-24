// eeep-frontend/src/pages/auth/ForcePasswordChange.js
// COMPLETE FIXED - Redirects to dashboard after password change

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle,
  FaSchool, FaChalkboardTeacher, FaUserShield, FaUser, FaEnvelope,
  FaLock, FaKey, FaSpinner
} from 'react-icons/fa';
import { forcePasswordChange } from '../../store/slices/authSlice';
import schoolBg from '../../assets/images/school.png';
import adminBg from '../../assets/images/admin.png';
import teacherBg from '../../assets/images/teachers.png';

const GreenSpinner = ({ size = 'small', text = 'Changing password...' }) => {
  if (size === 'small') {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
        <div className="btn-green-spinner">
          <div className="btn-spinner-circle"></div>
          <div className="btn-spinner-circle"></div>
          <div className="btn-spinner-circle"></div>
          <div className="btn-spinner-circle"></div>
        </div>
        <span className="spinner-text">{text}</span>
      </div>
    );
  }
  return null;
};

const ForcePasswordChange = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const [user, setUser] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  let redirectTimer = null;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const userRole = location.state?.role || '';
  const isSchool = userRole === 'school';
  const isTeacher = userRole === 'teacher';
  const isAdmin = userRole === 'subadmin' || userRole === 'superadmin';

  const getBackgroundImage = () => {
    if (isSchool) return schoolBg;
    if (isTeacher) return teacherBg;
    if (isAdmin) return adminBg;
    return null;
  };

  const getGradient = () => {
    if (isTeacher) return 'linear-gradient(135deg, #2c6e9e 0%, #1a4a6e 100%)';
    return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  };

  const getDashboardUrl = () => {
    if (isTeacher) return '/dashboard/teacher';
    if (isSchool) return '/dashboard/school';
    if (isAdmin) return '/dashboard/admin';
    return '/dashboard/admin';
  };

  const getRoleDisplayName = () => {
    if (isSchool) return 'School Administrator';
    if (isTeacher) return 'Teacher';
    if (isAdmin) return 'Administrator';
    return 'User';
  };

  const getRoleIcon = () => {
    if (isSchool) return <FaSchool size={isMobile ? 24 : 28} />;
    if (isTeacher) return <FaChalkboardTeacher size={isMobile ? 24 : 28} />;
    if (isAdmin) return <FaUserShield size={isMobile ? 24 : 28} />;
    return <FaUser size={isMobile ? 24 : 28} />;
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token || !storedUser) {
      const loginUrl = isAdmin ? '/auth/admin-login' : isTeacher ? '/auth/teacher-login' : '/auth/school-login';
      navigate(loginUrl, { replace: true });
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.log('Error parsing user:', error.message);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, []);

  const getUserFullName = () => {
    if (!user) return getRoleDisplayName();
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || getRoleDisplayName();
  };

  const requirements = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: isAdmin,
  };

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= requirements.minLength) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (requirements.requireSpecial && /[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'newPassword') checkPasswordStrength(value);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.newPassword) {
      setError('Please enter a new password');
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (formData.newPassword.length < requirements.minLength) {
      setError(`Password must be at least ${requirements.minLength} characters`);
      return;
    }
    if (!/[A-Z]/.test(formData.newPassword)) {
      setError('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[a-z]/.test(formData.newPassword)) {
      setError('Password must contain at least one lowercase letter');
      return;
    }
    if (!/[0-9]/.test(formData.newPassword)) {
      setError('Password must contain at least one number');
      return;
    }
    if (requirements.requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword)) {
      setError('Password must contain at least one special character');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const actualRole = user?.role || userRole;
      const result = await dispatch(forcePasswordChange({
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
        role: actualRole,
      })).unwrap();

      if (result.success) {
        setSuccess(`✅ ${result.message || 'Password changed successfully!'}`);
        setRedirecting(true);

        const dashboardUrl = getDashboardUrl();

        redirectTimer = setTimeout(() => {
          window.location.href = dashboardUrl;
        }, 1500);
      }
    } catch (err) {
      setError(err || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const getStrengthText = () => {
    const maxStrength = requirements.requireSpecial ? 5 : 4;
    if (passwordStrength === maxStrength) return { text: 'Strong', color: '#2ecc71' };
    if (passwordStrength >= maxStrength - 1) return { text: 'Good', color: '#f39c12' };
    if (passwordStrength >= 2) return { text: 'Weak', color: '#e74c3c' };
    return { text: 'Very Weak', color: '#c0392b' };
  };

  const strengthInfo = getStrengthText();
  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';
  const backgroundImage = getBackgroundImage();

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: backgroundImage ? `url(${backgroundImage})` : getGradient(),
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      padding: isMobile ? '16px' : '20px',
      position: 'relative'
    },
    overlay: backgroundImage ? {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(5px)'
    } : {},
    container: { maxWidth: isMobile ? '100%' : '500px', width: '100%', position: 'relative', zIndex: 1 },
    box: { background: '#ffffff', borderRadius: isMobile ? '16px' : '20px', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)', padding: isMobile ? '24px' : '40px' },
    header: { textAlign: 'center', marginBottom: isMobile ? '24px' : '30px' },
    iconCircle: { background: greenLight, width: isMobile ? '50px' : '60px', height: isMobile ? '50px' : '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: greenColor },
    title: { color: greenColor, fontSize: isMobile ? '24px' : '28px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
    subtitle: { color: '#666666', fontSize: isMobile ? '14px' : '16px', marginBottom: '5px' },
    userDetails: { background: '#f8f9fa', padding: isMobile ? '12px' : '15px', borderRadius: '10px', marginBottom: '15px', textAlign: 'left' },
    userDetailItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', fontSize: isMobile ? '13px' : '14px', flexWrap: 'wrap' },
    infoMessage: { color: '#888888', fontSize: isMobile ? '13px' : '14px', marginBottom: '15px' },
    roleBadge: { display: 'inline-block', background: greenLight, color: greenDark, padding: '5px 15px', borderRadius: '20px', fontSize: isMobile ? '11px' : '12px', fontWeight: '500' },
    errorMessage: { background: '#fee2e2', color: '#e74c3c', padding: isMobile ? '10px' : '12px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center', fontSize: isMobile ? '13px' : '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    successMessage: { background: greenLight, color: greenDark, padding: isMobile ? '10px' : '12px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center', fontSize: isMobile ? '13px' : '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexDirection: 'column' },
    redirectMessage: { fontSize: isMobile ? '12px' : '13px', marginTop: '8px', color: greenDark, display: 'flex', alignItems: 'center', gap: '8px' },
    formGroup: { marginBottom: isMobile ? '16px' : '20px' },
    label: { display: 'block', marginBottom: '8px', fontWeight: '500', color: '#2c3e50', fontSize: isMobile ? '13px' : '14px' },
    passwordWrapper: { position: 'relative' },
    inputIcon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: isMobile ? '14px' : '16px' },
    input: { width: '100%', padding: isMobile ? '10px 35px 10px 40px' : '12px 40px 12px 44px', border: '1px solid #e0e0e0', borderRadius: '10px', fontSize: isMobile ? '14px' : '16px', transition: 'border-color 0.3s ease', outline: 'none', boxSizing: 'border-box' },
    passwordToggle: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: isMobile ? '16px' : '18px', padding: '0' },
    strengthBar: { height: '4px', background: '#e0e0e0', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' },
    strengthFill: { height: '100%', transition: 'width 0.3s ease' },
    strengthText: { fontSize: '12px', marginTop: '4px', display: 'block' },
    passwordRequirements: { background: '#f8f9fa', padding: isMobile ? '12px' : '15px', borderRadius: '10px', marginBottom: '20px' },
    requirementsTitle: { fontSize: isMobile ? '13px' : '14px', fontWeight: 'bold', marginBottom: '10px', color: '#2c3e50' },
    requirementList: { listStyle: 'none', padding: 0, margin: 0 },
    requirementItem: { fontSize: isMobile ? '11px' : '12px', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '8px', color: '#666' },
    button: { width: '100%', padding: isMobile ? '12px' : '14px', background: greenColor, border: 'none', borderRadius: '10px', color: '#ffffff', fontSize: isMobile ? '14px' : '16px', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.3s ease', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    buttonDisabled: { opacity: 0.7, cursor: 'not-allowed' },
    footer: { textAlign: 'center', marginTop: '20px', fontSize: isMobile ? '11px' : '12px', color: '#888' }
  };

  if (redirecting) {
    return (
      <div style={styles.page}>
        {backgroundImage && <div style={styles.overlay}></div>}
        <div style={styles.container}>
          <div style={styles.box}>
            <div style={styles.header}>
              <div style={styles.iconCircle}>{getRoleIcon()}</div>
              <h2 style={styles.title}><FaCheckCircle style={{ color: greenColor }} /> Password Changed!</h2>
            </div>
            <div style={styles.successMessage}>
              <FaCheckCircle size={isMobile ? 24 : 32} style={{ color: greenColor }} />
              <p>{success}</p>
              <div style={styles.redirectMessage}>
                <FaSpinner className="spinning" />
                Redirecting to dashboard...
              </div>
            </div>
          </div>
        </div>
        <style>{`
          .spinning { animation: spin 1s linear infinite; }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {backgroundImage && <div style={styles.overlay}></div>}
      <div style={styles.container}>
        <div style={styles.box}>
          <div style={styles.header}>
            <div style={styles.iconCircle}>{getRoleIcon()}</div>
            <h2 style={styles.title}><FaKey style={{ color: greenColor }} /> Change Your Password</h2>
            <p style={styles.subtitle}>Welcome, {getUserFullName()}!</p>
            <div style={styles.userDetails}>
              {user?.name && <div style={styles.userDetailItem}><FaUser style={{ color: greenColor }} /><span><strong>Name:</strong> {user.name}</span></div>}
              {user?.fatherName && <div style={styles.userDetailItem}><FaUser style={{ color: greenColor }} /><span><strong>Father Name:</strong> {user.fatherName}</span></div>}
              {user?.grandfatherName && <div style={styles.userDetailItem}><FaUser style={{ color: greenColor }} /><span><strong>Grandfather Name:</strong> {user.grandfatherName}</span></div>}
              {user?.email && <div style={styles.userDetailItem}><FaEnvelope style={{ color: greenColor }} /><span><strong>Email:</strong> {user.email}</span></div>}
            </div>
            <p style={styles.infoMessage}>Please set a new password to continue.</p>
            <div style={styles.roleBadge}>{getRoleDisplayName()}</div>
          </div>

          {error && <div style={styles.errorMessage}><FaTimesCircle /> {error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}><FaLock size={12} /> New Password</label>
              <div style={styles.passwordWrapper}>
                <span style={styles.inputIcon}><FaLock size={isMobile ? 14 : 16} /></span>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  style={styles.input}
                  required
                />
                <button type="button" style={styles.passwordToggle} onClick={() => setShowNewPassword(!showNewPassword)}>
                  {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {formData.newPassword && (
                <>
                  <div style={styles.strengthBar}>
                    <div style={{
                      ...styles.strengthFill,
                      width: `${(passwordStrength / (requirements.requireSpecial ? 5 : 4)) * 100}%`,
                      background: strengthInfo.color
                    }} />
                  </div>
                  <span style={{ ...styles.strengthText, color: strengthInfo.color }}>{strengthInfo.text}</span>
                </>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}><FaCheckCircle size={12} /> Confirm New Password</label>
              <div style={styles.passwordWrapper}>
                <span style={styles.inputIcon}><FaCheckCircle size={isMobile ? 14 : 16} /></span>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  style={styles.input}
                  required
                />
                <button type="button" style={styles.passwordToggle} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                <small style={{ color: '#e74c3c', fontSize: '12px', marginTop: '5px', display: 'block' }}>
                  <FaTimesCircle /> Passwords do not match
                </small>
              )}
            </div>

            <div style={styles.passwordRequirements}>
              <div style={styles.requirementsTitle}>Password Requirements:</div>
              <ul style={styles.requirementList}>
                <li style={{ ...styles.requirementItem, color: formData.newPassword.length >= requirements.minLength ? greenColor : '#666' }}>
                  {formData.newPassword.length >= requirements.minLength ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: '#e74c3c' }} />}
                  At least {requirements.minLength} characters
                </li>
                <li style={{ ...styles.requirementItem, color: /[A-Z]/.test(formData.newPassword) ? greenColor : '#666' }}>
                  {/[A-Z]/.test(formData.newPassword) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: '#e74c3c' }} />}
                  At least one uppercase letter
                </li>
                <li style={{ ...styles.requirementItem, color: /[a-z]/.test(formData.newPassword) ? greenColor : '#666' }}>
                  {/[a-z]/.test(formData.newPassword) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: '#e74c3c' }} />}
                  At least one lowercase letter
                </li>
                <li style={{ ...styles.requirementItem, color: /[0-9]/.test(formData.newPassword) ? greenColor : '#666' }}>
                  {/[0-9]/.test(formData.newPassword) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: '#e74c3c' }} />}
                  At least one number
                </li>
                {requirements.requireSpecial && (
                  <li style={{ ...styles.requirementItem, color: /[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword) ? greenColor : '#666' }}>
                    {/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: '#e74c3c' }} />}
                    At least one special character
                  </li>
                )}
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.button, ...(loading ? styles.buttonDisabled : {}) }}
              onMouseEnter={(e) => !loading && (e.target.style.background = greenDark)}
              onMouseLeave={(e) => !loading && (e.target.style.background = greenColor)}
            >
              {loading ? <GreenSpinner size="small" text="Changing password..." /> : 'Change Password'}
            </button>
          </form>

          <div style={styles.footer}>
            <p>After changing your password, you will be automatically redirected to your dashboard.</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { 
          from { transform: rotate(0deg); } 
          to { transform: rotate(360deg); } 
        }
        @keyframes pulse { 
          0%, 100% { opacity: 1; } 
          50% { opacity: 0.6; } 
        }
        @media (max-width: 480px) { 
          input, button { font-size: 14px !important; } 
        }
        .btn-green-spinner { 
          position: relative; 
          width: 20px; 
          height: 20px; 
          display: inline-block; 
          margin-right: 8px; 
        }
        .btn-spinner-circle { 
          position: absolute; 
          width: 100%; 
          height: 100%; 
          border-radius: 50%; 
          border: 2px solid transparent; 
          animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite; 
        }
        .btn-spinner-circle:nth-child(1) { border-top-color: #ffffff; animation-delay: -0.45s; }
        .btn-spinner-circle:nth-child(2) { border-right-color: #ffffff; animation-delay: -0.3s; }
        .btn-spinner-circle:nth-child(3) { border-bottom-color: #ffffff; animation-delay: -0.15s; }
        .btn-spinner-circle:nth-child(4) { border-left-color: #ffffff; animation-delay: 0s; }
        .spinner-text { 
          font-size: 14px; 
          color: #ffffff; 
          font-weight: 500; 
          animation: pulse 1.5s ease-in-out infinite; 
        }
      `}</style>
    </div>
  );
};

export default ForcePasswordChange;