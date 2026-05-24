// eeep-frontend/src/pages/admin/components/AdminSidebar.js
// FIXED - Proper role-based menu items (Schools visible to both roles)

import React from 'react';
import {
  FaChartBar, FaGraduationCap, FaChalkboardTeacher, FaBuilding,
  FaUserCircle, FaSignOutAlt, FaUserShield, FaChartLine,
  FaFileAlt, FaEnvelope, FaCog, FaInbox, FaBars, FaTimes, FaLightbulb, FaComment, FaStar, FaPaperPlane
} from 'react-icons/fa';
import logo from '../../../assets/images/logo.png';

const AdminSidebar = ({
  sidebarCollapsed,
  toggleSidebar,
  activeTab,
  setActiveTab,
  isSuperAdmin,
  isSubAdmin,
  stats,
  adminName,
  adminRole,
  handleLogout
}) => {

  // Menu items configuration with proper role assignments
  const menuItems = [
    // Common tabs (Both Super Admin and Sub Admin)
    { id: 'overview', label: 'Overview', icon: <FaChartBar />, roles: ['superadmin', 'subadmin'] },
    { id: 'students', label: 'Students', icon: <FaGraduationCap />, roles: ['superadmin', 'subadmin'], badge: stats?.pendingStudents },
    { id: 'teachers', label: 'Teachers', icon: <FaChalkboardTeacher />, roles: ['superadmin', 'subadmin'] },
    { id: 'schools', label: 'Schools', icon: <FaBuilding />, roles: ['superadmin', 'subadmin'] }, // ✅ Both can see

    // Sub Admin ONLY tabs
    { id: 'receivedFiles', label: 'Received Files', icon: <FaInbox />, roles: ['subadmin'] },

    // Super Admin ONLY tabs
    { id: 'subAdmins', label: 'Sub Admins', icon: <FaUserShield />, roles: ['superadmin'], badge: stats?.totalSubAdmins },
    { id: 'systemStats', label: 'System Stats', icon: <FaChartLine />, roles: ['superadmin'] },

    // Common tabs continued
    { id: 'messages', label: 'Send Messages', icon: <FaPaperPlane />, roles: ['superadmin', 'subadmin'] },
    { id: 'contactMessages', label: 'Contact Messages', icon: <FaEnvelope />, roles: ['superadmin', 'subadmin'] },
    { id: 'settings', label: 'Settings', icon: <FaCog />, roles: ['superadmin', 'subadmin'] },
  ];

  // Filter menu based on user role
  const visibleMenu = menuItems.filter(item => {
    if (isSuperAdmin) return item.roles.includes('superadmin');
    if (isSubAdmin) return item.roles.includes('subadmin');
    return false;
  });

  const getRoleIcon = () => {
    return isSuperAdmin ? '👑' : '🔑';
  };

  const getRoleColor = () => {
    return isSuperAdmin ? '#f39c12' : '#3498db';
  };

  return (
    <div className="adminSidebar">
      <div className="sidebarHeader">
        <div className="sidebarLogo">
          <img src={logo} alt="EEEP Logo" className="logoImage" />
          {!sidebarCollapsed && <span className="logoText">EEEP Admin</span>}
        </div>
        <button className="sidebarToggle" onClick={toggleSidebar}>
          {sidebarCollapsed ? <FaBars /> : <FaTimes />}
        </button>
      </div>

      <div className="userInfoCompact">
        <FaUserCircle className="userAvatar" style={{ color: getRoleColor() }} />
        {!sidebarCollapsed && (
          <div className="userDetails">
            <span className="userName">{adminName}</span>
            <span className="userRole" style={{ color: getRoleColor() }}>
              {getRoleIcon()} {adminRole}
            </span>
          </div>
        )}
      </div>

      <nav className="sidebarNav">
        {visibleMenu.map((item) => (
          <button
            key={item.id}
            className={`navItem ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            {!sidebarCollapsed && <span>{item.label}</span>}
            {item.badge > 0 && !sidebarCollapsed && (
              <span className="badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebarFooter">
        <button className="logoutBtn" onClick={handleLogout}>
          <FaSignOutAlt /> {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>

      <style>{`
        .adminSidebar {
          width: 260px;
          background: linear-gradient(180deg, #1a472a 0%, #0d2e1a 100%);
          color: white;
          transition: width 0.3s ease;
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 100;
        }
        .sidebarCollapsed .adminSidebar { width: 70px; }
        .sidebarHeader {
          padding: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .sidebarLogo {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .logoImage {
          width: 32px;
          height: 32px;
          border-radius: 8px;
        }
        .logoText {
          font-size: 18px;
          font-weight: bold;
          background: linear-gradient(135deg, #fff, #27ae60);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .sidebarToggle {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          font-size: 18px;
        }
        .userInfoCompact {
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .userAvatar { font-size: 40px; }
        .userDetails { flex: 1; }
        .userName { font-weight: 600; display: block; font-size: 14px; }
        .userRole { font-size: 12px; display: block; opacity: 0.8; }
        .sidebarNav {
          flex: 1;
          padding: 20px 0;
          overflow-y: auto;
        }
        .navItem {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          background: none;
          border: none;
          color: #ccc;
          cursor: pointer;
          width: 100%;
          text-align: left;
          transition: all 0.3s;
          position: relative;
        }
        .navItem:hover, .navItem.active {
          background: rgba(39, 174, 96, 0.2);
          color: #27ae60;
        }
        .badge {
          position: absolute;
          right: 20px;
          background: #27ae60;
          color: white;
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 10px;
        }
        .sidebarFooter {
          padding: 20px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }
        .logoutBtn {
          background: none;
          border: none;
          color: #ccc;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          width: 100%;
          border-radius: 8px;
          transition: all 0.3s;
        }
        .logoutBtn:hover {
          background: rgba(231, 76, 60, 0.2);
          color: #e74c3c;
        }
        .sidebarCollapsed .sidebarNav .navItem span,
        .sidebarCollapsed .userDetails,
        .sidebarCollapsed .sidebarFooter span {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default AdminSidebar;