// eeep-frontend/src/pages/admin/components/SuperAdminTabs/SuggestionsTab.js
// FIXED - Consistent green theme styling

import React, { useState, useEffect } from 'react';
import { FaEye, FaCheckCircle, FaTimesCircle, FaClock, FaComment, FaSpinner, FaLightbulb, FaFilter, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const SuggestionsTab = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [responseData, setResponseData] = useState({
    response: '',
    decision: 'approved',
    feedback: ''
  });

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';

  useEffect(() => {
    fetchSuggestions();
    fetchStats();
  }, []);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/suggestions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSuggestions(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      toast.error('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/suggestions/stats`, {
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

  const handleRespond = async (suggestionId) => {
    if (!responseData.response.trim()) {
      toast.error('Please enter a response');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/suggestions/${suggestionId}/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(responseData)
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Suggestion ${responseData.decision === 'approved' ? 'approved' : 'rejected'}!`);
        setSelectedSuggestion(null);
        setResponseData({ response: '', decision: 'approved', feedback: '' });
        fetchSuggestions();
        fetchStats();
      } else {
        throw new Error(data.error?.message || 'Failed to respond');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge success"><FaCheckCircle /> Approved</span>;
      case 'rejected':
        return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'pending':
        return <span className="badge warning"><FaClock /> Pending</span>;
      default:
        return <span className="badge info">{status}</span>;
    }
  };

  const filteredSuggestions = suggestions.filter(suggestion => {
    const matchesSearch = searchTerm === '' ||
      suggestion.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      suggestion.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      suggestion.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || suggestion.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading && suggestions.length === 0) {
    return (
      <div className="loading-state">
        <FaSpinner className="spinner large" />
        <p>Loading suggestions...</p>
      </div>
    );
  }

  return (
    <div className="suggestions-tab">
      <div className="tab-header">
        <h2><FaLightbulb /> Suggestions from Sub Admins</h2>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid-small">
        <div className="stat-card-small" style={{ borderLeftColor: '#3498db' }}>
          <div className="stat-value">{stats.total || 0}</div>
          <div className="stat-label">Total Suggestions</div>
        </div>
        <div className="stat-card-small pending" style={{ borderLeftColor: '#f39c12' }}>
          <div className="stat-value">{stats.pending || 0}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card-small approved" style={{ borderLeftColor: greenColor }}>
          <div className="stat-value">{stats.approved || 0}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-card-small rejected" style={{ borderLeftColor: '#e74c3c' }}>
          <div className="stat-value">{stats.rejected || 0}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by title, message or submitter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <button className="btn-refresh" onClick={() => { fetchSuggestions(); fetchStats(); }}>
          🔄 Refresh
        </button>
      </div>

      {/* Suggestions List */}
      <div className="suggestions-list">
        {filteredSuggestions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <h4>No suggestions found</h4>
            <p>Sub Admins haven't submitted any suggestions matching your criteria.</p>
          </div>
        ) : (
          filteredSuggestions.map((suggestion) => (
            <div key={suggestion.id} className={`suggestion-card ${suggestion.status}`}>
              <div className="suggestion-header">
                <div className="suggestion-info">
                  <h3>{suggestion.title}</h3>
                  <div className="suggestion-meta">
                    <span className="from">👤 From: {suggestion.user_name}</span>
                    <span className="category">📂 {suggestion.category}</span>
                    <span className="date">📅 {new Date(suggestion.created_at).toLocaleString()}</span>
                  </div>
                </div>
                {getStatusBadge(suggestion.status)}
              </div>
              <div className="suggestion-body">
                <p>{suggestion.message}</p>
              </div>
              {suggestion.status === 'pending' ? (
                <div className="suggestion-actions">
                  <button
                    className="btn-respond"
                    onClick={() => setSelectedSuggestion(suggestion)}
                  >
                    <FaComment /> Respond & Decide
                  </button>
                </div>
              ) : (
                <div className="suggestion-response">
                  <div className="response-header">
                    <strong>Your Response:</strong>
                    <span className={`decision ${suggestion.decision}`}>
                      {suggestion.decision === 'approved' ? '✅ Approved' : '❌ Rejected'}
                    </span>
                  </div>
                  <p>{suggestion.response}</p>
                  {suggestion.feedback && (
                    <div className="feedback">📝 Feedback: {suggestion.feedback}</div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {selectedSuggestion && (
        <div className="modal-overlay" onClick={() => setSelectedSuggestion(null)}>
          <div className="modal-content response-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><FaComment /> Respond to Suggestion</h2>
              <button className="close-btn" onClick={() => setSelectedSuggestion(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="original-suggestion">
                <h4>Original Suggestion</h4>
                <p><strong>From:</strong> {selectedSuggestion.user_name}</p>
                <p><strong>Title:</strong> {selectedSuggestion.title}</p>
                <p><strong>Message:</strong> {selectedSuggestion.message}</p>
              </div>

              <div className="form-group">
                <label>Decision *</label>
                <div className="decision-buttons">
                  <button
                    type="button"
                    className={`decision-btn ${responseData.decision === 'approved' ? 'active approve' : ''}`}
                    onClick={() => setResponseData({ ...responseData, decision: 'approved' })}
                  >
                    <FaCheckCircle /> Approve
                  </button>
                  <button
                    type="button"
                    className={`decision-btn ${responseData.decision === 'rejected' ? 'active reject' : ''}`}
                    onClick={() => setResponseData({ ...responseData, decision: 'rejected' })}
                  >
                    <FaTimesCircle /> Reject
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Response Message *</label>
                <textarea
                  value={responseData.response}
                  onChange={(e) => setResponseData({ ...responseData, response: e.target.value })}
                  rows="4"
                  placeholder="Write your response to the sub admin..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Feedback (Optional)</label>
                <textarea
                  value={responseData.feedback}
                  onChange={(e) => setResponseData({ ...responseData, feedback: e.target.value })}
                  rows="2"
                  placeholder="Additional feedback or notes..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setSelectedSuggestion(null)}>Cancel</button>
              <button
                className={`btn-submit ${responseData.decision}`}
                onClick={() => handleRespond(selectedSuggestion.id)}
                disabled={loading}
              >
                {loading ? <FaSpinner className="spinner" /> : (responseData.decision === 'approved' ? <FaCheckCircle /> : <FaTimesCircle />)}
                {responseData.decision === 'approved' ? ' Approve & Send' : ' Reject & Send'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .suggestions-tab { padding: 20px; }
        .tab-header { margin-bottom: 25px; }
        .tab-header h2 { margin: 0; color: #2c3e50; display: flex; align-items: center; gap: 10px; }
        
        .stats-grid-small { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 25px; }
        .stat-card-small { background: white; border-radius: 12px; padding: 20px; text-align: center; border-left: 4px solid; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .stat-value { font-size: 32px; font-weight: bold; color: #2c3e50; }
        .stat-label { font-size: 14px; color: #7f8c8d; margin-top: 5px; }
        
        .filters-bar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; }
        .search-box input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .search-icon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filter-group select { padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .btn-refresh { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
        
        .suggestions-list { display: flex; flex-direction: column; gap: 20px; }
        .suggestion-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid; }
        .suggestion-card.pending { border-left-color: #f39c12; }
        .suggestion-card.approved { border-left-color: #27ae60; }
        .suggestion-card.rejected { border-left-color: #e74c3c; }
        .suggestion-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; flex-wrap: wrap; gap: 10px; }
        .suggestion-info h3 { margin: 0 0 8px 0; font-size: 18px; color: #2c3e50; }
        .suggestion-meta { display: flex; gap: 15px; flex-wrap: wrap; font-size: 12px; color: #7f8c8d; }
        .suggestion-body p { margin: 0; line-height: 1.5; color: #555; }
        .suggestion-actions { margin-top: 15px; }
        .btn-respond { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-respond:hover { background: #1e8449; }
        .suggestion-response { margin-top: 15px; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 3px solid #3498db; }
        .response-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 10px; }
        .decision { padding: 4px 10px; border-radius: 20px; font-size: 12px; }
        .decision.approved { background: #d4edda; color: #155724; }
        .decision.rejected { background: #f8d7da; color: #721c24; }
        .feedback { margin-top: 10px; padding-top: 10px; border-top: 1px solid #e0e0e0; font-size: 13px; color: #7f8c8d; }
        
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        
        .empty-state { text-align: center; padding: 60px; background: white; border-radius: 12px; }
        .empty-icon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
        .loading-state { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; }
        .spinner.large { font-size: 40px; color: #27ae60; margin-bottom: 15px; }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 12px; width: 90%; max-width: 600px; max-height: 90vh; overflow: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; border-bottom: 1px solid #e0e0e0; background: #f8f9fa; }
        .modal-header h2 { margin: 0; font-size: 1.3rem; display: flex; align-items: center; gap: 10px; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
        .modal-body { padding: 20px; }
        .modal-footer { padding: 15px 20px; border-top: 1px solid #e0e0e0; display: flex; justify-content: flex-end; gap: 10px; }
        .original-suggestion { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .original-suggestion h4 { margin: 0 0 10px 0; color: #2c3e50; }
        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; font-weight: 500; margin-bottom: 8px; color: #333; }
        .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; resize: vertical; font-family: inherit; }
        .decision-buttons { display: flex; gap: 10px; }
        .decision-btn { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.3s; }
        .decision-btn.active.approve { background: #27ae60; color: white; border-color: #27ae60; }
        .decision-btn.active.reject { background: #e74c3c; color: white; border-color: #e74c3c; }
        .btn-cancel { background: #6c757d; color: white; border: none; padding: 8px 20px; border-radius: 6px; cursor: pointer; }
        .btn-submit { border: none; padding: 8px 20px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; color: white; }
        .btn-submit.approved { background: #27ae60; }
        .btn-submit.rejected { background: #e74c3c; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default SuggestionsTab;