// eeep-frontend/src/pages/auth/ForgotPassword.js
// COMPLETE FIXED - Supports Super Admin, Sub Admin, Teacher, School, Student

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { forgotPassword } from '../../store/slices/authSlice';
import { FaArrowLeft, FaEnvelope, FaCheckCircle, FaTimesCircle, FaSpinner, FaKey, FaUserShield, FaChalkboardTeacher, FaSchool, FaUserGraduate } from 'react-icons/fa';

// ============================================
// GREEN SPINNER COMPONENT (4-circle)
// ============================================
const GreenSpinner = ({ size = 'small', text = 'Sending...' }) => {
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

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { error } = useSelector((state) => state.auth);

  const hasSubmitted = useRef(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const role = searchParams.get('role') || 'student';

  const getLoginUrl = () => {
    switch (role) {
      case 'teacher': return '/auth/teacher-login';
      case 'school': return '/auth/school-login';
      case 'admin':
      case 'superadmin':
      case 'subadmin': return '/auth/admin-login';
      default: return '/auth/student-login';
    }
  };

  const getRoleName = () => {
    switch (role) {
      case 'teacher': return 'Teacher';
      case 'school': return 'School Administrator';
      case 'admin':
      case 'superadmin':
      case 'subadmin': return 'Administrator';
      default: return 'Student';
    }
  };

  const getRoleIcon = () => {
    switch (role) {
      case 'teacher': return <FaChalkboardTeacher size={24} />;
      case 'school': return <FaSchool size={24} />;
      case 'admin':
      case 'superadmin':
      case 'subadmin': return <FaUserShield size={24} />;
      default: return <FaUserGraduate size={24} />;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || hasSubmitted.current) return;
    if (!email.trim()) return;

    setIsSubmitting(true);
    hasSubmitted.current = true;

    try {
      const result = await dispatch(forgotPassword({ email, role }));
      if (!result.error) setSubmitted(true);
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => navigate(getLoginUrl());

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';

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
    successIcon: { fontSize: isMobile ? '40px' : '48px', display: 'block', marginBottom: '16px' },
    successText: { margin: '10px 0 0 0', fontSize: isMobile ? '13px' : '14px', lineHeight: '1.5' }
  };

  if (submitted) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.header}>
              <h2 style={styles.title}><FaEnvelope style={{ color: greenColor }} /> Check Your Email</h2>
              <p style={styles.subtitle}>If an account exists with <strong>{email}</strong>, you will receive a password reset link.</p>
              <div style={styles.roleBadge}>{getRoleName()} Account</div>
            </div>
            <div style={styles.successMessage}>
              <div style={styles.successIcon}>📧</div>
              <p style={styles.successText}>Password reset link sent! Please check your email inbox (and spam folder).</p>
              <p style={{ fontSize: '12px', marginTop: '10px' }}>The link will expire in 1 hour for security.</p>
            </div>
            <button
              onClick={handleBackToLogin}
              style={styles.button}
              onMouseEnter={(e) => e.target.style.background = greenDark}
              onMouseLeave={(e) => e.target.style.background = greenColor}
            >
              Return to {getRoleName()} Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <h2 style={styles.title}>{getRoleIcon()} Forgot Password?</h2>
            <p style={styles.subtitle}>Enter your email address and we'll send you a reset link.</p>
            <div style={styles.roleBadge}>{getRoleName()} Account</div>
          </div>

          {error && (
            <div style={styles.errorMessage}>
              <FaTimesCircle /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}><FaEnvelope size={isMobile ? 14 : 16} /></span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  style={styles.input}
                  autoComplete="off"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{ ...styles.button, ...(isSubmitting ? styles.buttonDisabled : {}) }}
              onMouseEnter={(e) => !isSubmitting && (e.target.style.background = greenDark)}
              onMouseLeave={(e) => !isSubmitting && (e.target.style.background = greenColor)}
            >
              {isSubmitting ? <GreenSpinner size="small" text="Sending reset link..." /> : 'Send Reset Link'}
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

export default ForgotPassword;