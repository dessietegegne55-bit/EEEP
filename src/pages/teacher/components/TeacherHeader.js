// eeep-frontend/src/pages/teacher/components/TeacherHeader.js
// COMPLETE FIXED - Fully responsive Mobile + PC

import React, { useState, useEffect } from 'react';
import { FaBars, FaBell, FaUserCircle, FaTimes, FaChevronDown } from 'react-icons/fa';

const TeacherHeader = ({
  user,
  teacherDepartment,
  teacherSubject,
  teacherQualification,
  activeMenu,
  onNotificationClick,
  onMenuClick,
  unreadCount,
  primaryColor,
  sidebarCollapsed,
  toggleSidebar
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setShowUserMenu(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getDepartmentIcon = () => {
    return teacherDepartment === 'Natural Science' ? '🔬' : 
           teacherDepartment === 'Social Science' ? '📚' : '📖';
  };

  const getFullName = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || 'Teacher';
  };

  const getInitials = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    return `${name.charAt(0)}${fatherName.charAt(0)}`.toUpperCase();
  };

  const getMenuTitle = () => {
    const titles = {
      overview: 'Overview',
      stats: 'Statistics',
      exams: 'My Exams',
      createExam: 'Create Exam',
      receivedExams: 'Received Exams',
      materials: 'Materials',
      liveSessions: 'Live Sessions',
      messages: 'Messages',
      settings: 'Settings'
    };
    return titles[activeMenu] || 'Dashboard';
  };

  return (
    <header className="teacher-header">
      <div className="header-left">
        {isMobile && (
          <button className="mobile-menu-btn" onClick={toggleSidebar}>
            <FaBars />
          </button>
        )}
        <div className="header-icon" style={{ background: primaryColor }}>
          {getDepartmentIcon()}
        </div>
        <div className="header-title">
          <h1>{getMenuTitle()}</h1>
          <div className="header-breadcrumbs">
            <span>Dashboard</span>
            <span>/</span>
            <span className="current">{getMenuTitle()}</span>
          </div>
        </div>
      </div>

      <div className="header-right">
        <div className="teacher-info" onClick={() => setShowUserMenu(!showUserMenu)}>
          <div className="teacher-details">
            <span className="teacher-name">{getFullName()}</span>
            <span className="teacher-subject" style={{ color: primaryColor }}>
              {teacherSubject} Teacher
            </span>
            <span className="teacher-qualification">{teacherQualification}</span>
          </div>
          <div className="teacher-avatar" style={{ background: primaryColor }}>
            {getInitials() || <FaUserCircle />}
          </div>
          {!isMobile && <FaChevronDown className="dropdown-icon" />}
        </div>

        {showUserMenu && isMobile && (
          <div className="mobile-user-menu">
            <div className="user-menu-header">
              <div className="user-menu-avatar" style={{ background: primaryColor }}>
                {getInitials()}
              </div>
              <div className="user-menu-info">
                <h4>{getFullName()}</h4>
                <p>{teacherSubject} Teacher</p>
              </div>
            </div>
            <button className="user-menu-item" onClick={onNotificationClick}>
              <FaBell /> Notifications {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>
            <button className="user-menu-item logout" onClick={() => window.location.href = '/auth/teacher-login'}>
              Logout
            </button>
          </div>
        )}

        <button className="notification-btn" onClick={onNotificationClick}>
          <FaBell />
          {unreadCount > 0 && <span className="notification-badge" style={{ background: primaryColor }}>{unreadCount}</span>}
        </button>
      </div>

      <style>{`
        .teacher-header {
          background: white;
          padding: 16px 24px;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          position: sticky;
          top: 0;
          z-index: 99;
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .mobile-menu-btn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #475569;
          padding: 8px;
          border-radius: 8px;
        }
        
        .mobile-menu-btn:hover {
          background: #f1f5f9;
        }
        
        .header-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
        }
        
        .header-title h1 {
          margin: 0 0 4px 0;
          font-size: 1.3rem;
          color: #1e293b;
        }
        
        .header-breadcrumbs {
          font-size: 12px;
          color: #94a3b8;
        }
        
        .header-breadcrumbs span { margin: 0 4px; }
        .header-breadcrumbs .current { color: #27ae60; font-weight: 500; }
        
        .header-right {
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
        }
        
        .teacher-info {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 16px 6px 20px;
          background: #f8fafc;
          border-radius: 40px;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .teacher-info:hover {
          background: #f1f5f9;
        }
        
        .teacher-details {
          text-align: right;
        }
        
        .teacher-name {
          font-weight: 600;
          color: #1e293b;
          display: block;
          font-size: 14px;
        }
        
        .teacher-subject {
          font-size: 11px;
          display: block;
        }
        
        .teacher-qualification {
          font-size: 10px;
          color: #94a3b8;
          display: block;
        }
        
        .teacher-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
          font-size: 16px;
        }
        
        .dropdown-icon {
          font-size: 12px;
          color: #94a3b8;
        }
        
        .notification-btn {
          position: relative;
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #64748b;
          padding: 8px;
          border-radius: 50%;
          transition: all 0.2s;
        }
        
        .notification-btn:hover {
          background: #f1f5f9;
          color: #27ae60;
        }
        
        .notification-badge {
          position: absolute;
          top: 0;
          right: 0;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          font-size: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .mobile-user-menu {
          position: absolute;
          top: 100%;
          right: 0;
          width: 280px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          z-index: 100;
          margin-top: 10px;
          overflow: hidden;
        }
        
        .user-menu-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .user-menu-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: bold;
          color: white;
        }
        
        .user-menu-info h4 {
          margin: 0 0 4px 0;
          font-size: 14px;
        }
        
        .user-menu-info p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }
        
        .user-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          width: 100%;
          border: none;
          background: none;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.2s;
        }
        
        .user-menu-item:hover {
          background: #f1f5f9;
        }
        
        .user-menu-item.logout {
          color: #e74c3c;
          border-top: 1px solid #e2e8f0;
        }
        
        .user-menu-item .badge {
          margin-left: auto;
          background: #e74c3c;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 11px;
        }
        
        @media (max-width: 768px) {
          .teacher-header { padding: 12px 16px; }
          .header-icon { width: 40px; height: 40px; font-size: 20px; }
          .header-title h1 { font-size: 1.1rem; }
          .teacher-details { display: none; }
          .teacher-info { padding: 6px; }
          .teacher-avatar { width: 36px; height: 36px; font-size: 14px; }
          .dropdown-icon { display: none; }
        }
        
        @media (max-width: 480px) {
          .header-breadcrumbs { display: none; }
          .notification-btn { font-size: 18px; }
        }
      `}</style>
    </header>
  );
};

export default TeacherHeader;