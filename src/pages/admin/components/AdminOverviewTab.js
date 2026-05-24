// eeep-frontend/src/pages/admin/components/AdminOverviewTab.js
// COMPLETE - No changes needed

import React from 'react';
import {
  FaUsers, FaChalkboardTeacher, FaBuilding, FaUserCheck,
  FaClock, FaCheckCircle, FaTimesCircle, FaChartLine
} from 'react-icons/fa';

const AdminOverviewTab = ({ stats, activities, isSuperAdmin }) => {

  const statCards = [
    { title: 'Total Students', value: stats.totalStudents, icon: <FaUsers />, color: '#3498db', bg: '#EBF5FF' },
    { title: 'Total Teachers', value: stats.totalTeachers, icon: <FaChalkboardTeacher />, color: '#2ecc71', bg: '#E8F8F0' },
    { title: 'Total Schools', value: stats.totalSchools, icon: <FaBuilding />, color: '#e67e22', bg: '#FFF5E8' },
  ];

  if (isSuperAdmin) {
    statCards.push(
      { title: 'Total Sub Admins', value: stats.totalSubAdmins, icon: <FaUserCheck />, color: '#9b59b6', bg: '#F3E8FF' },
      { title: 'Active Sub Admins', value: stats.activeSubAdmins, icon: <FaCheckCircle />, color: '#2ecc71', bg: '#E8F8F0' }
    );
  } else {
    statCards.push(
      { title: 'Pending Approvals', value: stats.pendingStudents, icon: <FaClock />, color: '#f39c12', bg: '#FFF5E8' },
      { title: 'Approved Students', value: stats.approvedStudents, icon: <FaCheckCircle />, color: '#2ecc71', bg: '#E8F8F0' }
    );
  }

  return (
    <div className="overviewTab">
      <div className="statsGrid">
        {statCards.map((stat, index) => (
          <div key={index} className="statCard" style={{ borderTopColor: stat.color }}>
            <div className="statIcon" style={{ background: stat.bg, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="statInfo">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="quickActionsSection">
        <h3>Quick Actions</h3>
        <div className="quickActionsGrid">
          {isSuperAdmin ? (
            <>
              <button className="quickActionBtn super" onClick={() => window.location.href = '/dashboard/admin?tab=subAdmins'}>👥 Create Sub Admin</button>
              <button className="quickActionBtn super" onClick={() => window.location.href = '/dashboard/admin?tab=reports'}>📊 View Reports</button>
              <button className="quickActionBtn super" onClick={() => window.location.href = '/dashboard/admin?tab=settings'}>⚙️ System Settings</button>
            </>
          ) : (
            <>
              <button className="quickActionBtn sub" onClick={() => window.location.href = '/dashboard/admin?tab=teachers'}>👨‍🏫 Add Teacher</button>
              <button className="quickActionBtn sub" onClick={() => window.location.href = '/dashboard/admin?tab=schools'}>🏫 Add School</button>
              <button className="quickActionBtn sub" onClick={() => window.location.href = '/dashboard/admin?tab=students'}>✅ Approve Students</button>
            </>
          )}
        </div>
      </div>

      <div className="recentActivities">
        <h3>Recent Activities</h3>
        <div className="activitiesList">
          {activities.length === 0 ? (
            <p className="noActivities">No recent activities</p>
          ) : (
            activities.map((activity, index) => (
              <div key={index} className="activityItem">
                <div className="activityIcon">
                  {activity.type === 'student' && <FaUsers />}
                  {activity.type === 'teacher' && <FaChalkboardTeacher />}
                  {activity.type === 'school' && <FaBuilding />}
                </div>
                <div className="activityDetails">
                  <p className="activityTitle">{activity.title}</p>
                  <p className="activityDescription">{activity.description}</p>
                  <span className="activityTime">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        .overviewTab { padding: 20px; }
        .statsGrid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .statCard {
          background: white;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          border-top: 4px solid;
        }
        .statIcon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
        }
        .statInfo h3 {
          margin: 0 0 5px 0;
          font-size: 28px;
        }
        .statInfo p {
          margin: 0;
          color: #7f8c8d;
          font-size: 14px;
        }
        .quickActionsSection {
          background: white;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .quickActionsSection h3 {
          margin: 0 0 15px 0;
        }
        .quickActionsGrid {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }
        .quickActionBtn {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s;
        }
        .quickActionBtn.super { background: #f39c12; color: white; }
        .quickActionBtn.sub { background: #27ae60; color: white; }
        .quickActionBtn:hover { transform: translateY(-2px); opacity: 0.9; }
        .recentActivities {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .recentActivities h3 {
          margin: 0 0 15px 0;
        }
        .activitiesList {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .activityItem {
          display: flex;
          gap: 15px;
          padding: 10px;
          border-bottom: 1px solid #f0f0f0;
        }
        .activityIcon {
          font-size: 20px;
          color: #27ae60;
        }
        .activityDetails { flex: 1; }
        .activityTitle {
          font-weight: 500;
          margin: 0 0 5px 0;
        }
        .activityDescription {
          margin: 0 0 5px 0;
          font-size: 13px;
          color: #666;
        }
        .activityTime {
          font-size: 11px;
          color: #999;
        }
        .noActivities {
          text-align: center;
          padding: 40px;
          color: #999;
        }
      `}</style>
    </div>
  );
};

export default AdminOverviewTab;