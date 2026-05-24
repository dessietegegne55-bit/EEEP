// eeep-frontend/src/pages/student/StudentDashboard.js
// COMPLETE FIXED - Testimonials removed, mobile support fixed

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  FaChartBar, FaBook, FaCog, FaBell, FaSignOutAlt,
  FaUserCircle, FaHome, FaClipboardList,
  FaBars, FaTimes, FaChevronLeft,
  FaChevronRight, FaVideo, FaEnvelope
} from 'react-icons/fa';
import { logout } from '../../store/slices/authSlice';
import { API_URL } from '../../config/api.config';

import StudentOverviewTab from './components/StudentOverviewTab';
import StudentExamsTab from './components/StudentExamsTab';
import StudentMaterialsTab from './components/StudentMaterialsTab';
import StudentProgressTab from './components/StudentProgressTab';
import StudentLiveSessions from './components/StudentLiveSessions';
import StudentSettingsTab from './components/StudentSettingsTab';
import StudentFeedbackTab from './components/StudentFeedbackTab';
import logo from '../../assets/images/logo.png';

const PRIMARY_COLOR = '#27ae60';

const StudentDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const sidebarRef = useRef(null);

  const [activeMenu, setActiveMenu] = useState('overview');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [studentData, setStudentData] = useState({
    id: null,
    gradeLevel: 12,
    department: 'Natural Science',
    schoolName: '',
    idNumber: ''
  });

  const [dashboardStats, setDashboardStats] = useState({
    totalExams: 0,
    completedExams: 0,
    inProgressExams: 0,
    averageScore: 0,
    materialsCount: 0
  });

  const studentName = user?.name || '';
  const studentFullName = studentName || 'Student';
  const studentGrade = studentData?.gradeLevel || user?.student?.gradeLevel || 12;
  const studentDepartment = studentData?.department || user?.student?.department || 'Natural Science';

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        const savedState = localStorage.getItem('studentSidebarCollapsed');
        if (savedState !== null) {
          setSidebarCollapsed(savedState === 'true');
        }
        setSidebarOpen(false);
      } else {
        setSidebarCollapsed(false);
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobile, sidebarOpen]);

  const toggleSidebarDesktop = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('studentSidebarCollapsed', newState);
  };

  const toggleSidebarMobile = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleMenuClick = (menuKey) => {
    setActiveMenu(menuKey);
    if (isMobile) setSidebarOpen(false);
  };

  const fetchDashboardStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setDashboardStats(data.data.stats);
        if (data.data.student) {
          setStudentData(data.data.student);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/notifications?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setNotifications(data.data.notifications || []);
          setUnreadCount(data.data.unread || 0);
          return;
        }
      }

      const fallbackResponse = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const fallbackData = await fallbackResponse.json();
      if (fallbackData.success) {
        setNotifications(fallbackData.data || []);
        setUnreadCount((fallbackData.data || []).filter(n => !n.isRead).length);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      fetchDashboardStats();
      fetchNotifications();
    }
  }, [authLoading, user, fetchDashboardStats, fetchNotifications]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/auth/student-login');
  };

  const handleNotificationClick = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/student/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const isGrade12 = parseInt(studentGrade) === 12;

  // Menu items - TESTIMONIALS REMOVED
  const menuItems = [
    { key: 'overview', label: 'Overview', icon: <FaHome /> },
    isGrade12 ? { key: 'exams', label: 'Exams', icon: <FaClipboardList /> } : null,
    { key: 'materials', label: 'Materials', icon: <FaBook /> },
    { key: 'progress', label: 'My Progress', icon: <FaChartBar /> },
    { key: 'liveSessions', label: 'Live Sessions', icon: <FaVideo /> },
    { key: 'feedback', label: 'Feedback', icon: <FaEnvelope /> },
    { key: 'settings', label: 'Settings', icon: <FaCog /> }
  ].filter(Boolean);

  const renderContent = () => {
    switch (activeMenu) {
      case 'overview':
        return <StudentOverviewTab stats={dashboardStats} studentData={studentData} primaryColor={PRIMARY_COLOR} onSubjectClick={handleMenuClick} />;
      case 'exams':
        return <StudentExamsTab studentDepartment={studentDepartment} studentGrade={studentGrade} primaryColor={PRIMARY_COLOR} />;
      case 'materials':
        return <StudentMaterialsTab studentDepartment={studentDepartment} studentGrade={studentGrade} primaryColor={PRIMARY_COLOR} />;
      case 'progress':
        return <StudentProgressTab stats={dashboardStats} studentData={studentData} primaryColor={PRIMARY_COLOR} />;
      case 'liveSessions':
        return <StudentLiveSessions studentDepartment={studentDepartment} studentGrade={studentGrade} primaryColor={PRIMARY_COLOR} />;
      case 'feedback':
        return <StudentFeedbackTab studentId={studentData?.id} primaryColor={PRIMARY_COLOR} />;
      case 'settings':
        return <StudentSettingsTab user={user} onRefresh={fetchDashboardStats} primaryColor={PRIMARY_COLOR} />;
      default:
        return <StudentOverviewTab stats={dashboardStats} studentData={studentData} primaryColor={PRIMARY_COLOR} onSubjectClick={handleMenuClick} />;
    }
  };

  if (authLoading) {
    // Try to get department from localStorage for loading message
    let department = 'Student';
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser?.department === 'Natural Science') {
        department = 'Natural Science';
      } else if (storedUser?.department === 'Social Science') {
        department = 'Social Science';
      }
    } catch (e) {
      // Use default
    }

    return (
      <div className="loading-container" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>
          Loading {department} Dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className={`student-dashboard ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button className="mobile-menu-btn" onClick={toggleSidebarMobile}>
          <FaBars />
        </button>
      )}

      {/* Desktop Sidebar Toggle Button */}
      {!isMobile && (
        <button className="desktop-toggle-btn" onClick={toggleSidebarDesktop}>
          {sidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isMobile && sidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebarMobile} />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`student-sidebar ${isMobile ? (sidebarOpen ? 'mobile-open' : 'mobile-closed') : (sidebarCollapsed ? 'collapsed' : 'expanded')}`}
      >
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src={logo} alt="EEEP Logo" className="logo-image" />
            {(!sidebarCollapsed || isMobile) && <span className="logo-text">Student Panel</span>}
          </div>
          {isMobile && sidebarOpen && (
            <button className="sidebar-close" onClick={toggleSidebarMobile}>
              <FaTimes />
            </button>
          )}
        </div>

        <div className="user-info-compact" onClick={() => setShowProfileModal(true)}>
          <FaUserCircle className="user-avatar" style={{ color: PRIMARY_COLOR }} />
          {(!sidebarCollapsed || isMobile) && (
            <div className="user-details">
              <span className="user-name">{studentFullName.length > 20 ? studentFullName.substring(0, 18) + '...' : studentFullName}</span>
              <span className="user-role" style={{ color: PRIMARY_COLOR }}>
                {studentDepartment === 'Natural Science' ? '🔬 Natural Science' : '📚 Social Science'} • Grade {studentGrade}
              </span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${activeMenu === item.key ? 'active' : ''}`}
              onClick={() => handleMenuClick(item.key)}
              title={sidebarCollapsed && !isMobile ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {(!sidebarCollapsed || isMobile) && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt /> {(!sidebarCollapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="student-main-content">
        {/* Welcome Header - Mobile Responsive */}
        <div className="welcome-header">
          <div className="welcome-greeting">
            <h1 className="greeting-text">
              <span className="greeting-time">Welcome</span>, <span className="student-name">{studentFullName.split(' ')[0]}</span>! 👋
            </h1>
            <p className="welcome-subtitle">
              {studentDepartment === 'Natural Science' ? '🔬 Natural Science Student' : '📚 Social Science Student'} • <span className="grade-highlight">Grade {studentGrade}</span>
            </p>
          </div>
          <div className="header-actions">
            <div className="notification-dropdown">
              <button onClick={() => setShowNotifications(!showNotifications)}>
                <FaBell />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </button>
              {showNotifications && (
                <div className="notification-menu">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    <button onClick={() => setShowNotifications(false)}>×</button>
                  </div>
                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <div className="notification-item">No notifications</div>
                    ) : (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                          onClick={() => handleNotificationClick(notif.id)}
                        >
                          <strong>{notif.title}</strong>
                          <p>{notif.message}</p>
                          <small>{new Date(notif.createdAt).toLocaleDateString()}</small>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="student-badge">
              Grade {studentGrade}
            </div>
          </div>
        </div>

        <div className="student-content">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <>
          <div className="modal-overlay" onClick={() => { setShowProfileModal(false); }} />
          <div className="profile-modal">
            <div className="modal-header">
              <h2>Student Profile</h2>
              <button className="close-btn" onClick={() => setShowProfileModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="profile-avatar-large">
                <div className="avatar-circle" style={{ background: PRIMARY_COLOR }}>
                  {studentName.charAt(0) || 'S'}
                </div>
              </div>
              <div className="profile-fields">
                <div className="field-group"><label>Full Name</label><p>{studentFullName}</p></div>
                <div className="field-group"><label>Email</label><p>{user?.email}</p></div>
                <div className="field-group"><label>Grade Level</label><p>{studentGrade}</p></div>
                <div className="field-group"><label>Department</label><p>{studentDepartment === 'Natural Science' ? '🔬 Natural Science' : '📚 Social Science'}</p></div>
                <div className="field-group"><label>School</label><p>{studentData?.schoolName || 'Not assigned'}</p></div>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        .student-dashboard {
          display: flex;
          min-height: 100vh;
          background: #f8fafc;
          position: relative;
        }

        /* Desktop Toggle Button */
        .desktop-toggle-btn {
          position: fixed;
          left: 280px;
          top: 50%;
          transform: translateY(-50%);
          width: 28px;
          height: 60px;
          background: ${PRIMARY_COLOR};
          color: white;
          border: none;
          border-radius: 0 12px 12px 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1002;
          transition: left 0.3s ease;
          box-shadow: 2px 0 8px rgba(0,0,0,0.1);
        }
        
        .desktop-toggle-btn:hover { background: #1e8449; }
        .sidebar-collapsed .desktop-toggle-btn { left: 80px; }

        /* Mobile Menu Button */
        .mobile-menu-btn {
          position: fixed;
          top: 15px;
          left: 15px;
          z-index: 1001;
          background: ${PRIMARY_COLOR};
          color: white;
          border: none;
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: none;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        /* Sidebar */
        .student-sidebar {
          width: 280px;
          background: linear-gradient(180deg, #0a2a1a 0%, #051a0e 100%);
          color: white;
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          transition: all 0.3s ease;
          z-index: 1000;
          flex-shrink: 0;
          overflow-y: auto;
          overflow-x: hidden;
        }
        
        .student-sidebar::-webkit-scrollbar { width: 4px; }
        .student-sidebar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); }
        .student-sidebar::-webkit-scrollbar-thumb { background: ${PRIMARY_COLOR}; border-radius: 4px; }
        
        .student-sidebar.collapsed { width: 80px; }
        .student-sidebar.collapsed .user-details,
        .student-sidebar.collapsed .nav-label,
        .student-sidebar.collapsed .sidebar-footer span { display: none; }
        
        .student-sidebar.mobile-closed { transform: translateX(-100%); position: fixed; width: 280px; }
        .student-sidebar.mobile-open { transform: translateX(0); position: fixed; width: 280px; }

        .sidebar-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 999;
          display: none;
        }
        
        .student-main-content {
          flex: 1;
          padding: 20px;
          transition: margin-left 0.3s ease;
          min-width: 0;
          margin-left: 280px;
          width: calc(100% - 280px);
        }
        
        .sidebar-collapsed .student-main-content {
          margin-left: 80px;
          width: calc(100% - 80px);
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .student-main-content {
            margin-left: 0 !important;
            width: 100% !important;
            padding: 70px 15px 15px 15px;
          }
          .sidebar-overlay { display: block; }
          .desktop-toggle-btn { display: none; }
          .mobile-menu-btn { display: flex; }
        }

        /* Sidebar Header */
        .sidebar-header { padding: 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-logo { display: flex; align-items: center; gap: 12px; }
        .logo-image { width: 36px; height: 36px; object-fit: contain; border-radius: 8px; }
        .logo-text { font-size: 18px; font-weight: 700; color: white; }
        .sidebar-close { background: none; border: none; color: white; cursor: pointer; font-size: 20px; }

        /* User Info */
        .user-info-compact { padding: 20px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); cursor: pointer; transition: background 0.3s; }
        .user-info-compact:hover { background: rgba(39,174,96,0.15); }
        .user-avatar { font-size: 48px; }
        .user-name { font-weight: 600; display: block; font-size: 14px; color: white; }
        .user-role { font-size: 11px; display: block; margin-top: 4px; color: white !important; }

        /* Navigation */
        .sidebar-nav { flex: 1; padding: 20px 12px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: none; border: none; color: rgba(255,255,255,0.7); cursor: pointer; width: 100%; text-align: left; border-radius: 12px; transition: all 0.3s; }
        .nav-item:hover, .nav-item.active { background: rgba(39,174,96,0.2); color: ${PRIMARY_COLOR}; }
        .nav-icon { font-size: 18px; min-width: 24px; }
        .nav-label { font-size: 14px; font-weight: 500; }

        /* Sidebar Footer */
        .sidebar-footer { padding: 20px; border-top: 1px solid rgba(255,255,255,0.1); margin-top: auto; }
        .logout-btn { background: none; border: none; color: rgba(255,255,255,0.7); cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 10px 16px; width: 100%; border-radius: 12px; transition: all 0.3s; font-size: 14px; }
        .logout-btn:hover { background: rgba(231,76,60,0.15); color: #e74c3c; }

        /* Welcome Header - Mobile Responsive */
        .welcome-header {
          background: linear-gradient(135deg, #27ae60 0%, #229954 100%);
          border-radius: 20px;
          padding: 24px 32px;
          margin-bottom: 24px;
          box-shadow: 0 4px 20px rgba(39, 174, 96, 0.2);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .welcome-greeting {
          flex: 1;
        }

        .greeting-text {
          margin: 0 0 8px 0;
          font-size: 28px;
          font-weight: 700;
          color: white;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .student-name {
          color: white;
          text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .welcome-subtitle {
          margin: 0;
          font-size: 15px;
          color: rgba(255, 255, 255, 0.95);
          font-weight: 500;
        }

        .grade-highlight {
          color: #fff;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.2);
          padding: 2px 12px;
          border-radius: 20px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        /* Mobile Welcome Header */
        @media (max-width: 768px) {
          .welcome-header {
            flex-direction: column;
            padding: 20px 24px;
            text-align: center;
          }
          .greeting-text {
            font-size: 22px;
            justify-content: center;
          }
          .welcome-subtitle {
            font-size: 13px;
          }
          .header-actions {
            width: 100%;
            justify-content: center;
          }
          .student-badge {
            padding: 6px 16px;
            font-size: 12px;
          }
        }
        
        /* Notification Dropdown */
        .notification-dropdown { position: relative; }
        .notification-dropdown > button {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          width: 44px;
          height: 44px;
          border-radius: 12px;
          cursor: pointer;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 18px;
          transition: all 0.3s;
        }
        .notification-dropdown > button:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
        }
        .notification-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          background: #e74c3c;
          color: white;
          padding: 3px 7px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 700;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .notification-menu {
          position: absolute;
          top: 100%;
          right: 0;
          width: 320px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.15);
          z-index: 1000;
          margin-top: 12px;
          max-height: 400px;
          overflow-y: auto;
        }
        
        @media (max-width: 768px) {
          .notification-menu {
            width: 280px;
            right: -40px;
          }
        }
        
        .notification-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #e2e8f0; }
        .notification-header h4 { margin: 0; font-size: 16px; color: #1e293b; }
        .notification-header button { background: none; border: none; font-size: 24px; color: #94a3b8; cursor: pointer; padding: 0; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 6px; transition: all 0.2s; }
        .notification-header button:hover { background: #f1f5f9; color: #64748b; }
        .notification-item { padding: 14px 20px; border-bottom: 1px solid #f1f5f9; cursor: pointer; transition: all 0.2s; }
        .notification-item:last-child { border-bottom: none; }
        .notification-item.unread { background: #e8f8f5; }
        .notification-item:hover { background: #f8fafc; }
        .notification-item strong { display: block; font-size: 13px; color: #1e293b; margin-bottom: 4px; }
        .notification-item p { margin: 0 0 6px 0; font-size: 12px; color: #64748b; line-height: 1.4; }
        .notification-item small { font-size: 11px; color: #94a3b8; }
        
        .student-badge {
          background: rgba(255, 255, 255, 0.25);
          color: white;
          padding: 10px 20px;
          border-radius: 30px;
          font-size: 14px;
          font-weight: 600;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .student-content { min-height: calc(100vh - 140px); }

        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
        }
        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #e2e8f0;
          border-top-color: ${PRIMARY_COLOR};
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 1999;
        }
        .profile-modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 450px;
          max-height: 90vh;
          overflow: auto;
          z-index: 2000;
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #e0e0e0; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
        .modal-body { padding: 20px; }
        .profile-avatar-large { text-align: center; margin-bottom: 20px; }
        .avatar-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: white;
          margin: 0 auto;
        }
        .profile-fields { display: flex; flex-direction: column; gap: 12px; }
        .field-group label { display: block; font-size: 11px; color: #999; margin-bottom: 2px; }
        .field-group p { margin: 0; font-size: 14px; font-weight: 500; color: #333; }

        @media (max-width: 768px) {
          .profile-modal { width: 95%; }
          .profile-fields { gap: 10px; }
          .field-group p { font-size: 13px; }
        }
      `}</style>
    </div>
  );
};

export default StudentDashboard;