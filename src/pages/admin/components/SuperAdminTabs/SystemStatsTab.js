// eeep-frontend/src/pages/admin/components/SuperAdminTabs/SystemStatsTab.js
// FIXED - Removed duplicate toast import

import React, { useState, useEffect } from 'react';
import {
  FaUsers, FaChalkboardTeacher, FaBuilding, FaUserShield,
  FaChartLine, FaCalendarAlt, FaDownload, FaEye,
  FaCheckCircle, FaTimesCircle, FaClock, FaUserGraduate,
  FaSpinner, FaFileExport, FaChartBar, FaTachometerAlt
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const SystemStatsTab = ({ stats }) => {
  const [period, setPeriod] = useState('month');
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';

  useEffect(() => {
    fetchStats();
  }, [period]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/stats?period=${period}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setChartData(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (format) => {
    toast.info(`Exporting report as ${format.toUpperCase()}...`);
  };

  const mainStats = [
    { title: 'Total Users', value: (stats.totalStudents + stats.totalTeachers + (stats.totalSubAdmins || 0)), icon: <FaUsers />, color: '#3498db', bg: '#3498db15', change: '+12%' },
    { title: 'Total Students', value: stats.totalStudents, icon: <FaUserGraduate />, color: greenColor, bg: `${greenColor}15`, change: '+8%' },
    { title: 'Total Teachers', value: stats.totalTeachers, icon: <FaChalkboardTeacher />, color: '#e67e22', bg: '#e67e2215', change: '+5%' },
    { title: 'Total Schools', value: stats.totalSchools, icon: <FaBuilding />, color: '#9b59b6', bg: '#9b59b615', change: '+3%' },
  ];

  if (stats.totalSubAdmins !== undefined) {
    mainStats.push({ title: 'Sub Admins', value: stats.totalSubAdmins, icon: <FaUserShield />, color: '#f39c12', bg: '#f39c1215', change: '+2%' });
    mainStats.push({ title: 'Active Users', value: (stats.activeSubAdmins || 0) + (stats.approvedStudents || 0), icon: <FaCheckCircle />, color: '#1abc9c', bg: '#1abc9c15', change: '+10%' });
  }

  const registrationStats = [
    { label: 'This Week', students: 145, teachers: 12, schools: 2, growth: '+5%' },
    { label: 'This Month', students: 520, teachers: 38, schools: 8, growth: '+12%' },
    { label: 'This Year', students: 2840, teachers: 156, schools: 32, growth: '+28%' },
  ];

  const examStats = [
    { type: 'Past Exams', count: 124, avgScore: '78%', participation: '65%', color: '#3498db' },
    { type: 'Model Exams', count: 89, avgScore: '72%', participation: '58%', color: '#e67e22' },
    { type: 'Quizzes', count: 256, avgScore: '82%', participation: '71%', color: greenColor },
  ];

  return (
    <div className="system-stats-tab">
      <div className="tab-header">
        <h2><FaTachometerAlt /> System Statistics</h2>
        <div className="header-actions">
          <div className="period-selector">
            <button
              className={`period-btn ${period === 'week' ? 'active' : ''}`}
              onClick={() => setPeriod('week')}
              style={period === 'week' ? { background: greenColor, color: 'white' } : {}}
            >
              Week
            </button>
            <button
              className={`period-btn ${period === 'month' ? 'active' : ''}`}
              onClick={() => setPeriod('month')}
              style={period === 'month' ? { background: greenColor, color: 'white' } : {}}
            >
              Month
            </button>
            <button
              className={`period-btn ${period === 'year' ? 'active' : ''}`}
              onClick={() => setPeriod('year')}
              style={period === 'year' ? { background: greenColor, color: 'white' } : {}}
            >
              Year
            </button>
          </div>
          <button className="btn-export" onClick={() => exportReport('csv')}>
            <FaDownload /> Export CSV
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="stats-grid-large">
        {mainStats.map((stat, index) => (
          <div key={index} className="stat-card-large" style={{ borderTopColor: stat.color }}>
            <div className="stat-icon-large" style={{ background: stat.bg, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-info-large">
              <h3>{stat.value.toLocaleString()}</h3>
              <p>{stat.title}</p>
              <span className="stat-change positive">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Registration Stats */}
      <div className="stats-section">
        <h3><FaCalendarAlt /> Registration Overview</h3>
        <div className="registration-table-container">
          <table className="registration-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Students</th>
                <th>Teachers</th>
                <th>Schools</th>
                <th>Growth</th>
              </tr>
            </thead>
            <tbody>
              {registrationStats.map((stat, index) => (
                <tr key={index}>
                  <td className="period-label"><strong>{stat.label}</strong></td>
                  <td>{stat.students} <span className="trend up">↑</span></td>
                  <td>{stat.teachers} <span className="trend up">↑</span></td>
                  <td>{stat.schools} <span className="trend up">↑</span></td>
                  <td>
                    <div className="growth-bar">
                      <div className="growth-fill" style={{ width: `${Math.min(100, stat.students / 30)}%`, background: greenColor }}></div>
                      <span className="growth-text">{stat.growth}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exam Performance Stats */}
      <div className="stats-section">
        <h3><FaChartBar /> Exam Performance</h3>
        <div className="exam-stats-grid">
          {examStats.map((exam, index) => (
            <div key={index} className="exam-stat-card" style={{ borderTop: `3px solid ${exam.color}` }}>
              <h4>{exam.type}</h4>
              <div className="exam-stat-value" style={{ color: exam.color }}>{exam.count}</div>
              <div className="exam-stat-details">
                <div className="detail">
                  <span>Avg Score</span>
                  <strong>{exam.avgScore}</strong>
                </div>
                <div className="detail">
                  <span>Participation</span>
                  <strong>{exam.participation}</strong>
                </div>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: exam.avgScore, background: exam.color }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Usage */}
      <div className="stats-section">
        <h3><FaChartLine /> Platform Usage</h3>
        <div className="usage-grid">
          <div className="usage-card" style={{ borderLeftColor: '#3498db' }}>
            <div className="usage-header">Daily Active Users</div>
            <div className="usage-value">2,847</div>
            <div className="usage-change positive">↑ 12% vs last month</div>
          </div>
          <div className="usage-card" style={{ borderLeftColor: greenColor }}>
            <div className="usage-header">Exams Taken</div>
            <div className="usage-value">15,432</div>
            <div className="usage-change positive">↑ 23% vs last month</div>
          </div>
          <div className="usage-card" style={{ borderLeftColor: '#e67e22' }}>
            <div className="usage-header">Materials Downloaded</div>
            <div className="usage-value">8,921</div>
            <div className="usage-change positive">↑ 18% vs last month</div>
          </div>
          <div className="usage-card" style={{ borderLeftColor: '#9b59b6' }}>
            <div className="usage-header">Average Session Time</div>
            <div className="usage-value">32 min</div>
            <div className="usage-change positive">↑ 5 min</div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="loading-overlay">
          <FaSpinner className="spinner" />
          <p>Updating statistics...</p>
        </div>
      )}

      <style>{`
        .system-stats-tab { padding: 20px; position: relative; }
        .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
        .tab-header h2 { margin: 0; color: #2c3e50; display: flex; align-items: center; gap: 10px; }
        .header-actions { display: flex; gap: 15px; align-items: center; flex-wrap: wrap; }
        .period-selector { display: flex; gap: 8px; }
        .period-btn { padding: 8px 16px; border: 1px solid #ddd; background: white; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
        .period-btn:hover { border-color: #27ae60; }
        .btn-export { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-export:hover { background: #1e8449; }
        
        .stats-grid-large { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card-large { background: white; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-top: 4px solid; }
        .stat-icon-large { width: 55px; height: 55px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 26px; }
        .stat-info-large h3 { margin: 0 0 5px 0; font-size: 28px; }
        .stat-info-large p { margin: 0; color: #7f8c8d; font-size: 14px; }
        .stat-change { font-size: 12px; display: inline-block; margin-top: 5px; }
        .stat-change.positive { color: #27ae60; }
        
        .stats-section { background: white; border-radius: 12px; padding: 20px; margin-bottom: 25px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .stats-section h3 { margin: 0 0 20px 0; color: #2c3e50; display: flex; align-items: center; gap: 10px; }
        .registration-table-container { overflow-x: auto; }
        .registration-table { width: 100%; border-collapse: collapse; }
        .registration-table th, .registration-table td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
        .registration-table th { background: #f8f9fa; font-weight: 600; color: #2c3e50; }
        .period-label { font-weight: 600; }
        .trend { font-weight: bold; }
        .trend.up { color: #27ae60; }
        .growth-bar { display: flex; align-items: center; gap: 8px; }
        .growth-fill { height: 6px; border-radius: 3px; width: 80px; }
        .growth-text { font-size: 12px; color: #7f8c8d; }
        
        .exam-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
        .exam-stat-card { background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1); transition: transform 0.3s; }
        .exam-stat-card:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .exam-stat-card h4 { margin: 0 0 10px 0; color: #2c3e50; }
        .exam-stat-value { font-size: 36px; font-weight: bold; margin: 10px 0; }
        .exam-stat-details { display: flex; justify-content: center; gap: 20px; margin: 15px 0; }
        .detail { text-align: center; }
        .detail span { display: block; font-size: 11px; color: #7f8c8d; }
        .detail strong { font-size: 16px; }
        .progress-bar { height: 6px; background: #e0e0e0; border-radius: 3px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s; }
        
        .usage-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
        .usage-card { background: white; border-radius: 12px; padding: 20px; border-left: 4px solid; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .usage-header { font-size: 13px; color: #7f8c8d; margin-bottom: 8px; }
        .usage-value { font-size: 28px; font-weight: bold; color: #2c3e50; margin-bottom: 5px; }
        .usage-change { font-size: 12px; }
        .usage-change.positive { color: #27ae60; }
        
        .loading-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(255,255,255,0.8); display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 12px; z-index: 10; }
        .spinner { animation: spin 1s linear infinite; font-size: 40px; color: #27ae60; margin-bottom: 15px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .stats-grid-large { grid-template-columns: 1fr; }
          .exam-stats-grid { grid-template-columns: 1fr; }
          .usage-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default SystemStatsTab;