// eeep-frontend/src/pages/auth/ResetPassword.js
// COMPLETE FIXED - Supports Super Admin with password requirements

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { resetPassword } from '../../store/slices/authSlice';
import {
  FaArrowLeft, FaEye, FaEyeSlash, FaLock, FaCheckCircle,
  FaTimesCircle, FaKey, FaUserShield, FaChalkboardTeacher,
  FaSchool, FaUserGraduate
} from 'react-icons/fa';

// ============================================
// GREEN SPINNER COMPONENT (4-circle)
// ============================================
const GreenSpinner = ({ size = 'small', text = 'Resetting password...' }) => {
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

const ResetPassword = () => {
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { error } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');
  const role = queryParams.get('role') || 'student';

  const isAdmin = role === 'admin' || role === 'superadmin' || role === 'subadmin';
  const isTeacher = role === 'teacher';
  const isSchool = role === 'school';

  const getPasswordRequirements = () => {
    return {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
      requireSpecial: isAdmin // Only admins need special characters
    };
  };

  const checkPasswordStrength = (password) => {
    const req = getPasswordRequirements();
    let strength = 0;
    if (password.length >= req.minLength) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (req.requireSpecial && /[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  const getStrengthInfo = () => {
    const req = getPasswordRequirements();
    const maxStrength = req.requireSpecial ? 5 : 4;
    if (passwordStrength === maxStrength) return { text: 'Strong', color: '#2ecc71' };
    if (passwordStrength >= maxStrength - 1) return { text: 'Good', color: '#f39c12' };
    if (passwordStrength >= 2) return { text: 'Weak', color: '#e74c3c' };
    return { text: 'Very Weak', color: '#c0392b' };
  };

  const getLoginUrl = () => {
    if (isTeacher) return '/auth/teacher-login';
    if (isSchool) return '/auth/school-login';
    if (isAdmin) return '/auth/admin-login';
    return '/auth/student-login';
  };

  const getRoleName = () => {
    if (isTeacher) return 'Teacher';
    if (isSchool) return 'School Administrator';
    if (isAdmin) return 'Administrator';
    return 'Student';
  };

  const getRoleIcon = () => {
    if (isTeacher) return <FaChalkboardTeacher size={24} />;
    if (isSchool) return <FaSchool size={24} />;
    if (isAdmin) return <FaUserShield size={24} />;
    return <FaUserGraduate size={24} />;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === 'password') checkPasswordStrength(value);
    setValidationError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const req = getPasswordRequirements();

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }
    if (formData.password.length < req.minLength) {
      setValidationError(`Password must be at least ${req.minLength} characters`);
      return;
    }
    if (req.requireUppercase && !/[A-Z]/.test(formData.password)) {
      setValidationError('Password must contain at least one uppercase letter');
      return;
    }
    if (req.requireLowercase && !/[a-z]/.test(formData.password)) {
      setValidationError('Password must contain at least one lowercase letter');
      return;
    }
    if (req.requireNumber && !/[0-9]/.test(formData.password)) {
      setValidationError('Password must contain at least one number');
      return;
    }
    if (req.requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      setValidationError('Password must contain at least one special character (!@#$%^&*)');
      return;
    }

    setIsSubmitting(true);
    setValidationError('');

    try {
      const result = await dispatch(resetPassword({
        token,
        newPassword: formData.password,
        confirmPassword: formData.confirmPassword
      }));
      if (!result.error) setResetSuccess(true);
    } catch (err) {
      setValidationError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';
  const strengthInfo = getStrengthInfo();

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e8f4fd 100%)',
      padding: isMobile ? '16px' : '20px'
    },
    container: { maxWidth: isMobile ? '100%' : '480px', width: '100%' },
    card: {
      background: '#ffffff',
      borderRadius: isMobile ? '16px' : '20px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      padding: isMobile ? '24px' : '40px'
    },
    header: { textAlign: 'center', marginBottom: isMobile ? '24px' : '30px' },
    title: {
      color: greenColor,
      fontSize: isMobile ? '24px' : '28px',
      fontWeight: 'bold',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px'
    },
    roleBadge: {
      display: 'inline-block',
      background: greenLight,
      color: greenDark,
      padding: '5px 15px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '500',
      marginTop: '10px'
    },
    subtitle: { color: '#666666', fontSize: isMobile ? '13px' : '14px', marginBottom: '20px' },
    formGroup: { marginBottom: isMobile ? '16px' : '20px' },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#2c3e50',
      fontSize: isMobile ? '13px' : '14px'
    },
    inputWrapper: { position: 'relative' },
    inputIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#999',
      fontSize: isMobile ? '14px' : '16px'
    },
    input: {
      width: '100%',
      padding: isMobile ? '10px 14px 10px 42px' : '12px 16px 12px 44px',
      border: '1px solid #e0e0e0',
      borderRadius: '10px',
      fontSize: isMobile ? '14px' : '16px',
      transition: 'border-color 0.3s ease',
      outline: 'none',
      boxSizing: 'border-box'
    },
    eyeButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#999',
      fontSize: isMobile ? '16px' : '18px',
      padding: '0'
    },
    button: {
      width: '100%',
      padding: isMobile ? '12px' : '14px',
      background: greenColor,
      border: 'none',
      borderRadius: '10px',
      color: '#ffffff',
      fontSize: isMobile ? '14px' : '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'background 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    buttonDisabled: { opacity: 0.7, cursor: 'not-allowed' },
    errorMessage: {
      background: '#fee2e2',
      color: redColor,
      padding: isMobile ? '10px' : '12px',
      borderRadius: '10px',
      marginBottom: '20px',
      textAlign: 'center',
      fontSize: isMobile ? '13px' : '14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    successMessage: {
      background: greenLight,
      color: greenDark,
      padding: isMobile ? '16px' : '20px',
      borderRadius: '10px',
      textAlign: 'center',
      marginBottom: '20px'
    },
    backLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '20px',
      color: greenColor,
      textDecoration: 'none',
      fontSize: isMobile ? '13px' : '14px',
      cursor: 'pointer'
    },
    showPasswordLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      marginBottom: '20px',
      color: '#666',
      fontSize: isMobile ? '13px' : '14px'
    },
    successIcon: { fontSize: isMobile ? '40px' : '48px', display: 'block', marginBottom: '16px' },
    successText: { margin: '10px 0 0 0', fontSize: isMobile ? '13px' : '14px' },
    strengthBar: {
      height: '4px',
      background: '#e0e0e0',
      borderRadius: '2px',
      marginTop: '8px',
      overflow: 'hidden'
    },
    strengthFill: {
      height: '100%',
      width: `${(passwordStrength / (getPasswordRequirements().requireSpecial ? 5 : 4)) * 100}%`,
      background: strengthInfo.color,
      transition: 'width 0.3s ease'
    },
    strengthText: { fontSize: '12px', marginTop: '4px', display: 'block', color: strengthInfo.color },
    passwordRequirements: {
      background: '#f8f9fa',
      padding: isMobile ? '12px' : '15px',
      borderRadius: '10px',
      marginBottom: '20px'
    },
    requirementsTitle: {
      fontSize: isMobile ? '13px' : '14px',
      fontWeight: 'bold',
      marginBottom: '10px',
      color: '#2c3e50'
    },
    requirementList: { listStyle: 'none', padding: 0, margin: 0 },
    requirementItem: {
      fontSize: isMobile ? '11px' : '12px',
      marginBottom: '5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: '#666'
    }
  };

  if (!token) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.header}>
              <h2 style={styles.title}><FaTimesCircle style={{ color: redColor }} /> Invalid Reset Link</h2>
              <p style={styles.subtitle}>The password reset link is invalid or has expired.</p>
              <div style={styles.roleBadge}>{getRoleName()} Account</div>
            </div>
            <Link to={getLoginUrl()} style={styles.backLink}>
              <FaArrowLeft size={isMobile ? 12 : 14} /> Back to {getRoleName()} Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (resetSuccess) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.header}>
              <h2 style={styles.title}><FaCheckCircle style={{ color: greenColor }} /> Password Reset Successful!</h2>
              <div style={styles.roleBadge}>{getRoleName()} Account</div>
            </div>
            <div style={styles.successMessage}>
              <div style={styles.successIcon}>✅</div>
              <p style={styles.successText}>Your password has been reset successfully.</p>
              <p style={{ fontSize: '12px', marginTop: '10px' }}>You can now login with your new password.</p>
            </div>
            <button
              onClick={() => navigate(getLoginUrl())}
              style={styles.button}
              onMouseEnter={(e) => e.target.style.background = greenDark}
              onMouseLeave={(e) => e.target.style.background = greenColor}
            >
              Login to {getRoleName()} Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const req = getPasswordRequirements();

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <h2 style={styles.title}>{getRoleIcon()} Reset Password</h2>
            <p style={styles.subtitle}>Enter your new password below.</p>
            <div style={styles.roleBadge}>{getRoleName()} Account</div>
          </div>

          {(validationError || error) && (
            <div style={styles.errorMessage}>
              <FaTimesCircle /> {validationError || error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>New Password</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><FaLock size={isMobile ? 14 : 16} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter new password"
                  style={styles.input}
                />
                <button type="button" style={styles.eyeButton} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {formData.password && (
                <>
                  <div style={styles.strengthBar}>
                    <div style={styles.strengthFill} />
                  </div>
                  <span style={styles.strengthText}>{strengthInfo.text}</span>
                </>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Confirm Password</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><FaCheckCircle size={isMobile ? 14 : 16} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  placeholder="Confirm new password"
                  style={styles.input}
                />
              </div>
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <small style={{ color: redColor, fontSize: '12px', marginTop: '5px', display: 'block' }}>
                  <FaTimesCircle /> Passwords do not match
                </small>
              )}
            </div>

            <div style={styles.passwordRequirements}>
              <div style={styles.requirementsTitle}>Password Requirements:</div>
              <ul style={styles.requirementList}>
                <li style={{ ...styles.requirementItem, color: formData.password.length >= req.minLength ? greenColor : '#666' }}>
                  {formData.password.length >= req.minLength ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: redColor }} />}
                  At least {req.minLength} characters
                </li>
                <li style={{ ...styles.requirementItem, color: /[A-Z]/.test(formData.password) ? greenColor : '#666' }}>
                  {/[A-Z]/.test(formData.password) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: redColor }} />}
                  At least one uppercase letter
                </li>
                <li style={{ ...styles.requirementItem, color: /[a-z]/.test(formData.password) ? greenColor : '#666' }}>
                  {/[a-z]/.test(formData.password) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: redColor }} />}
                  At least one lowercase letter
                </li>
                <li style={{ ...styles.requirementItem, color: /[0-9]/.test(formData.password) ? greenColor : '#666' }}>
                  {/[0-9]/.test(formData.password) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: redColor }} />}
                  At least one number
                </li>
                {req.requireSpecial && (
                  <li style={{ ...styles.requirementItem, color: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? greenColor : '#666' }}>
                    {/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? <FaCheckCircle style={{ color: greenColor }} /> : <FaTimesCircle style={{ color: redColor }} />}
                    At least one special character (!@#$%^&*)
                  </li>
                )}
              </ul>
            </div>

            <label style={styles.showPasswordLabel}>
              <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} />
              Show password
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{ ...styles.button, ...(isSubmitting ? styles.buttonDisabled : {}) }}
              onMouseEnter={(e) => !isSubmitting && (e.target.style.background = greenDark)}
              onMouseLeave={(e) => !isSubmitting && (e.target.style.background = greenColor)}
            >
              {isSubmitting ? <GreenSpinner size="small" text="Resetting password..." /> : 'Reset Password'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link to={getLoginUrl()} style={styles.backLink}>
              <FaArrowLeft size={isMobile ? 12 : 14} /> Back to {getRoleName()} Login
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
        @media (max-width: 480px) { input, button { font-size: 14px !important; } }
        .btn-green-spinner { position: relative; width: 20px; height: 20px; display: inline-block; margin-right: 8px; }
        .btn-spinner-circle { position: absolute; width: 100%; height: 100%; border-radius: 50%; border: 2px solid transparent; animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite; }
        .btn-spinner-circle:nth-child(1) { border-top-color: #ffffff; animation-delay: -0.45s; }
        .btn-spinner-circle:nth-child(2) { border-right-color: #ffffff; animation-delay: -0.3s; }
        .btn-spinner-circle:nth-child(3) { border-bottom-color: #ffffff; animation-delay: -0.15s; }
        .btn-spinner-circle:nth-child(4) { border-left-color: #ffffff; animation-delay: 0s; }
        .spinner-text { font-size: 14px; color: #ffffff; font-weight: 500; animation: pulse 1.5s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default ResetPassword;