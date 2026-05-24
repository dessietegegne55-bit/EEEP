// eeep-frontend/src/pages/student/components/StudentProgressTab.js
import React, { useState, useEffect } from 'react';
import { FaChartLine, FaCheckCircle, FaClock, FaTrophy, FaBook, FaClipboardList, FaStar, FaFire } from 'react-icons/fa';

const StudentProgressTab = ({ stats, studentData, primaryColor = '#27ae60' }) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const completionRate = stats.totalExams > 0
        ? Math.round((stats.completedExams / stats.totalExams) * 100)
        : 0;

    const getPerformanceLevel = (score) => {
        if (score >= 90) return { level: 'Outstanding', color: '#27ae60', icon: '🌟', message: 'Excellent work! Keep it up!' };
        if (score >= 80) return { level: 'Excellent', color: '#2ecc71', icon: '⭐', message: 'Great performance!' };
        if (score >= 70) return { level: 'Good', color: '#3498db', icon: '👍', message: 'Good job! Keep improving!' };
        if (score >= 60) return { level: 'Satisfactory', color: '#f39c12', icon: '📘', message: 'You can do better!' };
        if (score >= 50) return { level: 'Needs Improvement', color: '#e67e22', icon: '⚠️', message: 'More practice needed!' };
        return { level: 'Needs Attention', color: '#e74c3c', icon: '🔴', message: 'Let\'s work harder!' };
    };

    const performance = getPerformanceLevel(stats.averageScore || 0);

    const progressCards = [
        {
            title: 'Total Exams',
            value: stats.totalExams || 0,
            icon: <FaClipboardList />,
            color: '#3498db',
            description: 'Available exams'
        },
        {
            title: 'Completed',
            value: stats.completedExams || 0,
            icon: <FaCheckCircle />,
            color: '#27ae60',
            description: 'Exams finished'
        },
        {
            title: 'In Progress',
            value: stats.inProgressExams || 0,
            icon: <FaClock />,
            color: '#f39c12',
            description: 'Currently taking'
        },
        {
            title: 'Average Score',
            value: `${stats.averageScore || 0}%`,
            icon: <FaTrophy />,
            color: performance.color,
            description: 'Overall performance'
        }
    ];

    return (
        <div className="student-progress-tab">
            {/* Header */}
            <div className="progress-header">
                <div>
                    <h2><FaChartLine /> My Progress</h2>
                    <p>Track your learning journey and performance</p>
                </div>
                <div className="performance-badge-large" style={{ background: performance.color }}>
                    <span className="badge-icon-large">{performance.icon}</span>
                    <div>
                        <span className="badge-level">{performance.level}</span>
                        <span className="badge-message">{performance.message}</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="progress-stats-grid">
                {progressCards.map((card, index) => (
                    <div key={index} className="progress-stat-card" style={{ borderTopColor: card.color }}>
                        <div className="stat-icon-wrapper" style={{ background: `${card.color}15`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div className="stat-content">
                            <h3 style={{ color: card.color }}>{card.value}</h3>
                            <p className="stat-title">{card.title}</p>
                            <p className="stat-description">{card.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Completion Progress */}
            <div className="completion-section">
                <h3><FaFire /> Completion Progress</h3>
                <div className="completion-card">
                    <div className="completion-header">
                        <span>Exams Completed</span>
                        <span className="completion-percentage" style={{ color: primaryColor }}>
                            {completionRate}%
                        </span>
                    </div>
                    <div className="completion-bar-container">
                        <div
                            className="completion-bar-fill"
                            style={{
                                width: `${completionRate}%`,
                                background: `linear-gradient(90deg, ${primaryColor}, ${primaryColor}dd)`
                            }}
                        >
                            <span className="completion-bar-text">
                                {stats.completedExams} / {stats.totalExams}
                            </span>
                        </div>
                    </div>
                    <p className="completion-message">
                        {completionRate === 100 ? '🎉 Amazing! You\'ve completed all exams!' :
                            completionRate >= 75 ? '💪 Great progress! Keep going!' :
                                completionRate >= 50 ? '📚 You\'re halfway there!' :
                                    completionRate >= 25 ? '🚀 Good start! Keep it up!' :
                                        '📖 Start your learning journey!'}
                    </p>
                </div>
            </div>

            {/* Performance Analysis */}
            <div className="performance-section">
                <h3><FaStar /> Performance Analysis</h3>
                <div className="performance-card">
                    <div className="performance-meter">
                        <div className="meter-container">
                            <svg viewBox="0 0 200 120" className="meter-svg">
                                {/* Background arc */}
                                <path
                                    d="M 20 100 A 80 80 0 0 1 180 100"
                                    fill="none"
                                    stroke="#e0e0e0"
                                    strokeWidth="20"
                                    strokeLinecap="round"
                                />
                                {/* Progress arc */}
                                <path
                                    d="M 20 100 A 80 80 0 0 1 180 100"
                                    fill="none"
                                    stroke={performance.color}
                                    strokeWidth="20"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(stats.averageScore || 0) * 2.51} 251`}
                                    style={{ transition: 'stroke-dasharray 1s ease' }}
                                />
                            </svg>
                            <div className="meter-value">
                                <span className="meter-score" style={{ color: performance.color }}>
                                    {stats.averageScore || 0}%
                                </span>
                                <span className="meter-label">Average</span>
                            </div>
                        </div>
                    </div>

                    <div className="performance-details">
                        <div className="performance-level" style={{ background: `${performance.color}15`, borderColor: performance.color }}>
                            <span className="level-icon">{performance.icon}</span>
                            <div>
                                <strong style={{ color: performance.color }}>{performance.level}</strong>
                                <p>{performance.message}</p>
                            </div>
                        </div>

                        <div className="performance-tips">
                            <h4>💡 Tips to Improve:</h4>
                            <ul>
                                <li>📚 Review study materials regularly</li>
                                <li>📝 Practice with more quizzes</li>
                                <li>🎥 Attend live sessions with teachers</li>
                                <li>💬 Ask questions when you need help</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Materials Progress */}
            <div className="materials-section">
                <h3><FaBook /> Study Materials</h3>
                <div className="materials-card">
                    <div className="materials-stat">
                        <div className="materials-icon">
                            <FaBook />
                        </div>
                        <div className="materials-info">
                            <h4>{stats.materialsCount || 0}</h4>
                            <p>Materials Available</p>
                        </div>
                    </div>
                    <p className="materials-message">
                        Access study materials, notes, and resources to improve your understanding.
                    </p>
                </div>
            </div>

            <style>{`
        .student-progress-tab {
          padding: 24px;
          background: #f8fafc;
          min-height: 100vh;
        }

        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .progress-header h2 {
          margin: 0 0 8px 0;
          font-size: 28px;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .progress-header p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
        }

        .performance-badge-large {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          border-radius: 16px;
          color: white;
        }

        .badge-icon-large {
          font-size: 32px;
        }

        .badge-level {
          display: block;
          font-size: 16px;
          font-weight: 600;
        }

        .badge-message {
          display: block;
          font-size: 12px;
          opacity: 0.9;
        }

        .progress-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
          margin-bottom: 28px;
        }

        .progress-stat-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-top: 4px solid;
          transition: all 0.3s;
        }

        .progress-stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        }

        .stat-icon-wrapper {
          width: 60px;
          height: 60px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin-bottom: 16px;
        }

        .stat-content h3 {
          margin: 0 0 8px 0;
          font-size: 32px;
          font-weight: 700;
        }

        .stat-title {
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }

        .stat-description {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }

        .completion-section,
        .performance-section,
        .materials-section {
          margin-bottom: 28px;
        }

        .completion-section h3,
        .performance-section h3,
        .materials-section h3 {
          margin: 0 0 16px 0;
          font-size: 20px;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .completion-card,
        .performance-card,
        .materials-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .completion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 14px;
          color: #64748b;
        }

        .completion-percentage {
          font-size: 24px;
          font-weight: 700;
        }

        .completion-bar-container {
          height: 40px;
          background: #f1f5f9;
          border-radius: 20px;
          overflow: hidden;
          position: relative;
        }

        .completion-bar-fill {
          height: 100%;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: width 1s ease;
          position: relative;
        }

        .completion-bar-text {
          color: white;
          font-weight: 600;
          font-size: 14px;
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }

        .completion-message {
          margin: 12px 0 0 0;
          text-align: center;
          font-size: 14px;
          color: #64748b;
        }

        .performance-card {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
        }

        .performance-meter {
          flex: 1;
          min-width: 250px;
          display: flex;
          justify-content: center;
        }

        .meter-container {
          position: relative;
          width: 200px;
          height: 120px;
        }

        .meter-svg {
          width: 100%;
          height: 100%;
        }

        .meter-value {
          position: absolute;
          bottom: 10px;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
        }

        .meter-score {
          display: block;
          font-size: 36px;
          font-weight: 700;
        }

        .meter-label {
          display: block;
          font-size: 12px;
          color: #64748b;
        }

        .performance-details {
          flex: 1;
          min-width: 250px;
        }

        .performance-level {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-radius: 12px;
          border-left: 4px solid;
          margin-bottom: 20px;
        }

        .level-icon {
          font-size: 32px;
        }

        .performance-level strong {
          display: block;
          font-size: 16px;
          margin-bottom: 4px;
        }

        .performance-level p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .performance-tips h4 {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #1e293b;
        }

        .performance-tips ul {
          margin: 0;
          padding-left: 20px;
        }

        .performance-tips li {
          margin-bottom: 8px;
          font-size: 13px;
          color: #64748b;
        }

        .materials-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .materials-stat {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .materials-icon {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          color: white;
        }

        .materials-info h4 {
          margin: 0 0 4px 0;
          font-size: 32px;
          font-weight: 700;
          color: #1e293b;
        }

        .materials-info p {
          margin: 0;
          font-size: 14px;
          color: #64748b;
        }

        .materials-message {
          margin: 0;
          font-size: 13px;
          color: #64748b;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .student-progress-tab {
            padding: 16px;
          }

          .progress-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .progress-header h2 {
            font-size: 22px;
          }

          .performance-badge-large {
            width: 100%;
            justify-content: center;
          }

          .progress-stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }

          .stat-icon-wrapper {
            width: 50px;
            height: 50px;
            font-size: 24px;
          }

          .stat-content h3 {
            font-size: 24px;
          }

          .performance-card {
            flex-direction: column;
            gap: 20px;
          }

          .completion-bar-container {
            height: 32px;
          }

          .completion-bar-text {
            font-size: 12px;
          }
        }

        @media (max-width: 480px) {
          .progress-stats-grid {
            grid-template-columns: 1fr;
          }

          .badge-level {
            font-size: 14px;
          }

          .badge-message {
            font-size: 11px;
          }
        }
      `}</style>
        </div>
    );
};

export default StudentProgressTab;
