// eeep-frontend/src/pages/admin/components/AdminHeader.js
// COMPLETE - With notification bell

import React, { useState, useEffect } from 'react';
import { FaBell } from 'react-icons/fa';
import { API_URL } from '../../../config/api.config';

const AdminHeader = ({ activeTab, isSuperAdmin, adminName, adminRole }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    fetchNotifications();
    // Poll for new notifications every 45 seconds, but only if not on notifications page
    const interval = setInterval(() => {
      // Don't poll if user is on notifications page to avoid interference
      // Also check if any modals are open
      if (!window.location.pathname.includes('/notifications') &&
        !document.querySelector('.modalOverlay')) {
        fetchUnreadCount();
        fetchNotifications();
      }
    }, 45000); // Increased interval to reduce conflicts
    return () => clearInterval(interval);
  }, []);

  // Add click outside handler to close notifications dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showNotifications && !event.target.closest('.notificationBell')) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showNotifications]);

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/messages/unread/count`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.data?.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/messages?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Filter to only show unread inbox messages (not sent messages)
        const unreadMessages = (data.data || []).filter(msg => !msg.isRead && !msg.isSent);
        setNotifications(unreadMessages.slice(0, 5)); // Show only 5 most recent
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      const token = localStorage.getItem('token');
      // Mark as read
      await fetch(`${API_URL}/admin/messages/${notification.id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      // Refresh counts
      fetchUnreadCount();
      fetchNotifications();
      setShowNotifications(false);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const getTabTitle = () => {
    const titles = {
      overview: 'Dashboard Overview',
      students: 'Student Management',
      teachers: 'Teacher Management',
      schools: 'School Management',
      subAdmins: 'Sub Admin Management',
      systemStats: 'System Statistics',
      reports: 'Reports & Analytics',
      receivedFiles: 'Received Files',
      messages: 'Messages',
      settings: 'Settings',
      suggestions: 'Suggestions from Sub Admins',
      mySuggestions: 'My Suggestions'
    };
    return titles[activeTab] || 'Dashboard';
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <header className="adminHeader">
      <div className="headerTitle">
        <h1>{getTabTitle()}</h1>
        <p className="headerDate">{getCurrentDate()}</p>
      </div>
      <div className="headerWelcome">
        <div className="notificationBell" onClick={() => setShowNotifications(!showNotifications)}>
          <FaBell />
          {unreadCount > 0 && <span className="notificationBadge">{unreadCount}</span>}

          {showNotifications && (
            <div className="notificationDropdown" onClick={(e) => e.stopPropagation()}>
              <div className="notificationHeader">
                <h4>Notifications</h4>
                <span className="notificationCount">{unreadCount} unread</span>
              </div>
              <div className="notificationList">
                {notifications.length === 0 ? (
                  <div className="noNotifications">No new notifications</div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="notificationItem"
                      onClick={() => handleNotificationClick(notif)}
                    >
                      <div className="notificationTitle">{notif.title}</div>
                      <div className="notificationMessage">
                        {notif.message?.substring(0, 60)}...
                      </div>
                      <div className="notificationMeta">
                        <span className="notificationSender">
                          From: {notif.sender_name || 'System'}
                        </span>
                        <span className="notificationTime">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <span className="welcomeText">Welcome back,</span>
        <span className="adminName">{adminName}</span>
        <span className={`roleBadge ${isSuperAdmin ? 'super' : 'sub'}`}>
          {isSuperAdmin ? '👑 Super Admin' : '🔑 Sub Admin'}
        </span>
      </div>

      <style>{`
        .adminHeader {
          background: white;
          padding: 15px 25px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
        }
        .headerTitle h1 {
          margin: 0;
          font-size: 1.5rem;
          color: #2c3e50;
        }
        .headerDate {
          margin: 5px 0 0 0;
          font-size: 12px;
          color: #7f8c8d;
        }
        .headerWelcome {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          position: relative;
        }
        .notificationBell {
          position: relative;
          cursor: pointer;
          font-size: 20px;
          color: #7f8c8d;
          padding: 8px;
          border-radius: 50%;
          transition: all 0.3s;
        }
        .notificationBell:hover {
          background: #f0f0f0;
          color: #27ae60;
        }
        .notificationBadge {
          position: absolute;
          top: 2px;
          right: 2px;
          background: #e74c3c;
          color: white;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
        }
        .notificationDropdown {
          position: absolute;
          top: 45px;
          right: 0;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          width: 350px;
          max-height: 400px;
          overflow: hidden;
          z-index: 1000;
          animation: slideDown 0.2s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .notificationHeader {
          padding: 15px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: linear-gradient(135deg, #f8f9fa, #ffffff);
        }
        .notificationHeader h4 {
          margin: 0;
          font-size: 16px;
          color: #2c3e50;
        }
        .notificationCount {
          font-size: 12px;
          color: #7f8c8d;
          background: #e8f5e9;
          padding: 3px 8px;
          border-radius: 10px;
        }
        .notificationList {
          max-height: 350px;
          overflow-y: auto;
        }
        .noNotifications {
          padding: 40px 20px;
          text-align: center;
          color: #95a5a6;
          font-size: 14px;
        }
        .notificationItem {
          padding: 12px 15px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: all 0.2s;
        }
        .notificationItem:hover {
          background: #f8f9fa;
        }
        .notificationTitle {
          font-weight: 600;
          color: #2c3e50;
          font-size: 14px;
          margin-bottom: 4px;
        }
        .notificationMessage {
          font-size: 13px;
          color: #7f8c8d;
          margin-bottom: 6px;
          line-height: 1.4;
        }
        .notificationMeta {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #95a5a6;
        }
        .notificationSender {
          font-weight: 500;
        }
        .welcomeText {
          font-size: 14px;
          color: #7f8c8d;
        }
        .adminName {
          font-weight: 600;
          color: #2c3e50;
        }
        .roleBadge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          color: white;
        }
        .roleBadge.super { background: #f39c12; }
        .roleBadge.sub { background: #3498db; }
        @media (max-width: 768px) {
          .adminHeader { flex-direction: column; text-align: center; }
          .notificationDropdown { right: -50px; width: 300px; }
        }
      `}</style>
    </header>
  );
};

export default AdminHeader;