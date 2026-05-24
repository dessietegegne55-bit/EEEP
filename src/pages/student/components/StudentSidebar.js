// eeep-frontend/src/pages/student/components/StudentSidebar.js
// FIXED - Removed Testimonials, added logo image, removed duplicate elements

import React from 'react';
import {
  FaHome, FaClipboardList, FaBook, FaVideo, FaEnvelope, FaCog, FaSignOutAlt,
  FaUserCircle, FaBars, FaTimes, FaChartLine
} from 'react-icons/fa';
import logo from '../../../assets/images/logo.png';

const StudentSidebar = ({
  sidebarCollapsed,
  toggleSidebar,
  activeMenu,
  setActiveMenu,
  user,
  handleLogout,
  studentGrade,
  studentDepartment,
  setShowProfileModal,
  primaryColor = '#27ae60',
  stats = null
}) => {
  const studentName = user?.name || '';
  const studentFatherName = user?.fatherName || '';
  const studentGrandfatherName = user?.grandfatherName || '';
  const fullName = `${studentName} ${studentFatherName} ${studentGrandfatherName}`.trim();

  const isGrade12 = parseInt(studentGrade) === 12;

  // Menu items - TESTIMONIALS REMOVED
  const menuItems = [
    { key: 'overview', icon: <FaHome />, label: 'Overview' },
    isGrade12 ? { key: 'exams', icon: <FaClipboardList />, label: 'Exams' } : null,
    { key: 'materials', icon: <FaBook />, label: 'Materials & Quizzes' },
    { key: 'progress', icon: <FaChartLine />, label: 'My Progress' },
    { key: 'liveSessions', icon: <FaVideo />, label: 'Live Sessions' },
    { key: 'feedback', icon: <FaEnvelope />, label: 'Feedback' },
    { key: 'settings', icon: <FaCog />, label: 'Settings' }
  ].filter(Boolean);

  // Calculate progress percentage
  const completionRate = stats?.totalExams > 0
    ? ((stats.completedExams || 0) / stats.totalExams) * 100
    : 0;

  return (
    <div className={`student-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img src={logo} alt="EEEP Logo" className="logo-image" />
          {!sidebarCollapsed && <span className="logo-text">EEEP</span>}
        </div>
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          {sidebarCollapsed ? <FaBars /> : <FaTimes />}
        </button>
      </div>

      <div className="user-info-compact" onClick={() => setShowProfileModal(true)}>
        <FaUserCircle className="user-avatar" style={{ color: primaryColor }} />
        {!sidebarCollapsed && (
          <div className="user-details">
            <span className="user-name">{fullName.length > 20 ? fullName.substring(0, 18) + '...' : fullName}</span>
            <span className="user-role" style={{ color: primaryColor }}>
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
            onClick={() => setActiveMenu(item.key)}
            title={sidebarCollapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Progress Section - Only in expanded mode */}
      {!sidebarCollapsed && stats && (
        <div className="progress-section">
          <h4 className="progress-title">📊 Your Progress</h4>
          <div className="progress-stats">
            <div className="progress-item">
              <div className="progress-label">
                <span>Completed Exams</span>
                <span className="progress-value">{stats.completedExams || 0}/{stats.totalExams || 0}</span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${completionRate}%`,
                    background: primaryColor
                  }}
                />
              </div>
            </div>

            <div className="progress-item">
              <div className="progress-label">
                <span>Average Score</span>
                <span className="progress-value" style={{ color: primaryColor }}>
                  {stats.averageScore || 0}%
                </span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${stats.averageScore || 0}%`,
                    background: stats.averageScore >= 70 ? '#27ae60' : stats.averageScore >= 50 ? '#f39c12' : '#e74c3c'
                  }}
                />
              </div>
            </div>

            {stats.inProgressExams > 0 && (
              <div className="in-progress-badge">
                <span className="badge-icon">⏳</span>
                <span>{stats.inProgressExams} exam{stats.inProgressExams > 1 ? 's' : ''} in progress</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>

      <style>{`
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
          box-shadow: 2px 0 12px rgba(0,0,0,0.15);
        }
        
        .student-sidebar.collapsed {
          width: 80px;
        }
        
        .student-sidebar::-webkit-scrollbar { width: 4px; }
        .student-sidebar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); }
        .student-sidebar::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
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
        
        /* Progress Section */
        .progress-section {
          padding: 16px;
          margin: 16px 12px;
          background: rgba(255,255,255,0.08);
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.1);
        }
        
        .progress-title {
          margin: 0 0 12px 0;
          font-size: 13px;
          font-weight: 600;
          color: white;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .progress-stats {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .progress-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .progress-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          color: rgba(255,255,255,0.7);
        }
        
        .progress-value {
          font-weight: 600;
          font-size: 12px;
          color: white;
        }
        
        .progress-bar-container {
          height: 4px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
          overflow: hidden;
        }
        
        .progress-bar-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 0.3s ease;
        }
        
        .in-progress-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          background: rgba(243, 156, 18, 0.15);
          border-radius: 8px;
          font-size: 11px;
          color: #f39c12;
          font-weight: 500;
          margin-top: 4px;
        }
        
        .badge-icon {
          font-size: 14px;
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
        
        /* Collapsed Sidebar Styles */
        .student-sidebar.collapsed .user-info-compact {
          justify-content: center;
          padding: 20px 0;
        }
        
        .student-sidebar.collapsed .user-avatar {
          margin: 0 auto;
        }
        
        .student-sidebar.collapsed .nav-item {
          justify-content: center;
          padding: 12px;
        }
        
        .student-sidebar.collapsed .nav-icon {
          margin: 0;
        }
        
        .student-sidebar.collapsed .logout-btn {
          justify-content: center;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .student-sidebar {
            transform: translateX(-100%);
            position: fixed;
            width: 280px;
          }
          
          .student-sidebar.mobile-open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default StudentSidebar;