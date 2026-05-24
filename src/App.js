// eeep-frontend/src/App.js
// COMPLETE FIXED - Allows teacher preview of student exams

import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser } from './store/slices/authSlice';

// Public Layout Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';

// Auth Pages
import StudentLogin from './pages/auth/StudentLogin';
import TeacherLogin from './pages/auth/TeacherLogin';
import SchoolLogin from './pages/auth/SchoolLogin';
import AdminLogin from './pages/auth/AdminLogin';
import StudentRegister from './pages/auth/StudentRegister';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import ForcePasswordChange from './pages/auth/ForcePasswordChange';

// Public Pages
import Home from './pages/public-pages/Home';
import About from './pages/public-pages/About';
import Contact from './pages/public-pages/Contact';

// Dashboards
import StudentDashboard from './pages/student/StudentDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import SchoolDashboard from './pages/school/SchoolDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Student Components
import TakeExamPage from './pages/student/components/TakeExamPage';
import ExamResultPage from './pages/student/components/ExamResultPage';
import FileViewer from './pages/student/components/FileViewer';

// Teacher Components
import ExamViewPage from './pages/teacher/common/ExamViewPage';
import CreateExamTab from './pages/teacher/components/CreateExamTab';

// ============================================
// REUSABLE GREEN SPINNER COMPONENT
// ============================================
export const GreenSpinner = ({ size = 'large', text = 'Loading...', showText = true, inline = false }) => {

  if (size === 'small') {
    return (
      <div style={{ display: inline ? 'inline-flex' : 'flex', alignItems: 'center', gap: '8px' }}>
        <div className="green-spinner-small">
          <div className="small-spinner-circle"></div>
          <div className="small-spinner-circle"></div>
          <div className="small-spinner-circle"></div>
          <div className="small-spinner-circle"></div>
        </div>
        {showText && <span className="loading-text-small">{text}</span>}
      </div>
    );
  }

  if (size === 'medium') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <div className="green-spinner-medium">
          <div className="medium-spinner-circle"></div>
          <div className="medium-spinner-circle"></div>
          <div className="medium-spinner-circle"></div>
          <div className="medium-spinner-circle"></div>
        </div>
        {showText && <div className="loading-text" style={{ fontSize: '14px' }}>{text}</div>}
      </div>
    );
  }

  return (
    <div className="loading-container">
      <div className="green-spinner-large">
        <div className="spinner-circle"></div>
        <div className="spinner-circle"></div>
        <div className="spinner-circle"></div>
        <div className="spinner-circle"></div>
      </div>
      {showText && <div className="loading-text">{text}</div>}
    </div>
  );
};

const PageTitleHandler = () => {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'Home | EEEP',
      '/about': 'About Us | EEEP',
      '/contact': 'Contact | EEEP',
      '/auth/student-login': 'Student Login | EEEP',
      '/auth/teacher-login': 'Teacher Login | EEEP',
      '/auth/school-login': 'School Login | EEEP',
      '/auth/admin-login': 'Admin Login | EEEP',
      '/auth/register/student': 'Student Registration | EEEP',
      '/auth/forgot-password': 'Forgot Password | EEEP',
      '/auth/reset-password': 'Reset Password | EEEP',
      '/auth/force-password-change': 'Change Password | EEEP',
    };

    let title = titles[location.pathname];

    if (location.pathname.includes('/dashboard/student')) {
      title = 'Student Dashboard | EEEP';
    } else if (location.pathname.includes('/dashboard/teacher')) {
      title = 'Teacher Dashboard | EEEP';
    } else if (location.pathname.includes('/dashboard/school')) {
      title = 'School Dashboard | EEEP';
    } else if (location.pathname.includes('/dashboard/admin')) {
      title = 'Admin Dashboard | EEEP';
    }

    if (title) document.title = title;
  }, [location]);

  return null;
};

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user, forcePasswordChange } = useSelector((state) => state.auth);
  const location = window.location.pathname;
  const [authChecked, setAuthChecked] = useState(false);
  const [timeoutReached, setTimeoutReached] = useState(false);
  const [appKey, setAppKey] = useState(Date.now());
  const [initialLoad, setInitialLoad] = useState(true);

  const isOnForcePasswordPage = location === '/auth/force-password-change';
  const isLoginPage = location === '/auth/student-login' ||
    location === '/auth/teacher-login' ||
    location === '/auth/school-login' ||
    location === '/auth/admin-login' ||
    location === '/auth/register/student' ||
    location === '/auth/forgot-password' ||
    location === '/auth/reset-password';

  useEffect(() => {
    document.body.classList.add('react-loaded');

    // Add global spinner styles with faster animation
    const styleId = 'global-spinner-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        /* Global Green Spinner Styles - FAST */
        .green-spinner-large {
          position: relative;
          width: 80px;
          height: 80px;
          margin: 0 auto 20px;
        }
        .green-spinner-medium {
          position: relative;
          width: 40px;
          height: 40px;
          margin: 0 auto;
        }
        .green-spinner-small {
          position: relative;
          width: 20px;
          height: 20px;
          display: inline-block;
        }
        .spinner-circle {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 3px solid transparent;
          animation: spin 0.6s cubic-bezier(0.5, 0, 0.5, 1) infinite;
        }
        .medium-spinner-circle {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 2.5px solid transparent;
          animation: spin 0.6s cubic-bezier(0.5, 0, 0.5, 1) infinite;
        }
        .small-spinner-circle {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 2px solid transparent;
          animation: spin 0.6s cubic-bezier(0.5, 0, 0.5, 1) infinite;
        }
        .green-spinner-large .spinner-circle:nth-child(1) {
          border-top-color: #27ae60;
          animation-delay: -0.225s;
        }
        .green-spinner-large .spinner-circle:nth-child(2) {
          border-right-color: #2ecc71;
          animation-delay: -0.15s;
        }
        .green-spinner-large .spinner-circle:nth-child(3) {
          border-bottom-color: #27ae60;
          animation-delay: -0.075s;
        }
        .green-spinner-large .spinner-circle:nth-child(4) {
          border-left-color: #2ecc71;
          animation-delay: 0s;
        }
        .green-spinner-medium .medium-spinner-circle:nth-child(1) {
          border-top-color: #27ae60;
          animation-delay: -0.225s;
        }
        .green-spinner-medium .medium-spinner-circle:nth-child(2) {
          border-right-color: #2ecc71;
          animation-delay: -0.15s;
        }
        .green-spinner-medium .medium-spinner-circle:nth-child(3) {
          border-bottom-color: #27ae60;
          animation-delay: -0.075s;
        }
        .green-spinner-medium .medium-spinner-circle:nth-child(4) {
          border-left-color: #2ecc71;
          animation-delay: 0s;
        }
        .loading-text {
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          color: #27ae60;
          font-weight: 500;
          margin-top: 20px;
          letter-spacing: 2px;
          animation: pulse 1s ease-in-out infinite;
          text-align: center;
        }
        .loading-text-small {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          color: #27ae60;
          font-weight: 500;
          animation: pulse 1s ease-in-out infinite;
        }
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          text-align: center;
          padding: 60px 20px;
          background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `;
      document.head.appendChild(style);
    }

    const hideHtmlSpinner = () => {
      const htmlSpinner = document.querySelector('#root .initial-loading');
      if (htmlSpinner) {
        htmlSpinner.style.opacity = '0';
        htmlSpinner.style.visibility = 'hidden';
        htmlSpinner.style.display = 'none';
        htmlSpinner.style.pointerEvents = 'none';
      }
      // Mark React as loaded to hide HTML spinner via CSS
      document.body.classList.add('react-loaded');
      setTimeout(() => {
        if (htmlSpinner && htmlSpinner.parentNode) {
          htmlSpinner.parentNode.removeChild(htmlSpinner);
        }
      }, 200);
    };

    // Store hideHtmlSpinner in window so it can be called from auth check
    window.hideHtmlSpinner = hideHtmlSpinner;

    const timer = setTimeout(() => {
      setInitialLoad(false);
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isOnForcePasswordPage) {
      setAuthChecked(true);
      // Hide HTML spinner when on force password page
      if (window.hideHtmlSpinner) window.hideHtmlSpinner();
      return;
    }

    const timeoutId = setTimeout(() => {
      console.log('⚠️ Auth check timeout - forcing completion');
      setTimeoutReached(true);
      setAuthChecked(true);
      // Hide HTML spinner on timeout
      if (window.hideHtmlSpinner) window.hideHtmlSpinner();
    }, 5000);

    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      console.log('🔍 Checking auth - Token exists:', !!token);

      await new Promise(resolve => setTimeout(resolve, 300));

      if (token) {
        try {
          await dispatch(getCurrentUser()).unwrap();
          console.log('✅ User loaded successfully');
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          // Redirect to home page if auth fails
          if (window.location.pathname !== '/' && !window.location.pathname.startsWith('/auth')) {
            window.location.href = '/';
          }
        }
      }
      clearTimeout(timeoutId);
      setAuthChecked(true);
      // Hide HTML spinner when auth check completes
      if (window.hideHtmlSpinner) window.hideHtmlSpinner();
      console.log('✅ Auth check completed');
    };

    checkAuth();

    return () => clearTimeout(timeoutId);
  }, [dispatch, isOnForcePasswordPage]);

  useEffect(() => {
    setAppKey(Date.now());
  }, [isAuthenticated, user]);

  if (!authChecked && !timeoutReached && !initialLoad) {
    return null; // Let HTML spinner handle everything
  }

  if (initialLoad) {
    return null;
  }

  if (timeoutReached && !isAuthenticated && !isLoginPage && !isOnForcePasswordPage) {
    console.log('⏰ Timeout reached, redirecting to home');
    return <Navigate to="/" replace />;
  }

  if (isAuthenticated && isLoginPage && !isOnForcePasswordPage) {
    if (user?.role === 'superadmin' || user?.role === 'subadmin') {
      if (forcePasswordChange || user?.forcePasswordChange) {
        return <Navigate to="/auth/force-password-change" state={{ role: user?.role }} replace />;
      }
      return <Navigate to="/dashboard/admin" replace />;
    }
    if (user?.role === 'teacher') {
      if (forcePasswordChange || user?.forcePasswordChange) {
        return <Navigate to="/auth/force-password-change" state={{ role: user?.role }} replace />;
      }
      return <Navigate to="/dashboard/teacher" replace />;
    }
    if (user?.role === 'school') {
      if (forcePasswordChange || user?.forcePasswordChange) {
        return <Navigate to="/auth/force-password-change" state={{ role: user?.role }} replace />;
      }
      return <Navigate to="/dashboard/school" replace />;
    }
    if (user?.role === 'student') {
      if (user?.status === 'pending') {
        return <Navigate to="/auth/student-login" state={{ message: 'Your account is pending approval.' }} replace />;
      }
      if (user?.status === 'active' || user?.status === 'approved') {
        return <Navigate to="/dashboard/student" replace />;
      }
    }
  }

  return (
    <div className="App" key={appKey}>
      <PageTitleHandler />
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<><Header /><Home /><Footer /></>} />
        <Route path="/about" element={<><Header /><About /><Footer /></>} />
        <Route path="/contact" element={<><Header /><Contact /><Footer /></>} />

        {/* AUTH ROUTES */}
        <Route path="/auth/student-login" element={<StudentLogin />} />
        <Route path="/auth/teacher-login" element={<TeacherLogin />} />
        <Route path="/auth/school-login" element={<SchoolLogin />} />
        <Route path="/auth/admin-login" element={<AdminLogin />} />
        <Route path="/auth/register/student" element={<StudentRegister />} />
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/reset-password" element={<ResetPassword />} />
        <Route path="/auth/force-password-change" element={<ForcePasswordChange />} />

        {/* STUDENT ROUTES */}
        <Route path="/dashboard/student" element={
          isAuthenticated && user?.role === 'student' ? <StudentDashboard /> : <Navigate to="/auth/student-login" />
        } />

        {/* FIXED: Allow teachers to preview student exams */}
        <Route path="/dashboard/student/exam/:id" element={
          isAuthenticated ? <TakeExamPage /> : <Navigate to="/auth/student-login" />
        } />

        <Route path="/dashboard/student/exam/result/:id" element={
          isAuthenticated && user?.role === 'student' ? <ExamResultPage /> : <Navigate to="/auth/student-login" />
        } />
        <Route path="/dashboard/student/viewer/:id" element={
          isAuthenticated && user?.role === 'student' ? <FileViewer /> : <Navigate to="/auth/student-login" />
        } />

        {/* TEACHER ROUTES */}
        <Route path="/dashboard/teacher" element={
          isAuthenticated && user?.role === 'teacher' ? <TeacherDashboard /> : <Navigate to="/auth/teacher-login" />
        } />
        <Route path="/dashboard/teacher/exam/view/:id" element={
          isAuthenticated && user?.role === 'teacher' ? <ExamViewPage /> : <Navigate to="/auth/teacher-login" />
        } />
        <Route path="/dashboard/teacher/exam/edit/:id" element={
          isAuthenticated && user?.role === 'teacher' ? <CreateExamTab /> : <Navigate to="/auth/teacher-login" />
        } />
        <Route path="/dashboard/teacher/create_exam" element={
          isAuthenticated && user?.role === 'teacher' ? <CreateExamTab /> : <Navigate to="/auth/teacher-login" />
        } />

        {/* SCHOOL ROUTES */}
        <Route path="/dashboard/school" element={
          isAuthenticated && user?.role === 'school' ? <SchoolDashboard /> : <Navigate to="/auth/school-login" />
        } />

        {/* ADMIN ROUTES */}
        <Route path="/dashboard/admin" element={
          isAuthenticated && (user?.role === 'superadmin' || user?.role === 'subadmin') ? <AdminDashboard /> : <Navigate to="/auth/admin-login" />
        } />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;