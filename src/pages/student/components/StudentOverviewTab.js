// eeep-frontend/src/pages/student/components/StudentOverviewTab.js
// UPDATED - Fixed message fetching, department filtering, and display

import React, { useState, useEffect } from 'react';
import {
  FaBook, FaClipboardList, FaCheckCircle, FaChartLine, FaRegClock,
  FaGraduationCap, FaBell, FaEnvelope, FaUser, FaSchool, FaChalkboardTeacher,
  FaSpinner, FaEye, FaTimesCircle, FaCheck, FaReply, FaTrash
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import StudentSubjects from './StudentSubjects';
import { API_URL } from '../../../config/api.config';

const StudentOverviewTab = ({ stats, studentData, primaryColor = '#27ae60', onSubjectClick }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessages, setShowMessages] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchMessagesAndNotifications();
  }, [studentData?.department]);

  const fetchMessagesAndNotifications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      // Fetch notifications (messages are stored in notifications table)
      const response = await fetch(`${API_URL}/student/notifications?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const allNotifications = data.data.notifications || [];

          // Filter to get only messages (type = 'message' or 'sent_message')
          const allMessages = allNotifications.filter(n =>
            n.type === 'message' || n.type === 'sent_message'
          );

          // Filter messages based on student's department
          const department = studentData?.department || 'Natural Science';
          const filteredMessages = allMessages.filter(msg => {
            const msgDepartment = msg.metadata?.department || msg.department;
            // Show messages that are:
            // 1. For both departments, OR
            // 2. Specifically for student's department, OR
            // 3. Have no department restriction
            return !msgDepartment || msgDepartment === 'Both' || msgDepartment === department;
          });

          setMessages(filteredMessages);
          setUnreadCount(filteredMessages.filter(m => !m.isRead).length);
          setNotifications(allNotifications);
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/student/notifications/${messageId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/student/notifications/mark-all-read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessages(prev => prev.map(msg => ({ ...msg, isRead: true })));
      setUnreadCount(0);
      toast.success('All messages marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/student/notifications/${messageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      if (selectedMessage?.id === messageId) setSelectedMessage(null);
      toast.success('Message deleted');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const getSenderInfo = (message) => {
    const metadata = message.metadata || {};
    const senderRole = metadata.fromRole || message.sender_role;
    const senderName = metadata.fromName || message.sender_name || metadata.senderName || 'System';

    switch (senderRole) {
      case 'school':
        return { name: senderName, icon: <FaSchool />, role: 'School', color: '#27ae60' };
      case 'teacher':
        return { name: senderName, icon: <FaChalkboardTeacher />, role: 'Teacher', color: '#3498db' };
      case 'superadmin':
      case 'subadmin':
        return { name: senderName, icon: <FaUser />, role: 'Admin', color: '#9b59b6' };
      default:
        return { name: senderName, icon: <FaEnvelope />, role: 'System', color: '#95a5a6' };
    }
  };

  const statCards = [
    { id: 'total', label: 'Total Exams', value: stats.totalExams, icon: <FaClipboardList />, color: '#3498db' },
    { id: 'completed', label: 'Completed', value: stats.completedExams, icon: <FaCheckCircle />, color: '#27ae60' },
    { id: 'inProgress', label: 'In Progress', value: stats.inProgressExams, icon: <FaRegClock />, color: '#f39c12' },
    { id: 'avgScore', label: 'Avg Score', value: `${stats.averageScore}%`, icon: <FaChartLine />, color: '#9b59b6' },
    { id: 'materials', label: 'Materials', value: stats.materialsCount, icon: <FaBook />, color: '#e74c3c' }
  ];

  const unreadMessages = messages.filter(m => !m.isRead);
  const recentMessages = [...messages]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="student-overview">
      {/* Messages Banner */}
      {unreadMessages.length > 0 && (
        <div className="messages-banner" onClick={() => setShowMessages(true)}>
          <div className="banner-icon">
            <FaEnvelope />
          </div>
          <div className="banner-content">
            <span className="banner-title">📬 You have {unreadMessages.length} new message{unreadMessages.length !== 1 ? 's' : ''}</span>
            <span className="banner-subtitle">Click to read messages from teachers and school</span>
          </div>
          <div className="banner-badge">{unreadMessages.length}</div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        {statCards.map((stat) => (
          <div key={stat.id} className="stat-card" style={{ borderTopColor: stat.color }}>
            <div className="stat-icon" style={{ background: stat.color }}>{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Messages Section */}
      {recentMessages.length > 0 && (
        <div className="recent-messages">
          <div className="section-header">
            <h3><FaEnvelope /> Recent Messages</h3>
            <button className="view-all-btn" onClick={() => setShowMessages(true)}>
              View All ({messages.length})
            </button>
          </div>
          <div className="messages-list">
            {recentMessages.map((msg) => {
              const sender = getSenderInfo(msg);
              return (
                <div
                  key={msg.id}
                  className={`message-item ${!msg.isRead ? 'unread' : ''}`}
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (!msg.isRead) handleMarkAsRead(msg.id);
                    setShowMessages(true);
                  }}
                >
                  <div className="message-avatar" style={{ background: sender.color }}>
                    {sender.icon}
                  </div>
                  <div className="message-info">
                    <div className="message-header">
                      <span className="message-sender">{sender.name} ({sender.role})</span>
                      <span className="message-date">{new Date(msg.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="message-subject">{msg.title}</div>
                    <div className="message-preview">{msg.message?.substring(0, 80)}...</div>
                  </div>
                  {!msg.isRead && <div className="unread-dot"></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="info-card">
        <h3><FaGraduationCap /> Your Learning Path</h3>
        <div className="info-content">
          <p>📚 <strong>Study Materials:</strong> Access notes, videos, and resources organized by subject and unit.</p>
          <p>📝 <strong>Quizzes:</strong> Test your knowledge with unit-based quizzes created by your teachers.</p>
          <p>📋 <strong>Exams:</strong> Take Past, Model, and Mock exams to prepare for your final assessments.</p>
          <p>🎥 <strong>Live Sessions:</strong> Join interactive sessions with your teachers.</p>
          <p className="department-note" style={{ background: `${primaryColor}10`, borderLeftColor: primaryColor }}>
            📢 <strong>Department:</strong> {studentData?.department === 'Natural Science' ? '🔬 Natural Science' : '📚 Social Science'} - You will receive messages relevant to your department only.
          </p>
        </div>
      </div>

      {/* Student Subjects Section */}
      <StudentSubjects
        department={studentData?.department || 'Natural Science'}
        studentId={studentData?.id}
        onSubjectClick={onSubjectClick}
      />

      {/* Messages Modal */}
      {showMessages && (
        <>
          <div className="modal-overlay" onClick={() => setShowMessages(false)} />
          <div className="messages-modal">
            <div className="modal-header">
              <h3><FaEnvelope /> Messages ({messages.length})</h3>
              <div className="modal-actions">
                {unreadCount > 0 && (
                  <button className="mark-all-btn" onClick={handleMarkAllRead}>
                    <FaCheck /> Mark All Read
                  </button>
                )}
                <button className="close-btn" onClick={() => setShowMessages(false)}>×</button>
              </div>
            </div>

            <div className="modal-body">
              <div className="messages-container">
                <div className="messages-sidebar">
                  {loading ? (
                    <div className="loading-messages">
                      <FaSpinner className="spinner" /> Loading...
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="no-messages">
                      <FaEnvelope className="empty-icon" />
                      <p>No messages yet</p>
                      <small>Messages from teachers and school will appear here</small>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const sender = getSenderInfo(msg);
                      return (
                        <div
                          key={msg.id}
                          className={`message-thread ${selectedMessage?.id === msg.id ? 'active' : ''} ${!msg.isRead ? 'unread' : ''}`}
                          onClick={() => {
                            setSelectedMessage(msg);
                            if (!msg.isRead) handleMarkAsRead(msg.id);
                          }}
                        >
                          <div className="thread-avatar" style={{ background: sender.color }}>
                            {sender.icon}
                          </div>
                          <div className="thread-info">
                            <div className="thread-sender">{sender.name}</div>
                            <div className="thread-subject">{msg.title}</div>
                            <div className="thread-date">{new Date(msg.createdAt).toLocaleDateString()}</div>
                          </div>
                          {!msg.isRead && <div className="thread-badge"></div>}
                          <button
                            className="thread-delete"
                            onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id); }}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="message-detail-panel">
                  {selectedMessage ? (
                    <>
                      <div className="detail-header">
                        <h4>{selectedMessage.title}</h4>
                        <div className="detail-meta">
                          {(() => {
                            const sender = getSenderInfo(selectedMessage);
                            return (
                              <span className="detail-sender">
                                From: {sender.name} ({sender.role})
                              </span>
                            );
                          })()}
                          <span className="detail-date">
                            {new Date(selectedMessage.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="detail-body">
                        <p>{selectedMessage.message}</p>
                        {selectedMessage.metadata?.department && (
                          <div className="detail-department" style={{ background: `${primaryColor}10`, borderLeftColor: primaryColor }}>
                            📢 Department: {selectedMessage.metadata.department}
                          </div>
                        )}
                      </div>
                      <div className="detail-footer">
                        <button className="reply-btn" onClick={() => {
                          setShowMessages(false);
                        }} style={{ background: primaryColor }}>
                          <FaReply /> Reply
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteMessage(selectedMessage.id)}>
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="no-selection">
                      <FaEnvelope className="no-selection-icon" />
                      <p>Select a message to read</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        .student-overview { padding: 24px; background: #f8fafc; min-height: 100vh; }
        
        /* Messages Banner */
        .messages-banner {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          padding: 16px 20px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .messages-banner:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
        .banner-icon { background: rgba(255,255,255,0.2); width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white; }
        .banner-content { flex: 1; display: flex; flex-direction: column; }
        .banner-title { font-size: 16px; font-weight: 600; color: white; }
        .banner-subtitle { font-size: 12px; color: rgba(255,255,255,0.8); margin-top: 4px; }
        .banner-badge { background: #e74c3c; color: white; padding: 4px 12px; border-radius: 30px; font-size: 14px; font-weight: 600; }
        
        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 28px;
        }
        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: all 0.3s ease;
          border-top: 3px solid;
        }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
        .stat-icon { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white; }
        .stat-info h3 { margin: 0 0 4px 0; font-size: 24px; font-weight: 700; color: #1e293b; }
        .stat-info p { margin: 0; font-size: 12px; color: #64748b; font-weight: 500; }
        
        /* Recent Messages */
        .recent-messages {
          background: white;
          border-radius: 20px;
          padding: 20px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
        .section-header h3 { margin: 0; font-size: 16px; display: flex; align-items: center; gap: 8px; }
        .view-all-btn { background: none; border: none; color: ${primaryColor}; cursor: pointer; font-size: 13px; font-weight: 500; }
        
        .messages-list { display: flex; flex-direction: column; gap: 12px; }
        .message-item {
          display: flex;
          gap: 14px;
          padding: 14px;
          border-radius: 12px;
          background: #f8fafc;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        .message-item:hover { background: #f1f5f9; }
        .message-item.unread { background: #e8f8f5; }
        .message-avatar { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; }
        .message-info { flex: 1; }
        .message-header { display: flex; justify-content: space-between; margin-bottom: 5px; flex-wrap: wrap; gap: 5px; }
        .message-sender { font-weight: 600; font-size: 13px; color: #1e293b; }
        .message-date { font-size: 10px; color: #94a3b8; }
        .message-subject { font-weight: 500; font-size: 13px; margin-bottom: 4px; color: #2c3e50; }
        .message-preview { font-size: 12px; color: #64748b; }
        .unread-dot { width: 8px; height: 8px; background: ${primaryColor}; border-radius: 50%; position: absolute; right: 14px; top: 20px; }
        
        /* Info Card */
        .info-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .info-card h3 { margin: 0 0 16px 0; font-size: 18px; display: flex; align-items: center; gap: 10px; }
        .info-content p { margin: 12px 0; font-size: 14px; color: #475569; line-height: 1.5; }
        .department-note { padding: 12px 16px; border-radius: 12px; background: #f8fafc; border-left: 3px solid; font-size: 13px; margin-top: 16px; }
        
        /* Messages Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 2000;
        }
        .messages-modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 1000px;
          height: 80vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          z-index: 2001;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        .modal-header h3 { margin: 0; display: flex; align-items: center; gap: 8px; }
        .modal-actions { display: flex; gap: 12px; align-items: center; }
        .mark-all-btn { background: none; border: none; color: ${primaryColor}; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 5px; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #94a3b8; }
        
        .modal-body { flex: 1; overflow: hidden; }
        .messages-container { display: flex; height: 100%; }
        .messages-sidebar {
          width: 35%;
          border-right: 1px solid #e2e8f0;
          overflow-y: auto;
        }
        .message-thread {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-bottom: 1px solid #f1f5f9;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        .message-thread:hover { background: #f8fafc; }
        .message-thread.active { background: #e8f8f5; }
        .message-thread.unread { background: #e8f8f5; }
        .thread-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; }
        .thread-info { flex: 1; min-width: 0; }
        .thread-sender { font-weight: 600; font-size: 13px; color: #1e293b; }
        .thread-subject { font-size: 12px; color: #475569; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .thread-date { font-size: 10px; color: #94a3b8; margin-top: 4px; }
        .thread-badge { width: 6px; height: 6px; background: ${primaryColor}; border-radius: 50%; }
        .thread-delete { background: none; border: none; color: #cbd5e1; cursor: pointer; opacity: 0; transition: opacity 0.2s; padding: 4px; }
        .message-thread:hover .thread-delete { opacity: 1; }
        .thread-delete:hover { color: #e74c3c; }
        
        .message-detail-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .detail-header { padding: 20px; border-bottom: 1px solid #e2e8f0; }
        .detail-header h4 { margin: 0 0 10px 0; font-size: 18px; color: #1e293b; }
        .detail-meta { display: flex; justify-content: space-between; font-size: 12px; color: #64748b; flex-wrap: wrap; gap: 10px; }
        .detail-body { flex: 1; padding: 20px; overflow-y: auto; }
        .detail-body p { margin: 0; line-height: 1.6; color: #334155; }
        .detail-department { margin-top: 16px; padding: 10px 14px; border-radius: 10px; border-left: 3px solid; font-size: 12px; }
        .detail-footer { padding: 16px 20px; border-top: 1px solid #e2e8f0; display: flex; gap: 12px; }
        .reply-btn { color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .delete-btn { background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .no-selection { text-align: center; padding: 60px; color: #94a3b8; }
        .no-selection-icon { font-size: 60px; margin-bottom: 16px; opacity: 0.5; }
        .loading-messages, .no-messages { text-align: center; padding: 40px; color: #94a3b8; }
        .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .student-overview { padding: 16px; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .stat-card { padding: 14px; }
          .stat-icon { width: 44px; height: 44px; font-size: 20px; }
          .stat-info h3 { font-size: 20px; }
          .messages-modal { width: 95%; height: 90vh; }
          .messages-container { flex-direction: column; }
          .messages-sidebar { width: 100%; max-height: 40%; border-right: none; border-bottom: 1px solid #e2e8f0; }
          .message-detail-panel { flex: 1; }
          .messages-banner { padding: 12px 16px; }
          .banner-icon { width: 40px; height: 40px; font-size: 18px; }
          .banner-title { font-size: 14px; }
        }
        
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr; }
          .section-header { flex-direction: column; align-items: flex-start; }
          .detail-meta { flex-direction: column; gap: 5px; }
        }
      `}</style>
    </div>
  );
};

export default StudentOverviewTab;