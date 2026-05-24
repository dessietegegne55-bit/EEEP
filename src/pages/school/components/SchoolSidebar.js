// eeep-frontend/src/pages/school/components/SchoolSidebar.js
// UPDATED - Changed "Exam Assignments" to "Model Exams"

import React from 'react';
import {
  FaChartBar, FaFileUpload, FaFileAlt, FaEnvelope, FaCog, FaSignOutAlt,
  FaUserCircle, FaBars, FaTimes, FaClipboardList, FaUpload, FaFolderOpen
} from 'react-icons/fa';
import logo from '../../../assets/images/logo.png';

const SchoolSidebar = ({
  sidebarCollapsed,
  toggleSidebar,
  activeMenu,
  setActiveMenu,
  user,
  schoolData,
  handleLogout,
  stats,
  setShowProfileModal,
  primaryColor = '#27ae60'
}) => {
  const getUserFullName = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || 'School Admin';
  };

  const menuItems = [
    { key: 'overview', icon: <FaChartBar />, label: 'Overview' },
    { key: 'student-list', icon: <FaFileUpload />, label: 'Student List' },
    { key: 'exam-assignments', icon: <FaFileAlt />, label: 'Model Exams' },  // ← CHANGED LABEL
    { key: 'messages', icon: <FaEnvelope />, label: 'Messages' },
    { key: 'settings', icon: <FaCog />, label: 'Settings' }
  ];

  return (
    <div className={`school-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img src={logo} alt="EEEP Logo" className="logo-image" />
          {!sidebarCollapsed && <span className="logo-text">School Panel</span>}
        </div>
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          {sidebarCollapsed ? <FaBars /> : <FaTimes />}
        </button>
      </div>

      <div className="user-info-compact" onClick={() => setShowProfileModal(true)}>
        <FaUserCircle className="user-avatar" style={{ color: primaryColor }} />
        {!sidebarCollapsed && (
          <div className="user-details">
            <span className="user-name">{getUserFullName().length > 20 ? getUserFullName().substring(0, 18) + '...' : getUserFullName()}</span>
            <span className="user-role" style={{ color: primaryColor }}>School Administrator</span>
            <span className="school-name-badge">{schoolData?.schoolName || 'School'}</span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.key}
            className={`nav-item ${activeMenu === item.key ? 'active' : ''}`}
            onClick={() => setActiveMenu(item.key)}
            title={sidebarCollapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
            {item.key === 'exam-assignments' && stats?.pendingReviews > 0 && !sidebarCollapsed && (
              <span className="badge">{stats.pendingReviews}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>

      <style>{`
        .school-sidebar {
          width: 280px;
          background: linear-gradient(180deg, #1a472a 0%, #0d2e1a 100%);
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
          box-shadow: 2px 0 12px rgba(0,0,0,0.15);
        }
        
        .school-sidebar.collapsed {
          width: 80px;
        }
        
        .school-sidebar::-webkit-scrollbar { width: 4px; }
        .school-sidebar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); }
        .school-sidebar::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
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
          gap: 12px;
        }
        
        .logo-image {
          width: 40px;
          height: 40px;
          object-fit: contain;
        }
        
        .logo-text {
          font-size: 20px;
          font-weight: 700;
          background: linear-gradient(135deg, #fff, ${primaryColor});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .sidebar-toggle {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
          border-radius: 8px;
          transition: background 0.2s;
        }
        
        .sidebar-toggle:hover {
          background: rgba(255,255,255,0.1);
        }
        
        .user-info-compact {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          cursor: pointer;
          transition: background 0.3s;
        }
        
        .user-info-compact:hover {
          background: rgba(39,174,96,0.15);
        }
        
        .user-avatar {
          font-size: 48px;
          flex-shrink: 0;
        }
        
        .user-details {
          flex: 1;
          min-width: 0;
        }
        
        .user-name {
          font-weight: 600;
          display: block;
          font-size: 14px;
          color: white;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .user-role {
          font-size: 11px;
          display: block;
          margin-top: 4px;
          opacity: 0.9;
        }
        
        .school-name-badge {
          font-size: 10px;
          background: rgba(39,174,96,0.3);
          padding: 2px 8px;
          border-radius: 10px;
          display: inline-block;
          margin-top: 5px;
        }
        
        .sidebar-nav {
          flex: 1;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          overflow-y: auto;
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: none;
          border: none;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          width: 100%;
          text-align: left;
          border-radius: 12px;
          transition: all 0.3s;
          position: relative;
        }
        
        .nav-item:hover {
          background: rgba(39,174,96,0.2);
          color: ${primaryColor};
        }
        
        .nav-item.active {
          background: rgba(39,174,96,0.25);
          color: ${primaryColor};
        }
        
        .nav-icon {
          font-size: 18px;
          min-width: 24px;
        }
        
        .nav-label {
          font-size: 14px;
          font-weight: 500;
        }
        
        .badge {
          position: absolute;
          right: 20px;
          background: #e74c3c;
          color: white;
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 10px;
        }
        
        .sidebar-footer {
          padding: 20px;
          border-top: 1px solid rgba(255,255,255,0.1);
          margin-top: auto;
        }
        
        .logout-btn {
          background: none;
          border: none;
          color: rgba(255,255,255,0.7);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          width: 100%;
          border-radius: 12px;
          transition: all 0.3s;
          font-size: 14px;
        }
        
        .logout-btn:hover {
          background: rgba(231, 76, 60, 0.15);
          color: #e74c3c;
        }
        
        @media (max-width: 768px) {
          .school-sidebar {
            transform: translateX(-100%);
            position: fixed;
            width: 280px;
          }
          .school-sidebar.mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SchoolSidebar;