// eeep-frontend/src/components/common/AutoLogout.js

import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';

const AutoLogout = ({ children, timeoutMinutes = 10 }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [showWarning, setShowWarning] = useState(false);
  const intervalRef = useRef(null);

  const timeoutMs = timeoutMinutes * 60 * 1000;
  const warningMs = (timeoutMinutes - 1) * 60 * 1000;

  const getLoginPageByRole = (role) => {
    switch (role) {
      case 'student': return '/auth/student-login';
      case 'teacher': return '/auth/teacher-login';
      case 'school': return '/auth/school-login';
      case 'subadmin':
      case 'superadmin': return '/auth/admin-login';
      default: return '/';
    }
  };

  const updateLastActivity = () => {
    if (isAuthenticated && user) {
      sessionStorage.setItem('lastActivityTime', Date.now().toString());
      sessionStorage.setItem('userRole', user?.role || '');
      sessionStorage.setItem('isAuthenticated', 'true');
    }
  };

  const handleLogout = (isTimeout = true) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    if (isAuthenticated && user) {
      const loginPage = getLoginPageByRole(user.role);
      
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('lastActivityTime');
      sessionStorage.removeItem('userRole');
      sessionStorage.removeItem('isAuthenticated');
      
      dispatch(logout());
      navigate(loginPage, { replace: true });
    }
  };

  const showWarningMessage = () => {
    setShowWarning(true);
    const notification = document.createElement('div');
    notification.textContent = '⚠️ You will be logged out in 1 minute due to inactivity';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #f39c12;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 5000);
  };

  const checkSessionExpiry = () => {
    if (!isAuthenticated) return;

    const lastActivity = sessionStorage.getItem('lastActivityTime');
    if (!lastActivity) {
      updateLastActivity();
      return;
    }

    const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
    
    if (timeSinceLastActivity >= timeoutMs) {
      handleLogout(true);
      return;
    }
    
    if (timeSinceLastActivity >= warningMs && !showWarning) {
      showWarningMessage();
    } else if (timeSinceLastActivity < warningMs && showWarning) {
      setShowWarning(false);
    }
  };

  const resetTimer = () => {
    if (!isAuthenticated) return;
    updateLastActivity();
    if (showWarning) setShowWarning(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    updateLastActivity();

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click', 'keydown', 'wheel', 'focus'];
    
    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    intervalRef.current = setInterval(checkSessionExpiry, 30000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSessionExpiry();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAuthenticated]);

  return children;
};

export default AutoLogout;