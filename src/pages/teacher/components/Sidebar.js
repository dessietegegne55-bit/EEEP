// eeep-frontend/src/pages/teacher/components/TeacherSidebar.js
// COMPLETE - Includes Student Feedback tab

import React, { useState, useEffect } from 'react';
import {
  FaChartBar, FaListOl, FaPlus, FaBook, FaCog,
  FaSignOutAlt, FaBars, FaTimes, FaUserCircle, FaInbox, FaEnvelope, FaVideo, FaChartLine,
  FaHome, FaClipboardList, FaFileAlt, FaStar
} from 'react-icons/fa';

const TeacherSidebar = ({
  sidebarCollapsed,
  toggleSidebar,
  activeMenu,
  setActiveMenu,
  user,
  handleLogout,
  teacherSubject,
  teacherDepartment,
  pendingReviews,
  unreadCount,
  pendingFeedbackCount,
  setShowProfileModal,
  primaryColor = '#27ae60'
}) => {
  const [isMobile, setIsMobile] = useState(false);

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getDepartmentIcon = () => {
    return teacherDepartment === 'Natural Science' ? '🔬' : teacherDepartment === 'Social Science' ? '📚' : '📖';
  };

  // Get user's full name from name, fatherName, grandfatherName
  const getUserFullName = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || 'Teacher';
  };

  // Get short name for collapsed view
  const getShortName = () => {
    const name = user?.name || '';
    if (name.length <= 2) return name;
    return name.charAt(0).toUpperCase();
  };

  const menuItems = [
    { key: 'overview', icon: <FaHome />, label: 'Overview', show: true },
    { key: 'stats', icon: <FaChartLine />, label: 'Statistics', show: true },
    { key: 'exams', icon: <FaListOl />, label: 'My Exams', show: true },
    { key: 'createExam', icon: <FaPlus />, label: 'Create Exam', show: true },
    { key: 'receivedExams', icon: <FaInbox />, label: 'Received Exams', show: true, badge: pendingReviews },
    { key: 'materials', icon: <FaBook />, label: 'Materials', show: true },
    { key: 'liveSessions', icon: <FaVideo />, label: 'Live Sessions', show: true },
    { key: 'feedback', icon: <FaStar />, label: 'Student Feedback', show: true, badge: pendingFeedbackCount },
    { key: 'messages', icon: <FaEnvelope />, label: 'Messages', show: true, badge: unreadCount },
    { key: 'settings', icon: <FaCog />, label: 'Settings', show: true }
  ];

  // On mobile, sidebar is closed by default when collapsed state is true
  const isSidebarVisible = !isMobile || (isMobile && !sidebarCollapsed);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && !sidebarCollapsed && (
        <div className="sidebar-mobile-overlay" onClick={toggleSidebar} />
      )}

      <div className={`teacher-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${isMobile ? 'mobile' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">{getDepartmentIcon()}</span>
            {!sidebarCollapsed && (
              <span className="logo-text">
                {isMobile ? 'Teacher' : `${teacherDepartment} Teacher`}
              </span>
            )}
          </div>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {sidebarCollapsed ? <FaBars /> : <FaTimes />}
          </button>
        </div>

        <div
          className="user-info-compact"
          onClick={() => setShowProfileModal(true)}
          style={{ cursor: 'pointer' }}
        >
          <FaUserCircle className="user-avatar" style={{ color: primaryColor }} />
          {!sidebarCollapsed && (
            <div className="user-details">
              <span className="user-name" title={getUserFullName()}>
                {getUserFullName().length > 25 ? getUserFullName().substring(0, 22) + '...' : getUserFullName()}
              </span>
              <span className="user-role" style={{ color: primaryColor }}>
                {getDepartmentIcon()} {teacherSubject} Teacher
              </span>
              <div className="user-badges">
                <span className="department-badge" style={{ background: primaryColor }}>{teacherDepartment}</span>
                <span className="qualification-badge">{user?.teacher?.qualification || 'MSc'}</span>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="user-initial" style={{ background: primaryColor }}>
              {getShortName()}
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.filter(item => item.show).map((item) => (
            <button
              key={item.key}
              className={`nav-item ${activeMenu === item.key ? 'active' : ''}`}
              onClick={() => {
                setActiveMenu(item.key);
                // On mobile, close sidebar after navigation
                if (isMobile && !sidebarCollapsed) {
                  toggleSidebar();
                }
              }}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon" style={{ color: activeMenu === item.key ? primaryColor : '#aaa' }}>
                {item.icon}
              </span>
              {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
              {item.badge > 0 && !sidebarCollapsed && (
                <span className="badge" style={{ background: primaryColor }}>{item.badge > 99 ? '99+' : item.badge}</span>
              )}
              {item.badge > 0 && sidebarCollapsed && (
                <span className="badge-collapsed" style={{ background: primaryColor }}>{item.badge > 99 ? '99+' : item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>

      <style>{`
        .teacher-sidebar {
          width: 280px;
          background: linear-gradient(180deg, #0d2e1a 0%, #0a2313 100%);
          color: white;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 1000;
          box-shadow: 2px 0 10px rgba(0,0,0,0.1);
        }
        
        .teacher-sidebar.collapsed {
          width: 80px;
        }
        
        /* Mobile Styles */
        .teacher-sidebar.mobile {
          transform: translateX(0);
          transition: transform 0.3s ease;
        }
        
        .teacher-sidebar.mobile.collapsed {
          transform: translateX(-100%);
        }
        
        .sidebar-mobile-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 999;
          animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        /* Sidebar Header */
        .sidebar-header {
          padding: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 18px;
          font-weight: bold;
          overflow: hidden;
          white-space: nowrap;
        }
        
        .logo-icon { 
          font-size: 28px;
          flex-shrink: 0;
        }
        
        .logo-text {
          background: linear-gradient(135deg, #fff, #27ae60);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-size: 16px;
        }
        
        .sidebar-toggle {
          background: rgba(255,255,255,0.1);
          border: none;
          color: white;
          cursor: pointer;
          font-size: 18px;
          padding: 8px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        
        .sidebar-toggle:hover { 
          background: rgba(39, 174, 96, 0.3);
          transform: scale(1.05);
        }
        
        /* User Info */
        .user-info-compact {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          transition: all 0.3s;
          cursor: pointer;
        }
        
        .user-info-compact:hover { 
          background: rgba(39, 174, 96, 0.15);
        }
        
        .user-avatar { 
          font-size: 48px;
          flex-shrink: 0;
        }
        
        .user-initial {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: bold;
          flex-shrink: 0;
        }
        
        .user-details {
          flex: 1;
          min-width: 0;
          overflow: hidden;
        }
        
        .user-name { 
          font-weight: 600; 
          display: block; 
          font-size: 14px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .user-role { 
          font-size: 11px; 
          display: block; 
          margin-top: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .user-badges { 
          display: flex; 
          gap: 6px; 
          margin-top: 8px; 
          flex-wrap: wrap; 
        }
        
        .department-badge, .qualification-badge {
          font-size: 9px;
          padding: 2px 8px;
          border-radius: 12px;
          display: inline-block;
          white-space: nowrap;
        }
        
        .qualification-badge { 
          background: rgba(255,255,255,0.2);
        }
        
        /* Navigation */
        .sidebar-nav {
          flex: 1;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          overflow-y: auto;
          overflow-x: hidden;
        }
        
        .sidebar-nav::-webkit-scrollbar {
          width: 4px;
        }
        
        .sidebar-nav::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
        }
        
        .sidebar-nav::-webkit-scrollbar-thumb {
          background: #27ae60;
          border-radius: 4px;
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: none;
          border: none;
          color: #ccc;
          cursor: pointer;
          width: 100%;
          text-align: left;
          border-radius: 12px;
          transition: all 0.3s;
          position: relative;
          white-space: nowrap;
        }
        
        .nav-item:hover { 
          background: rgba(39, 174, 96, 0.15);
          color: #27ae60;
          transform: translateX(4px);
        }
        
        .nav-item.active { 
          background: rgba(39, 174, 96, 0.25);
          color: #27ae60;
        }
        
        .nav-item.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 60%;
          background: #27ae60;
          border-radius: 0 3px 3px 0;
        }
        
        .nav-icon { 
          font-size: 18px; 
          min-width: 24px;
          transition: all 0.2s;
        }
        
        .nav-label { 
          font-size: 14px; 
          font-weight: 500;
          flex: 1;
        }
        
        .badge {
          background: #e74c3c;
          color: white;
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
          min-width: 22px;
          text-align: center;
        }
        
        .badge-collapsed {
          position: absolute;
          top: -4px;
          right: -4px;
          background: #e74c3c;
          color: white;
          padding: 1px 5px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 600;
          min-width: 16px;
          text-align: center;
        }
        
        /* Sidebar Footer */
        .sidebar-footer {
          padding: 20px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }
        
        .logout-btn {
          background: rgba(231, 76, 60, 0.15);
          border: none;
          color: #e74c3c;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 10px 16px;
          width: 100%;
          border-radius: 12px;
          transition: all 0.3s;
          font-size: 14px;
          font-weight: 500;
        }
        
        .logout-btn:hover { 
          background: rgba(231, 76, 60, 0.3);
          transform: translateX(4px);
        }
        
        /* =========================================== */
        /* DESKTOP (min-width: 769px) */
        /* =========================================== */
        @media (min-width: 769px) {
          .teacher-sidebar.mobile {
            transform: translateX(0) !important;
          }
          
          .sidebar-mobile-overlay {
            display: none;
          }
        }
        
        /* =========================================== */
        /* MOBILE RESPONSIVE (max-width: 768px) */
        /* =========================================== */
        @media (max-width: 768px) {
          .teacher-sidebar {
            width: 280px;
            box-shadow: 2px 0 20px rgba(0,0,0,0.2);
          }
          
          .teacher-sidebar.collapsed {
            transform: translateX(-100%);
          }
          
          .sidebar-header {
            padding: 16px;
          }
          
          .logo-icon { font-size: 24px; }
          .logo-text { font-size: 14px; }
          
          .user-info-compact {
            padding: 16px;
          }
          
          .user-avatar { font-size: 40px; }
          .user-name { font-size: 13px; }
          .user-role { font-size: 10px; }
          
          .department-badge, .qualification-badge {
            font-size: 8px;
            padding: 2px 6px;
          }
          
          .sidebar-nav {
            padding: 16px 10px;
          }
          
          .nav-item {
            padding: 10px 14px;
          }
          
          .nav-icon { font-size: 16px; min-width: 22px; }
          .nav-label { font-size: 13px; }
          
          .badge {
            padding: 1px 6px;
            font-size: 9px;
            min-width: 18px;
          }
          
          .sidebar-footer {
            padding: 16px;
          }
          
          .logout-btn {
            padding: 8px 14px;
            font-size: 13px;
          }
        }
        
        /* =========================================== */
        /* SMALL MOBILE (max-width: 480px) */
        /* =========================================== */
        @media (max-width: 480px) {
          .teacher-sidebar {
            width: 260px;
          }
          
          .sidebar-header {
            padding: 14px;
          }
          
          .logo-icon { font-size: 22px; }
          
          .user-info-compact {
            padding: 14px;
            gap: 10px;
          }
          
          .user-avatar { font-size: 36px; }
          .user-name { font-size: 12px; }
          .user-role { font-size: 9px; }
          
          .sidebar-nav {
            padding: 12px 8px;
          }
          
          .nav-item {
            padding: 8px 12px;
            gap: 10px;
          }
          
          .nav-icon { font-size: 15px; min-width: 20px; }
          .nav-label { font-size: 12px; }
          
          .badge {
            padding: 1px 5px;
            font-size: 8px;
            min-width: 16px;
          }
          
          .sidebar-footer {
            padding: 14px;
          }
          
          .logout-btn {
            padding: 8px 12px;
            font-size: 12px;
          }
        }
      `}</style>
    </>
  );
};

export default TeacherSidebar;