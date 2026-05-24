// eeep-frontend/src/pages/auth/TeacherLogin.js
// COMPLETE FIXED - Password lock icon visible

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../../store/slices/authSlice';
import {
  FaChalkboardTeacher,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa';
import logo from '../../assets/images/logo.png';
import teacherBg from '../../assets/images/teachers.png';

// ============================================
// GREEN SPINNER COMPONENT (4-circle)
// ============================================
const GreenSpinner = ({ size = 'small', text = 'Logging in...' }) => {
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

const TeacherLogin = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { error, isAuthenticated, user, forcePasswordChange } = useSelector((state) => state.auth);

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'teacher' && !isSubmitting) {
      if (forcePasswordChange === true || user?.forcePasswordChange === true) {
        navigate('/auth/force-password-change', {
          state: { role: 'teacher', tempPassword: formData.password }
        });
      } else {
        navigate('/dashboard/teacher', { replace: true });
      }
    }
  }, [isAuthenticated, user, forcePasswordChange, navigate, formData.password, isSubmitting]);

  useEffect(() => {
    if (error) {
      setLoginError(error);
      dispatch(clearError());
      setIsSubmitting(false);
    }
  }, [error, dispatch]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setLoginError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setLoginError('Please enter both username and password');
      return;
    }
    setIsSubmitting(true);
    setLoginError('');
    const result = await dispatch(login(formData));
    if (result.error) {
      setIsSubmitting(false);
    }
  };

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url(${teacherBg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: isMobile ? 'scroll' : 'fixed',
      padding: isMobile ? '16px' : '20px'
    },
    loginBox: {
      background: '#ffffff',
      borderRadius: isMobile ? '16px' : '20px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
      maxWidth: isMobile ? '100%' : '480px',
      width: '100%',
      padding: isMobile ? '24px' : '40px'
    },
    header: {
      textAlign: 'center',
      marginBottom: isMobile ? '24px' : '30px'
    },
    logo: {
      width: isMobile ? '60px' : '80px',
      height: isMobile ? '60px' : '80px',
      marginBottom: isMobile ? '16px' : '20px',
      objectFit: 'contain'
    },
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
    welcomeMessage: {
      color: '#666666',
      fontSize: isMobile ? '13px' : '14px'
    },
    successMessage: {
      background: greenLight,
      color: greenDark,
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
    formGroup: {
      marginBottom: isMobile ? '16px' : '20px'
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#2c3e50',
      fontSize: isMobile ? '13px' : '14px'
    },
    // FIXED: Input wrapper for username field
    inputWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      width: '100%'
    },
    // FIXED: Input icon (envelope and lock)
    inputIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: greenColor,
      fontSize: isMobile ? '14px' : '16px',
      zIndex: 1,
      pointerEvents: 'none'
    },
    // FIXED: Input field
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
    // FIXED: Password wrapper
    passwordWrapper: {
      position: 'relative',
      width: '100%'
    },
    // FIXED: Password toggle button
    passwordToggle: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#999',
      fontSize: isMobile ? '16px' : '18px',
      padding: '0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2
    },
    formOptions: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '25px',
      flexWrap: 'wrap',
      gap: '10px'
    },
    rememberMe: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: '#666666',
      fontSize: isMobile ? '13px' : '14px',
      cursor: 'pointer'
    },
    forgotLink: {
      color: greenColor,
      textDecoration: 'none',
      fontSize: isMobile ? '13px' : '14px'
    },
    loginBtn: {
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
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    infoNotice: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '20px',
      padding: isMobile ? '10px' : '12px',
      background: greenLight,
      borderRadius: '10px',
      fontSize: isMobile ? '11px' : '12px',
      color: greenDark,
      flexWrap: 'wrap',
      textAlign: 'center'
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.loginBox}>
        <div style={styles.header}>
          <img src={logo} alt="EEEP Logo" style={styles.logo} />
          <h2 style={styles.title}>
            <FaChalkboardTeacher size={isMobile ? 24 : 28} style={{ color: greenColor }} />
            Teacher Login
          </h2>
          <p style={styles.welcomeMessage}>Access your teaching dashboard</p>
        </div>

        {successMessage && (
          <div style={styles.successMessage}>
            <FaCheckCircle size={16} /> {successMessage}
          </div>
        )}

        {loginError && (
          <div style={styles.errorMessage}>
            <FaTimesCircle size={16} /> {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Username/Email Field */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Username or Email</label>
            <div style={styles.inputWrapper}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username or email"
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Password Field - FIXED: Lock icon now visible */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrapper}>
              <FaLock style={styles.inputIcon} />
              <div style={styles.passwordWrapper}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  style={styles.input}
                  required
                />
                <button
                  type="button"
                  style={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
          </div>

          <div style={styles.formOptions}>
            <label style={styles.rememberMe}>
              <input type="checkbox" name="rememberMe" checked={formData.rememberMe} onChange={handleChange} />
              <span>Remember me</span>
            </label>
            <Link to="/auth/forgot-password?role=teacher" style={styles.forgotLink}>
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={styles.loginBtn}
            onMouseEnter={(e) => !isSubmitting && (e.target.style.background = greenDark)}
            onMouseLeave={(e) => !isSubmitting && (e.target.style.background = greenColor)}
          >
            {isSubmitting ? <GreenSpinner size="small" text="Logging in..." /> : 'Login to Dashboard'}
          </button>
        </form>

        <div style={styles.infoNotice}>
          <span>🔑</span>
          <span>
            First time logging in? Use the temporary password provided by your administrator.
            You will be required to change your password.
          </span>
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
          input, button {
            font-size: 14px !important;
          }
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
        
        .btn-spinner-circle:nth-child(1) {
          border-top-color: #ffffff;
          animation-delay: -0.45s;
        }
        
        .btn-spinner-circle:nth-child(2) {
          border-right-color: #ffffff;
          animation-delay: -0.3s;
        }
        
        .btn-spinner-circle:nth-child(3) {
          border-bottom-color: #ffffff;
          animation-delay: -0.15s;
        }
        
        .btn-spinner-circle:nth-child(4) {
          border-left-color: #ffffff;
          animation-delay: 0s;
        }
        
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

export default TeacherLogin;