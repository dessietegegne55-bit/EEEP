import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, requiredRole, redirectTo = '/auth/admin-login' }) => {
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);
  const [checking, setChecking] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    // Check localStorage directly
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    console.log('🔒 ProtectedRoute checking:', { 
      isAuthenticated, 
      hasUser: !!user, 
      hasToken: !!token,
      requiredRole,
      userRole: user?.role
    });
    
    // If we have token but no Redux user, reload to restore state
    if (token && !user && storedUser) {
      console.log('🔄 Reloading to restore Redux state...');
      window.location.reload();
      return;
    }
    
    // Check if authenticated
    if (!token) {
      console.log('❌ No token, redirecting to login');
      setIsValid(false);
      setChecking(false);
      return;
    }
    
    // Check role if required
    if (requiredRole && user?.role !== requiredRole) {
      console.log(`❌ Role mismatch. Required: ${requiredRole}, Got: ${user?.role}`);
      setIsValid(false);
      setChecking(false);
      return;
    }
    
    // All checks passed
    setIsValid(true);
    setChecking(false);
  }, [user, isAuthenticated, requiredRole]);

  // Show loading spinner while checking
  if (checking || loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea, #764ba2)'
      }}>
        <div className="loading-spinner" style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(46, 204, 113, 0.2)',
          borderTopColor: '#2ecc71',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isValid) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default ProtectedRoute;