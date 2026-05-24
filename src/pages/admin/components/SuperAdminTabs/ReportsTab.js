// eeep-frontend/src/pages/admin/components/SuperAdminTabs/ReportsTab.js
// FIXED - Correct API endpoints (using /api/admin/reports)

import React, { useState, useEffect } from 'react';
import {
  FaFileAlt, FaDownload, FaEye, FaCalendarAlt,
  FaSearch, FaFilter, FaChartBar, FaUsers, FaSchool,
  FaChalkboardTeacher, FaFilePdf, FaFileExcel, FaSpinner, FaArrowLeft
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const ReportsTab = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(null);
  const [reportType, setReportType] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'
  const [selectedReport, setSelectedReport] = useState(null);
  const [downloading, setDownloading] = useState(null);

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';

  useEffect(() => {
    fetchReports();
  }, [reportType, dateRange]);

  // FIXED: Use /api/admin/reports instead of /api/superadmin/reports
  const fetchReports = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/reports?type=${reportType}&period=${dateRange}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setReports(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  // FIXED: Use /api/admin/reports/generate instead of /api/superadmin/reports/generate
  const generateReport = async (type) => {
    setGenerating(type);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/reports/generate/${type}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ period: dateRange })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`✅ Report "${type}" generated successfully!`);
        fetchReports();
      } else {
        toast.error(data.error?.message || 'Generation failed');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setGenerating(null);
    }
  };

  // FIXED: Use /api/admin/reports/download instead of /api/superadmin/reports/download
  const downloadReport = async (reportId, format) => {
    setDownloading(`${reportId}-${format}`);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/reports/download/${reportId}?format=${format}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${reportId}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success(`✅ Report downloaded as ${format.toUpperCase()}`);
      } else {
        toast.error('Failed to download report');
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    } finally {
      setDownloading(null);
    }
  };

  const viewReport = (report) => {
    setSelectedReport(report);
    setViewMode('detail');
  };

  const backToList = () => {
    setViewMode('list');
    setSelectedReport(null);
  };

  const renderSummaryCards = (data, type) => {
    // Students Report
    if (type === 'students') {
      return (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-value">{data.totalCount || 0}</div>
            <div className="summary-label">Total Students</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.activeCount || 0}</div>
            <div className="summary-label">Active Students</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.inactiveCount || 0}</div>
            <div className="summary-label">Inactive Students</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.newThisPeriod || 0}</div>
            <div className="summary-label">New This Period</div>
          </div>
        </div>
      );
    }

    // Teachers Report
    if (type === 'teachers') {
      return (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-value">{data.totalCount || 0}</div>
            <div className="summary-label">Total Teachers</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.activeCount || 0}</div>
            <div className="summary-label">Active Teachers</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.inactiveCount || 0}</div>
            <div className="summary-label">Inactive Teachers</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.newThisPeriod || 0}</div>
            <div className="summary-label">New This Period</div>
          </div>
        </div>
      );
    }

    // Schools Report
    if (type === 'schools') {
      return (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-value">{data.totalCount || 0}</div>
            <div className="summary-label">Total Schools</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.activeCount || 0}</div>
            <div className="summary-label">Active Schools</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.inactiveCount || 0}</div>
            <div className="summary-label">Inactive Schools</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.newThisPeriod || 0}</div>
            <div className="summary-label">New This Period</div>
          </div>
        </div>
      );
    }

    // Exams Report
    if (type === 'exams') {
      return (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-value">{data.totalExams || 0}</div>
            <div className="summary-label">Total Exams</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.totalAttempts || 0}</div>
            <div className="summary-label">Total Attempts</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.completedAttempts || 0}</div>
            <div className="summary-label">Completed</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{data.averageScore || 0}%</div>
            <div className="summary-label">Average Score</div>
          </div>
        </div>
      );
    }

    // Performance Report
    if (type === 'performance') {
      const overall = data.overall || {};
      return (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-value">{overall.passRate || 0}%</div>
            <div className="summary-label">Pass Rate</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{overall.averageScore || 0}</div>
            <div className="summary-label">Average Score</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{overall.averagePercentage || 0}%</div>
            <div className="summary-label">Average Percentage</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{(data.bySubject || []).length}</div>
            <div className="summary-label">Subjects Tracked</div>
          </div>
        </div>
      );
    }

    // Default fallback
    return (
      <div className="no-data-message">
        <p>📊 No summary data available for this report type.</p>
      </div>
    );
  };

  const renderDetailedData = (data, type) => {
    const hasData = data && Object.keys(data).length > 0;

    if (!hasData) {
      return (
        <div className="no-data-card">
          <div className="no-data-icon">📭</div>
          <h4>No Data Available</h4>
          <p>This report doesn't contain any data yet. Data will appear here once there are records in the system.</p>
        </div>
      );
    }

    // Performance Report - Show by subject breakdown
    if (type === 'performance' && data.bySubject && data.bySubject.length > 0) {
      return (
        <div className="performance-breakdown">
          <h4>Performance by Subject</h4>
          <div className="subjects-grid">
            {data.bySubject.map((subject, index) => (
              <div key={index} className="subject-card">
                <div className="subject-name">{subject.subjectName || 'Unknown Subject'}</div>
                <div className="subject-stats">
                  <div className="stat-item">
                    <span className="stat-label">Attempts:</span>
                    <span className="stat-value">{subject.attempts || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Avg Score:</span>
                    <span className="stat-value">{subject.averageScore || 0}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Pass Rate:</span>
                    <span className="stat-value">{subject.passRate || 0}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // For other reports or when no specific data, show formatted JSON
    return (
      <div className="data-display">
        <div className="data-info">
          <p><strong>Report Period:</strong> {data.period || 'N/A'}</p>
          <p><strong>Generated:</strong> {data.generatedAt ? new Date(data.generatedAt).toLocaleString() : 'N/A'}</p>
          {data.reportId && <p><strong>Report ID:</strong> {data.reportId}</p>}
        </div>
        {Object.keys(data).length > 3 ? (
          <details className="raw-data-toggle">
            <summary>View Raw Data (JSON)</summary>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </details>
        ) : (
          <div className="no-data-card">
            <div className="no-data-icon">📊</div>
            <h4>Limited Data</h4>
            <p>This report contains minimal data. More information will be available as the system is used.</p>
          </div>
        )}
      </div>
    );
  };

  const reportTypes = [
    { id: 'students', label: 'Students Report', icon: <FaUsers />, color: greenColor, bg: `${greenColor}15` },
    { id: 'teachers', label: 'Teachers Report', icon: <FaChalkboardTeacher />, color: '#2ecc71', bg: '#2ecc7115' },
    { id: 'schools', label: 'Schools Report', icon: <FaSchool />, color: '#e67e22', bg: '#e67e2215' },
    { id: 'exams', label: 'Exams Report', icon: <FaChartBar />, color: '#9b59b6', bg: '#9b59b615' },
    { id: 'performance', label: 'Performance Report', icon: <FaChartBar />, color: '#f39c12', bg: '#f39c1215' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="badge success"><FaFileAlt /> Completed</span>;
      case 'processing':
        return <span className="badge warning"><FaSpinner className="spinner" /> Processing</span>;
      case 'failed':
        return <span className="badge error">Failed</span>;
      default:
        return <span className="badge info">Ready</span>;
    }
  };

  // Render detail view
  if (viewMode === 'detail' && selectedReport) {
    let reportData = {};
    try {
      reportData = typeof selectedReport.data === 'string'
        ? JSON.parse(selectedReport.data)
        : selectedReport.data || {};
    } catch (e) {
      console.error('Error parsing report data:', e);
    }

    return (
      <div className="reports-tab">
        <div className="detail-header">
          <button className="back-btn" onClick={backToList}>
            <FaArrowLeft /> Back to Reports
          </button>
          <div className="detail-actions">
            <button
              className="download-btn pdf"
              onClick={() => downloadReport(selectedReport.id, 'pdf')}
              disabled={downloading === `${selectedReport.id}-pdf`}
            >
              {downloading === `${selectedReport.id}-pdf` ? <FaSpinner className="spinner" /> : <FaFilePdf />}
              Download PDF
            </button>
            <button
              className="download-btn csv"
              onClick={() => downloadReport(selectedReport.id, 'csv')}
              disabled={downloading === `${selectedReport.id}-csv`}
            >
              {downloading === `${selectedReport.id}-csv` ? <FaSpinner className="spinner" /> : <FaFileExcel />}
              Download CSV
            </button>
          </div>
        </div>

        <div className="report-detail-card">
          <div className="report-detail-header">
            <div className="report-title-section">
              <h2>{selectedReport.title}</h2>
              <div className="report-meta">
                <span className="meta-item">
                  <FaCalendarAlt /> {new Date(selectedReport.createdAt).toLocaleString()}
                </span>
                <span className="meta-item type-badge">{selectedReport.type}</span>
                <span className="meta-item">{getStatusBadge(selectedReport.status)}</span>
              </div>
            </div>
          </div>

          <div className="report-content">
            {/* Summary Cards */}
            <div className="report-summary">
              <h3>📊 Report Summary</h3>
              {renderSummaryCards(reportData, selectedReport.type)}
            </div>

            {/* Detailed Information */}
            <div className="report-data-section">
              <h3>📋 Detailed Information</h3>
              {renderDetailedData(reportData, selectedReport.type)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render list view
  return (
    <div className="reports-tab">
      <div className="tab-header">
        <h2><FaChartBar /> Reports & Analytics</h2>
        <div className="header-actions">
          <div className="date-range-selector">
            <button
              className={`range-btn ${dateRange === 'week' ? 'active' : ''}`}
              onClick={() => setDateRange('week')}
              style={dateRange === 'week' ? { background: greenColor, color: 'white' } : {}}
            >
              Last 7 Days
            </button>
            <button
              className={`range-btn ${dateRange === 'month' ? 'active' : ''}`}
              onClick={() => setDateRange('month')}
              style={dateRange === 'month' ? { background: greenColor, color: 'white' } : {}}
            >
              Last 30 Days
            </button>
            <button
              className={`range-btn ${dateRange === 'year' ? 'active' : ''}`}
              onClick={() => setDateRange('year')}
              style={dateRange === 'year' ? { background: greenColor, color: 'white' } : {}}
            >
              Last Year
            </button>
          </div>
        </div>
      </div>

      {/* Report Generation Cards */}
      <div className="report-types-grid">
        {reportTypes.map((type) => (
          <div key={type.id} className="report-type-card" style={{ borderTop: `4px solid ${type.color}` }}>
            <div className="report-icon" style={{ background: type.bg, color: type.color }}>
              {type.icon}
            </div>
            <div className="report-info">
              <h4>{type.label}</h4>
              <p>Generate comprehensive report with analytics</p>
            </div>
            <button
              className="btn-generate"
              onClick={() => generateReport(type.id)}
              disabled={generating === type.id}
              style={{ background: type.color }}
            >
              {generating === type.id ? <FaSpinner className="spinner" /> : <FaFileAlt />}
              {generating === type.id ? ' Generating...' : ' Generate'}
            </button>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search reports..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="all">All Reports</option>
            <option value="students">Students</option>
            <option value="teachers">Teachers</option>
            <option value="schools">Schools</option>
            <option value="exams">Exams</option>
          </select>
        </div>
        <button className="btn-refresh" onClick={fetchReports}>
          🔄 Refresh
        </button>
      </div>

      {/* Reports List */}
      <div className="reports-list">
        {loading ? (
          <div className="loading-state">
            <FaSpinner className="spinner large" />
            <p>Loading reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <FaFileAlt className="empty-icon" />
            <h4>No Reports Generated Yet</h4>
            <p>Click "Generate" on any report type above to create your first report</p>
          </div>
        ) : (
          <div className="reports-table-container">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Type</th>
                  <th>Date Generated</th>
                  <th>Size</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td className="report-name-cell">
                      <div className="report-name">
                        <FaFileAlt className="report-icon-small" style={{ color: greenColor }} />
                        <span>{report.title}</span>
                      </div>
                    </td>
                    <td className="report-type-cell">
                      <span className="report-type-badge">{report.type}</span>
                    </td>
                    <td className="report-date-cell">
                      {new Date(report.createdAt).toLocaleString()}
                    </td>
                    <td className="report-size-cell">
                      {report.fileSize || '2.4 MB'}
                    </td>
                    <td className="report-status-cell">
                      {getStatusBadge(report.status)}
                    </td>
                    <td className="actions-cell">
                      <button
                        className="action-btn view"
                        onClick={() => viewReport(report)}
                        title="View Report"
                      >
                        <FaEye /> View
                      </button>
                      <button
                        className="action-btn download-pdf"
                        onClick={() => downloadReport(report.id, 'pdf')}
                        disabled={downloading === `${report.id}-pdf`}
                        title="Download PDF"
                      >
                        {downloading === `${report.id}-pdf` ? <FaSpinner className="spinner" /> : <FaFilePdf />}
                        PDF
                      </button>
                      <button
                        className="action-btn download-csv"
                        onClick={() => downloadReport(report.id, 'csv')}
                        disabled={downloading === `${report.id}-csv`}
                        title="Download CSV"
                      >
                        {downloading === `${report.id}-csv` ? <FaSpinner className="spinner" /> : <FaFileExcel />}
                        CSV
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scheduled Reports */}
      <div className="scheduled-reports">
        <h3><FaCalendarAlt /> Scheduled Reports</h3>
        <div className="scheduled-list">
          <div className="scheduled-item">
            <div className="scheduled-info">
              <h4>📊 Monthly Performance Report</h4>
              <p>Sent on 1st of every month to superadmin@eeep.com</p>
            </div>
            <button className="btn-edit">✏️ Edit Schedule</button>
          </div>
          <div className="scheduled-item">
            <div className="scheduled-info">
              <h4>📈 Weekly Student Registration Report</h4>
              <p>Sent every Monday to superadmin@eeep.com</p>
            </div>
            <button className="btn-edit">✏️ Edit Schedule</button>
          </div>
        </div>
      </div>

      <style>{`
        .reports-tab { padding: 20px; }
        .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
        .tab-header h2 { margin: 0; color: #2c3e50; display: flex; align-items: center; gap: 10px; }
        .header-actions .date-range-selector { display: flex; gap: 8px; }
        .range-btn { padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .range-btn:hover { border-color: #27ae60; }
        
        .report-types-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .report-type-card { background: white; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.3s; }
        .report-type-card:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .report-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
        .report-info { flex: 1; }
        .report-info h4 { margin: 0 0 5px 0; font-size: 16px; }
        .report-info p { margin: 0; font-size: 12px; color: #7f8c8d; }
        .btn-generate { padding: 8px 16px; border: none; border-radius: 8px; color: white; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; transition: opacity 0.3s; }
        .btn-generate:disabled { opacity: 0.6; cursor: not-allowed; }
        
        .filters-bar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; }
        .search-box input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .search-icon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filter-group select { padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .btn-refresh { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
        
        .reports-table-container { overflow-x: auto; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .reports-table { width: 100%; border-collapse: collapse; min-width: 800px; }
        .reports-table th, .reports-table td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #eee; }
        .reports-table th { background: #f8f9fa; font-weight: 600; color: #2c3e50; }
        .reports-table tr:hover { background: #f8f9fa; }
        .report-name { display: flex; align-items: center; gap: 8px; }
        .report-icon-small { font-size: 18px; }
        .report-type-badge { background: #e8f5e9; color: #27ae60; padding: 4px 10px; border-radius: 20px; font-size: 12px; text-transform: capitalize; }
        .actions-cell { display: flex; gap: 8px; flex-wrap: wrap; }
        .action-btn { padding: 6px 12px; border: none; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; transition: all 0.3s; }
        .action-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .action-btn.view { background: #3498db; color: white; }
        .action-btn.view:hover:not(:disabled) { background: #2980b9; }
        .action-btn.download-pdf { background: #e74c3c; color: white; }
        .action-btn.download-pdf:hover:not(:disabled) { background: #c0392b; }
        .action-btn.download-csv { background: #27ae60; color: white; }
        .action-btn.download-csv:hover:not(:disabled) { background: #1e8449; }
        
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        
        .scheduled-reports { margin-top: 30px; background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .scheduled-reports h3 { margin: 0 0 15px 0; color: #2c3e50; display: flex; align-items: center; gap: 10px; }
        .scheduled-list { display: flex; flex-direction: column; gap: 15px; }
        .scheduled-item { display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #f8f9fa; border-radius: 10px; flex-wrap: wrap; gap: 10px; }
        .scheduled-info h4 { margin: 0 0 5px 0; font-size: 16px; }
        .scheduled-info p { margin: 0; font-size: 13px; color: #7f8c8d; }
        .btn-edit { background: #f39c12; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
        .btn-edit:hover { background: #e67e22; }
        
        .empty-state { text-align: center; padding: 60px; background: white; border-radius: 12px; }
        .empty-icon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
        .loading-state { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; }
        .spinner.large { font-size: 40px; color: #27ae60; margin-bottom: 15px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        /* Detail View Styles - Enhanced */
        .detail-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 30px; 
          padding: 20px; 
          background: white; 
          border-radius: 16px; 
          box-shadow: 0 2px 10px rgba(0,0,0,0.08);
          flex-wrap: wrap; 
          gap: 15px; 
        }
        .back-btn { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
          color: white; 
          border: none; 
          padding: 12px 24px; 
          border-radius: 10px; 
          cursor: pointer; 
          display: inline-flex; 
          align-items: center; 
          gap: 10px; 
          font-weight: 600; 
          font-size: 15px;
          transition: all 0.3s; 
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }
        .back-btn:hover { 
          transform: translateY(-2px); 
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }
        .detail-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .download-btn { 
          padding: 12px 24px; 
          border: none; 
          border-radius: 10px; 
          color: white; 
          cursor: pointer; 
          display: inline-flex; 
          align-items: center; 
          gap: 10px; 
          font-weight: 600; 
          font-size: 15px;
          transition: all 0.3s; 
        }
        .download-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .download-btn.pdf { 
          background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); 
          box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
        }
        .download-btn.pdf:hover:not(:disabled) { 
          transform: translateY(-2px); 
          box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4);
        }
        .download-btn.csv { 
          background: linear-gradient(135deg, #27ae60 0%, #1e8449 100%); 
          box-shadow: 0 4px 12px rgba(39, 174, 96, 0.3);
        }
        .download-btn.csv:hover:not(:disabled) { 
          transform: translateY(-2px); 
          box-shadow: 0 6px 20px rgba(39, 174, 96, 0.4);
        }
        
        .report-detail-card { 
          background: white; 
          border-radius: 20px; 
          padding: 40px; 
          box-shadow: 0 4px 20px rgba(0,0,0,0.08); 
          animation: fadeInUp 0.4s ease;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .report-detail-header { 
          margin-bottom: 35px; 
          padding-bottom: 25px; 
          border-bottom: 3px solid #ecf0f1; 
        }
        .report-title-section h2 { 
          margin: 0 0 20px 0; 
          color: #2c3e50; 
          font-size: 32px; 
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .report-meta { 
          display: flex; 
          gap: 20px; 
          flex-wrap: wrap; 
          align-items: center; 
        }
        .meta-item { 
          display: inline-flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 15px; 
          color: #7f8c8d; 
          background: #f8f9fa;
          padding: 8px 16px;
          border-radius: 8px;
        }
        .type-badge { 
          background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); 
          color: #27ae60; 
          padding: 8px 18px; 
          border-radius: 25px; 
          font-weight: 700; 
          text-transform: uppercase;
          font-size: 13px;
          letter-spacing: 0.5px;
        }
        
        .report-content { 
          display: flex; 
          flex-direction: column; 
          gap: 30px; 
        }
        .report-summary h3 { 
          margin: 0 0 25px 0; 
          color: #2c3e50; 
          font-size: 24px; 
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .summary-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); 
          gap: 25px; 
        }
        .summary-card { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
          color: white; 
          padding: 30px; 
          border-radius: 16px; 
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3); 
          transition: all 0.3s;
          position: relative;
          overflow: hidden;
        }
        .summary-card::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          pointer-events: none;
        }
        .summary-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 30px rgba(102, 126, 234, 0.4);
        }
        .summary-card:nth-child(2) { 
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); 
          box-shadow: 0 8px 20px rgba(240, 147, 251, 0.3);
        }
        .summary-card:nth-child(2):hover {
          box-shadow: 0 12px 30px rgba(240, 147, 251, 0.4);
        }
        .summary-card:nth-child(3) { 
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); 
          box-shadow: 0 8px 20px rgba(79, 172, 254, 0.3);
        }
        .summary-card:nth-child(3):hover {
          box-shadow: 0 12px 30px rgba(79, 172, 254, 0.4);
        }
        .summary-card:nth-child(4) { 
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); 
          box-shadow: 0 8px 20px rgba(67, 233, 123, 0.3);
        }
        .summary-card:nth-child(4):hover {
          box-shadow: 0 12px 30px rgba(67, 233, 123, 0.4);
        }
        .summary-value { 
          font-size: 42px; 
          font-weight: 800; 
          margin-bottom: 10px; 
          position: relative;
          z-index: 1;
        }
        .summary-label { 
          font-size: 15px; 
          opacity: 0.95; 
          font-weight: 500;
          position: relative;
          z-index: 1;
        }
        
        .report-data-section { 
          background: #f8f9fa; 
          padding: 30px; 
          border-radius: 16px;
          border: 2px solid #e9ecef;
        }
        .report-data-section h3 { 
          margin: 0 0 20px 0; 
          color: #2c3e50; 
          font-size: 24px; 
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .data-display { 
          background: white; 
          border-radius: 12px; 
          padding: 25px; 
          overflow-x: auto; 
          border: 1px solid #dee2e6;
          max-height: 500px;
          overflow-y: auto;
        }
        .data-display pre { 
          margin: 0; 
          font-family: 'Monaco', 'Menlo', 'Courier New', monospace; 
          font-size: 14px; 
          color: #2c3e50; 
          white-space: pre-wrap; 
          word-wrap: break-word; 
          line-height: 1.6;
        }
        
        /* No Data States */
        .no-data-message {
          text-align: center;
          padding: 40px;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-radius: 12px;
          border: 2px dashed #dee2e6;
        }
        .no-data-message p {
          margin: 0;
          font-size: 16px;
          color: #6c757d;
        }
        
        .no-data-card {
          text-align: center;
          padding: 50px 30px;
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border-radius: 12px;
          border: 2px dashed #dee2e6;
        }
        .no-data-icon {
          font-size: 64px;
          margin-bottom: 20px;
          opacity: 0.6;
        }
        .no-data-card h4 {
          margin: 0 0 10px 0;
          color: #495057;
          font-size: 20px;
        }
        .no-data-card p {
          margin: 0;
          color: #6c757d;
          font-size: 15px;
          line-height: 1.6;
        }
        
        /* Data Info Section */
        .data-info {
          background: white;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 20px;
          border-left: 4px solid #667eea;
        }
        .data-info p {
          margin: 8px 0;
          font-size: 14px;
          color: #495057;
        }
        .data-info strong {
          color: #2c3e50;
          font-weight: 600;
        }
        
        /* Raw Data Toggle */
        .raw-data-toggle {
          background: white;
          padding: 15px;
          border-radius: 10px;
          border: 1px solid #dee2e6;
          cursor: pointer;
        }
        .raw-data-toggle summary {
          font-weight: 600;
          color: #667eea;
          cursor: pointer;
          user-select: none;
          padding: 5px;
        }
        .raw-data-toggle summary:hover {
          color: #764ba2;
        }
        .raw-data-toggle pre {
          margin: 15px 0 0 0;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 8px;
          font-family: 'Monaco', 'Menlo', 'Courier New', monospace;
          font-size: 13px;
          color: #2c3e50;
          overflow-x: auto;
          line-height: 1.6;
        }
        
        /* Performance Breakdown */
        .performance-breakdown h4 {
          margin: 0 0 20px 0;
          color: #2c3e50;
          font-size: 18px;
          font-weight: 600;
        }
        .subjects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }
        .subject-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          border: 2px solid #e9ecef;
          transition: all 0.3s;
        }
        .subject-card:hover {
          border-color: #667eea;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
          transform: translateY(-2px);
        }
        .subject-name {
          font-size: 18px;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 2px solid #e9ecef;
        }
        .subject-stats {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .stat-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .stat-label {
          font-size: 14px;
          color: #6c757d;
          font-weight: 500;
        }
        .stat-value {
          font-size: 16px;
          color: #2c3e50;
          font-weight: 700;
        }
        
        /* Responsive Design */
        @media (max-width: 768px) {
          .detail-header { padding: 15px; }
          .back-btn, .download-btn { padding: 10px 18px; font-size: 14px; }
          .report-detail-card { padding: 25px; }
          .report-title-section h2 { font-size: 24px; }
          .summary-grid { grid-template-columns: 1fr; }
          .summary-card { padding: 20px; }
          .summary-value { font-size: 32px; }
          .subjects-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default ReportsTab;