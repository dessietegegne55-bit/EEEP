// eeep-frontend/src/pages/admin/components/SuperAdminTabs/ContactMessagesTab.js
// Component for viewing contact messages from public - Supports both local and Vercel

import React, { useState, useEffect } from 'react';
import {
    FaEnvelope, FaUser, FaCalendar, FaEye, FaReply,
    FaTrash, FaSearch, FaFilter, FaCheckDouble, FaTimes,
    FaCheckCircle, FaExclamationCircle, FaPhone, FaMailBulk
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const ContactMessagesTab = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showRespondModal, setShowRespondModal] = useState(false);
    const [responseText, setResponseText] = useState('');
    const [sendingResponse, setSendingResponse] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        unread: 0,
        read: 0,
        responded: 0
    });

    // Fetch contact messages
    const fetchContactMessages = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/admin/contact-messages`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setMessages(data.data.messages || []);
                setStats(data.data.stats || { total: 0, unread: 0, read: 0, responded: 0 });
            } else {
                toast.error('Failed to load contact messages');
            }
        } catch (error) {
            console.error('Error fetching contact messages:', error);
            toast.error('Network error loading contact messages');
        } finally {
            setLoading(false);
        }
    };

    // Fetch stats
    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/admin/contact-messages/stats`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setStats(data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    useEffect(() => {
        fetchContactMessages();
    }, []);

    const handleMarkAsRead = async (messageId) => {
        try {
            const token = localStorage.getItem('token');
            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/admin/contact-messages/${messageId}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setMessages(prev => prev.map(msg =>
                    msg.id === messageId ? { ...msg, status: 'read' } : msg
                ));
                fetchStats();
                toast.success('Marked as read');
            }
        } catch (error) {
            console.error('Error marking as read:', error);
            toast.error('Failed to mark as read');
        }
    };

    const handleRespond = async () => {
        if (!selectedMessage || !responseText.trim()) {
            toast.error('Please enter a response');
            return;
        }

        setSendingResponse(true);
        try {
            const token = localStorage.getItem('token');
            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/admin/contact-messages/${selectedMessage.id}/respond`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ response: responseText })
            });
            const data = await response.json();

            if (data.success) {
                setMessages(prev => prev.map(msg =>
                    msg.id === selectedMessage.id ? {
                        ...msg,
                        status: 'responded',
                        response: responseText,
                        respondedBy: data.data.respondedBy,
                        respondedAt: new Date().toISOString()
                    } : msg
                ));
                setShowRespondModal(false);
                setResponseText('');
                fetchStats();
                toast.success('Response sent successfully');
            } else {
                toast.error(data.error || 'Failed to send response');
            }
        } catch (error) {
            console.error('Error responding:', error);
            toast.error('Failed to send response');
        } finally {
            setSendingResponse(false);
        }
    };

    const handleDelete = async (messageId) => {
        if (!window.confirm('Are you sure you want to delete this contact message?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/admin/contact-messages/${messageId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setMessages(prev => prev.filter(msg => msg.id !== messageId));
                if (selectedMessage?.id === messageId) {
                    setSelectedMessage(null);
                }
                fetchStats();
                toast.success('Message deleted');
            }
        } catch (error) {
            console.error('Error deleting:', error);
            toast.error('Failed to delete message');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            const unreadMessages = messages.filter(msg => msg.status === 'unread');
            for (const msg of unreadMessages) {
                await handleMarkAsRead(msg.id);
            }
            toast.success(`Marked ${unreadMessages.length} messages as read`);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const filteredMessages = messages.filter(msg => {
        const matchesSearch = searchTerm === '' ||
            msg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.message?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' || msg.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const getStatusIcon = (status) => {
        switch (status) {
            case 'unread': return <FaExclamationCircle style={{ color: '#e74c3c' }} />;
            case 'read': return <FaEye style={{ color: '#3498db' }} />;
            case 'responded': return <FaCheckCircle style={{ color: '#27ae60' }} />;
            default: return <FaEnvelope />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'unread': return '#e74c3c';
            case 'read': return '#3498db';
            case 'responded': return '#27ae60';
            default: return '#7f8c8d';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="contact-messages-tab">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading contact messages...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="contact-messages-tab">
            <div className="tab-header">
                <h2><FaMailBulk /> Contact Messages from Public</h2>
                <div className="header-stats">
                    <div className="stat-card total">
                        <span className="stat-number">{stats.total}</span>
                        <span className="stat-label">Total</span>
                    </div>
                    <div className="stat-card unread">
                        <span className="stat-number">{stats.unread}</span>
                        <span className="stat-label">Unread</span>
                    </div>
                    <div className="stat-card read">
                        <span className="stat-number">{stats.read}</span>
                        <span className="stat-label">Read</span>
                    </div>
                    <div className="stat-card responded">
                        <span className="stat-number">{stats.responded}</span>
                        <span className="stat-label">Responded</span>
                    </div>
                    <button className="btn-mark-all-read" onClick={handleMarkAllRead}>
                        <FaCheckDouble /> Mark All Read
                    </button>
                    <button className="btn-refresh" onClick={fetchContactMessages}>
                        Refresh
                    </button>
                </div>
            </div>

            <div className="filters-section">
                <div className="search-box">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search by name, email, subject or message..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="filter-buttons">
                    <button
                        className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All ({stats.total})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'unread' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('unread')}
                    >
                        <FaExclamationCircle /> Unread ({stats.unread})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'read' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('read')}
                    >
                        <FaEye /> Read ({stats.read})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'responded' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('responded')}
                    >
                        <FaCheckCircle /> Responded ({stats.responded})
                    </button>
                </div>
            </div>

            <div className="messages-container">
                <div className="messages-list">
                    {filteredMessages.length === 0 ? (
                        <div className="empty-state">
                            <FaEnvelope className="empty-icon" />
                            <h4>No contact messages found</h4>
                            <p>When people contact you via the public contact form, messages will appear here.</p>
                        </div>
                    ) : (
                        filteredMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`message-item ${msg.status === 'unread' ? 'unread' : ''} ${selectedMessage?.id === msg.id ? 'selected' : ''}`}
                                onClick={() => {
                                    setSelectedMessage(msg);
                                    if (msg.status === 'unread') {
                                        handleMarkAsRead(msg.id);
                                    }
                                }}
                            >
                                <div className="message-status" style={{ background: getStatusColor(msg.status) }}>
                                    {getStatusIcon(msg.status)}
                                </div>
                                <div className="message-content">
                                    <div className="message-header">
                                        <span className="message-subject">{msg.subject}</span>
                                        <span className="message-date">{formatDate(msg.createdAt)}</span>
                                    </div>
                                    <div className="message-sender">
                                        <FaUser /> {msg.name} • <FaEnvelope /> {msg.email}
                                    </div>
                                    <p className="message-preview">{msg.message.substring(0, 100)}...</p>
                                </div>
                                <div className="message-actions">
                                    {msg.status === 'unread' && (
                                        <button
                                            className="btn-mark-read"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleMarkAsRead(msg.id);
                                            }}
                                            title="Mark as read"
                                        >
                                            <FaEye />
                                        </button>
                                    )}
                                    {msg.status !== 'responded' && (
                                        <button
                                            className="btn-respond"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedMessage(msg);
                                                setShowRespondModal(true);
                                            }}
                                            title="Respond"
                                        >
                                            <FaReply />
                                        </button>
                                    )}
                                    <button
                                        className="btn-delete"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(msg.id);
                                        }}
                                        title="Delete"
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="message-detail">
                    {selectedMessage ? (
                        <>
                            <div className="detail-header">
                                <h3>{selectedMessage.subject}</h3>
                                <div className="detail-meta">
                                    <div className="sender-info">
                                        <div><FaUser /> <strong>{selectedMessage.name}</strong></div>
                                        <div><FaEnvelope /> {selectedMessage.email}</div>
                                        <div><FaCalendar /> {formatDate(selectedMessage.createdAt)}</div>
                                    </div>
                                    <div className="message-status-badge" style={{ background: getStatusColor(selectedMessage.status) }}>
                                        {getStatusIcon(selectedMessage.status)} {selectedMessage.status.toUpperCase()}
                                    </div>
                                </div>
                            </div>

                            <div className="detail-body">
                                <h4>Message:</h4>
                                <p className="message-text">{selectedMessage.message}</p>

                                {selectedMessage.response && (
                                    <>
                                        <h4>Your Response:</h4>
                                        <div className="response-box">
                                            <p>{selectedMessage.response}</p>
                                            <div className="response-meta">
                                                <small>Responded on: {formatDate(selectedMessage.respondedAt)}</small>
                                                {selectedMessage.responder_name && (
                                                    <small>By: {selectedMessage.responder_name}</small>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="detail-actions">
                                {selectedMessage.status !== 'responded' && (
                                    <button
                                        className="btn-respond-main"
                                        onClick={() => setShowRespondModal(true)}
                                    >
                                        <FaReply /> Respond to {selectedMessage.name}
                                    </button>
                                )}
                                <button
                                    className="btn-delete-main"
                                    onClick={() => handleDelete(selectedMessage.id)}
                                >
                                    <FaTrash /> Delete Message
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="no-selection">
                            <FaEnvelope className="no-selection-icon" />
                            <p>Select a message to view details</p>
                        </div>
                    )}
                </div>
            </div>

            {showRespondModal && selectedMessage && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Respond to {selectedMessage.name}</h3>
                            <button className="modal-close" onClick={() => setShowRespondModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="original-message">
                                <strong>Original Message:</strong>
                                <p>{selectedMessage.message}</p>
                            </div>
                            <div className="form-group">
                                <label>Your Response:</label>
                                <textarea
                                    rows="6"
                                    value={responseText}
                                    onChange={(e) => setResponseText(e.target.value)}
                                    placeholder="Type your response here..."
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={() => setShowRespondModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn-send"
                                onClick={handleRespond}
                                disabled={sendingResponse || !responseText.trim()}
                            >
                                {sendingResponse ? 'Sending...' : 'Send Response'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        .contact-messages-tab { padding: 20px; }
        .tab-header { margin-bottom: 20px; }
        .tab-header h2 { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
        .header-stats { display: flex; gap: 15px; flex-wrap: wrap; align-items: center; }
        .stat-card { padding: 10px 20px; border-radius: 8px; text-align: center; min-width: 80px; }
        .stat-card.total { background: #e3f2fd; color: #1976d2; }
        .stat-card.unread { background: #ffebee; color: #c62828; }
        .stat-card.read { background: #e8f5e9; color: #2e7d32; }
        .stat-card.responded { background: #f3e5f5; color: #7b1fa2; }
        .stat-number { display: block; font-size: 24px; font-weight: bold; }
        .stat-label { font-size: 12px; }
        .btn-mark-all-read, .btn-refresh { background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-refresh { background: #27ae60; }
        
        .filters-section { margin-bottom: 20px; display: flex; gap: 15px; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; }
        .search-box input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 6px; }
        .search-icon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filter-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
        .filter-btn { padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 20px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .filter-btn.active { background: #27ae60; color: white; border-color: #27ae60; }
        
        .messages-container { display: grid; grid-template-columns: 1fr 1.5fr; gap: 20px; min-height: 500px; }
        .messages-list { background: white; border-radius: 12px; overflow-y: auto; max-height: 600px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .message-item { display: flex; gap: 15px; padding: 15px; border-bottom: 1px solid #f0f0f0; cursor: pointer; transition: all 0.3s; }
        .message-item:hover { background: #f8f9fa; }
        .message-item.unread { background: #e8f8f5; }
        .message-item.selected { background: #e3f2fd; }
        .message-status { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; }
        .message-content { flex: 1; }
        .message-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; flex-wrap: wrap; gap: 8px; }
        .message-subject { font-weight: 600; color: #2c3e50; }
        .message-date { font-size: 11px; color: #999; }
        .message-sender { font-size: 12px; color: #666; margin-bottom: 8px; display: flex; align-items: center; gap: 10px; }
        .message-preview { margin: 0; font-size: 13px; color: #666; line-height: 1.4; }
        .message-actions { display: flex; gap: 5px; }
        .message-actions button { background: none; border: none; cursor: pointer; padding: 5px; border-radius: 4px; }
        .btn-mark-read { color: #3498db; }
        .btn-respond { color: #27ae60; }
        .btn-delete { color: #e74c3c; }
        
        .message-detail { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .detail-header { border-bottom: 1px solid #f0f0f0; padding-bottom: 15px; margin-bottom: 15px; }
        .detail-header h3 { margin: 0 0 10px 0; }
        .detail-meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; }
        .sender-info { font-size: 13px; color: #666; }
        .sender-info div { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; }
        .message-status-badge { padding: 5px 15px; border-radius: 20px; color: white; font-size: 12px; display: inline-flex; align-items: center; gap: 8px; }
        .detail-body h4 { margin: 15px 0 8px 0; color: #2c3e50; }
        .message-text { background: #f8f9fa; padding: 15px; border-radius: 8px; line-height: 1.6; }
        .response-box { background: #e8f8f5; padding: 15px; border-radius: 8px; border-left: 4px solid #27ae60; }
        .response-meta { display: flex; justify-content: space-between; margin-top: 10px; font-size: 11px; color: #666; }
        .detail-actions { border-top: 1px solid #f0f0f0; padding-top: 15px; display: flex; gap: 10px; }
        .btn-respond-main { background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-delete-main { background: #e74c3c; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        
        .no-selection { text-align: center; padding: 60px; color: #999; }
        .no-selection-icon { font-size: 60px; margin-bottom: 15px; color: #ddd; }
        .empty-state { text-align: center; padding: 60px; }
        .empty-icon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 12px; width: 90%; max-width: 700px; max-height: 90vh; overflow: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #f0f0f0; }
        .modal-close { background: none; border: none; font-size: 20px; cursor: pointer; color: #999; }
        .modal-body { padding: 20px; }
        .original-message { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .form-group label { display: block; font-weight: 500; margin-bottom: 8px; }
        .form-group textarea { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; resize: vertical; }
        .modal-footer { padding: 20px; border-top: 1px solid #f0f0f0; display: flex; justify-content: flex-end; gap: 10px; }
        .btn-cancel { background: #6c757d; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; }
        .btn-send { background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; }
        .btn-send:disabled { opacity: 0.5; cursor: not-allowed; }
        
        .loading-state { text-align: center; padding: 60px; }
        .spinner { width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid #27ae60; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 15px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        
        @media (max-width: 768px) { 
          .messages-container { grid-template-columns: 1fr; }
          .header-stats { flex-direction: column; align-items: stretch; }
          .stat-card { width: 100%; }
        }
      `}</style>
        </div>
    );
};

export default ContactMessagesTab;