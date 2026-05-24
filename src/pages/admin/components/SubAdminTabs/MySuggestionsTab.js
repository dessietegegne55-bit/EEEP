// eeep-frontend/src/pages/admin/components/SubAdminTabs/MySuggestionsTab.js
// FIXED - Uses correct API endpoint

import React, { useState, useEffect } from 'react';
import { FaLightbulb, FaCheckCircle, FaTimesCircle, FaClock, FaPlus, FaSearch, FaFilter, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import SubmitSuggestionModal from './SubmitSuggestionModal';
import { API_URL } from '../../../../config/api.config';

const MySuggestionsTab = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchSuggestions();
  }, []);

  // FIXED: Use /api/admin/suggestions instead of /api/admin/my-suggestions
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
      } else {
        toast.error(data.error || 'Failed to load suggestions');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      toast.error('Failed to load suggestions');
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
        return <span className="badge warning"><FaClock /> Pending Review</span>;
      default:
        return <span className="badge info">{status}</span>;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'feature': return '✨';
      case 'improvement': return '⚡';
      case 'bug': return '🐛';
      case 'security': return '🔒';
      default: return '💡';
    }
  };

  const filteredSuggestions = suggestions.filter(suggestion => {
    const matchesSearch = searchTerm === '' ||
      suggestion.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      suggestion.message?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || suggestion.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: suggestions.length,
    pending: suggestions.filter(s => s.status === 'pending').length,
    approved: suggestions.filter(s => s.status === 'approved').length,
    rejected: suggestions.filter(s => s.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="loadingContainer">
        <FaSpinner className="spinner" />
        <p>Loading your suggestions...</p>
      </div>
    );
  }

  return (
    <div className="mySuggestionsTab">
      <div className="tabHeader">
        <h2><FaLightbulb /> My Suggestions to Super Admin</h2>
        <div className="statsSummary">
          <span className="stat total">📊 Total: {stats.total}</span>
          <span className="stat pending">⏳ Pending: {stats.pending}</span>
          <span className="stat approved">✅ Approved: {stats.approved}</span>
          <span className="stat rejected">❌ Rejected: {stats.rejected}</span>
          <button className="btnPrimary" onClick={() => setShowModal(true)}>
            <FaPlus /> New Suggestion
          </button>
        </div>
      </div>

      <div className="filtersBar">
        <div className="searchBox">
          <FaSearch className="searchIcon" />
          <input
            type="text"
            placeholder="Search suggestions by title or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filterGroup">
          <FaFilter className="filterIcon" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">⏳ Pending</option>
            <option value="approved">✅ Approved</option>
            <option value="rejected">❌ Rejected</option>
          </select>
        </div>
        <button className="btnRefresh" onClick={fetchSuggestions}>🔄 Refresh</button>
      </div>

      {filteredSuggestions.length === 0 ? (
        <div className="emptyState">
          <FaLightbulb className="emptyIcon" />
          <h4>No suggestions submitted yet</h4>
          <p>Have an idea? Submit your first suggestion to the Super Admin.</p>
          <button className="btnPrimary" onClick={() => setShowModal(true)}>
            <FaPlus /> Submit Suggestion
          </button>
        </div>
      ) : (
        <div className="suggestionsList">
          {filteredSuggestions.map((suggestion) => (
            <div key={suggestion.id} className={`suggestionCard ${suggestion.status}`}>
              <div className="suggestionHeader">
                <div className="suggestionTitle">
                  <span className="categoryIcon">{getCategoryIcon(suggestion.category)}</span>
                  <h3>{suggestion.title}</h3>
                  <span className="categoryBadge">{suggestion.category || 'general'}</span>
                </div>
                {getStatusBadge(suggestion.status)}
              </div>
              <div className="suggestionBody">
                <p>{suggestion.message}</p>
                <div className="suggestionMeta">
                  <span>Submitted: {new Date(suggestion.createdAt).toLocaleString()}</span>
                </div>
              </div>
              {suggestion.response && (
                <div className="suggestionResponse">
                  <div className="responseHeader">
                    <strong>📝 Super Admin Response:</strong>
                    <span className={`decisionBadge ${suggestion.decision}`}>
                      {suggestion.decision === 'approved' ? '✅ Approved' : '❌ Rejected'}
                    </span>
                  </div>
                  <p>{suggestion.response}</p>
                  {suggestion.feedback && (
                    <div className="feedback">
                      <strong>Feedback:</strong> {suggestion.feedback}
                    </div>
                  )}
                  <div className="responseMeta">
                    Responded: {new Date(suggestion.respondedAt).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <SubmitSuggestionModal
          onClose={() => setShowModal(false)}
          onRefresh={fetchSuggestions}
        />
      )}

      <style>{`
        .mySuggestionsTab { padding: 20px; }
        .tabHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px; }
        .statsSummary { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .stat { padding: 5px 12px; border-radius: 20px; font-size: 13px; }
        .stat.total { background: #e3f2fd; color: #1976d2; }
        .stat.pending { background: #fff3e0; color: #f57c00; }
        .stat.approved { background: #e8f5e9; color: #388e3c; }
        .stat.rejected { background: #ffebee; color: #d32f2f; }
        .btnPrimary { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btnPrimary:hover { background: #1e8449; }
        .btnRefresh { background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
        .btnRefresh:hover { background: #2980b9; }
        .filtersBar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; }
        .searchBox { flex: 1; position: relative; }
        .searchBox input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
        .searchIcon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filterGroup { display: flex; gap: 10px; align-items: center; }
        .filterGroup select { padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; }
        .suggestionsList { display: flex; flex-direction: column; gap: 20px; }
        .suggestionCard { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid; transition: transform 0.2s; }
        .suggestionCard:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .suggestionCard.pending { border-left-color: #f39c12; }
        .suggestionCard.approved { border-left-color: #27ae60; }
        .suggestionCard.rejected { border-left-color: #e74c3c; }
        .suggestionHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px; }
        .suggestionTitle { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .suggestionTitle h3 { margin: 0; font-size: 18px; color: #2c3e50; }
        .categoryIcon { font-size: 20px; }
        .categoryBadge { padding: 2px 8px; background: #f0f0f0; border-radius: 12px; font-size: 11px; color: #666; text-transform: capitalize; }
        .suggestionBody p { margin: 0 0 10px 0; line-height: 1.5; color: #555; }
        .suggestionMeta { font-size: 12px; color: #999; }
        .suggestionResponse { margin-top: 15px; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 3px solid #3498db; }
        .responseHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 10px; }
        .decisionBadge { padding: 2px 8px; border-radius: 12px; font-size: 11px; }
        .decisionBadge.approved { background: #d4edda; color: #155724; }
        .decisionBadge.rejected { background: #f8d7da; color: #721c24; }
        .feedback { margin-top: 10px; padding-top: 10px; border-top: 1px solid #e0e0e0; font-size: 13px; color: #7f8c8d; }
        .responseMeta { margin-top: 10px; font-size: 11px; color: #999; }
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        .emptyState { text-align: center; padding: 60px; background: white; border-radius: 12px; }
        .emptyIcon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
        .loadingContainer { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; font-size: 40px; color: #27ae60; margin: 0 auto 20px; display: block; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default MySuggestionsTab;