// eeep-frontend/src/pages/school/components/OverviewTab.js
// COMPLETE FIXED VERSION

import React from 'react';
import { FaFileUpload, FaChalkboardTeacher, FaFileAlt, FaArrowRight } from 'react-icons/fa';

const OverviewTab = ({ stats, schoolData }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="overview-tab">
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h2>{getGreeting()}, {schoolData?.schoolName || 'School'}!</h2>
          <p>Manage your student lists, exam files, and teacher communications from this dashboard.</p>
        </div>
        <div className="welcome-icon">🏫</div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderLeftColor: stat.color }}>
            <div className="stat-icon" style={{ backgroundColor: stat.bgColor, color: stat.color }}>
              <span style={{ fontSize: '28px' }}>{stat.icon}</span>
            </div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
              <small>{stat.description}</small>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn" onClick={() => window.location.href = '/dashboard/school?tab=student-list'}>
            <FaFileUpload /> Upload Student List
          </button>
          <button className="action-btn" onClick={() => window.location.href = '/dashboard/school?tab=upload-exam'}>
            <FaFileAlt /> Send Exam File
          </button>
          <button className="action-btn" onClick={() => window.location.href = '/dashboard/school?tab=messages'}>
            <FaChalkboardTeacher /> Contact Support
          </button>
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          <div className="activity-item">
            <div className="activity-icon">📋</div>
            <div className="activity-details">
              <p><strong>Student list uploaded</strong></p>
              <span>Your student list is under review by Sub Admin</span>
              <small>Last updated: {new Date().toLocaleDateString()}</small>
            </div>
          </div>
          <div className="activity-item">
            <div className="activity-icon">📚</div>
            <div className="activity-details">
              <p><strong>Exam file tracking</strong></p>
              <span>Track status of exams sent to teachers</span>
              <small>Check the "Upload Exam" tab for updates</small>
            </div>
          </div>
        </div>
        <button className="view-all-btn" onClick={() => window.location.href = '/dashboard/school?tab=messages'}>
          View All Activities <FaArrowRight />
        </button>
      </div>

      <style>{`
        .overview-tab {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .welcome-section {
          background: linear-gradient(135deg, #27ae60 0%, #1e8449 100%);
          border-radius: 16px;
          padding: 30px;
          margin-bottom: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
        }
        
        .welcome-content h2 {
          margin: 0 0 10px 0;
          font-size: 28px;
        }
        
        .welcome-content p {
          margin: 0;
          opacity: 0.9;
        }
        
        .welcome-icon {
          font-size: 64px;
          opacity: 0.8;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          border-left: 4px solid;
          transition: transform 0.3s, box-shadow 0.3s;
        }
        
        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.12);
        }
        
        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-info h3 {
          margin: 0 0 5px 0;
          font-size: 28px;
          color: #2c3e50;
        }
        
        .stat-info p {
          margin: 0 0 5px 0;
          font-weight: 500;
          color: #555;
        }
        
        .stat-info small {
          color: #7f8c8d;
          font-size: 11px;
        }
        
        .quick-actions {
          background: white;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        
        .quick-actions h3 {
          margin: 0 0 15px 0;
          color: #2c3e50;
        }
        
        .action-buttons {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }
        
        .action-btn {
          background: #f8f9fa;
          border: 1px solid #e0e0e0;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          transition: all 0.3s;
        }
        
        .action-btn:hover {
          background: #27ae60;
          color: white;
          border-color: #27ae60;
          transform: translateY(-2px);
        }
        
        .recent-activity {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        
        .recent-activity h3 {
          margin: 0 0 15px 0;
          color: #2c3e50;
        }
        
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
          margin-bottom: 20px;
        }
        
        .activity-item {
          display: flex;
          gap: 15px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
          transition: background 0.3s;
        }
        
        .activity-item:hover {
          background: #e8f8f5;
        }
        
        .activity-icon {
          font-size: 32px;
        }
        
        .activity-details p {
          margin: 0 0 5px 0;
        }
        
        .activity-details span {
          font-size: 13px;
          color: #666;
          display: block;
          margin-bottom: 5px;
        }
        
        .activity-details small {
          font-size: 11px;
          color: #999;
        }
        
        .view-all-btn {
          background: none;
          border: none;
          color: #27ae60;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          transition: gap 0.3s;
        }
        
        .view-all-btn:hover {
          gap: 12px;
        }
        
        @media (max-width: 768px) {
          .welcome-section {
            flex-direction: column;
            text-align: center;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .action-buttons {
            flex-direction: column;
          }
          
          .action-btn {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default OverviewTab;