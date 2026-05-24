// eeep-frontend/src/pages/teacher/components/MessagesTab.js
// COMPLETE FIXED - Working message fetch
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import {
  FaEnvelope, FaPaperPlane, FaUser, FaSchool, FaInbox,
  FaReply, FaTrash, FaSearch, FaFilter, FaClock, FaArrowLeft,
  FaUserShield, FaSpinner, FaChevronRight, FaCalendarAlt, FaEye
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const MessagesTab = ({ onRefresh, onCompose, teacherName, primaryColor = '#27ae60' }) => {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('inbox');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inboxMessages, setInboxMessages] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);

  // Fetch messages from backend
  const fetchMessages = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const allMessages = data.data || [];
        const inbox = allMessages.filter(msg => !msg.isSent);
        const sent = allMessages.filter(msg => msg.isSent);

        setInboxMessages(inbox);
        setSentMessages(sent);

        console.log(`📨 Loaded ${allMessages.length} messages (${inbox.length} inbox, ${sent.length} sent)`);
      } else {
        toast.error('Failed to load messages');
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const getSenderIcon = (sender) => {
    if (sender === 'school') return <FaSchool style={{ color: '#f39c12' }} />;
    if (sender === 'teacher') return <FaUser style={{ color: '#3498db' }} />;
    if (sender === 'admin') return <FaUserShield style={{ color: '#9b59b6' }} />;
    return <FaEnvelope style={{ color: '#95a5a6' }} />;
  };

  const getSenderName = (message) => {
    // Check metadata first for detailed sender info
    if (message.metadata) {
      const metadata = typeof message.metadata === 'string' ? JSON.parse(message.metadata) : message.metadata;
      // For school messages, prefer school name
      if (metadata.fromRole === 'school' && metadata.fromSchoolName) {
        return metadata.fromSchoolName;
      }
      // Otherwise use fromName if available
      if (metadata.fromName) {
        return metadata.fromName;
      }
    }

    // Fallback to message fields
    if (message.sender_name && message.sender_name !== 'You') return message.sender_name;
    if (message.sender === 'school') return 'School Administrator';
    if (message.sender === 'admin') return 'System Admin';
    if (message.sender === 'teacher') return 'Teacher';
    return 'System';
  };

  const getRecipientName = (message) => {
    if (message.recipient_name && message.recipient_name !== 'You') return message.recipient_name;
    if (message.recipient === 'school') return 'School Administrator';
    if (message.recipient === 'admin') return 'System Admin';
    if (message.recipient === 'teacher') return teacherName || 'Teacher';
    return 'Recipient';
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/teacher/messages/${messageId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchMessages();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Please enter a reply message');
      return;
    }
    setSendingReply(true);
    try {
      const token = localStorage.getItem('token');

      // Determine the correct endpoint and body based on sender type
      let endpoint = '';
      let body = {};

      if (selectedMessage.sender === 'school') {
        endpoint = `${API_URL}/teacher/send-to-schools`;
        body = {
          subject: `Re: ${selectedMessage.subject}`,
          message: replyText,
          schoolIds: [selectedMessage.senderId]
        };
      } else if (selectedMessage.sender === 'admin') {
        endpoint = `${API_URL}/teacher/send-to-admin`;
        body = {
          subject: `Re: ${selectedMessage.subject}`,
          message: replyText,
          adminId: selectedMessage.senderId
        };
      } else if (selectedMessage.sender === 'teacher') {
        endpoint = `${API_URL}/teacher/send-to-teachers`;
        body = {
          subject: `Re: ${selectedMessage.subject}`,
          message: replyText,
          teacherIds: [selectedMessage.senderId]
        };
      } else {
        toast.error('Cannot reply to this message type');
        setSendingReply(false);
        return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Reply sent successfully!');
        setReplyText('');
        setSelectedMessage(null);
        setViewMode('list');
        fetchMessages();
      } else {
        toast.error(data.error?.message || 'Failed to send reply');
      }
    } catch (error) {
      console.error('Reply error:', error);
      toast.error('Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/teacher/messages/${messageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Message deleted');
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null);
        setViewMode('list');
      }
      fetchMessages();
    } catch (error) {
      toast.error('Error deleting message');
    }
  };

  const handleViewMessage = (message) => {
    setSelectedMessage(message);
    setViewMode('detail');
    if (!message.isRead && activeTab === 'inbox') {
      handleMarkAsRead(message.id);
    }
  };

  const currentMessages = activeTab === 'inbox' ? inboxMessages : sentMessages;

  const filteredMessages = currentMessages.filter(msg => {
    const searchField = activeTab === 'inbox'
      ? (getSenderName(msg) || '').toLowerCase()
      : (getRecipientName(msg) || '').toLowerCase();
    const matchesSearch = searchTerm === '' ||
      msg.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      searchField.includes(searchTerm.toLowerCase());

    if (filter === 'unread') return matchesSearch && !msg.isRead;
    if (filter === 'read') return matchesSearch && msg.isRead;
    return matchesSearch;
  });

  const unreadCount = inboxMessages.filter(m => !m.isRead).length;

  if (loading && viewMode === 'list') {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading messages...</p>
        <style>{`
          .loading-container { text-align: center; padding: 60px; }
          .spinner { animation: spin 1s linear infinite; font-size: 40px; color: ${primaryColor}; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (viewMode === 'detail' && selectedMessage) {
    const isInboxMessage = activeTab === 'inbox';
    return (
      <div className="detail-view">
        <div className="detail-header">
          <button className="back-button" onClick={() => { setViewMode('list'); setSelectedMessage(null); }}>
            <FaArrowLeft /> Back to {activeTab === 'inbox' ? 'Inbox' : 'Sent'}
          </button>
          <div className="detail-actions">
            {isInboxMessage && (
              <button className="reply-button" style={{ background: primaryColor }} onClick={() => { }}>
                <FaReply /> Reply
              </button>
            )}
            <button className="delete-button" onClick={() => handleDeleteMessage(selectedMessage.id)}>
              <FaTrash /> Delete
            </button>
          </div>
        </div>

        <div className="message-card">
          <div className="message-header-section">
            <div className="sender-info">
              <div className="sender-avatar">
                {isInboxMessage ? getSenderIcon(selectedMessage.sender) : <FaPaperPlane style={{ color: primaryColor }} />}
              </div>
              <div className="sender-details">
                <h3>{isInboxMessage ? getSenderName(selectedMessage) : getRecipientName(selectedMessage)}</h3>
                <p>{isInboxMessage ? (selectedMessage.sender_role || 'Sender') : (selectedMessage.recipient_role || 'Recipient')}</p>
                <span className={`status-badge ${selectedMessage.isRead ? 'read' : 'unread'}`}>
                  {selectedMessage.isRead ? <FaEye /> : <FaClock />} {selectedMessage.isRead ? 'Read' : 'Unread'}
                </span>
              </div>
            </div>
            <div className="message-date">
              <FaCalendarAlt /> {new Date(selectedMessage.createdAt).toLocaleString()}
            </div>
          </div>

          <div className="message-subject-section">
            <h2>{selectedMessage.subject}</h2>
          </div>

          <div className="message-body">
            <p>{selectedMessage.message}</p>
          </div>
        </div>

        {isInboxMessage && (
          <div className="reply-section">
            <h3><FaReply /> Reply to this message</h3>
            <textarea
              rows={5}
              placeholder="Type your reply here..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div className="reply-actions">
              <button className="clear-reply" onClick={() => setReplyText('')}>Clear</button>
              <button className="send-reply" onClick={handleSendReply} disabled={sendingReply} style={{ background: primaryColor }}>
                {sendingReply ? <FaSpinner className="spinning" /> : <FaPaperPlane />} Send Reply
              </button>
            </div>
          </div>
        )}

        <style>{`
          .detail-view { max-width: 900px; margin: 0 auto; }
          .detail-header { display: flex; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
          .back-button { background: none; border: none; color: ${primaryColor}; cursor: pointer; display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 10px; }
          .back-button:hover { background: ${primaryColor}10; transform: translateX(-4px); }
          .detail-actions { display: flex; gap: 12px; }
          .reply-button, .delete-button { padding: 10px 22px; border: none; border-radius: 12px; cursor: pointer; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; }
          .reply-button { color: white; }
          .delete-button { background: #ef4444; color: white; }
          .message-card { background: white; border-radius: 24px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); margin-bottom: 24px; }
          .message-header-section { display: flex; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; padding-bottom: 20px; border-bottom: 1px solid #e2e8f0; }
          .sender-info { display: flex; align-items: center; gap: 16px; }
          .sender-avatar { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; background: #e8f5e9; }
          .sender-details h3 { margin: 0 0 4px 0; font-size: 18px; }
          .sender-details p { margin: 0; font-size: 13px; color: #64748b; }
          .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; margin-top: 6px; }
          .status-badge.read { background: #e2e8f0; color: #475569; }
          .status-badge.unread { background: ${primaryColor}15; color: ${primaryColor}; }
          .message-date { font-size: 13px; color: #94a3b8; display: flex; align-items: center; gap: 8px; }
          .message-subject-section { margin-bottom: 24px; }
          .message-subject-section h2 { margin: 0; font-size: 22px; }
          .message-body { line-height: 1.7; color: #334155; font-size: 15px; }
          .reply-section { background: white; border-radius: 24px; padding: 28px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
          .reply-section h3 { margin: 0 0 20px 0; display: flex; align-items: center; gap: 10px; font-size: 18px; }
          .reply-section textarea { width: 100%; padding: 16px; border: 1px solid #e2e8f0; border-radius: 16px; font-size: 14px; font-family: inherit; resize: vertical; }
          .reply-section textarea:focus { outline: none; border-color: ${primaryColor}; }
          .reply-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px; }
          .clear-reply { padding: 10px 24px; background: #f1f5f9; border: none; border-radius: 12px; cursor: pointer; }
          .send-reply { padding: 10px 28px; color: white; border: none; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
          .send-reply:disabled { opacity: 0.6; cursor: not-allowed; }
          .spinning { animation: spin 1s linear infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
          @media (max-width: 768px) {
            .message-card { padding: 20px; }
            .reply-section { padding: 20px; }
            .detail-header { flex-direction: column; align-items: flex-start; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="messages-tab">
      <div className="tab-header">
        <h2><FaEnvelope /> Messages</h2>
        <div className="stats-cards">
          <div className="stat-card"><div className="stat-icon inbox"><FaInbox /></div><div className="stat-info"><span className="stat-value">{inboxMessages.length}</span><span className="stat-label">Inbox</span></div></div>
          <div className="stat-card"><div className="stat-icon sent"><FaPaperPlane /></div><div className="stat-info"><span className="stat-value">{sentMessages.length}</span><span className="stat-label">Sent</span></div></div>
          <div className="stat-card"><div className="stat-icon unread"><FaClock /></div><div className="stat-info"><span className="stat-value">{unreadCount}</span><span className="stat-label">Unread</span></div></div>
        </div>
        <div className="action-buttons">
          <button className="compose-btn" onClick={onCompose} style={{ background: primaryColor }}><FaPaperPlane /> New Message</button>
          <button className="refresh-btn" onClick={fetchMessages}>Refresh</button>
        </div>
      </div>

      <div className="tabs-container">
        <button className={`tab-btn ${activeTab === 'inbox' ? 'active' : ''}`} onClick={() => { setActiveTab('inbox'); setViewMode('list'); setSelectedMessage(null); }}><FaInbox /> Inbox <span className="tab-count">{inboxMessages.length}</span></button>
        <button className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`} onClick={() => { setActiveTab('sent'); setViewMode('list'); setSelectedMessage(null); }}><FaPaperPlane /> Sent <span className="tab-count">{sentMessages.length}</span></button>
      </div>

      <div className="search-filters">
        <div className="search-box"><FaSearch className="search-icon" /><input type="text" placeholder={activeTab === 'inbox' ? "Search messages..." : "Search sent messages..."} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
        <div className="filter-box"><FaFilter className="filter-icon" /><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All</option><option value="unread">Unread</option><option value="read">Read</option></select></div>
      </div>

      <div className="messages-list">
        {filteredMessages.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div><h4>No messages found</h4><button className="compose-empty-btn" onClick={onCompose} style={{ background: primaryColor }}><FaPaperPlane /> Compose Message</button></div>
        ) : (
          filteredMessages.map((msg) => (
            <div key={msg.id} className={`message-item ${!msg.isRead && activeTab === 'inbox' ? 'unread' : ''}`} onClick={() => handleViewMessage(msg)}>
              <div className="message-avatar">{activeTab === 'inbox' ? getSenderIcon(msg.sender) : <FaPaperPlane style={{ color: primaryColor }} />}</div>
              <div className="message-details">
                <div className="message-header"><span className="message-sender">{activeTab === 'inbox' ? getSenderName(msg) : getRecipientName(msg)}</span><span className="message-date">{new Date(msg.createdAt).toLocaleDateString()}</span></div>
                <div className="message-subject">{msg.subject}{!msg.isRead && activeTab === 'inbox' && <span className="new-badge" style={{ background: primaryColor }}>NEW</span>}</div>
                <div className="message-preview">{msg.message?.substring(0, 80)}...</div>
              </div>
              <FaChevronRight className="message-arrow" />
              {!msg.isRead && activeTab === 'inbox' && <div className="unread-dot"></div>}
            </div>
          ))
        )}
      </div>

      <style>{`
        .messages-tab { padding: 24px; background: #f8fafc; min-height: 100vh; }
        .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; flex-wrap: wrap; gap: 20px; }
        .tab-header h2 { margin: 0; font-size: 24px; display: flex; align-items: center; gap: 10px; color: #1e293b; }
        .stats-cards { display: flex; gap: 16px; }
        .stat-card { display: flex; align-items: center; gap: 12px; background: white; padding: 12px 20px; border-radius: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .stat-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
        .stat-icon.inbox { background: #e3f2fd; color: #1976d2; }
        .stat-icon.sent { background: #e8f5e9; color: #388e3c; }
        .stat-icon.unread { background: #ffebee; color: #c62828; }
        .stat-info { display: flex; flex-direction: column; }
        .stat-value { font-size: 22px; font-weight: 700; color: #1e293b; }
        .stat-label { font-size: 12px; color: #64748b; }
        .action-buttons { display: flex; gap: 12px; }
        .compose-btn, .refresh-btn { padding: 10px 18px; border-radius: 12px; cursor: pointer; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; border: none; transition: all 0.3s; }
        .compose-btn { color: white; }
        .refresh-btn { background: #f1f5f9; color: #475569; }
        .tabs-container { display: flex; gap: 12px; margin-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
        .tab-btn { padding: 12px 24px; background: none; border: none; cursor: pointer; font-size: 15px; font-weight: 600; color: #64748b; transition: all 0.3s; border-bottom: 3px solid transparent; margin-bottom: -2px; display: inline-flex; align-items: center; gap: 8px; }
        .tab-btn.active { color: ${primaryColor}; border-bottom-color: ${primaryColor}; }
        .tab-count { background: #e2e8f0; padding: 2px 8px; border-radius: 20px; font-size: 12px; }
        .search-filters { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; }
        .search-box input { width: 100%; padding: 12px 16px 12px 44px; border: 1px solid #e2e8f0; border-radius: 14px; font-size: 14px; background: white; }
        .search-box input:focus { outline: none; border-color: ${primaryColor}; }
        .search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #94a3b8; }
        .filter-box { position: relative; }
        .filter-box select { padding: 12px 40px 12px 16px; border: 1px solid #e2e8f0; border-radius: 14px; background: white; cursor: pointer; }
        .filter-icon { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); color: #94a3b8; pointer-events: none; }
        .messages-list { display: flex; flex-direction: column; gap: 12px; }
        .message-item { display: flex; align-items: center; gap: 16px; padding: 20px; background: white; border-radius: 20px; cursor: pointer; transition: all 0.3s; border: 1px solid #e2e8f0; position: relative; }
        .message-item:hover { transform: translateX(8px); border-color: ${primaryColor}; box-shadow: 0 8px 25px ${primaryColor}20; }
        .message-item.unread { background: ${primaryColor}08; border-left: 4px solid ${primaryColor}; }
        .message-avatar { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 26px; flex-shrink: 0; background: #f1f5f9; }
        .message-details { flex: 1; }
        .message-header { display: flex; justify-content: space-between; margin-bottom: 8px; flex-wrap: wrap; gap: 8px; }
        .message-sender { font-weight: 700; color: #1e293b; font-size: 15px; }
        .message-date { font-size: 12px; color: #94a3b8; }
        .message-subject { font-weight: 600; font-size: 14px; margin-bottom: 6px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .new-badge { padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 700; color: white; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
        .message-preview { font-size: 13px; color: #64748b; }
        .message-arrow { color: #cbd5e1; transition: all 0.3s; opacity: 0; }
        .message-item:hover .message-arrow { opacity: 1; transform: translateX(5px); color: ${primaryColor}; }
        .unread-dot { width: 10px; height: 10px; background: ${primaryColor}; border-radius: 50%; position: absolute; right: 20px; top: 20px; animation: pulse 1.5s infinite; }
        .empty-state { text-align: center; padding: 60px; background: white; border-radius: 24px; }
        .empty-icon { font-size: 64px; margin-bottom: 16px; }
        .compose-empty-btn { padding: 12px 24px; color: white; border: none; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
        @media (max-width: 768px) {
          .messages-tab { padding: 16px; }
          .tab-header { flex-direction: column; }
          .stats-cards { width: 100%; justify-content: space-between; }
          .action-buttons { width: 100%; flex-direction: column; }
          .tabs-container { width: 100%; }
          .tab-btn { flex: 1; justify-content: center; font-size: 13px; padding: 10px; }
          .search-filters { flex-direction: column; }
          .message-item { padding: 16px; }
          .message-avatar { width: 40px; height: 40px; font-size: 20px; }
        }
      `}</style>
    </div>
  );
};

export default MessagesTab;