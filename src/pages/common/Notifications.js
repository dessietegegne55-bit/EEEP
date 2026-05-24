// eeep-frontend/src/pages/common/Notifications.js
// COMPLETE FIXED - Fetches real notifications from backend, supports both local and Vercel

import React, { useState, useEffect } from 'react';
import { FaBell, FaSpinner, FaCheckCircle, FaTimesCircle, FaEnvelope, FaUser, FaBook, FaGraduationCap } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../config/api.config';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Store previous state for debugging
  const [previousState, setPreviousState] = useState({ notifications: [], unreadCount: 0 });

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    // Prevent multiple simultaneous fetches
    if (loading) {
      console.log('Fetch already in progress, skipping...');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found, redirecting to login');
        return;
      }

      console.log('Fetching notifications...'); // Debug log
      const response = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        console.log('Notifications fetched:', data.data?.length || 0); // Debug log

        // Store previous state before updating
        setPreviousState({ notifications, unreadCount });

        setNotifications(data.data || []);
        setUnreadCount((data.data || []).filter(n => !n.isRead).length);
      } else {
        console.error('Failed to fetch notifications:', data.error); // Debug log
        toast.error('Failed to load notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Don't show error toast for network issues during background refresh
      if (!document.querySelector('.notifications-page')) {
        toast.error('Failed to load notifications');
      }
    } finally {
      setLoading(false);
    }
  };

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        setNotifications(prev =>
          prev.map(n => n.id === id ? { ...n, isRead: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
        toast.success('Marked as read');
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
        toast.success('All notifications marked as read');
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const deleted = notifications.find(n => n.id === id);
        setNotifications(prev => prev.filter(n => n.id !== id));
        if (deleted && !deleted.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        toast.success('Notification deleted');
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  // Delete all read notifications
  const deleteAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/notifications/delete-read`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        setNotifications(prev => prev.filter(n => !n.isRead));
        toast.success('Read notifications deleted');
      }
    } catch (error) {
      console.error('Error deleting read notifications:', error);
      toast.error('Failed to delete read notifications');
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Set up periodic refresh, but be careful not to interfere with user interactions
    const interval = setInterval(() => {
      // Only auto-refresh if the page is visible and user isn't actively interacting
      if (document.visibilityState === 'visible' && !document.querySelector('.modalOverlay')) {
        fetchNotifications();
      }
    }, 60000); // Increased to 60 seconds to reduce interference

    return () => clearInterval(interval);
  }, []);

  // Debug: Track notification changes
  useEffect(() => {
    console.log('Notifications state changed:', {
      count: notifications.length,
      unread: unreadCount,
      timestamp: new Date().toISOString(),
      change: previousState.notifications.length > 0 && notifications.length === 0 ? 'CLEARED' : 'NORMAL'
    });

    // Alert if notifications were unexpectedly cleared
    if (previousState.notifications.length > 0 && notifications.length === 0 && !loading) {
      console.warn('⚠️ Notifications were unexpectedly cleared!', {
        previousCount: previousState.notifications.length,
        currentCount: notifications.length,
        timestamp: new Date().toISOString(),
        stackTrace: new Error().stack
      });
    }
  }, [notifications, unreadCount, loading, previousState]);

  // Listen for visibility changes to refresh when user returns to tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Small delay to avoid conflicts with other processes
        setTimeout(fetchNotifications, 1000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'exam':
        return <FaGraduationCap />;
      case 'material':
        return <FaBook />;
      case 'message':
        return <FaEnvelope />;
      case 'feedback':
        return <FaUser />;
      default:
        return <FaBell />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const greenColor = '#27ae60';
  const greenLight = '#d1fae5';

  if (loading) {
    return (
      <div className="notifications-page loading">
        <FaSpinner className="spinner" />
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <h2><FaBell /> Notifications</h2>
        <div className="header-actions">
          {unreadCount > 0 && (
            <button className="btn-mark-all" onClick={markAllAsRead}>
              ✓ Mark All Read ({unreadCount})
            </button>
          )}
          {notifications.some(n => n.isRead) && (
            <button className="btn-delete-read" onClick={deleteAllRead}>
              🗑️ Delete Read
            </button>
          )}
          <button className="btn-refresh" onClick={() => {
            console.log('Manual refresh triggered');
            fetchNotifications();
          }}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-notifications">
          <FaBell className="empty-icon" />
          <h3>No notifications</h3>
          <p>You're all caught up!</p>
        </div>
      ) : (
        <>
          <div className="notifications-stats">
            <span className="stat unread">📬 Unread: {unreadCount}</span>
            <span className="stat total">📋 Total: {notifications.length}</span>
          </div>

          <div className="notifications-list">
            {notifications.map(notif => (
              <div
                key={notif.id}
                className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                onClick={() => !notif.isRead && markAsRead(notif.id)}
              >
                <div className="notification-icon" style={{ background: !notif.isRead ? greenLight : '#f0f0f0', color: greenColor }}>
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="notification-content">
                  <h4>{notif.title || 'Notification'}</h4>
                  <p>{notif.message}</p>
                  <small>{formatDate(notif.createdAt)}</small>
                </div>
                <div className="notification-actions">
                  {!notif.isRead && <span className="unread-dot"></span>}
                  <button
                    className="btn-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <style>{`
        .notifications-page {
          padding: 20px;
          max-width: 800px;
          margin: 0 auto;
        }

        .notifications-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .notifications-header h2 {
          margin: 0;
          color: #2c3e50;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header-actions {
          display: flex;
          gap: 10px;
        }

        .btn-mark-all, .btn-delete-read, .btn-refresh {
          padding: 6px 12px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
          transition: all 0.3s;
        }

        .btn-mark-all {
          background: ${greenColor};
          color: white;
        }

        .btn-mark-all:hover {
          background: #1e8449;
        }

        .btn-delete-read {
          background: #6c757d;
          color: white;
        }

        .btn-delete-read:hover {
          background: #5a6268;
        }

        .btn-refresh {
          background: #3498db;
          color: white;
        }

        .btn-refresh:hover {
          background: #2980b9;
        }

        .notifications-stats {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
          padding: 10px 15px;
          background: #f8f9fa;
          border-radius: 10px;
        }

        .stat {
          font-size: 13px;
        }

        .stat.unread {
          color: #e74c3c;
        }

        .stat.total {
          color: #2c3e50;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .notification-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: all 0.3s;
          cursor: pointer;
        }

        .notification-item:hover {
          transform: translateX(5px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .notification-item.unread {
          background: ${greenLight};
          border-left: 4px solid ${greenColor};
        }

        .notification-icon {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
        }

        .notification-content {
          flex: 1;
        }

        .notification-content h4 {
          margin: 0 0 5px 0;
          font-size: 14px;
          font-weight: 600;
          color: #2c3e50;
        }

        .notification-content p {
          margin: 0 0 5px 0;
          font-size: 13px;
          color: #555;
        }

        .notification-content small {
          font-size: 11px;
          color: #999;
        }

        .notification-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .unread-dot {
          width: 10px;
          height: 10px;
          background: ${greenColor};
          border-radius: 50%;
        }

        .btn-delete {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #999;
          padding: 5px;
          transition: all 0.3s;
        }

        .btn-delete:hover {
          color: #e74c3c;
          transform: scale(1.1);
        }

        .empty-notifications {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 16px;
        }

        .empty-icon {
          font-size: 60px;
          color: #ccc;
          margin-bottom: 15px;
        }

        .empty-notifications h3 {
          margin: 0 0 10px 0;
          color: #2c3e50;
        }

        .empty-notifications p {
          color: #7f8c8d;
        }

        .loading {
          text-align: center;
          padding: 60px;
        }

        .spinner {
          animation: spin 1s linear infinite;
          font-size: 40px;
          color: ${greenColor};
          margin-bottom: 15px;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 600px) {
          .notifications-page {
            padding: 12px;
          }

          .notifications-header {
            flex-direction: column;
            text-align: center;
          }

          .header-actions {
            width: 100%;
            justify-content: center;
          }

          .notification-item {
            padding: 12px;
          }

          .notification-icon {
            width: 35px;
            height: 35px;
            font-size: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default Notifications;