// eeep-frontend/src/pages/student/components/StudentExamsTab.js
// COMPLETE FIXED - Scholastic Aptitude as subject with English & Math parts

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCalendarAlt, FaSchool, FaFlask, FaPlay, FaSpinner,
  FaSearch, FaTimesCircle, FaArrowLeft, FaChevronRight,
  FaStar, FaClock, FaBookOpen, FaLock, FaBrain
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentExamsTab = ({ studentDepartment, studentGrade, primaryColor = '#27ae60' }) => {
  const navigate = useNavigate();

  // ============================================
  // STATE
  // ============================================
  const [view, setView] = useState('subjects');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedSAPart, setSelectedSAPart] = useState(null); // For SA: English or Math part
  const [selectedExamType, setSelectedExamType] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [examTypes, setExamTypes] = useState([]);
  const [years, setYears] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  // ============================================
  // CHECK IF STUDENT CAN SEE EXAMS (Grade 12 only)
  // ============================================
  const canSeeExams = studentGrade === 12;

  // ============================================
  // HELPER FUNCTIONS
  // ============================================
  const getSubjectIcon = (subjectName) => {
    const icons = {
      'Biology': '🔬', 'Chemistry': '🧪', 'Physics': '⚡',
      'Mathematics': '📐', 'English': '📖', 'History': '📜',
      'Geography': '🌍', 'Economics': '📈', 'Citizenship Education': '⚖️',
      'Scholastic Aptitude': '🧠'
    };
    return icons[subjectName] || '📚';
  };

  const getExamTypeIcon = (type) => {
    switch (type) {
      case 'past': return <FaCalendarAlt style={{ color: '#f39c12' }} />;
      case 'model': return <FaSchool style={{ color: '#2ecc71' }} />;
      case 'mock': return <FaFlask style={{ color: '#9b59b6' }} />;
      default: return <FaBookOpen style={{ color: '#3498db' }} />;
    }
  };

  const getExamTypeLabel = (type) => {
    switch (type) {
      case 'past': return { label: 'National Entrance Exam', color: '#f39c12', bg: '#fff3e0', icon: '📜', description: 'Official past exam papers from NEAEA' };
      case 'model': return { label: 'Model Exam', color: '#2ecc71', bg: '#e8f5e9', icon: '📝', description: 'Practice exams from top preparatory schools' };
      case 'mock': return { label: 'Mock Exam', color: '#9b59b6', bg: '#f3e8ff', icon: '🧪', description: 'Full-length simulation for final preparation' };
      default: return { label: 'Exam', color: '#3498db', bg: '#e8f4fd', icon: '📚', description: 'Practice exam' };
    }
  };

  const getSAPartIcon = (partName) => {
    if (partName.includes('English')) return '📖';
    if (partName.includes('Mathematics')) return '🧮';
    return '🧠';
  };

  // ============================================
  // API CALLS
  // ============================================
  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/exam-subjects`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSubjects(data.data.subjects || []);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExamTypes = useCallback(async (subjectName, gradeLevel = 12) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/exam-types?subjectId=${encodeURIComponent(subjectName)}&gradeLevel=${gradeLevel}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExamTypes(data.data.examTypes || []);
      }
    } catch (error) {
      console.error('Error fetching exam types:', error);
      toast.error('Failed to load exam types');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchYears = useCallback(async (subjectName, examType, gradeLevel = 12) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/exam-years?subjectId=${encodeURIComponent(subjectName)}&examType=${examType}&gradeLevel=${gradeLevel}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setYears(data.data.years || []);
      }
    } catch (error) {
      console.error('Error fetching years:', error);
      toast.error('Failed to load years');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExamsByYear = useCallback(async (subjectName, examType, year, gradeLevel = 12) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let url = `${API_URL}/student/exams-by-year?subjectId=${encodeURIComponent(subjectName)}&examType=${examType}&gradeLevel=${gradeLevel}`;
      if (year) {
        url += `&year=${year}`;
      }
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExams(data.data.exams || []);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    if (canSeeExams) {
      fetchSubjects();
    } else {
      setLoading(false);
    }
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchSubjects, canSeeExams]);

  // ============================================
  // EVENT HANDLERS
  // ============================================
  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);

    // Check if this is Scholastic Aptitude subject
    if (subject.name === 'Scholastic Aptitude') {
      // Show SA parts (English Part & Mathematics Part)
      setView('sa-parts');
    } else {
      // Regular subject - show exam types
      fetchExamTypes(subject.name);
      setView('examTypes');
    }
  };

  const handleSAPartClick = (saSubject) => {
    setSelectedSAPart(saSubject);
    setSelectedSubject({ ...selectedSubject, name: saSubject.name });
    fetchExamTypes(saSubject.name);
    setView('examTypes');
  };

  const handleExamTypeClick = (examType) => {
    setSelectedExamType(examType);
    fetchYears(selectedSubject.name, examType.type);
    setView('years');
  };

  const handleYearClick = (year) => {
    setSelectedYear(year);
    fetchExamsByYear(selectedSubject.name, selectedExamType.type, year.year);
    setView('exams');
  };

  const handleExamClick = (exam) => {
    navigate(`/dashboard/student/exam/${exam.id}`);
  };

  const handleBackToSubjects = () => {
    setView('subjects');
    setSelectedSubject(null);
    setSelectedSAPart(null);
    setSelectedExamType(null);
    setSelectedYear(null);
    setSelectedExam(null);
    setExamTypes([]);
    setYears([]);
    setExams([]);
  };

  const handleBackToSAParts = () => {
    setView('sa-parts');
    setSelectedSAPart(null);
    setSelectedExamType(null);
    setSelectedYear(null);
    setExamTypes([]);
    setYears([]);
    setExams([]);
  };

  const handleBackToExamTypes = () => {
    setView('examTypes');
    setSelectedExamType(null);
    setSelectedYear(null);
    setYears([]);
    setExams([]);
  };

  const handleBackToYears = () => {
    setView('years');
    setSelectedYear(null);
    setExams([]);
  };

  // ============================================
  // RENDER FUNCTIONS
  // ============================================
  const renderRestrictedAccess = () => {
    return (
      <div className="restricted-access">
        <div className="restricted-icon">🔒</div>
        <h2>Exams Available for Grade 12 Only</h2>
        <p>Past National Exams, Model Exams, Mock Exams, and Scholastic Aptitude are only available for Grade 12 students.</p>
        <p className="restricted-note">Please check back when you reach Grade 12.</p>
      </div>
    );
  };

  const renderSubjectsGrid = () => {
    const filteredSubjects = subjects.filter(subject =>
      subject.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredSubjects.length === 0) {
      return (
        <div className="empty-state">
          <FaBookOpen className="empty-icon" />
          <h3>No Exams Available</h3>
          <p>No exam papers have been published for your grade level yet.</p>
          <p>Check back later!</p>
        </div>
      );
    }

    return (
      <div className="subjects-grid">
        {filteredSubjects.map((subject) => (
          <div
            key={subject.id}
            className="subject-card"
            onClick={() => handleSubjectClick(subject)}
          >
            <div className="subject-icon-circle" style={{ background: `${primaryColor}15`, borderColor: `${primaryColor}30` }}>
              <span className="subject-emoji">{getSubjectIcon(subject.name)}</span>
            </div>
            <h3 className="subject-name">{subject.name}</h3>
            <div className="exam-stats">
              {subject.pastCount > 0 && <span className="exam-stat"><FaCalendarAlt /> {subject.pastCount} Past</span>}
              {subject.modelCount > 0 && <span className="exam-stat"><FaSchool /> {subject.modelCount} Model</span>}
              {subject.mockCount > 0 && <span className="exam-stat"><FaFlask /> {subject.mockCount} Mock</span>}
              {subject.scholasticCount > 0 && <span className="exam-stat scholastic"><FaBrain /> {subject.scholasticCount} SA</span>}
            </div>
            <button className="select-subject-btn" style={{ borderColor: primaryColor, color: primaryColor }}>
              View Exams <FaChevronRight className="btn-icon" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  // Render SA Parts (English Part & Mathematics Part)
  const renderSAParts = () => {
    const saParts = [
      {
        name: 'Scholastic Aptitude - English Part',
        displayName: '📖 English Part',
        description: 'Scholastic Aptitude English preparation',
        color: '#3b82f6'
      },
      {
        name: 'Scholastic Aptitude - Mathematics Part',
        displayName: '🧮 Mathematics Part',
        description: 'Scholastic Aptitude Mathematics preparation',
        color: '#f59e0b'
      }
    ];

    return (
      <div className="sa-parts-view">
        <button className="back-btn" onClick={handleBackToSubjects}>
          <FaArrowLeft /> Back to Subjects
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">🧠</span>
            <h2>Scholastic Aptitude</h2>
          </div>
          <p className="section-subtitle">Select a part to continue</p>
        </div>

        <div className="sa-parts-grid">
          {saParts.map((part) => (
            <div
              key={part.name}
              className="sa-part-card"
              onClick={() => handleSAPartClick(part)}
              style={{ borderTopColor: part.color }}
            >
              <div className="sa-part-icon" style={{ fontSize: '48px', marginBottom: '16px' }}>
                {part.displayName.includes('English') ? '📖' : '🧮'}
              </div>
              <h3 className="sa-part-title">{part.displayName}</h3>
              <p className="sa-part-description">{part.description}</p>
              <button className="select-part-btn" style={{ background: part.color }}>
                Select <FaChevronRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderExamTypes = () => {
    return (
      <div className="exam-types-view">
        <button className="back-btn" onClick={selectedSAPart ? handleBackToSAParts : handleBackToSubjects}>
          <FaArrowLeft /> Back to {selectedSAPart ? 'SA Parts' : 'Subjects'}
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">
              {selectedSAPart ? getSAPartIcon(selectedSAPart.displayName) : getSubjectIcon(selectedSubject?.name)}
            </span>
            <h2>{selectedSAPart ? selectedSAPart.displayName : selectedSubject?.name}</h2>
          </div>
          <p className="section-subtitle">Select exam type to continue</p>
        </div>

        <div className="exam-types-grid">
          {examTypes.map((examType) => {
            const typeInfo = getExamTypeLabel(examType.type);
            return (
              <div
                key={examType.type}
                className="exam-type-card"
                onClick={() => handleExamTypeClick(examType)}
                style={{ borderTopColor: typeInfo.color }}
              >
                <div className="exam-type-icon" style={{ color: typeInfo.color }}>
                  {getExamTypeIcon(examType.type)}
                </div>
                <h3 className="exam-type-title">{typeInfo.label}</h3>
                <p className="exam-type-description">{typeInfo.description}</p>
                <div className="exam-type-count">
                  <span className="count-badge" style={{ background: typeInfo.color }}>
                    {examType.count} Exams Available
                  </span>
                </div>
                <button className="select-exam-type-btn" style={{ background: typeInfo.color }}>
                  Browse <FaChevronRight />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderYears = () => {
    return (
      <div className="years-view">
        <button className="back-btn" onClick={handleBackToExamTypes}>
          <FaArrowLeft /> Back to Exam Types
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">
              {selectedSAPart ? getSAPartIcon(selectedSAPart.displayName) : getSubjectIcon(selectedSubject?.name)}
            </span>
            <div>
              <h2>{selectedSAPart ? selectedSAPart.displayName : selectedSubject?.name}</h2>
              <span className="exam-type-badge" style={{ background: getExamTypeLabel(selectedExamType?.type).bg, color: getExamTypeLabel(selectedExamType?.type).color }}>
                {getExamTypeLabel(selectedExamType?.type).icon} {getExamTypeLabel(selectedExamType?.type).label}
              </span>
            </div>
          </div>
          <p className="section-subtitle">Select year to continue</p>
        </div>

        <div className="years-grid">
          {years.map((year) => (
            <div
              key={year.year}
              className="year-card"
              onClick={() => handleYearClick(year)}
            >
              <div className="year-icon">📅</div>
              <h3 className="year-title">{year.year}</h3>
              <p className="year-count">{year.examCount} exams available</p>
              <button className="select-year-btn" style={{ background: primaryColor }}>
                Select <FaChevronRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderExams = () => {
    return (
      <div className="exams-view">
        <button className="back-btn" onClick={handleBackToYears}>
          <FaArrowLeft /> Back to Years
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">
              {selectedSAPart ? getSAPartIcon(selectedSAPart.displayName) : getSubjectIcon(selectedSubject?.name)}
            </span>
            <div>
              <h2>{selectedSAPart ? selectedSAPart.displayName : selectedSubject?.name}</h2>
              <div className="exam-meta-badges">
                <span className="exam-type-badge" style={{ background: getExamTypeLabel(selectedExamType?.type).bg, color: getExamTypeLabel(selectedExamType?.type).color }}>
                  {getExamTypeLabel(selectedExamType?.type).icon} {getExamTypeLabel(selectedExamType?.type).label}
                </span>
                {selectedYear && (
                  <span className="year-badge">📅 {selectedYear.year}</span>
                )}
              </div>
            </div>
          </div>
          <p className="section-subtitle">Select exam to start</p>
        </div>

        <div className="exams-list">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="exam-card"
              onClick={() => handleExamClick(exam)}
            >
              <div className="exam-icon-wrapper">
                <div className="exam-icon" style={{ background: `${getExamTypeLabel(exam.type).color}15`, color: getExamTypeLabel(exam.type).color }}>
                  {getExamTypeIcon(exam.type)}
                </div>
              </div>
              <div className="exam-info">
                <h3 className="exam-title">{exam.title}</h3>
                <div className="exam-details">
                  <span className="detail-item"><FaClock /> {exam.duration} min</span>
                  <span className="detail-item"><FaStar /> {exam.totalMarks} marks</span>
                  <span className="detail-item"><FaStar /> Pass: {exam.passingMarks || exam.totalMarks / 2}</span>
                </div>
                {exam.description && <p className="exam-description">{exam.description}</p>}
                {exam.schoolName && <p className="exam-school"><FaSchool /> {exam.schoolName}</p>}
                {exam.year && <span className="detail-item"><FaCalendarAlt /> {exam.year}</span>}
              </div>
              <button className="start-exam-btn" style={{ background: primaryColor }}>
                <FaPlay /> Start Exam
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ============================================
  // MAIN RENDER
  // ============================================

  if (!canSeeExams) {
    return renderRestrictedAccess();
  }

  if (loading && view === 'subjects') {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading available exams...</p>
      </div>
    );
  }

  return (
    <div className="student-exams-tab">
      <div className="tab-header">
        <h1>📝 National Exams & Scholastic Aptitude</h1>
        <p>Practice with past national exams, model exams, mock tests, and Scholastic Aptitude</p>
        <div className="grade-badge" style={{ background: primaryColor }}>
          <FaStar /> Grade {studentGrade} Only
        </div>
      </div>

      {/* Search Bar (only on subjects view) */}
      {view === 'subjects' && (
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              <FaTimesCircle />
            </button>
          )}
        </div>
      )}

      {view === 'subjects' && renderSubjectsGrid()}
      {view === 'sa-parts' && renderSAParts()}
      {view === 'examTypes' && renderExamTypes()}
      {view === 'years' && renderYears()}
      {view === 'exams' && renderExams()}

      <style>{`
        .student-exams-tab {
          padding: 16px 24px;
          max-width: 1400px;
          margin: 0 auto;
          background: linear-gradient(135deg, #f5f7fa 0%, #f8fafc 100%);
          min-height: 100vh;
        }

        .tab-header {
          margin-bottom: 24px;
          text-align: center;
        }

        .tab-header h1 {
          font-size: 28px;
          color: #1e293b;
          margin: 0 0 8px 0;
        }

        .tab-header p {
          color: #64748b;
          font-size: 15px;
          margin: 0 0 12px 0;
        }

        .grade-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: 30px;
          color: white;
          font-size: 13px;
          font-weight: 600;
          margin-top: 8px;
        }

        /* Restricted Access */
        .restricted-access {
          text-align: center;
          padding: 80px 20px;
          background: white;
          border-radius: 28px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          max-width: 500px;
          margin: 40px auto;
        }

        .restricted-icon {
          font-size: 80px;
          margin-bottom: 20px;
        }

        .restricted-access h2 {
          color: #1e293b;
          margin: 0 0 16px 0;
        }

        .restricted-access p {
          color: #64748b;
          margin: 8px 0;
        }

        .restricted-note {
          font-size: 13px;
          color: #f39c12;
          margin-top: 20px;
        }

        /* Search Box */
        .search-box {
          position: relative;
          margin-bottom: 28px;
          max-width: 500px;
          margin-left: auto;
          margin-right: auto;
        }

        .search-box input {
          width: 100%;
          padding: 14px 45px;
          border: 1px solid #e2e8f0;
          border-radius: 50px;
          font-size: 14px;
          background: white;
          transition: all 0.2s;
        }

        .search-box input:focus {
          outline: none;
          border-color: ${primaryColor};
          box-shadow: 0 0 0 3px ${primaryColor}20;
        }

        .search-icon {
          position: absolute;
          left: 18px;
          top: 16px;
          color: #94a3b8;
        }

        .clear-search {
          position: absolute;
          right: 18px;
          top: 14px;
          background: none;
          border: none;
          cursor: pointer;
          color: #94a3b8;
        }

        /* Back Button */
        .back-btn {
          background: none;
          border: none;
          color: ${primaryColor};
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 20px;
          padding: 8px 16px;
          border-radius: 30px;
          transition: all 0.2s;
        }

        .back-btn:hover {
          background: ${primaryColor}10;
          transform: translateX(-4px);
        }

        /* Section Header */
        .section-header {
          text-align: center;
          margin-bottom: 28px;
        }

        .subject-badge {
          display: inline-flex;
          align-items: center;
          gap: 16px;
          background: white;
          padding: 16px 32px;
          border-radius: 60px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          margin-bottom: 16px;
        }

        .subject-badge-icon {
          font-size: 40px;
        }

        .subject-badge h2 {
          margin: 0;
          font-size: 24px;
          color: #1e293b;
        }

        .section-subtitle {
          color: #64748b;
          font-size: 14px;
        }

        .exam-meta-badges {
          display: flex;
          gap: 10px;
          margin-top: 8px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .exam-type-badge, .year-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        /* Subjects Grid */
        .subjects-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }

        .subject-card {
          background: white;
          border-radius: 24px;
          padding: 28px 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.35s ease;
          border: 3px solid #27ae60;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }

        .subject-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 35px -12px rgba(39, 174, 96, 0.4);
        }

        .subject-icon-circle {
          width: 80px;
          height: 80px;
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid;
          margin: 0 auto 20px;
          transition: all 0.3s;
        }

        .subject-card:hover .subject-icon-circle {
          transform: scale(1.05) rotate(5deg);
        }

        .subject-emoji {
          font-size: 40px;
        }

        .subject-name {
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 16px 0;
        }

        .exam-stats {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .exam-stat {
          font-size: 12px;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #f8fafc;
          padding: 4px 10px;
          border-radius: 20px;
        }

        .exam-stat.scholastic {
          background: #f4ecf7;
          color: #8e44ad;
        }

        .select-subject-btn {
          background: transparent;
          border: 2px solid ${primaryColor};
          border-radius: 30px;
          padding: 10px 20px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s;
          width: 100%;
          color: ${primaryColor};
        }

        .select-subject-btn:hover {
          background: ${primaryColor};
          color: white !important;
        }

        .select-subject-btn:hover .btn-icon {
          transform: translateX(5px);
          color: white !important;
        }

        .btn-icon {
          transition: transform 0.2s;
        }

        /* SA Parts Grid */
        .sa-parts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 32px;
          max-width: 800px;
          margin: 0 auto;
        }

        .sa-part-card {
          background: white;
          border-radius: 24px;
          padding: 40px 28px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          border-top: 4px solid;
        }

        .sa-part-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 32px -12px rgba(0,0,0,0.15);
        }

        .sa-part-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .sa-part-title {
          font-size: 22px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1e293b;
        }

        .sa-part-description {
          font-size: 13px;
          color: #64748b;
          margin: 0 0 20px 0;
        }

        .select-part-btn {
          border: none;
          color: white;
          padding: 10px 20px;
          border-radius: 30px;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .select-part-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
          gap: 12px;
        }

        /* Exam Types Grid */
        .exam-types-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }

        .exam-type-card {
          background: white;
          border-radius: 24px;
          padding: 32px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          border-top: 4px solid;
        }

        .exam-type-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 32px -12px rgba(0,0,0,0.15);
        }

        .exam-type-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .exam-type-title {
          font-size: 22px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1e293b;
        }

        .exam-type-description {
          font-size: 13px;
          color: #64748b;
          margin: 0 0 16px 0;
          line-height: 1.4;
        }

        .exam-type-count {
          margin-bottom: 20px;
        }

        .count-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: white;
        }

        .select-exam-type-btn {
          border: none;
          color: white;
          padding: 10px 20px;
          border-radius: 30px;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .select-exam-type-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
          gap: 12px;
        }

        /* Years Grid */
        .years-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 24px;
        }

        .year-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          border: 1px solid #e2e8f0;
        }

        .year-card:hover {
          transform: translateY(-5px);
          border-color: ${primaryColor};
          box-shadow: 0 10px 25px -10px rgba(0,0,0,0.1);
        }

        .year-icon {
          font-size: 40px;
          margin-bottom: 12px;
        }

        .year-title {
          font-size: 24px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 8px 0;
        }

        .year-count {
          font-size: 12px;
          color: #64748b;
          margin: 0 0 16px 0;
        }

        .select-year-btn {
          border: none;
          color: white;
          padding: 8px 16px;
          border-radius: 25px;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .select-year-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        /* Exams List */
        .exams-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 8px;
        }

        .exam-card {
          background: white;
          border-radius: 20px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 20px;
          cursor: pointer;
          transition: all 0.3s;
          border: 1px solid #e2e8f0;
        }

        .exam-card:hover {
          transform: translateX(6px);
          border-color: ${primaryColor};
          box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        }

        .exam-icon-wrapper {
          flex-shrink: 0;
        }

        .exam-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
        }

        .exam-info {
          flex: 1;
        }

        .exam-title {
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 8px 0;
        }

        .exam-details {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 8px;
        }

        .detail-item {
          font-size: 12px;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .exam-description {
          font-size: 12px;
          color: #64748b;
          margin: 5px 0 0;
        }

        .exam-school {
          font-size: 11px;
          color: #94a3b8;
          margin: 5px 0 0;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .start-exam-btn {
          border: none;
          color: white;
          padding: 10px 24px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .start-exam-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 80px 20px;
          background: white;
          border-radius: 28px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .empty-icon {
          font-size: 64px;
          color: #cbd5e1;
          margin-bottom: 20px;
        }

        .empty-state h3 {
          margin: 0 0 10px 0;
          color: #1e293b;
        }

        .empty-state p {
          color: #64748b;
          margin: 5px 0;
        }

        /* Loading */
        .loading-container {
          text-align: center;
          padding: 80px;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #e2e8f0;
          border-top-color: ${primaryColor};
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive */
        @media (max-width: 1100px) {
          .subjects-grid, .exam-types-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .sa-parts-grid {
            grid-template-columns: 1fr;
            max-width: 400px;
          }
        }

        @media (max-width: 768px) {
          .student-exams-tab {
            padding: 16px;
          }

          .subjects-grid, .exam-types-grid {
            grid-template-columns: 1fr;
          }

          .exam-card {
            flex-direction: column;
            text-align: center;
          }

          .start-exam-btn {
            width: 100%;
            justify-content: center;
          }

          .exam-details {
            justify-content: center;
          }

          .subject-badge {
            flex-direction: column;
            text-align: center;
            padding: 16px 24px;
          }

          .years-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 480px) {
          .years-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentExamsTab;