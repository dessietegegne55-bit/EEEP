// eeep-frontend/src/pages/teacher/components/OverviewTab.js
// COMPLETE FIXED - Subject-based data, FULLY RESPONSIVE (Mobile + PC)

import React, { useState, useEffect } from 'react';
import { 
  FaCalendarAlt, FaSchool, FaQuestionCircle, FaBook, FaYoutube, 
  FaChartLine, FaUsers, FaFileAlt, FaCheckCircle, FaClock, 
  FaStar, FaGraduationCap, FaArrowRight, FaBrain, FaLanguage, FaCalculator
} from 'react-icons/fa';

const OverviewTab = ({ stats, teacherSubject, teacherDepartment, setActiveMenu, primaryColor }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [recentActivities, setRecentActivities] = useState([]);

  // Handle window resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if teacher is English or Mathematics (for Scholastic Aptitude)
  const isEnglishTeacher = teacherSubject === 'English';
  const isMathTeacher = teacherSubject === 'Mathematics';
  const isScholasticAptitudeTeacher = isEnglishTeacher || isMathTeacher;

  // Get subject icon
  const getSubjectIcon = () => {
    if (teacherSubject === 'English') return <FaLanguage />;
    if (teacherSubject === 'Mathematics') return <FaCalculator />;
    if (teacherSubject === 'Biology' || teacherSubject === 'Chemistry' || teacherSubject === 'Physics') return '🔬';
    if (teacherSubject === 'History' || teacherSubject === 'Geography' || teacherSubject === 'Economics') return '📚';
    if (teacherSubject === 'Citizenship Education') return '⚖️';
    if (teacherSubject?.includes('Scholastic Aptitude')) return <FaBrain />;
    return <FaGraduationCap />;
  };

  // Get department icon
  const getDepartmentIcon = () => {
    return teacherDepartment === 'Natural Science' ? '🔬' : teacherDepartment === 'Social Science' ? '📚' : '📖';
  };

  // Get department description
  const getDepartmentDescription = () => {
    if (teacherDepartment === 'Natural Science') {
      return 'Teaching scientific principles, experiments, and analytical thinking to prepare students for science and technology fields.';
    } else if (teacherDepartment === 'Social Science') {
      return 'Teaching social sciences, humanities, and critical thinking to prepare students for social science and arts fields.';
    }
    return 'Teaching core subjects that are essential for all students regardless of their chosen field.';
  };

  // Get subject-specific description
  const getSubjectDescription = () => {
    if (teacherSubject === 'English') {
      return 'Focus on grammar, literature, writing skills, and reading comprehension. Prepare students for English part of Scholastic Aptitude.';
    }
    if (teacherSubject === 'Mathematics') {
      return 'Focus on algebra, geometry, calculus, and problem-solving. Prepare students for Mathematics part of Scholastic Aptitude.';
    }
    if (teacherSubject?.includes('Scholastic Aptitude')) {
      return 'Specialized preparation for university entrance examination. Focus on exam strategies and key concepts.';
    }
    if (teacherSubject === 'Biology') {
      return 'Study of living organisms, cells, genetics, and ecosystems.';
    }
    if (teacherSubject === 'Chemistry') {
      return 'Study of matter, chemical reactions, and periodic table.';
    }
    if (teacherSubject === 'Physics') {
      return 'Study of motion, forces, energy, and electricity.';
    }
    if (teacherSubject === 'History') {
      return 'Study of past events, civilizations, and historical figures.';
    }
    if (teacherSubject === 'Geography') {
      return 'Study of Earth\'s features, climate, and human geography.';
    }
    if (teacherSubject === 'Economics') {
      return 'Study of production, consumption, and distribution of goods.';
    }
    if (teacherSubject === 'Citizenship Education') {
      return 'Study of civic rights, responsibilities, and government systems.';
    }
    return 'Comprehensive study materials and exam preparation for students.';
  };

  // Get subject-specific exam types
  const getExamTypes = () => {
    const baseTypes = [
      { id: 'past', label: 'Past Exam', icon: <FaCalendarAlt />, color: '#f39c12', description: 'Official past exam papers from NEAEA' },
      { id: 'model', label: 'Model Exam', icon: <FaSchool />, color: '#2ecc71', description: 'Practice exams from top preparatory schools' },
      { id: 'mock', label: 'Mock Exam', icon: <FaChartLine />, color: '#9b59b6', description: 'Full-length simulation for final preparation' },
      { id: 'quiz', label: 'Quiz', icon: <FaQuestionCircle />, color: '#e74c3c', description: 'Chapter/Unit quizzes for quick assessment' }
    ];

    // Add Scholastic Aptitude types for English and Math teachers
    if (isScholasticAptitudeTeacher) {
      baseTypes.push({
        id: 'scholastic',
        label: isEnglishTeacher ? 'Scholastic Aptitude - English' : 'Scholastic Aptitude - Mathematics',
        icon: <FaBrain />,
        color: '#8e44ad',
        description: 'University entrance exam preparation for Grade 12 students'
      });
    }

    return baseTypes;
  };

  const examTypes = getExamTypes();

  // Get stats with proper values
  const getStatValue = (title) => {
    const stat = stats?.find(s => s.title === title);
    return stat?.value !== undefined ? stat.value : 0;
  };

  // Quick action buttons based on subject
  const getQuickActions = () => {
    const actions = [
      { id: 'past', label: 'Create Past Exam', icon: <FaCalendarAlt />, type: 'past', action: () => setActiveMenu('createExam') },
      { id: 'model', label: 'Create Model Exam', icon: <FaSchool />, type: 'model', action: () => setActiveMenu('createExam') },
      { id: 'quiz', label: 'Create Quiz', icon: <FaQuestionCircle />, type: 'quiz', action: () => setActiveMenu('createExam') },
      { id: 'materials', label: 'Upload Materials', icon: <FaBook />, type: 'textbook', action: () => setActiveMenu('materials') },
      { id: 'youtube', label: 'Add YouTube Video', icon: <FaYoutube />, type: 'youtube', action: () => setActiveMenu('materials') }
    ];

    // Add SA specific action
    if (isScholasticAptitudeTeacher) {
      actions.splice(2, 0, {
        id: 'scholastic',
        label: isEnglishTeacher ? 'Create SA - English' : 'Create SA - Math',
        icon: <FaBrain />,
        type: 'scholastic',
        action: () => setActiveMenu('createExam')
      });
    }

    return actions;
  };

  return (
    <div className="overview-tab">
      {/* Welcome Section */}
      <div className="welcome-section" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}>
        <div className="welcome-content">
          <div className="welcome-text">
            <h2>
              <span className="welcome-icon-small">{getSubjectIcon()}</span>
              Welcome back, Teacher! 👨‍🏫
            </h2>
            <p className="welcome-subtitle">
              You are teaching <strong>{teacherSubject}</strong> in the <strong>{teacherDepartment}</strong> department.
            </p>
            <p className="department-description">{getSubjectDescription()}</p>
          </div>
          <div className="welcome-icon">
            <span className="dept-icon">{getDepartmentIcon()}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards - Responsive Grid */}
      <div className="stats-grid">
        {stats && stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderTopColor: stat.color || primaryColor }}>
            <div className="stat-icon" style={{ background: stat.color || primaryColor }}>
              <span className="stat-emoji">{stat.icon}</span>
            </div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Subject Overview Card */}
      <div className="subjects-overview">
        <h3>
          <FaChartLine /> Subject Overview: {teacherSubject}
          {isScholasticAptitudeTeacher && <span className="sa-badge" style={{ background: '#8e44ad' }}>SA Ready</span>}
        </h3>
        <div className="subject-cards">
          <div className="subject-card" style={{ borderColor: primaryColor }}>
            <div className="subject-header" style={{ background: primaryColor }}>
              <span className="subject-icon">{getSubjectIcon()}</span>
              <h4>{teacherSubject}</h4>
            </div>
            <div className="subject-stats">
              <div className="stat">
                <FaUsers />
                <span>Students</span>
                <strong>{getStatValue('Students')}</strong>
              </div>
              <div className="stat">
                <FaFileAlt />
                <span>Exams</span>
                <strong>{getStatValue('My Exams')}</strong>
              </div>
              <div className="stat">
                <FaChartLine />
                <span>Avg Score</span>
                <strong>{getStatValue('Avg Score')}%</strong>
              </div>
              <div className="stat">
                <FaCheckCircle />
                <span>Published</span>
                <strong>{getStatValue('Published') || 0}</strong>
              </div>
            </div>
            <div className="subject-actions">
              <button onClick={() => setActiveMenu('exams')} className="btn-view" style={{ borderColor: primaryColor, color: primaryColor }}>
                View All Exams <FaArrowRight />
              </button>
              <button onClick={() => setActiveMenu('createExam')} className="btn-create" style={{ background: primaryColor }}>
                Create New Exam
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Exam Types Section */}
      <div className="exam-types-section">
        <h3>📝 Available Exam Types</h3>
        <div className="exam-types-grid">
          {examTypes.map((type, index) => (
            <div key={index} className="exam-type-card" style={{ borderTopColor: type.color }}>
              <div className="exam-type-icon" style={{ color: type.color }}>{type.icon}</div>
              <div className="exam-type-info">
                <h4>{type.label}</h4>
                <p>{type.description}</p>
              </div>
              <button 
                onClick={() => setActiveMenu('createExam')} 
                className="exam-type-btn"
                style={{ background: type.color }}
              >
                Create <FaArrowRight />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h3>⚡ Quick Actions</h3>
        <div className="quick-actions-grid">
          {getQuickActions().map((action, index) => (
            <button 
              key={index} 
              onClick={action.action} 
              className={`quick-action ${action.type}`}
              style={{ background: action.type === 'scholastic' ? '#8e44ad' : 
                       action.type === 'past' ? '#f39c12' :
                       action.type === 'model' ? '#2ecc71' :
                       action.type === 'quiz' ? '#e74c3c' :
                       action.type === 'textbook' ? '#3498db' : '#e74c3c' }}
            >
              {action.icon} {!isMobile && action.label}
              {isMobile && action.label.length > 15 ? action.label.substring(0, 12) + '...' : action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tips Section for SA Teachers */}
      {isScholasticAptitudeTeacher && (
        <div className="tips-section" style={{ borderLeftColor: '#8e44ad', background: '#F4ECF7' }}>
          <div className="tips-icon">🧠</div>
          <div className="tips-content">
            <h4>Scholastic Aptitude Ready!</h4>
            <p>
              As a {teacherSubject} teacher, you can create specialized Scholastic Aptitude exams 
              to help Grade 12 students prepare for university entrance examinations. 
              These exams focus on critical thinking and exam-specific strategies.
            </p>
          </div>
        </div>
      )}

      <style>{`
        .overview-tab { 
          padding: 24px; 
          background: #f8fafc;
          min-height: 100vh;
        }
        
        /* Welcome Section */
        .welcome-section {
          border-radius: 24px;
          padding: 28px 32px;
          margin-bottom: 28px;
          color: white;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .welcome-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }
        
        .welcome-text {
          flex: 1;
        }
        
        .welcome-text h2 {
          margin: 0 0 12px 0;
          font-size: 28px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .welcome-icon-small {
          font-size: 32px;
        }
        
        .welcome-subtitle {
          margin: 0 0 8px 0;
          font-size: 16px;
          opacity: 0.95;
        }
        
        .department-description {
          font-size: 14px;
          opacity: 0.85;
          max-width: 600px;
          line-height: 1.5;
          margin: 0;
        }
        
        .welcome-icon {
          font-size: 100px;
          opacity: 0.25;
        }
        
        .dept-icon {
          font-size: 100px;
        }
        
        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 28px;
        }
        
        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: all 0.3s ease;
          border-top: 3px solid;
        }
        
        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        }
        
        .stat-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-emoji {
          font-size: 26px;
        }
        
        .stat-info h3 {
          margin: 0 0 4px 0;
          font-size: 24px;
          font-weight: 700;
          color: #1e293b;
        }
        
        .stat-info p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
          font-weight: 500;
        }
        
        /* Subject Overview */
        .subjects-overview {
          margin-bottom: 28px;
        }
        
        .subjects-overview h3 {
          margin: 0 0 16px 0;
          font-size: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #1e293b;
        }
        
        .sa-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          color: white;
          font-weight: 500;
          margin-left: 8px;
        }
        
        .subject-cards {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .subject-card {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          border-left: 4px solid;
          transition: all 0.3s;
        }
        
        .subject-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
        }
        
        .subject-header {
          padding: 16px 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
        }
        
        .subject-icon {
          font-size: 28px;
        }
        
        .subject-header h4 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }
        
        .subject-stats {
          padding: 20px 24px;
          display: flex;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 16px;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .subject-stats .stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        
        .subject-stats .stat svg {
          font-size: 18px;
          color: #94a3b8;
        }
        
        .subject-stats .stat strong {
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
        }
        
        .subject-actions {
          padding: 16px 24px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .btn-view, .btn-create {
          padding: 8px 20px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        
        .btn-view {
          background: white;
          border: 1px solid;
        }
        
        .btn-view:hover {
          background: #f8f9fa;
          transform: translateX(4px);
        }
        
        .btn-create {
          border: none;
          color: white;
        }
        
        .btn-create:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }
        
        /* Exam Types Section */
        .exam-types-section {
          margin-bottom: 28px;
        }
        
        .exam-types-section h3 {
          margin: 0 0 16px 0;
          font-size: 18px;
          color: #1e293b;
        }
        
        .exam-types-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 16px;
        }
        
        .exam-type-card {
          background: white;
          border-radius: 16px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-top: 3px solid;
          transition: all 0.3s;
        }
        
        .exam-type-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }
        
        .exam-type-icon {
          font-size: 32px;
        }
        
        .exam-type-info {
          flex: 1;
        }
        
        .exam-type-info h4 {
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }
        
        .exam-type-info p {
          margin: 0;
          font-size: 11px;
          color: #64748b;
        }
        
        .exam-type-btn {
          padding: 6px 12px;
          border: none;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s;
        }
        
        .exam-type-btn:hover {
          opacity: 0.9;
          transform: translateX(2px);
        }
        
        /* Quick Actions */
        .quick-actions-section {
          background: white;
          border-radius: 20px;
          padding: 20px 24px;
          margin-bottom: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .quick-actions-section h3 {
          margin: 0 0 16px 0;
          font-size: 18px;
          color: #1e293b;
        }
        
        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 12px;
        }
        
        .quick-action {
          padding: 12px 16px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
          color: white;
        }
        
        .quick-action:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }
        
        /* Tips Section */
        .tips-section {
          display: flex;
          gap: 16px;
          padding: 20px;
          border-radius: 16px;
          border-left: 4px solid;
        }
        
        .tips-icon {
          font-size: 32px;
        }
        
        .tips-content h4 {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: #1e293b;
        }
        
        .tips-content p {
          margin: 0;
          font-size: 13px;
          color: #475569;
          line-height: 1.5;
        }
        
        /* =========================================== */
        /* MOBILE RESPONSIVE (max-width: 768px) */
        /* =========================================== */
        @media (max-width: 768px) {
          .overview-tab { 
            padding: 16px; 
          }
          
          .welcome-section {
            padding: 20px;
          }
          
          .welcome-text h2 {
            font-size: 20px;
          }
          
          .welcome-icon-small {
            font-size: 24px;
          }
          
          .welcome-subtitle {
            font-size: 14px;
          }
          
          .department-description {
            font-size: 12px;
          }
          
          .welcome-icon {
            display: none;
          }
          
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
          }
          
          .stat-emoji {
            font-size: 22px;
          }
          
          .stat-info h3 {
            font-size: 20px;
          }
          
          .stat-info p {
            font-size: 10px;
          }
          
          .subject-header {
            padding: 12px 16px;
          }
          
          .subject-icon {
            font-size: 24px;
          }
          
          .subject-header h4 {
            font-size: 16px;
          }
          
          .subject-stats {
            padding: 16px;
            gap: 12px;
          }
          
          .subject-stats .stat strong {
            font-size: 16px;
          }
          
          .subject-actions {
            padding: 12px 16px;
            flex-direction: column;
          }
          
          .btn-view, .btn-create {
            justify-content: center;
            width: 100%;
          }
          
          .exam-types-grid {
            grid-template-columns: 1fr;
          }
          
          .exam-type-card {
            padding: 14px;
          }
          
          .exam-type-icon {
            font-size: 28px;
          }
          
          .quick-actions-section {
            padding: 16px;
          }
          
          .quick-actions-grid {
            grid-template-columns: 1fr;
          }
          
          .quick-action {
            justify-content: center;
            padding: 10px;
          }
          
          .tips-section {
            flex-direction: column;
            text-align: center;
          }
        }
        
        /* =========================================== */
        /* SMALL MOBILE (max-width: 480px) */
        /* =========================================== */
        @media (max-width: 480px) {
          .overview-tab { 
            padding: 12px; 
          }
          
          .welcome-section {
            padding: 16px;
          }
          
          .welcome-text h2 {
            font-size: 18px;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .stats-grid .stat-card:last-child {
            margin-bottom: 0;
          }
          
          .subject-stats {
            flex-direction: column;
            align-items: stretch;
          }
          
          .subject-stats .stat {
            flex-direction: row;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f0f0f0;
          }
          
          .subject-stats .stat:last-child {
            border-bottom: none;
          }
          
          .subject-stats .stat svg {
            order: 1;
          }
          
          .subject-stats .stat span {
            order: 2;
            flex: 1;
          }
          
          .subject-stats .stat strong {
            order: 3;
          }
        }
      `}</style>
    </div>
  );
};

export default OverviewTab;