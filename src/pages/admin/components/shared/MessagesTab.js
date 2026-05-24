// eeep-frontend/src/pages/admin/components/shared/MessagesTab.js
// IMPROVED VERSION - Better click handling and attractive design

import React, { useState, useEffect } from 'react';
import {
  FaEnvelope, FaPaperPlane, FaUser, FaChalkboardTeacher, FaSearch,
  FaFilter, FaTrash, FaCheckDouble, FaReply, FaEye, FaArrowLeft,
  FaSchool, FaUserShield, FaTimes, FaSpinner, FaClock,
  FaInbox, FaPhoneAlt, FaVideo, FaCalendarAlt, FaStar, FaRegStar,
  FaPaperclip, FaSmile, FaImage, FaLink, FaBold, FaItalic, FaListUl,
  FaChevronRight, FaRegEnvelope, FaCheckCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const MessagesTab = ({ messages, onSendMessage, onRefresh, userRole }) => {
  const [showCompose, setShowCompose] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [inboxMessages, setInboxMessages] = useState([]);
  const [sentMessages, setSentMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('inbox');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [hoveredMessage, setHoveredMessage] = useState(null);
  const [clickedMessageId, setClickedMessageId] = useState(null);
  const [formData, setFormData] = useState({
    recipientType: userRole === 'superadmin' ? 'all_teachers' : 'all_teachers',
    recipientId: '',
    recipientEmail: '',
    subject: '',
    message: ''
  });
  const [sending, setSending] = useState(false);

  const isAdmin = userRole === 'superadmin' || userRole === 'subadmin';

  useEffect(() => {
    if (showCompose && (formData.recipientType === 'single' || formData.recipientType === 'email')) {
      fetchUsers();
    }
  }, [showCompose, formData.recipientType]);

  useEffect(() => {
    if (messages && messages.length > 0) {
      // Filter messages based on isSent property from backend
      const inbox = messages.filter(msg => !msg.isSent);
      const sent = messages.filter(msg => msg.isSent === true);
      setInboxMessages(inbox);
      setSentMessages(sent);
    }
  }, [messages]);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const token = localStorage.getItem('token');
      const allUsers = [];

      // Always fetch teachers
      try {
        const teachersRes = await fetch(`${API_URL}/admin/teachers`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (teachersRes.ok) {
          const teachersData = await teachersRes.json();
          if (teachersData.data) {
            allUsers.push(...teachersData.data.map(t => ({
              id: t.userId || t.id,
              name: t.user?.name || t.user?.email || t.email,
              email: t.user?.email || t.email,
              role: 'teacher',
              icon: <FaChalkboardTeacher />
            })));
          }
        }
      } catch (teacherError) {
        console.log('Error fetching teachers:', teacherError.message);
      }

      // Fetch schools if needed (for superadmin or subadmin)
      if (userRole === 'superadmin' || userRole === 'subadmin') {
        try {
          const schoolsRes = await fetch(`${API_URL}/admin/schools`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (schoolsRes.ok) {
            const schoolsData = await schoolsRes.json();
            if (schoolsData.data) {
              allUsers.push(...schoolsData.data.map(s => ({
                id: s.adminId || s.id, // Use adminId (user ID) for messaging, not school ID
                name: s.schoolName || s.name || 'School',
                email: s.adminEmail || s.email || '',
                role: 'school',
                icon: <FaSchool />
              })));
            }
          }
        } catch (schoolError) {
          console.log('Error fetching schools:', schoolError.message);
        }
      }

      // Fetch subadmins for superadmin
      if (userRole === 'superadmin') {
        try {
          const subAdminsRes = await fetch(`${API_URL}/admin/subadmins`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (subAdminsRes.ok) {
            const subAdminsData = await subAdminsRes.json();
            if (subAdminsData.data) {
              allUsers.push(...subAdminsData.data.map(a => ({
                id: a.id,
                name: a.name,
                email: a.email,
                role: 'subadmin',
                icon: <FaUserShield />
              })));
            }
          }
        } catch (subadminError) {
          console.log('Error fetching subadmins:', subadminError.message);
        }

        // Also fetch other superadmins for superadmin
        try {
          const superAdminsRes = await fetch(`${API_URL}/admin/superadmins-for-messaging`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (superAdminsRes.ok) {
            const superAdminsData = await superAdminsRes.json();
            if (superAdminsData.data && superAdminsData.data.length > 0) {
              allUsers.push(...superAdminsData.data.map(a => ({
                id: a.id,
                name: a.name || a.email,
                email: a.email,
                role: 'superadmin',
                icon: <FaUserShield />
              })));
            }
          }
        } catch (superadminError) {
          console.error('Error fetching superadmins:', superadminError);
        }
      }

      // Fetch superadmins for subadmin - use dedicated messaging endpoint
      if (userRole === 'subadmin') {
        try {
          const superAdminsRes = await fetch(`${API_URL}/admin/superadmins-for-messaging`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (superAdminsRes.ok) {
            const superAdminsData = await superAdminsRes.json();
            if (superAdminsData.data && superAdminsData.data.length > 0) {
              allUsers.push(...superAdminsData.data.map(a => ({
                id: a.id,
                name: a.name || a.email,
                email: a.email,
                role: 'superadmin',
                icon: <FaUserShield />
              })));
            }
          }
        } catch (superadminError) {
          console.error('Error fetching superadmins for subadmin:', superadminError);
        }
      }

      // Filter out the current user from the list (don't show yourself as a recipient)
      const currentUserStr = localStorage.getItem('user');
      if (currentUserStr) {
        try {
          const currentUser = JSON.parse(currentUserStr);
          const filteredUsers = allUsers.filter(u => u.id !== currentUser.id);
          setUsers(filteredUsers);
        } catch (e) {
          console.error('Error parsing current user:', e);
          setUsers(allUsers);
        }
      } else {
        setUsers(allUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const getRecipientOptions = () => {
    if (userRole === 'superadmin') {
      // Superadmin can send to: all teachers, all schools, all subadmins, or individual users
      return [
        { value: 'all_teachers', label: 'All Teachers', icon: <FaChalkboardTeacher />, desc: 'Send to all teachers' },
        { value: 'all_schools', label: 'All Schools', icon: <FaSchool />, desc: 'Send to all schools' },
        { value: 'all_subadmins', label: 'All Sub Admins', icon: <FaUserShield />, desc: 'Send to all sub admins' },
        { value: 'single', label: 'Single User', icon: <FaUser />, desc: 'Select a specific user' },
        { value: 'email', label: 'By Email', icon: <FaEnvelope />, desc: 'Send to email address' }
      ];
    } else if (userRole === 'subadmin') {
      // Subadmin can only send to: individual teachers, individual schools, or individual superadmins
      // NOT allowed to send to "All Teachers", "All Schools", or "All Super Admins"
      return [
        { value: 'single', label: 'Single User', icon: <FaUser />, desc: 'Select a specific user' },
        { value: 'email', label: 'By Email', icon: <FaEnvelope />, desc: 'Send to email address' }
      ];
    }
    // Default for other roles
    return [
      { value: 'all_teachers', label: 'All Teachers', icon: <FaChalkboardTeacher />, desc: 'Send to all teachers' },
      { value: 'single', label: 'Single User', icon: <FaUser />, desc: 'Select a specific user' },
      { value: 'email', label: 'By Email', icon: <FaEnvelope />, desc: 'Send to email address' }
    ];
  };

  const handleSend = async (e) => {
    e.preventDefault();

    let recipientId = null;
    let recipientRole = null;

    if (formData.recipientType === 'all_teachers') {
      recipientRole = 'all_teachers';
    } else if (formData.recipientType === 'all_schools') {
      recipientRole = 'all_schools';
    } else if (formData.recipientType === 'all_subadmins') {
      recipientRole = 'all_subadmins';
    } else if (formData.recipientType === 'all_superadmins') {
      recipientRole = 'all_superadmins';
    } else if (formData.recipientType === 'single') {
      if (!formData.recipientId) { toast.error('Please select a recipient'); return; }
      recipientId = parseInt(formData.recipientId);
      // Get the role of the selected user
      const selectedUser = users.find(u => u.id === parseInt(formData.recipientId));
      if (selectedUser) {
        recipientRole = selectedUser.role;
      }
    } else if (formData.recipientType === 'email') {
      if (!formData.recipientEmail) { toast.error('Please enter recipient email'); return; }
      const user = users.find(u => u.email === formData.recipientEmail);
      if (!user) { toast.error('User not found with this email'); return; }
      recipientId = user.id;
      recipientRole = user.role;
    }

    if (!formData.subject?.trim()) { toast.error('Please enter a subject'); return; }
    if (!formData.message?.trim()) { toast.error('Please enter a message'); return; }

    setSending(true);
    try {
      await onSendMessage({
        recipientId, recipientRole,
        subject: formData.subject,
        message: formData.message
      });
      toast.success('Message sent successfully!');
      setShowCompose(false);
      setFormData({ recipientType: userRole === 'superadmin' ? 'all_teachers' : 'all_teachers', recipientId: '', recipientEmail: '', subject: '', message: '' });
      if (onRefresh) onRefresh();
    } catch (error) {
      toast.error('Failed to send message: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) { toast.error('Please enter a reply message'); return; }
    setSendingReply(true);
    try {
      await onSendMessage({
        recipientId: selectedMessage.senderId,
        recipientRole: null,
        subject: `Re: ${selectedMessage.title}`,
        message: replyText
      });
      toast.success('Reply sent successfully!');
      setShowReplyModal(false);
      setReplyText('');
      setSelectedMessage(null);
      setViewMode('list');
      if (onRefresh) onRefresh();
    } catch (error) {
      toast.error('Failed to send reply: ' + error.message);
    } finally {
      setSendingReply(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/messages/read-all`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}` } });
      toast.success('All messages marked as read');
      if (onRefresh) onRefresh();
    } catch (error) { toast.error('Failed to mark all as read'); }
  };

  const handleDeleteAllRead = async () => {
    if (window.confirm('Delete all read messages? This cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/admin/messages/read-all`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
        toast.success('All read messages deleted');
        if (onRefresh) onRefresh();
      } catch (error) { toast.error('Failed to delete messages'); }
    }
  };

  const handleDeleteMessage = async (id) => {
    if (window.confirm('Delete this message?')) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/admin/messages/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
        toast.success('Message deleted');
        if (selectedMessage?.id === id) { setSelectedMessage(null); setViewMode('list'); }
        if (onRefresh) onRefresh();
      } catch (error) { toast.error('Failed to delete message'); }
    }
  };

  const handleMarkRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/messages/${id}/read`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}` } });
      if (onRefresh) onRefresh();
    } catch (error) { console.error('Failed to mark as read:', error); }
  };

  const handleViewMessage = (message) => {
    setClickedMessageId(message.id);
    setTimeout(() => setClickedMessageId(null), 300);
    setSelectedMessage(message);
    setViewMode('detail');
    if (!message.isRead) handleMarkRead(message.id);
  };

  const handleReply = (message) => {
    setSelectedMessage(message);
    setReplyText('');
    setShowReplyModal(true);
  };

  const getSenderIcon = (message) => {
    const role = message.sender_role || message.role;
    if (role === 'teacher') return <FaChalkboardTeacher style={{ color: '#3498db' }} />;
    if (role === 'school') return <FaSchool style={{ color: '#f39c12' }} />;
    if (role === 'subadmin' || role === 'superadmin') return <FaUserShield style={{ color: '#9b59b6' }} />;
    return <FaEnvelope style={{ color: '#95a5a6' }} />;
  };

  const getRecipientIcon = (message) => {
    const role = message.recipient_role || message.recipientType;
    if (role === 'teacher') return <FaChalkboardTeacher style={{ color: '#3498db' }} />;
    if (role === 'school') return <FaSchool style={{ color: '#f39c12' }} />;
    if (role === 'subadmin' || role === 'superadmin') return <FaUserShield style={{ color: '#9b59b6' }} />;
    return <FaEnvelope style={{ color: '#95a5a6' }} />;
  };

  const getSenderName = (message) => {
    // Check metadata first for detailed sender info
    if (message.metadata) {
      try {
        const metadata = typeof message.metadata === 'string' ? JSON.parse(message.metadata) : message.metadata;
        // For school messages, prefer school name
        if (metadata.fromRole === 'school' && metadata.fromSchoolName) {
          return metadata.fromSchoolName;
        }
        // Otherwise use fromName if available
        if (metadata.fromName) {
          return metadata.fromName;
        }
      } catch (e) {
        // Ignore JSON parse errors
      }
    }

    // Fallback to message fields
    return message.sender_name || 'System';
  };

  const getRecipientName = (message) => {
    // Check metadata first
    if (message.metadata) {
      try {
        const metadata = typeof message.metadata === 'string' ? JSON.parse(message.metadata) : message.metadata;
        // For school recipients, prefer school name
        if (metadata.toRole === 'school' && metadata.toSchoolName) {
          return metadata.toSchoolName;
        }
        // Check if there's a recipient name in metadata
        if (metadata.to && Array.isArray(metadata.to) && metadata.to.length > 0) {
          return metadata.to.map(t => t.name).join(', ');
        }
        if (metadata.toName) {
          return metadata.toName;
        }
      } catch (e) {
        // Ignore JSON parse errors
      }
    }

    // Fallback to message fields
    return message.recipient_name || 'Recipient';
  };

  const getStatusBadge = (message) => {
    if (message.isRead) {
      return <span className="status-badge read"><FaEye /> Read</span>;
    }
    return <span className="status-badge unread"><FaClock /> Unread</span>;
  };

  const currentMessages = activeTab === 'inbox' ? inboxMessages : sentMessages;
  const filteredMessages = currentMessages.filter(msg => {
    const searchField = activeTab === 'inbox' ? (msg.sender_name || '').toLowerCase() : (msg.recipient_name || '').toLowerCase();
    const matchesSearch = searchTerm === '' || msg.title?.toLowerCase().includes(searchTerm.toLowerCase()) || msg.message?.toLowerCase().includes(searchTerm.toLowerCase()) || searchField.includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || (filterType === 'unread' && !msg.isRead) || (filterType === 'read' && msg.isRead);
    return matchesSearch && matchesFilter;
  });

  const unreadCount = inboxMessages.filter(m => !m.isRead).length;

  if (viewMode === 'detail' && selectedMessage) {
    const isInboxMessage = activeTab === 'inbox';
    return (
      <div className="messagesTab detailView">
        <div className="detailHeader">
          <button className="backButton" onClick={() => { setViewMode('list'); setSelectedMessage(null); }}>
            <FaArrowLeft /> Back to Inbox
          </button>
          <div className="detailActions">
            {isInboxMessage && (
              <button className="replyButton" onClick={() => handleReply(selectedMessage)}>
                <FaReply /> Reply
              </button>
            )}
            <button className="deleteButton" onClick={() => handleDeleteMessage(selectedMessage.id)}>
              <FaTrash /> Delete
            </button>
          </div>
        </div>

        <div className="messageCard">
          <div className="messageHeaderSection">
            <div className="senderInfo">
              <div className="senderAvatar">
                {isInboxMessage ? getSenderIcon(selectedMessage) : getRecipientIcon(selectedMessage)}
              </div>
              <div className="senderDetails">
                <h3>{isInboxMessage ? (selectedMessage.sender_name || 'System') : (selectedMessage.recipient_name || 'Recipient')}</h3>
                <p>{isInboxMessage ? (selectedMessage.sender_role || 'Administrator') : (selectedMessage.recipient_role || 'User')}</p>
                <div className="statusBadgeContainer">
                  {getStatusBadge(selectedMessage)}
                </div>
              </div>
            </div>
            <div className="messageDate">
              <FaCalendarAlt />
              <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <div className="messageSubjectSection">
            <h2>{selectedMessage.title}</h2>
          </div>

          <div className="messageBody">
            <p>{selectedMessage.message}</p>
          </div>

          {selectedMessage.metadata && (
            <div className="messageMeta">
              <h4>Message Info</h4>
              <div className="metaRow">
                <span>Message ID:</span>
                <span>{selectedMessage.id}</span>
              </div>
              <div className="metaRow">
                <span>Sent:</span>
                <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>

        {isInboxMessage && (
          <div className="replySection">
            <div className="replySectionHeader">
              <FaReply className="replyIcon" />
              <h3>Reply to this message</h3>
            </div>
            <textarea
              rows={5}
              placeholder="Type your reply here..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="replyTextarea"
            />
            <div className="replyActions">
              <button className="clearReply" onClick={() => setReplyText('')}>
                Clear
              </button>
              <button className="sendReply" onClick={handleSendReply} disabled={sendingReply}>
                {sendingReply ? <FaSpinner className="spinning" /> : <FaPaperPlane />}
                {sendingReply ? ' Sending...' : ' Send Reply'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="messagesTab">
      <div className="tabHeader">
        <h2><FaEnvelope /> Messages</h2>
        <div className="statsCards">
          <div className="statCard">
            <div className="statIcon inbox"><FaInbox /></div>
            <div className="statInfo">
              <span className="statValue">{inboxMessages.length}</span>
              <span className="statLabel">Inbox</span>
            </div>
          </div>
          <div className="statCard">
            <div className="statIcon sent"><FaPaperPlane /></div>
            <div className="statInfo">
              <span className="statValue">{sentMessages.length}</span>
              <span className="statLabel">Sent</span>
            </div>
          </div>
          <div className="statCard">
            <div className="statIcon unread"><FaClock /></div>
            <div className="statInfo">
              <span className="statValue">{unreadCount}</span>
              <span className="statLabel">Unread</span>
            </div>
          </div>
        </div>
        <div className="actionButtons">
          <button className="markReadBtn" onClick={handleMarkAllRead}>
            <FaCheckDouble /> Mark All Read
          </button>
          <button className="deleteReadBtn" onClick={handleDeleteAllRead}>
            <FaTrash /> Delete Read
          </button>
          <button className="composeBtn" onClick={() => setShowCompose(!showCompose)}>
            <FaPaperPlane /> New Message
          </button>
        </div>
      </div>

      <div className="tabsContainer">
        <button className={`tabBtn ${activeTab === 'inbox' ? 'active' : ''}`} onClick={() => { setActiveTab('inbox'); setViewMode('list'); setSelectedMessage(null); }}>
          <FaInbox /> Inbox
          <span className="tabCount">{inboxMessages.length}</span>
        </button>
        <button className={`tabBtn ${activeTab === 'sent' ? 'active' : ''}`} onClick={() => { setActiveTab('sent'); setViewMode('list'); setSelectedMessage(null); }}>
          <FaPaperPlane /> Sent
          <span className="tabCount">{sentMessages.length}</span>
        </button>
      </div>

      <div className="searchFilters">
        <div className="searchBox">
          <FaSearch className="searchIcon" />
          <input
            type="text"
            placeholder={activeTab === 'inbox' ? "Search by subject, content or sender..." : "Search by subject, content or recipient..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filterBox">
          <FaFilter className="filterIcon" />
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>
        <button className="refreshBtn" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      {showCompose && (
        <div className="composeModal">
          <div className="composeHeader">
            <h3><FaPaperPlane /> Compose New Message</h3>
            <button className="closeCompose" onClick={() => setShowCompose(false)}>×</button>
          </div>
          <form onSubmit={handleSend}>
            <div className="formGroup">
              <label>Send to</label>
              <select value={formData.recipientType} onChange={(e) => setFormData({ ...formData, recipientType: e.target.value, recipientId: '', recipientEmail: '' })}>
                {getRecipientOptions().map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {formData.recipientType === 'single' && (
              <div className="formGroup">
                <label>Select Recipient</label>
                <select value={formData.recipientId} onChange={(e) => setFormData({ ...formData, recipientId: e.target.value })} required>
                  <option value="">-- Select User --</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.role}) - {user.email}
                    </option>
                  ))}
                </select>
                {loadingUsers && <small>Loading users...</small>}
              </div>
            )}

            {formData.recipientType === 'email' && (
              <div className="formGroup">
                <label>Recipient Email</label>
                <input
                  type="email"
                  placeholder="Enter user's email address"
                  value={formData.recipientEmail}
                  onChange={(e) => setFormData({ ...formData, recipientEmail: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="formGroup">
              <label>Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Enter message subject"
                required
              />
            </div>

            <div className="formGroup">
              <label>Message</label>
              <textarea
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Type your message here..."
                required
              />
            </div>

            <div className="formActions">
              <button type="button" className="cancelBtn" onClick={() => setShowCompose(false)}>Cancel</button>
              <button type="submit" className="sendBtn" disabled={sending}>
                <FaPaperPlane /> {sending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="messagesList">
        {filteredMessages.length === 0 ? (
          <div className="emptyState">
            <div className="emptyIcon">📭</div>
            <h4>No messages found</h4>
            <p>{activeTab === 'inbox' ? 'Your inbox is empty.' : 'No sent messages yet.'}</p>
            <button className="composeEmptyBtn" onClick={() => setShowCompose(true)}>
              <FaPaperPlane /> Compose New Message
            </button>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`messageItem ${!msg.isRead && activeTab === 'inbox' ? 'unread' : ''} ${hoveredMessage === msg.id ? 'hovered' : ''} ${clickedMessageId === msg.id ? 'clicked' : ''}`}
              onClick={() => handleViewMessage(msg)}
              onMouseEnter={() => setHoveredMessage(msg.id)}
              onMouseLeave={() => setHoveredMessage(null)}
            >
              <div className="messageAvatar">
                {activeTab === 'inbox' ? getSenderIcon(msg) : <FaPaperPlane style={{ color: '#27ae60' }} />}
              </div>
              <div className="messageDetails">
                <div className="messageHeader">
                  <span className="messageSender">
                    {activeTab === 'inbox' ? getSenderName(msg) : getRecipientName(msg)}
                  </span>
                  <span className="messageDate">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="messageSubject">
                  {msg.title}
                  {!msg.isRead && activeTab === 'inbox' && <span className="newBadge">NEW</span>}
                </div>
                <div className="messagePreview">
                  {msg.message?.substring(0, 80)}...
                </div>
                <div className="messageFooter">
                  {activeTab === 'inbox' && msg.sender_role && (
                    <span className="roleBadge">{msg.sender_role}</span>
                  )}
                  {activeTab === 'sent' && msg.recipient_role && (
                    <span className="roleBadge">{msg.recipient_role}</span>
                  )}
                </div>
              </div>
              <div className="messageArrow">
                <FaChevronRight />
              </div>
              {!msg.isRead && activeTab === 'inbox' && <div className="unreadDot"></div>}
            </div>
          ))
        )}
      </div>

      {showReplyModal && selectedMessage && (
        <div className="replyModalOverlay" onClick={() => setShowReplyModal(false)}>
          <div className="replyModal" onClick={(e) => e.stopPropagation()}>
            <div className="replyModalHeader">
              <h3><FaReply /> Reply to Message</h3>
              <button className="closeReplyModal" onClick={() => setShowReplyModal(false)}>×</button>
            </div>
            <div className="replyModalBody">
              <div className="originalMessage">
                <div className="originalMessageHeader">
                  <strong>From:</strong> {selectedMessage.sender_name}
                </div>
                <div className="originalMessageSubject">
                  <strong>Subject:</strong> {selectedMessage.title}
                </div>
                <div className="originalMessageContent">
                  <strong>Message:</strong>
                  <p>{selectedMessage.message}</p>
                </div>
              </div>
              <div className="replyInputArea">
                <label>Your Reply</label>
                <textarea
                  rows={6}
                  placeholder="Type your reply here..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  autoFocus
                />
              </div>
            </div>
            <div className="replyModalFooter">
              <button className="cancelReply" onClick={() => setShowReplyModal(false)}>Cancel</button>
              <button className="sendReplyBtn" onClick={handleSendReply} disabled={sendingReply}>
                {sendingReply ? <FaSpinner className="spinning" /> : <FaPaperPlane />}
                {sendingReply ? ' Sending...' : ' Send Reply'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .messagesTab {
          padding: 24px;
          background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
          min-height: 100vh;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }

        /* Header Styles */
        .tabHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .tabHeader h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
          background: linear-gradient(135deg, #2c3e50, #27ae60);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* Stats Cards */
        .statsCards {
          display: flex;
          gap: 16px;
        }

        .statCard {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 12px 20px;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          transition: all 0.3s;
        }

        .statCard:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.08);
        }

        .statIcon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .statIcon.inbox { background: #e3f2fd; color: #1976d2; }
        .statIcon.sent { background: #e8f5e9; color: #388e3c; }
        .statIcon.unread { background: #ffebee; color: #c62828; }

        .statInfo {
          display: flex;
          flex-direction: column;
        }

        .statValue {
          font-size: 22px;
          font-weight: 700;
          color: #1e293b;
        }

        .statLabel {
          font-size: 12px;
          color: #64748b;
        }

        /* Action Buttons */
        .actionButtons {
          display: flex;
          gap: 12px;
        }

        .markReadBtn, .deleteReadBtn, .composeBtn {
          padding: 10px 18px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: none;
          transition: all 0.3s;
        }

        .markReadBtn { background: #3498db; color: white; }
        .deleteReadBtn { background: #e74c3c; color: white; }
        .composeBtn { background: linear-gradient(135deg, #27ae60, #219653); color: white; box-shadow: 0 2px 8px rgba(39,174,96,0.3); }

        .markReadBtn:hover, .deleteReadBtn:hover, .composeBtn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        /* Tabs */
        .tabsContainer {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          border-bottom: 2px solid #e2e8f0;
        }

        .tabBtn {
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

        .tabBtn.active {
          color: #27ae60;
          border-bottom-color: #27ae60;
        }

        .tabBtn:hover:not(.active) {
          color: #27ae60;
        }

        .tabCount {
          background: #e2e8f0;
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 12px;
          color: #475569;
        }

        .tabBtn.active .tabCount {
          background: #d1fae5;
          color: #27ae60;
        }

        /* Search & Filters */
        .searchFilters {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .searchBox {
          flex: 1;
          position: relative;
        }

        .searchBox input {
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          background: white;
          transition: all 0.3s;
        }

        .searchBox input:focus {
          outline: none;
          border-color: #27ae60;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }

        .searchIcon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .filterBox {
          position: relative;
        }

        .filterBox select {
          padding: 12px 40px 12px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          background: white;
          cursor: pointer;
        }

        .filterIcon {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }

        .refreshBtn {
          padding: 12px 20px;
          background: #f1f5f9;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
          transition: all 0.3s;
        }

        .refreshBtn:hover {
          background: #e2e8f0;
        }

        /* Compose Modal */
        .composeModal {
          background: white;
          border-radius: 24px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: 0 8px 30px rgba(0,0,0,0.08);
          border: 1px solid #e2e8f0;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .composeHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .composeHeader h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .closeCompose {
          background: none;
          border: none;
          font-size: 28px;
          cursor: pointer;
          color: #94a3b8;
          transition: all 0.3s;
        }

        .closeCompose:hover {
          color: #e74c3c;
        }

        .formGroup {
          margin-bottom: 20px;
        }

        .formGroup label {
          display: block;
          font-weight: 600;
          margin-bottom: 8px;
          color: #1e293b;
          font-size: 13px;
        }

        .formGroup input, .formGroup select, .formGroup textarea {
          width: 100%;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          transition: all 0.3s;
          font-family: inherit;
        }

        .formGroup input:focus, .formGroup select:focus, .formGroup textarea:focus {
          outline: none;
          border-color: #27ae60;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }

        .formGroup textarea {
          resize: vertical;
        }

        .formActions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
        }

        .cancelBtn {
          padding: 10px 24px;
          background: #e2e8f0;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 500;
          color: #475569;
        }

        .sendBtn {
          padding: 10px 28px;
          background: linear-gradient(135deg, #27ae60, #219653);
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        /* Messages List */
        .messagesList {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .messageItem {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
          background: white;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #e2e8f0;
          position: relative;
        }

        .messageItem:hover {
          transform: translateX(8px);
          border-color: #27ae60;
          box-shadow: 0 8px 25px rgba(39,174,96,0.15);
        }

        .messageItem.hovered {
          background: linear-gradient(135deg, #f8fafc, #ffffff);
        }

        .messageItem.clicked {
          transform: scale(0.98);
        }

        .messageItem.unread {
          background: linear-gradient(135deg, #f0fdf4, #ffffff);
          border-left: 4px solid #27ae60;
        }

        .messageAvatar {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          flex-shrink: 0;
          background: #f1f5f9;
          transition: all 0.3s;
        }

        .messageItem:hover .messageAvatar {
          transform: scale(1.05);
        }

        .messageDetails {
          flex: 1;
        }

        .messageHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .messageSender {
          font-weight: 700;
          color: #1e293b;
          font-size: 15px;
        }

        .messageDate {
          font-size: 12px;
          color: #94a3b8;
        }

        .messageSubject {
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 6px;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .newBadge {
          background: #27ae60;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 700;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }

        .messagePreview {
          font-size: 13px;
          color: #64748b;
          line-height: 1.5;
        }

        .messageFooter {
          margin-top: 8px;
        }

        .roleBadge {
          display: inline-block;
          padding: 3px 10px;
          background: #f1f5f9;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
          color: #475569;
        }

        .messageArrow {
          color: #cbd5e1;
          transition: all 0.3s;
          opacity: 0;
        }

        .messageItem:hover .messageArrow {
          opacity: 1;
          transform: translateX(5px);
          color: #27ae60;
        }

        .unreadDot {
          width: 10px;
          height: 10px;
          background: #27ae60;
          border-radius: 50%;
          position: absolute;
          right: 20px;
          top: 20px;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.2);
          animation: pulse 1.5s infinite;
        }

        /* Detail View */
        .detailView {
          max-width: 900px;
          margin: 0 auto;
        }

        .detailHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .backButton {
          background: none;
          border: none;
          color: #27ae60;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          padding: 8px 12px;
          border-radius: 10px;
          transition: all 0.3s;
        }

        .backButton:hover {
          background: #f0fdf4;
          transform: translateX(-4px);
        }

        .detailActions {
          display: flex;
          gap: 12px;
        }

        .replyButton, .deleteButton {
          padding: 10px 22px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s;
        }

        .replyButton { 
          background: linear-gradient(135deg, #27ae60, #219653); 
          color: white; 
        }

        .replyButton:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(39,174,96,0.3);
        }

        .deleteButton { 
          background: #ef4444; 
          color: white; 
        }

        .deleteButton:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(239,68,68,0.3);
        }

        .messageCard {
          background: white;
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          margin-bottom: 24px;
          animation: fadeIn 0.4s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .messageHeaderSection {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e2e8f0;
        }

        .senderInfo {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .senderAvatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
        }

        .senderDetails h3 {
          margin: 0 0 4px 0;
          font-size: 18px;
          color: #1e293b;
        }

        .senderDetails p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .statusBadgeContainer {
          margin-top: 6px;
        }

        .messageDate {
          font-size: 13px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
        }

        .status-badge.read { background: #e2e8f0; color: #475569; }
        .status-badge.unread { background: #e8f8f5; color: #27ae60; }

        .messageSubjectSection {
          margin-bottom: 24px;
        }

        .messageSubjectSection h2 {
          margin: 0;
          font-size: 22px;
          color: #1e293b;
        }

        .messageBody {
          margin-bottom: 24px;
          line-height: 1.7;
          color: #334155;
          font-size: 15px;
        }

        .messageMeta {
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
        }

        .messageMeta h4 {
          margin: 0 0 12px 0;
          font-size: 13px;
          color: #64748b;
        }

        .metaRow {
          font-size: 12px;
          color: #64748b;
          margin-bottom: 6px;
          display: flex;
          gap: 12px;
        }

        /* Reply Section */
        .replySection {
          background: white;
          border-radius: 24px;
          padding: 28px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          animation: fadeIn 0.4s ease;
        }

        .replySectionHeader {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .replySectionHeader .replyIcon {
          color: #27ae60;
          font-size: 20px;
        }

        .replySectionHeader h3 {
          margin: 0;
          font-size: 18px;
          color: #1e293b;
        }

        .replyTextarea {
          width: 100%;
          padding: 16px;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          transition: all 0.3s;
        }

        .replyTextarea:focus {
          outline: none;
          border-color: #27ae60;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }

        .replyActions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 20px;
        }

        .clearReply {
          padding: 10px 24px;
          background: #f1f5f9;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 500;
          color: #64748b;
          transition: all 0.3s;
        }

        .clearReply:hover {
          background: #e2e8f0;
        }

        .sendReply {
          padding: 10px 28px;
          background: linear-gradient(135deg, #27ae60, #219653);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.3s;
        }

        .sendReply:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(39,174,96,0.3);
        }

        .sendReply:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Reply Modal */
        .replyModalOverlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.2s ease;
        }

        .replyModal {
          background: white;
          border-radius: 28px;
          width: 90%;
          max-width: 550px;
          max-height: 85vh;
          overflow: auto;
          animation: slideUp 0.3s ease;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
        }

        @keyframes slideUp {
          from { 
            transform: translateY(30px); 
            opacity: 0; 
          }
          to { 
            transform: translateY(0); 
            opacity: 1; 
          }
        }

        .replyModalHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid #e2e8f0;
          background: linear-gradient(135deg, #f8fafc, #ffffff);
          border-radius: 28px 28px 0 0;
        }

        .replyModalHeader h3 {
          margin: 0;
          font-size: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #1e293b;
        }

        .closeReplyModal {
          background: none;
          border: none;
          font-size: 28px;
          cursor: pointer;
          color: #94a3b8;
          transition: all 0.3s;
        }

        .closeReplyModal:hover {
          color: #e74c3c;
          transform: scale(1.1);
        }

        .replyModalBody {
          padding: 24px;
        }

        .originalMessage {
          background: #f8fafc;
          padding: 20px;
          border-radius: 16px;
          margin-bottom: 24px;
          border-left: 4px solid #27ae60;
        }

        .originalMessageHeader, .originalMessageSubject {
          margin-bottom: 12px;
          font-size: 13px;
        }

        .originalMessageContent {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #e2e8f0;
        }

        .originalMessageContent p {
          margin: 8px 0 0 0;
          color: #475569;
          font-size: 13px;
          line-height: 1.6;
        }

        .replyInputArea label {
          display: block;
          font-weight: 600;
          margin-bottom: 12px;
          color: #1e293b;
          font-size: 14px;
        }

        .replyInputArea textarea {
          width: 100%;
          padding: 14px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          transition: all 0.3s;
        }

        .replyInputArea textarea:focus {
          outline: none;
          border-color: #27ae60;
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }

        .replyModalFooter {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 20px 24px;
          border-top: 1px solid #e2e8f0;
          background: #f8fafc;
          border-radius: 0 0 28px 28px;
        }

        .cancelReply {
          padding: 10px 24px;
          background: #e2e8f0;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 500;
          color: #475569;
          transition: all 0.3s;
        }

        .cancelReply:hover {
          background: #cbd5e1;
        }

        .sendReplyBtn {
          padding: 10px 28px;
          background: linear-gradient(135deg, #27ae60, #219653);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.3s;
        }

        .sendReplyBtn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(39,174,96,0.3);
        }

        .sendReplyBtn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .emptyState {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 24px;
        }

        .emptyIcon {
          font-size: 64px;
          margin-bottom: 16px;
        }

        .emptyState h4 {
          margin: 0 0 8px 0;
          color: #1e293b;
        }

        .emptyState p {
          color: #64748b;
          margin-bottom: 24px;
        }

        .composeEmptyBtn {
          padding: 12px 24px;
          background: linear-gradient(135deg, #27ae60, #219653);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.3s;
        }

        .composeEmptyBtn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(39,174,96,0.3);
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .messagesTab { padding: 16px; }
          .tabHeader { flex-direction: column; }
          .statsCards { width: 100%; justify-content: space-between; }
          .actionButtons { width: 100%; flex-direction: column; }
          .markReadBtn, .deleteReadBtn, .composeBtn { justify-content: center; }
          .tabsContainer { width: 100%; }
          .tabBtn { flex: 1; justify-content: center; font-size: 13px; padding: 10px; }
          .searchFilters { flex-direction: column; }
          .messageItem { padding: 16px; }
          .messageAvatar { width: 40px; height: 40px; font-size: 20px; }
          .detailHeader { flex-direction: column; align-items: flex-start; }
          .replyModal { width: 95%; }
          .messageCard { padding: 20px; }
          .replySection { padding: 20px; }
        }
      `}</style>
    </div>
  );
};

export default MessagesTab;