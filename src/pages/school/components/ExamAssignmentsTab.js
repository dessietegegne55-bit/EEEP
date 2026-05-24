// eeep-frontend/src/pages/school/components/ExamAssignmentsTab.js
// COMPLETE FIXED - Safe null checks everywhere

import React, { useState, useEffect } from 'react';
import {
  FaEye, FaCheckCircle, FaTimesCircle, FaClock, FaDownload,
  FaFilter, FaSearch, FaSpinner, FaFileAlt,
  FaTrash, FaUpload, FaUserTie,
  FaCalendarAlt, FaTimes, FaPaperPlane,
  FaList, FaBook
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ExamAssignmentsTab = ({ assignments = [], onRefresh, schoolData }) => {
  const [activeTab, setActiveTab] = useState('send');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [localAssignments, setLocalAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    subjectId: '',
    teacherIds: [],
    sendToAll: false,
    year: new Date().getFullYear(),
    description: '',
    instructions: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');

  // SAFELY set assignments - filter out any null/undefined
  useEffect(() => {
    if (assignments && Array.isArray(assignments)) {
      const validAssignments = assignments.filter(item => item && typeof item === 'object');
      setLocalAssignments(validAssignments);
    } else {
      setLocalAssignments([]);
    }
  }, [assignments]);

  useEffect(() => {
    fetchSubjects();
    fetchTeachers();
  }, []);

  useEffect(() => {
    if (formData.subjectId && teachers.length > 0 && subjects.length > 0) {
      const selectedSubject = subjects.find(s => s && s.id === parseInt(formData.subjectId));
      const subjectName = selectedSubject?.name || '';

      const filtered = teachers.filter(t => t && t.specialization === subjectName);
      setFilteredTeachers(filtered);
    } else {
      setFilteredTeachers([]);
    }
  }, [formData.subjectId, teachers, subjects]);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/subjects`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && data.data && Array.isArray(data.data)) {
        setSubjects(data.data);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/teachers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && data.data && Array.isArray(data.data)) {
        setTeachers(data.data);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusValue = status || 'pending';
    switch (statusValue) {
      case 'completed':
      case 'approved':
      case 'sent':
        return <span className="badge success"><FaCheckCircle /> Sent</span>;
      case 'pending':
        return <span className="badge pending"><FaClock /> Pending</span>;
      case 'rejected':
        return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'viewed':
        return <span className="badge info"><FaEye /> Viewed</span>;
      default:
        return <span className="badge info">{statusValue}</span>;
    }
  };

  const handleViewFile = (fileUrl) => {
    if (fileUrl) {
      window.open(`${API_URL.replace('/api', '')}/${fileUrl}`, '_blank');
    } else {
      toast.error('No file available');
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    if (onRefresh) await onRefresh();
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam assignment?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/exam-assignments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Exam assignment deleted');
        if (onRefresh) await onRefresh();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      if (!validTypes.includes(ext)) {
        toast.error('Please upload PDF, DOC, DOCX, PPT, or PPTX file');
        e.target.value = '';
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
      setFileName(file.name);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFileName('');
    const input = document.getElementById('exam-file-input');
    if (input) input.value = '';
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSendToAllChange = (e) => {
    const sendToAll = e.target.checked;
    setFormData(prev => ({
      ...prev,
      sendToAll,
      teacherIds: sendToAll && filteredTeachers.length > 0 ? filteredTeachers.map(t => t.id).filter(id => id) : []
    }));
  };

  const handleTeacherCheckbox = (teacherId) => {
    const currentIds = formData.teacherIds || [];
    let newIds;
    if (currentIds.includes(teacherId)) {
      newIds = currentIds.filter(id => id !== teacherId);
    } else {
      newIds = [...currentIds, teacherId];
    }
    setFormData(prev => ({ ...prev, teacherIds: newIds }));
  };

  const handleSendExam = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.title.trim()) {
      toast.error('Please enter exam title');
      return;
    }
    if (!formData.subjectId) {
      toast.error('Please select a subject');
      return;
    }
    if (!formData.sendToAll && (!formData.teacherIds || formData.teacherIds.length === 0)) {
      toast.error('Please select at least one teacher');
      return;
    }
    if (!selectedFile) {
      toast.error('Please select an exam file');
      return;
    }

    setUploading(true);

    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('subjectId', formData.subjectId);
    submitData.append('year', formData.year);
    submitData.append('description', formData.description || '');
    submitData.append('instructions', formData.instructions || '');
    submitData.append('file', selectedFile);

    const teacherIdsToSend = formData.sendToAll
      ? filteredTeachers.map(t => t.id).filter(id => id)
      : (formData.teacherIds || []);
    submitData.append('sendToAll', formData.sendToAll ? 'true' : 'false');
    submitData.append('teacherIds', JSON.stringify(teacherIdsToSend));

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/school/upload-exam-file`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: submitData
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Exam file sent to teacher successfully!');
        setFormData({
          title: '',
          subjectId: '',
          teacherIds: [],
          sendToAll: false,
          year: new Date().getFullYear(),
          description: '',
          instructions: ''
        });
        setSelectedFile(null);
        setFileName('');
        const input = document.getElementById('exam-file-input');
        if (input) input.value = '';
        if (onRefresh) await onRefresh();
      } else {
        toast.error(data.error?.message || 'Failed to send exam');
      }
    } catch (error) {
      toast.error('Error sending exam: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // SAFE FILTERING - with multiple null checks
  const getFilteredAssignments = () => {
    // First, ensure localAssignments is an array
    if (!localAssignments || !Array.isArray(localAssignments)) {
      return [];
    }

    // Filter out any invalid items first
    const validItems = localAssignments.filter(item => item && typeof item === 'object');

    if (searchTerm === '' && filterStatus === 'all') {
      return validItems;
    }

    return validItems.filter(item => {
      // Safely get values with defaults
      const title = item.title ? String(item.title).toLowerCase() : '';
      const subjectName = (item.subjectName || item.subject || '').toString().toLowerCase();
      const teacherName = (item.teacherName || item.teacher || '').toString().toLowerCase();
      const status = item.status ? String(item.status).toLowerCase() : '';

      const matchesSearch = searchTerm === '' ||
        title.includes(searchTerm.toLowerCase()) ||
        subjectName.includes(searchTerm.toLowerCase()) ||
        teacherName.includes(searchTerm.toLowerCase());

      const matchesStatus = filterStatus === 'all' || status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  };

  const filteredAssignments = getFilteredAssignments();

  const validLocalAssignments = localAssignments && Array.isArray(localAssignments)
    ? localAssignments.filter(item => item && typeof item === 'object')
    : [];

  const stats = {
    total: validLocalAssignments.length,
    sent: validLocalAssignments.filter(a => a && (a.status === 'sent' || a.status === 'approved' || a.status === 'completed')).length,
    pending: validLocalAssignments.filter(a => a && a.status === 'pending').length,
    viewed: validLocalAssignments.filter(a => a && a.status === 'viewed').length,
    rejected: validLocalAssignments.filter(a => a && a.status === 'rejected').length
  };

  return (
    <div className="exam-assignments-tab">
      <div className="tabs-header">
        <button
          className={`tab-btn ${activeTab === 'send' ? 'active' : ''}`}
          onClick={() => setActiveTab('send')}
        >
          <FaPaperPlane /> Send Exam
        </button>
        <button
          className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <FaList /> Uploaded Exams ({stats.total})
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'send' ? (
          <div className="send-exam-container">
            <div className="form-header">
              <h2><FaPaperPlane /> Send Exam File to Teacher</h2>
              <p>Upload an exam file and assign it to a subject teacher</p>
            </div>

            <form onSubmit={handleSendExam} className="send-exam-form">
              <div className="form-group">
                <label>Exam Title <span className="required">*</span></label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="e.g., Grade 12 Biology Model Exam 2024"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Subject <span className="required">*</span></label>
                  <select
                    name="subjectId"
                    value={formData.subjectId}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">-- Select Subject --</option>
                    {subjects.filter(s => s && s.id).map(subject => (
                      <option key={subject.id} value={subject.id}>{subject.name || 'Unknown'}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Teacher(s) <span className="required">*</span></label>

                  {filteredTeachers.length > 0 && (
                    <div className="send-to-all-toggle">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.sendToAll}
                          onChange={handleSendToAllChange}
                        />
                        <span>📤 Send to ALL {filteredTeachers.length} teachers of this subject</span>
                      </label>
                    </div>
                  )}

                  {filteredTeachers.length > 0 && !formData.sendToAll && (
                    <div className="teacher-multi-select">
                      <p className="select-hint">Select one or more teachers:</p>
                      <div className="teacher-checkboxes">
                        {filteredTeachers.filter(t => t && t.id).map(teacher => (
                          <label key={teacher.id} className="teacher-checkbox">
                            <input
                              type="checkbox"
                              checked={(formData.teacherIds || []).includes(teacher.id)}
                              onChange={() => handleTeacherCheckbox(teacher.id)}
                            />
                            <span>
                              {teacher.user?.name || teacher.name || 'Unknown Teacher'}
                              {teacher.user?.fatherName ? ` (${teacher.user.fatherName})` : ''}
                            </span>
                          </label>
                        ))}
                      </div>
                      {(formData.teacherIds || []).length > 0 && (
                        <div className="selected-count">
                          Selected: {(formData.teacherIds || []).length} teacher(s)
                        </div>
                      )}
                    </div>
                  )}

                  {!formData.subjectId && (
                    <small className="hint-text">Please select a subject first to see available teachers</small>
                  )}
                  {formData.subjectId && filteredTeachers.length === 0 && (
                    <small className="hint-text error">No teachers available for this subject</small>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Year <span className="required">*</span></label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleFormChange}
                  min="2020"
                  max="2030"
                  required
                />
              </div>

              <div className="form-group">
                <label>Exam File <span className="required">*</span> (PDF, DOCX, PPT)</label>
                <div className={`file-upload-area ${selectedFile ? 'has-file' : ''}`}>
                  <input
                    type="file"
                    id="exam-file-input"
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                  {!selectedFile ? (
                    <div className="upload-placeholder" onClick={() => document.getElementById('exam-file-input')?.click()}>
                      <FaUpload className="upload-icon" />
                      <p>Click to upload exam file</p>
                      <small>PDF, DOCX, DOC, PPT, PPTX (Max 50MB)</small>
                    </div>
                  ) : (
                    <div className="file-preview">
                      <div className="file-info">
                        <FaFileAlt className="file-icon" />
                        <div className="file-details">
                          <span className="file-name">{fileName}</span>
                          <span className="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      </div>
                      <div className="file-actions">
                        <button type="button" className="remove-file-btn" onClick={removeFile}>
                          <FaTimes /> Remove
                        </button>
                        <button type="button" className="change-file-btn" onClick={() => document.getElementById('exam-file-input')?.click()}>
                          <FaUpload /> Change
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Brief description of the exam..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Instructions for Teacher (Optional)</label>
                <textarea
                  name="instructions"
                  value={formData.instructions}
                  onChange={handleFormChange}
                  placeholder="e.g., Please review this exam and create questions for students..."
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={uploading}>
                  {uploading ? <><FaSpinner className="spinning" /> Sending...</> : <><FaPaperPlane /> Send to Teacher</>}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="info-box">
              <div className="info-stats">
                <div className="stat-item total">📊 Total: {stats.total}</div>
                <div className="stat-item sent">✅ Sent: {stats.sent}</div>
                <div className="stat-item pending">⏳ Pending: {stats.pending}</div>
                <div className="stat-item viewed">👁️ Viewed: {stats.viewed}</div>
                <div className="stat-item rejected">❌ Rejected: {stats.rejected}</div>
                <button className="refresh-btn" onClick={handleRefresh} disabled={loading}>
                  {loading ? <FaSpinner className="spinning" /> : '🔄'} Refresh
                </button>
              </div>
            </div>

            <div className="filters-section">
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by exam title, subject or teacher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button className="clear-search" onClick={() => setSearchTerm('')}>
                    <FaTimes />
                  </button>
                )}
              </div>

              <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
                <FaFilter /> Filters {showFilters ? '▲' : '▼'}
              </button>

              {showFilters && (
                <div className="filter-group">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option value="all">All Status</option>
                    <option value="sent">Sent to Teacher</option>
                    <option value="pending">Pending</option>
                    <option value="viewed">Viewed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button className="clear-filters" onClick={() => {
                    setFilterStatus('all');
                    setSearchTerm('');
                  }}>
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="loading-state"><FaSpinner className="spinner" /> Loading...</div>
            ) : filteredAssignments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📚</div>
                <h4>No Exam Files Sent Yet</h4>
                <p>Click "Send Exam" to send exam files to teachers.</p>
              </div>
            ) : (
              <div className="exams-grid">
                {filteredAssignments.map(assignment => (
                  <div key={assignment.id || Math.random()} className="exam-card">
                    <div className="exam-header">
                      <div className="exam-icon">
                        <FaFileAlt />
                      </div>
                      <div className="exam-info">
                        <h3>{assignment.title || 'Untitled Exam'}</h3>
                        <div className="exam-meta">
                          <span><FaBook /> {assignment.subjectName || assignment.subject || 'No Subject'}</span>
                          <span><FaUserTie /> {assignment.teacherName || assignment.teacher || 'No Teacher'}</span>
                        </div>
                      </div>
                      {getStatusBadge(assignment.status)}
                    </div>

                    <div className="exam-details">
                      <div className="detail-row">
                        <span className="detail-label"><FaCalendarAlt /> Year:</span>
                        <span>{assignment.year || new Date().getFullYear()}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label"><FaClock /> Sent:</span>
                        <span>{assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}</span>
                      </div>
                      {assignment.description && (
                        <div className="detail-row description">
                          <span className="detail-label">Description:</span>
                          <p>{assignment.description}</p>
                        </div>
                      )}
                    </div>

                    <div className="exam-actions">
                      <button className="action-btn view" onClick={() => handleViewFile(assignment.fileUrl)}>
                        <FaEye /> View
                      </button>
                      <button className="action-btn download" onClick={() => assignment.fileUrl && window.open(`${API_URL.replace('/api', '')}/${assignment.fileUrl}`, '_blank')}>
                        <FaDownload /> Download
                      </button>
                      <button className="action-btn delete" onClick={() => handleDelete(assignment.id)}>
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .exam-assignments-tab {
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
          background: #f8fafc;
          min-height: 100vh;
        }

        .tabs-header {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          border-bottom: 2px solid #e2e8f0;
        }

        .tab-btn {
          padding: 12px 28px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #64748b;
          font-size: 15px;
          font-weight: 600;
          border-bottom: 3px solid transparent;
          transition: all 0.3s;
          margin-bottom: -2px;
        }

        .tab-btn.active {
          color: #27ae60;
          border-bottom-color: #27ae60;
        }

        .info-box {
          background: linear-gradient(135deg, #e8f8f5 0%, #d4f5e6 100%);
          border-radius: 16px;
          padding: 16px 24px;
          margin-bottom: 24px;
          border-left: 4px solid #27ae60;
        }

        .info-stats {
          display: flex;
          gap: 24px;
          flex-wrap: wrap;
          align-items: center;
        }

        .stat-item {
          font-size: 14px;
          font-weight: 500;
          color: #2c3e50;
        }

        .stat-item.total { color: #1976d2; }
        .stat-item.sent { color: #27ae60; }
        .stat-item.pending { color: #f39c12; }
        .stat-item.viewed { color: #3498db; }
        .stat-item.rejected { color: #e74c3c; }

        .refresh-btn {
          background: #27ae60;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
        }

        .filters-section { margin-bottom: 24px; }
        .search-box { position: relative; margin-bottom: 12px; }
        .search-box input {
          width: 100%;
          padding: 12px 16px 12px 45px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          background: white;
        }
        .search-icon { position: absolute; left: 16px; top: 14px; color: #94a3b8; }
        .clear-search { position: absolute; right: 16px; top: 12px; background: none; border: none; cursor: pointer; color: #94a3b8; }
        .filter-toggle { background: white; border: 1px solid #e2e8f0; padding: 8px 16px; border-radius: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; margin-bottom: 12px; }
        .filter-group { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px; }
        .filter-group select { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; min-width: 160px; }
        .clear-filters { background: #e2e8f0; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; }

        .send-exam-container {
          background: white;
          border-radius: 20px;
          padding: 32px;
          max-width: 750px;
          margin: 0 auto;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }

        .form-header { text-align: center; margin-bottom: 28px; }
        .form-header h2 { margin: 0 0 8px 0; color: #2c3e50; font-size: 24px; display: flex; align-items: center; justify-content: center; gap: 10px; }
        
        .send-exam-form .form-group { margin-bottom: 20px; }
        .send-exam-form label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px; color: #334155; }
        .required { color: #e74c3c; margin-left: 4px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .send-exam-form input, .send-exam-form select, .send-exam-form textarea {
          width: 100%;
          padding: 11px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
        }

        .send-to-all-toggle { margin-bottom: 12px; padding: 10px; background: #f0fdf4; border-radius: 8px; border: 1px solid #bbf7d0; }
        .checkbox-label { display: flex !important; align-items: center; gap: 8px; cursor: pointer; color: #166534 !important; }
        .checkbox-label input { width: 18px; height: 18px; }

        .teacher-multi-select { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; max-height: 200px; overflow-y: auto; }
        .teacher-checkboxes { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
        .teacher-checkbox { display: flex !important; align-items: center; gap: 8px; padding: 8px 12px; background: #f8fafc; border-radius: 6px; cursor: pointer; }
        .selected-count { margin-top: 10px; padding: 8px; background: #dbeafe; border-radius: 6px; font-size: 13px; color: #1e40af; font-weight: 600; }

        .file-upload-area { border: 2px dashed #cbd5e1; border-radius: 12px; background: #f8fafc; transition: all 0.3s; }
        .file-upload-area.has-file { border-color: #27ae60; background: #e8f8f5; }
        .upload-placeholder { padding: 40px; text-align: center; cursor: pointer; }
        .upload-placeholder .upload-icon { font-size: 48px; color: #94a3b8; margin-bottom: 12px; }
        
        .file-preview { padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 15px; }
        .file-info { display: flex; align-items: center; gap: 12px; flex: 1; }
        .file-icon { font-size: 32px; color: #27ae60; }
        .file-name { font-weight: 500; color: #2c3e50; font-size: 14px; }
        .file-size { font-size: 11px; color: #94a3b8; }
        .remove-file-btn, .change-file-btn { padding: 8px 16px; border: none; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .remove-file-btn { background: #fee2e2; color: #e74c3c; }
        .change-file-btn { background: #e2e8f0; color: #475569; }

        .form-actions { display: flex; justify-content: flex-end; margin-top: 28px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
        .btn-primary { padding: 12px 32px; background: #27ae60; color: white; border: none; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 10px; font-weight: 600; }

        .exams-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 20px; }
        .exam-card { background: white; border-radius: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden; transition: all 0.3s; }
        .exam-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
        .exam-header { padding: 18px 20px; background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%); border-bottom: 1px solid #e2e8f0; display: flex; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
        .exam-icon { font-size: 36px; color: #27ae60; }
        .exam-info { flex: 1; }
        .exam-info h3 { margin: 0 0 8px 0; font-size: 16px; color: #1e293b; }
        .exam-meta { display: flex; gap: 16px; font-size: 12px; color: #64748b; }
        .exam-details { padding: 16px 20px; border-bottom: 1px solid #e2e8f0; }
        .detail-row { display: flex; margin-bottom: 10px; font-size: 13px; }
        .detail-label { width: 80px; color: #64748b; font-weight: 500; }
        .detail-row.description { flex-direction: column; }
        .exam-actions { padding: 14px 20px; display: flex; gap: 10px; flex-wrap: wrap; background: #f8fafc; }
        .action-btn { padding: 7px 14px; border: none; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: white; }
        .action-btn.view { background: #3498db; }
        .action-btn.download { background: #27ae60; }
        .action-btn.delete { background: #e74c3c; }

        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.pending { background: #fff3cd; color: #856404; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.info { background: #d1ecf1; color: #0c5460; }

        .empty-state, .loading-state { text-align: center; padding: 60px 20px; background: white; border-radius: 20px; }
        .empty-icon { font-size: 64px; margin-bottom: 16px; }
        .spinner, .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .exam-assignments-tab { padding: 12px; }
          .form-row { grid-template-columns: 1fr; gap: 0; }
          .exams-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default ExamAssignmentsTab;