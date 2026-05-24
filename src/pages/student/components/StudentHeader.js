// eeep-frontend/src/pages/student/components/StudentHeader.js
// COMPLETE CAMELCASE VERSION

import React from 'react';
import { FaUserGraduate, FaSchool, FaGraduationCap, FaCalendarAlt } from 'react-icons/fa';

const StudentHeader = ({ user, department, gradeLevel, schoolName, studentId, enrollmentDate }) => {
  const getDepartmentIcon = () => {
    return department === 'Natural Science' ? '🔬' : '📚';
  };

  const getDepartmentColor = () => {
    return department === 'Natural Science' ? '#27ae60' : '#3498db';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="student-header">
      <div className="header-background">
        <div className="header-overlay"></div>
        <div className="header-content">
          <div className="header-left">
            <div className="student-avatar" style={{ background: getDepartmentColor() }}>
              <FaUserGraduate />
            </div>
            <div className="student-welcome">
              <h1>
                <span className="greeting">{getGreeting()},</span>
                <span className="student-name">{user?.name || 'Student'}</span>
              </h1>
              <div className="student-badges">
                <span className="badge department-badge" style={{ background: getDepartmentColor() }}>
                  {getDepartmentIcon()} {department} Student
                </span>
                <span className="badge grade-badge">
                  <FaGraduationCap /> Grade {gradeLevel || 12}
                </span>
                {studentId && (
                  <span className="badge id-badge">
                    <FaUserGraduate /> ID: {studentId}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="header-right">
            <div className="school-info">
              <FaSchool className="school-icon" />
              <div className="school-details">
                <span className="school-label">Your School</span>
                <span className="school-name">{schoolName || 'School not assigned'}</span>
              </div>
            </div>
            {enrollmentDate && (
              <div className="enrollment-info">
                <FaCalendarAlt className="calendar-icon" />
                <div className="enrollment-details">
                  <span className="enrollment-label">Enrolled Since</span>
                  <span className="enrollment-date">
                    {new Date(enrollmentDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-value">{department === 'Natural Science' ? '🔬' : '📚'}</span>
            <span className="stat-label">{department}</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-value">Grade {gradeLevel || 12}</span>
            <span className="stat-label">Current Level</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-value">🎓</span>
            <span className="stat-label">University Bound</span>
          </div>
        </div>
      </div>

      <style>{`
        .student-header {
          margin-bottom: 24px;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }
        
        .header-background {
          position: relative;
          background: linear-gradient(135deg, #1a472a 0%, #0d2e1a 100%);
          padding: 30px;
        }
        
        .header-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" opacity="0.05"><path fill="white" d="M20,20 L80,20 L80,80 L20,80 Z"/><circle cx="50" cy="50" r="30"/></svg>') repeat;
          pointer-events: none;
        }
        
        .header-content {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        
        .student-avatar {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          color: white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .student-welcome h1 {
          margin: 0 0 10px 0;
          font-size: 24px;
          color: white;
        }
        
        .greeting {
          font-weight: normal;
          opacity: 0.9;
          margin-right: 8px;
        }
        
        .student-name {
          font-weight: bold;
        }
        
        .student-badges {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .badge {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 12px;
          color: white;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        
        .department-badge { background: #27ae60; }
        .grade-badge { background: rgba(255,255,255,0.2); }
        .id-badge { background: rgba(255,255,255,0.15); }
        
        .header-right {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .school-info, .enrollment-info {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255,255,255,0.1);
          padding: 10px 16px;
          border-radius: 12px;
          backdrop-filter: blur(10px);
        }
        
        .school-icon, .calendar-icon {
          font-size: 20px;
          color: #27ae60;
        }
        
        .school-details, .enrollment-details {
          display: flex;
          flex-direction: column;
        }
        
        .school-label, .enrollment-label {
          font-size: 10px;
          opacity: 0.7;
          color: white;
        }
        
        .school-name, .enrollment-date {
          font-size: 13px;
          font-weight: 500;
          color: white;
        }
        
        .quick-stats {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-around;
          margin-top: 25px;
          padding-top: 20px;
          border-top: 1px solid rgba(255,255,255,0.15);
        }
        
        .stat-item {
          text-align: center;
        }
        
        .stat-value {
          display: block;
          font-size: 20px;
          font-weight: bold;
          color: white;
        }
        
        .stat-label {
          font-size: 11px;
          opacity: 0.7;
          color: white;
        }
        
        .stat-divider {
          width: 1px;
          background: rgba(255,255,255,0.2);
        }
        
        @media (max-width: 768px) {
          .header-background { padding: 20px; }
          .header-content { flex-direction: column; align-items: flex-start; }
          .header-left { flex-direction: row; align-items: center; width: 100%; }
          .student-welcome h1 { font-size: 18px; }
          .student-avatar { width: 50px; height: 50px; font-size: 24px; }
          .student-badges { gap: 6px; }
          .badge { padding: 4px 10px; font-size: 11px; }
          .header-right { width: 100%; }
          .school-info, .enrollment-info { padding: 8px 12px; }
          .school-icon, .calendar-icon { font-size: 16px; }
          .school-name, .enrollment-date { font-size: 12px; }
          .quick-stats { flex-wrap: wrap; gap: 15px; justify-content: space-between; }
          .stat-item { flex: 1; min-width: 80px; }
          .stat-value { font-size: 16px; }
          .stat-label { font-size: 10px; }
          .stat-divider { display: none; }
        }
        
        @media (max-width: 480px) {
          .header-background { padding: 16px; }
          .header-left { flex-direction: column; align-items: flex-start; }
          .student-welcome h1 { font-size: 16px; }
          .greeting { display: block; margin-bottom: 4px; }
          .student-badges { flex-wrap: wrap; }
          .quick-stats { gap: 10px; }
          .stat-item { min-width: 70px; }
        }
      `}</style>
    </div>
  );
};

export default StudentHeader;