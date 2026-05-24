// eeep-frontend/src/pages/school/components/MessagesTab.js
// COMPLETE FIXED VERSION

import React, { useState, useEffect } from 'react';
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaReply, FaPaperPlane, FaUser, FaChalkboardTeacher, FaSpinner, FaSearch, FaFilter, FaUserShield, FaInbox } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const MessagesTab = ({ messages, onRefresh, userRole, onSendMessage }) => {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('inbox'); // 'inbox' or 'sent'
  const [showCompose, setShowCompose] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    recipientType: 'subadmin',
    recipientId: '',
    subject: '',
    message: ''
  });
  const [recipients, setRecipients] = useState([]);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [inboxMessages, setInboxMessages] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);

  useEffect(() => {
    if (showCompose) {
      fetchRecipients();
    }
  }, [showCompose]);

  // Separate messages into inbox and sent
  useEffect(() => {
    if (messages && messages.length > 0) {
      const inbox = messages.filter(msg => !msg.isSent && msg.type !== 'sent_message');
      const sent = messages.filter(msg => msg.isSent || msg.type === 'sent_message');

      setInboxMessages(inbox);
      setSentMessages(sent);

      console.log('📊 Messages separated:', {
        total: messages.length,
        inbox: inbox.length,
        sent: sent.length,
        inboxSample: inbox.slice(0, 2).map(m => ({ id: m.id, subject: m.subject, isSent: m.isSent, type: m.type })),
        sentSample: sent.slice(0, 2).map(m => ({ id: m.id, subject: m.subject, isSent: m.isSent, type: m.type }))
      });
    } else {
      setInboxMessages([]);
      setSentMessages([]);
    }
  }, [messages]);

  const fetchRecipients = async () => {
    setLoadingRecipients(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/teachers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setRecipients(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching recipients:', error);
    } finally {
      setLoadingRecipients(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!formData.subject || !formData.subject.trim()) {
      toast.error('Please enter a subject');
      return;
    }
    if (!formData.message || !formData.message.trim()) {
      toast.error('Please enter a message');
      return;
    }
    // Only require recipientId for specific teacher
    if (formData.recipientType === 'teacher' && !formData.recipientId) {
      toast.error('Please select a teacher');
      return;
    }

    setSending(true);
    try {
      let messageData = {
        subject: formData.subject,
        message: formData.message,
        recipientType: formData.recipientType
      };

      // Add teacherId only for specific teacher
      if (formData.recipientType === 'teacher') {
        messageData.teacherId = formData.recipientId;
        messageData.recipientType = 'specific_teacher';
      }

      await onSendMessage(messageData);

      toast.success('Message sent successfully!');
      setShowCompose(false);
      setFormData({ recipientType: 'subadmin', recipientId: '', subject: '', message: '' });
      onRefresh();
    } catch (error) {
      toast.error('Failed to send message: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const getMessageIcon = (message) => {
    if (message.isRead) {
      return <FaEnvelopeOpen className="message-icon read" />;
    }
    return <FaEnvelope className="message-icon unread" />;
  };

  const getSenderInfo = (message) => {
    // For sent messages, show recipient info
    if (message.sender === 'school' || message.isSent) {
      const recipientRole = message.recipient_role || '';
      const recipientName = message.recipient_name || '';

      if (recipientRole === 'superadmin') {
        return { name: `To: Super Admin`, icon: <FaUserShield />, color: '#e74c3c' };
      } else if (recipientRole === 'subadmin') {
        return { name: `To: Sub Admin`, icon: <FaUser />, color: '#9b59b6' };
      } else if (recipientRole === 'teacher') {
        return { name: `To: ${recipientName || 'Teacher'}`, icon: <FaChalkboardTeacher />, color: '#2ecc71' };
      } else {
        // Old messages without proper metadata
        return { name: 'Sent Message', icon: <FaUser />, color: '#3498db' };
      }
    }

    // For received messages, show sender info
    // Try to get sender info from metadata first
    let senderRole = message.sender_role || message.sender || '';
    let senderName = message.sender_name || '';

    // Check metadata for more detailed sender info
    if (message.metadata) {
      const metadata = typeof message.metadata === 'string' ? JSON.parse(message.metadata) : message.metadata;
      if (metadata.fromRole) senderRole = metadata.fromRole;
      if (metadata.fromName) senderName = metadata.fromName;
      // For school messages, prefer school name over admin name
      if (metadata.fromRole === 'school' && metadata.fromSchoolName) {
        senderName = metadata.fromSchoolName;
      }
    }

    if (senderRole === 'superadmin') {
      return { name: `From: Super Admin${senderName ? ' - ' + senderName : ''}`, icon: <FaUserShield />, color: '#e74c3c' };
    } else if (senderRole === 'subadmin') {
      return { name: `From: Sub Admin${senderName ? ' - ' + senderName : ''}`, icon: <FaUser />, color: '#9b59b6' };
    } else if (senderRole === 'teacher') {
      return { name: `From: ${senderName || 'Teacher'}`, icon: <FaChalkboardTeacher />, color: '#2ecc71' };
    } else if (senderRole === 'school') {
      return { name: `From: ${senderName || 'School'}`, icon: <FaUser />, color: '#3498db' };
    } else {
      // Try to extract any sender info from the message
      if (senderName) {
        return { name: `From: ${senderName}`, icon: <FaUser />, color: '#95a5a6' };
      }
      // Last resort - show generic message
      return { name: `Message`, icon: <FaEnvelope />, color: '#95a5a6' };
    }
  };

  const filteredMessages = messages.filter(msg => {
    // Use the SAME logic as the useEffect for consistency
    const isInboxMessage = (msg.type === 'message' || msg.isSent === false) && msg.sender !== 'school';
    const isSentMessage = msg.type === 'sent_message' || msg.isSent === true || msg.sender === 'school';

    // Filter by active tab
    if (activeTab === 'inbox' && !isInboxMessage) return false;
    if (activeTab === 'sent' && !isSentMessage) return false;

    // Search filter
    const matchesSearch = searchTerm === '' ||
      msg.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.sender_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (msg.recipient_name || '').toLowerCase().includes(searchTerm.toLowerCase());

    // Read/unread filter (only applies to inbox)
    if (filter === 'unread' && activeTab === 'inbox') {
      return !msg.isRead && matchesSearch;
    }

    return matchesSearch;
  });

  const unreadCount = inboxMessages.filter(m => !m.isRead).length;

  return (
    <div className="messages-tab">
      <div className="tab-header">
        <h2><FaEnvelope /> Messages</h2>
        <div className="header-actions">
          <div className="stats-summary">
            <span className="stat inbox">📬 Inbox: {inboxMessages.length}</span>
            <span className="stat sent">📤 Sent: {sentMessages.length}</span>
            <span className="stat unread">🔔 Unread: {unreadCount}</span>
          </div>
          <button className="compose-btn" onClick={() => setShowCompose(!showCompose)}>
            <FaPaperPlane /> New Message
          </button>
        </div>
      </div>

      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'inbox' ? 'active' : ''}`}
          onClick={() => { setActiveTab('inbox'); setSelectedMessage(null); }}
        >
          <FaInbox /> Inbox
          <span className="tab-count">{inboxMessages.length}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => { setActiveTab('sent'); setSelectedMessage(null); }}
        >
          <FaPaperPlane /> Sent
          <span className="tab-count">{sentMessages.length}</span>
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={activeTab === 'inbox' ? "Search inbox..." : "Search sent messages..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Messages</option>
            {activeTab === 'inbox' && <option value="unread">Unread</option>}
          </select>
        </div>
        <button className="refresh-btn" onClick={onRefresh}>🔄 Refresh</button>
      </div>

      {showCompose && (
        <div className="compose-message">
          <div className="compose-header">
            <h3>✉️ New Message</h3>
            <button className="close-btn" onClick={() => setShowCompose(false)}>×</button>
          </div>
          <form onSubmit={handleSend}>
            <div className="form-group">
              <label>Send to</label>
              <div className="recipient-buttons">
                <button
                  type="button"
                  className={`recipient-btn ${formData.recipientType === 'superadmin' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'superadmin', recipientId: '' })}
                >
                  👑 Super Admin
                </button>
                <button
                  type="button"
                  className={`recipient-btn ${formData.recipientType === 'subadmin' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'subadmin', recipientId: '' })}
                >
                  📧 Sub Admin
                </button>
                <button
                  type="button"
                  className={`recipient-btn ${formData.recipientType === 'all_teachers' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'all_teachers', recipientId: '' })}
                >
                  👨‍🏫 All Teachers
                </button>
                <button
                  type="button"
                  className={`recipient-btn ${formData.recipientType === 'teacher' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, recipientType: 'teacher', recipientId: '' })}
                >
                  🎯 Specific Teacher
                </button>
              </div>
            </div>

            {formData.recipientType === 'teacher' && (
              <div className="form-group">
                <label>Select Teacher</label>
                <select
                  value={formData.recipientId}
                  onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })}
                  required
                >
                  <option value="">-- Select Teacher --</option>
                  {recipients.map(teacher => (
                    <option key={teacher.id} value={teacher.userId || teacher.id}>
                      {teacher.user?.name || teacher.name} - {teacher.specialization}
                    </option>
                  ))}
                </select>
                {loadingRecipients && <small>Loading teachers...</small>}
              </div>
            )}

            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Enter message subject"
                required
              />
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                rows="5"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Type your message here..."
                required
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => setShowCompose(false)}>Cancel</button>
              <button type="submit" className="btn-send" disabled={sending}>
                {sending ? <FaSpinner className="spinning" /> : <FaPaperPlane />}
                {sending ? ' Sending...' : ' Send Message'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="messages-container">
        <div className="messages-list">
          {filteredMessages.length === 0 ? (
            <div className="no-messages">
              <FaEnvelope className="no-messages-icon" />
              <p>No messages found</p>
            </div>
          ) : (
            filteredMessages.map((message) => {
              const sender = getSenderInfo(message);
              const isInboxMessage = activeTab === 'inbox';
              return (
                <div
                  key={message.id}
                  className={`message-item ${!message.isRead && isInboxMessage ? 'unread' : ''} ${selectedMessage?.id === message.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedMessage(message);
                    if (!message.isRead && isInboxMessage) {
                      fetch(`${API_URL}/school/messages/${message.id}/read`, {
                        method: 'PUT',
                        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                      }).then(() => onRefresh());
                    }
                  }}
                >
                  <div className="message-avatar" style={{ background: sender.color }}>
                    {isInboxMessage ? sender.icon : <FaPaperPlane style={{ color: 'white' }} />}
                  </div>
                  <div className="message-info">
                    <div className="message-header">
                      <span className="message-sender">{sender.name}</span>
                      <span className="message-date">
                        {new Date(message.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="message-subject">{message.title}</div>
                    <div className="message-preview">
                      {message.message?.substring(0, 80)}...
                    </div>
                  </div>
                  {getMessageIcon(message)}
                </div>
              );
            })
          )}
        </div>

        <div className="message-detail">
          {selectedMessage ? (
            <>
              <div className="detail-header">
                <h3>{selectedMessage.title}</h3>
                <div className="detail-meta">
                  <span className="detail-sender">
                    {selectedMessage.isSent || selectedMessage.sender === 'school' || selectedMessage.type === 'sent_message'
                      ? (() => {
                        // For sent messages, extract recipient info from metadata
                        if (selectedMessage.metadata) {
                          try {
                            const metadata = typeof selectedMessage.metadata === 'string'
                              ? JSON.parse(selectedMessage.metadata)
                              : selectedMessage.metadata;

                            if (metadata.to && Array.isArray(metadata.to) && metadata.to.length > 0) {
                              const recipients = metadata.to.map(r => r.name).join(', ');
                              return `To: ${recipients}`;
                            }
                            if (metadata.toRole === 'all_teachers') return 'To: All Teachers';
                            if (metadata.toRole === 'all_subadmins') return 'To: All Sub Admins';
                            if (metadata.toRole === 'all_superadmins') return 'To: All Super Admins';
                            if (metadata.recipientNames && metadata.recipientNames.length > 0) {
                              return `To: ${metadata.recipientNames.join(', ')}`;
                            }
                          } catch (e) { }
                        }
                        return `To: ${selectedMessage.recipient_name || 'Recipient'}`;
                      })()
                      : `From: ${selectedMessage.sender_name || 'Unknown'}`}
                  </span>
                  <span className="detail-date">
                    {new Date(selectedMessage.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="detail-body">
                {selectedMessage.message}
              </div>
              <div className="detail-actions">
                <button className="reply-btn" onClick={() => setShowCompose(true)}>
                  <FaReply /> Reply
                </button>
                <button className="delete-btn" onClick={() => {
                  if (window.confirm('Delete this message?')) {
                    fetch(`${API_URL}/school/messages/${selectedMessage.id}`, {
                      method: 'DELETE',
                      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                    }).then(() => {
                      toast.success('Message deleted');
                      setSelectedMessage(null);
                      onRefresh();
                    });
                  }
                }}>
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

      <style>{`
        .messages-tab {
          padding: 20px;
        }
        
        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }
        
        .tab-header h2 {
          margin: 0;
          color: #2c3e50;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .header-actions {
          display: flex;
          gap: 15px;
          align-items: center;
          flex-wrap: wrap;
        }
        
        .stats-summary {
          display: flex;
          gap: 10px;
        }
        
        .stat {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 13px;
        }
        
        .stat.inbox {
          background: #e3f2fd;
          color: #1976d2;
        }
        
        .stat.sent {
          background: #e8f5e9;
          color: #388e3c;
        }
        
        .stat.unread {
          background: #ffebee;
          color: #c62828;
        }
        
        .compose-btn {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .tabs-container {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          border-bottom: 2px solid #e0e0e0;
        }
        
        .tab-btn {
          padding: 12px 24px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          color: #64748b;
          transition: all 0.3s;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .tab-btn.active {
          color: #27ae60;
          border-bottom-color: #27ae60;
        }
        
        .tab-btn:hover:not(.active) {
          color: #27ae60;
          background: #f0fdf4;
        }
        
        .tab-count {
          background: #e2e8f0;
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 12px;
        }
        
        .tab-btn.active .tab-count {
          background: #27ae60;
          color: white;
        }
        
        .filters-bar {
          display: flex;
          gap: 15px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        
        .search-box {
          flex: 1;
          position: relative;
        }
        
        .search-box input {
          width: 100%;
          padding: 10px 10px 10px 35px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }
        
        .search-icon {
          position: absolute;
          left: 10px;
          top: 12px;
          color: #999;
        }
        
        .filter-group select {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }
        
        .refresh-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
        }
        
        .compose-message {
          background: white;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .compose-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .compose-header h3 {
          margin: 0;
        }
        
        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
        }
        
        .recipient-buttons {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        
        .recipient-btn {
          padding: 8px 16px;
          border: 1px solid #ddd;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .recipient-btn.active {
          background: #27ae60;
          color: white;
          border-color: #27ae60;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        
        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
        }
        
        .form-group textarea {
          resize: vertical;
          font-family: inherit;
        }
        
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        
        .btn-cancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        
        .btn-send {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .messages-container {
          display: flex;
          gap: 20px;
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          min-height: 500px;
        }
        
        .messages-list {
          width: 40%;
          border-right: 1px solid #e0e0e0;
          overflow-y: auto;
          max-height: 600px;
        }
        
        .message-item {
          display: flex;
          gap: 12px;
          padding: 15px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: background 0.3s;
        }
        
        .message-item:hover {
          background: #f8f9fa;
        }
        
        .message-item.unread {
          background: #e8f8f5;
        }
        
        .message-item.selected {
          background: #d1fae5;
        }
        
        .message-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }
        
        .message-info {
          flex: 1;
        }
        
        .message-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 5px;
        }
        
        .message-sender {
          font-weight: 600;
          font-size: 14px;
        }
        
        .message-date {
          font-size: 11px;
          color: #999;
        }
        
        .message-subject {
          font-weight: 500;
          margin-bottom: 3px;
        }
        
        .message-preview {
          font-size: 12px;
          color: #666;
        }
        
        .message-icon {
          font-size: 18px;
          flex-shrink: 0;
        }
        
        .message-icon.unread {
          color: #27ae60;
        }
        
        .message-icon.read {
          color: #999;
        }
        
        .message-detail {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
        }
        
        .detail-header {
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 1px solid #e0e0e0;
        }
        
        .detail-header h3 {
          margin: 0 0 10px 0;
        }
        
        .detail-meta {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: #666;
        }
        
        .detail-body {
          line-height: 1.6;
          margin-bottom: 20px;
        }
        
        .detail-actions {
          display: flex;
          gap: 10px;
          padding-top: 15px;
          border-top: 1px solid #e0e0e0;
        }
        
        .reply-btn {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .delete-btn {
          background: #e74c3c;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .no-messages, .no-selection {
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
        
        .no-messages-icon, .no-selection-icon {
          font-size: 48px;
          margin-bottom: 15px;
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .messages-container {
            flex-direction: column;
          }
          
          .messages-list {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid #e0e0e0;
          }
          
          .recipient-buttons {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default MessagesTab;