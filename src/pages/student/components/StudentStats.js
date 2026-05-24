// eeep-frontend/src/pages/student/components/StudentStats.js
// COMPLETE FIXED - Proper JSX structure

import React from 'react';

const StudentStats = ({ stats, primaryColor = '#27ae60' }) => {
  if (!stats || stats.length === 0) {
    return null;
  }

  return (
    <div className="stats-grid">
      {stats.map((stat, index) => (
        <div key={index} className="stat-card">
          <div className="stat-icon" style={{ background: primaryColor }}>
            {stat.icon}
          </div>
          <div className="stat-info">
            <h3 style={{ color: primaryColor }}>{stat.value}</h3>
            <p>{stat.title}</p>
          </div>
        </div>
      ))}

      <style>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: transform 0.2s;
        }
        
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: white;
        }
        
        .stat-info h3 {
          margin: 0 0 5px 0;
          font-size: 24px;
          font-weight: bold;
        }
        
        .stat-info p {
          margin: 0;
          font-size: 13px;
          color: #666;
        }
        
        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
          .stat-card {
            padding: 14px;
          }
          .stat-icon {
            width: 44px;
            height: 44px;
            font-size: 20px;
          }
          .stat-info h3 {
            font-size: 20px;
          }
          .stat-info p {
            font-size: 11px;
          }
        }
        
        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .stat-card {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentStats;