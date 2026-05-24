// eeep-frontend/src/pages/school/components/ReportsTab.js

import React, { useState } from 'react';
import { FaFileAlt, FaDownload, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';

const ReportsTab = ({ studentUploads, examUploads, activities }) => {
  const [reportType, setReportType] = useState('all');
  const [dateRange, setDateRange] = useState('week');

  const getFilteredActivities = () => {
    const now = new Date();
    const filterDate = new Date();
    
    if (dateRange === 'week') {
      filterDate.setDate(now.getDate() - 7);
    } else if (dateRange === 'month') {
      filterDate.setMonth(now.getMonth() - 1);
    } else if (dateRange === 'year') {
      filterDate.setFullYear(now.getFullYear() - 1);
    }
    
    let filtered = activities;
    if (dateRange !== 'all') {
      filtered = activities.filter(a => new Date(a.timestamp) > filterDate);
    }
    
    if (reportType !== 'all') {
      filtered = filtered.filter(a => a.type === reportType);
    }
    
    return filtered;
  };

  const exportReport = () => {
    const data = getFilteredActivities();
    const csv = [
      ['Date', 'Type', 'Title', 'Description', 'Status'],
      ...data.map(a => [
        new Date(a.timestamp).toLocaleString(),
        a.type,
        a.title,
        a.description,
        a.status || 'Completed'
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-tab">
      <div className="tab-header">
        <h2>Activity Reports</h2>
        <div className="header-actions">
          <button className="export-btn" onClick={exportReport}>
            <FaDownload /> Export Report
          </button>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label>Report Type:</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="all">All Activities</option>
            <option value="student_upload">Student List Uploads</option>
            <option value="exam_upload">Exam Uploads</option>
            <option value="message">Messages</option>
            <option value="approval">Approvals</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Date Range:</label>
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last Year</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      <div className="stats-summary">
        <div className="stat-card-small">
          <div className="stat-value">{studentUploads.length}</div>
          <div className="stat-label">Total Students Uploaded</div>
        </div>
        <div className="stat-card-small">
          <div className="stat-value">{examUploads.length}</div>
          <div className="stat-label">Total Exams Uploaded</div>
        </div>
        <div className="stat-card-small">
          <div className="stat-value">{studentUploads.filter(s => s.status === 'approved').length}</div>
          <div className="stat-label">Approved Students</div>
        </div>
        <div className="stat-card-small">
          <div className="stat-value">{examUploads.filter(e => e.status === 'approved').length}</div>
          <div className="stat-label">Published Exams</div>
        </div>
      </div>

      <div className="activities-table-container">
        <table className="activities-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Type</th>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {getFilteredActivities().length === 0 ? (
              <tr>
                <td colSpan="5" className="no-data">No activities found</td>
              </tr>
            ) : (
              getFilteredActivities().map((activity, index) => (
                <tr key={index}>
                  <td>{new Date(activity.timestamp).toLocaleString()}</td>
                  <td>
                    <span className={`type-badge ${activity.type}`}>
                      {activity.type === 'student_upload' && '📋 Student List'}
                      {activity.type === 'exam_upload' && '📚 Exam'}
                      {activity.type === 'message' && '💬 Message'}
                      {activity.type === 'approval' && '✅ Approval'}
                    </span>
                  </td>
                  <td>{activity.title}</td>
                  <td>{activity.description}</td>
                  <td>
                    {activity.status === 'approved' && <span className="status-approved"><FaCheckCircle /> Approved</span>}
                    {activity.status === 'rejected' && <span className="status-rejected"><FaTimesCircle /> Rejected</span>}
                    {activity.status === 'pending' && <span className="status-pending"><FaClock /> Pending</span>}
                    {!activity.status && <span className="status-completed">Completed</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsTab;