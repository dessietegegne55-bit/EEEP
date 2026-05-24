// eeep-frontend/src/pages/teacher/components/ExamsTab.js
// COMPLETE FIXED - Mock, Model, Past exams use Year selection; 
// Regular Quizzes use Unit selection; SA Quizzes go DIRECTLY to exams (no units)
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaCalendarAlt, FaSchool, FaQuestionCircle, FaEye, FaEdit, FaTrash,
  FaCheckCircle, FaClock, FaFileAlt, FaSpinner, FaSync, FaPlus,
  FaChartLine, FaFlask, FaStar,
  FaFilter, FaTimesCircle, FaChevronDown, FaChevronUp, FaBrain,
  FaBookOpen, FaGraduationCap, FaArrowLeft, FaChevronRight
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const ExamsTab = ({ exams: propExams, teacherSubject, teacherDepartment, onRefresh, primaryColor = '#27ae60' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [view, setView] = useState('subjects');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedExamType, setSelectedExamType] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [examTypes, setExamTypes] = useState([]);
  const [years, setYears] = useState([]);
  const [units, setUnits] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [examStats, setExamStats] = useState(null);

  const isEnglishTeacher = teacherSubject === 'English';
  const isMathTeacher = teacherSubject === 'Mathematics';
  const hasScholasticAptitude = isEnglishTeacher || isMathTeacher;

  const getSubjectIcon = (subjectName) => {
    const icons = {
      'English': '📖',
      'Mathematics': '📐',
      'Biology': '🔬',
      'Chemistry': '🧪',
      'Physics': '⚡',
      'History': '📜',
      'Geography': '🌍',
      'Economics': '📈',
      'Citizenship Education': '⚖️',
      'Scholastic Aptitude - English Part': '🧠',
      'Scholastic Aptitude - Mathematics Part': '🧠'
    };
    return icons[subjectName] || '📚';
  };

  const getExamTypeIcon = (type) => {
    switch (type) {
      case 'past': return <FaCalendarAlt style={{ color: '#f39c12' }} />;
      case 'model': return <FaSchool style={{ color: '#2ecc71' }} />;
      case 'mock': return <FaFlask style={{ color: '#9b59b6' }} />;
      case 'quiz': return <FaQuestionCircle style={{ color: '#e74c3c' }} />;
      default: return <FaBookOpen style={{ color: '#3498db' }} />;
    }
  };

  const getExamTypeLabel = (type) => {
    switch (type) {
      case 'past': return { label: 'Past Exams', color: '#f39c12', bg: '#fff3e0', icon: '📜', description: 'National Ethiopian Entrance Exam Papers' };
      case 'model': return { label: 'Model Exams', color: '#2ecc71', bg: '#e8f5e9', icon: '📝', description: 'Practice exams from top preparatory schools' };
      case 'mock': return { label: 'Mock Exams', color: '#9b59b6', bg: '#f3e8ff', icon: '🧪', description: 'Full-length simulation exams' };
      case 'quiz': return { label: 'Quizzes', color: '#e74c3c', bg: '#fef2f0', icon: '❓', description: 'Chapter/Unit quizzes' };
      default: return { label: 'Exams', color: '#3498db', bg: '#e8f4fd', icon: '📚', description: 'Exams' };
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'published') {
      return <span className="status-badge published"><FaCheckCircle /> Published</span>;
    }
    return <span className="status-badge draft"><FaClock /> Draft</span>;
  };

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      if (hasScholasticAptitude) {
        const subjectsList = [];

        subjectsList.push({
          id: teacherSubject.toLowerCase(),
          name: teacherSubject,
          type: 'regular',
          icon: getSubjectIcon(teacherSubject),
          color: primaryColor,
          displayName: teacherSubject
        });

        const saName = isEnglishTeacher ? 'Scholastic Aptitude - English Part' : 'Scholastic Aptitude - Mathematics Part';
        subjectsList.push({
          id: 'scholastic',
          name: saName,
          displayName: isEnglishTeacher ? 'Scholastic Aptitude (English Part)' : 'Scholastic Aptitude (Mathematics Part)',
          type: 'scholastic',
          icon: '🧠',
          color: '#8e44ad'
        });

        setSubjects(subjectsList);
      } else {
        const singleSubject = {
          id: teacherSubject.toLowerCase(),
          name: teacherSubject,
          type: 'regular',
          icon: getSubjectIcon(teacherSubject),
          color: primaryColor,
          displayName: teacherSubject
        };

        setSelectedSubject(singleSubject);
        setView('examTypes');
        fetchExamTypes(teacherSubject);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }, [teacherSubject, isEnglishTeacher, isMathTeacher, hasScholasticAptitude, primaryColor]);

  const fetchExamTypes = useCallback(async (subjectName) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/exam-types?subject=${encodeURIComponent(subjectName)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        const validExamTypes = (data.data.examTypes || []).filter(item => item && item.type);
        setExamTypes(validExamTypes);
      }
    } catch (error) {
      console.error('Error fetching exam types:', error);
      toast.error('Failed to load exam types');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchYears = useCallback(async (subjectName, examType) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/exam-years?subject=${encodeURIComponent(subjectName)}&examType=${examType}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setYears(data.data.years || []);
      }
    } catch (error) {
      console.error('Error fetching years:', error);
      setYears([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUnits = useCallback(async (subjectName) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/quiz-units?subject=${encodeURIComponent(subjectName)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setUnits(data.data.units || []);
      }
    } catch (error) {
      console.error('Error fetching units:', error);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExams = useCallback(async (subjectName, examType, yearOrUnit = null, isQuiz = false) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      let url = `${API_URL}/teacher/exams/type/${examType}?subject=${encodeURIComponent(subjectName)}`;

      if (!isQuiz && yearOrUnit) {
        url += `&year=${yearOrUnit}`;
      } else if (isQuiz && yearOrUnit && yearOrUnit !== 'all') {
        url += `&unit=${encodeURIComponent(yearOrUnit)}`;
      }

      console.log(`📡 Fetching ${examType} exams from:`, url);

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();

      if (data.success) {
        const fetchedExams = data.data?.exams || [];
        console.log(`✅ Found ${fetchedExams.length} ${examType} exams`);
        setExams(fetchedExams);

        if (fetchedExams.length === 0) {
          toast.info(`No ${examType} exams found`);
        }
      } else {
        console.error('❌ API Error:', data.error);
        setExams([]);
        toast.error(data.error?.message || `Failed to load ${examType} exams`);
      }
    } catch (error) {
      console.error('❌ Fetch Error:', error);
      setExams([]);
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    fetchSubjects();
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchSubjects]);

  // Restore state when returning from ExamViewPage
  useEffect(() => {
    const examsTabState = location.state?.examsTabState;
    if (examsTabState) {
      console.log('🔄 Restoring ExamsTab state:', examsTabState);

      // Restore all state variables
      if (examsTabState.selectedSubject) {
        setSelectedSubject(examsTabState.selectedSubject);
      }
      if (examsTabState.selectedExamType) {
        setSelectedExamType(examsTabState.selectedExamType);
      }
      if (examsTabState.selectedYear) {
        setSelectedYear(examsTabState.selectedYear);
      }
      if (examsTabState.selectedUnit) {
        setSelectedUnit(examsTabState.selectedUnit);
      }
      if (examsTabState.view) {
        setView(examsTabState.view);
      }

      // Refetch the appropriate data based on the view
      if (examsTabState.view === 'exams' && examsTabState.selectedSubject && examsTabState.selectedExamType) {
        const isQuiz = examsTabState.selectedExamType.type === 'quiz';
        const isScholasticAptitudeSubject = examsTabState.selectedSubject.name?.includes('Scholastic Aptitude');

        if (isQuiz) {
          if (isScholasticAptitudeSubject) {
            // SA Quiz - no unit needed
            fetchExams(examsTabState.selectedSubject.name, 'quiz');
          } else {
            // Regular quiz with unit
            const unitValue = examsTabState.selectedUnit?.unit === 'all' ? null : examsTabState.selectedUnit?.unit;
            fetchExams(examsTabState.selectedSubject.name, 'quiz', unitValue, true);
          }
        } else {
          // Past, Model, Mock with year
          fetchExams(examsTabState.selectedSubject.name, examsTabState.selectedExamType.type, examsTabState.selectedYear?.year, false);
        }
      } else if (examsTabState.view === 'years' && examsTabState.selectedSubject && examsTabState.selectedExamType) {
        fetchYears(examsTabState.selectedSubject.name, examsTabState.selectedExamType.type);
      } else if (examsTabState.view === 'units' && examsTabState.selectedSubject) {
        fetchUnits(examsTabState.selectedSubject.name);
      } else if (examsTabState.view === 'examTypes' && examsTabState.selectedSubject) {
        fetchExamTypes(examsTabState.selectedSubject.name);
      }

      // Clear the state from location to prevent re-triggering
      window.history.replaceState({}, document.title);
    }
  }, [location.state, fetchExams, fetchYears, fetchUnits, fetchExamTypes]);

  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);
    fetchExamTypes(subject.name);
    setView('examTypes');
  };

  // ============================================
  // FIXED: Handle exam type click - SA Quizzes go directly to exams (NO units)
  // ============================================
  const handleExamTypeClick = (examType) => {
    if (!examType || !examType.type) {
      toast.error('Invalid exam type selected');
      return;
    }

    if (!selectedSubject) {
      toast.error('Please select a subject first');
      setView('subjects');
      return;
    }

    setSelectedExamType(examType);
    setSelectedYear(null);
    setSelectedUnit(null);

    // Check if this is Scholastic Aptitude subject
    const isScholasticAptitudeSubject = selectedSubject.name?.includes('Scholastic Aptitude');

    if (examType.type === 'quiz') {
      if (isScholasticAptitudeSubject) {
        // SA Quizzes: Go DIRECTLY to exams (NO units)
        console.log('📚 SA Quiz - No units, going directly to exams');
        fetchExams(selectedSubject.name, 'quiz');
        setView('exams');
      } else {
        // Regular Quizzes: Go to Units
        fetchUnits(selectedSubject.name);
        setView('units');
      }
    } else {
      // Past, Model, Mock all go to Years
      fetchYears(selectedSubject.name, examType.type);
      setView('years');
    }
  };

  const handleYearClick = (year) => {
    if (!selectedSubject || !selectedExamType) {
      toast.error('Please select subject and exam type first');
      return;
    }
    setSelectedYear(year);
    fetchExams(selectedSubject.name, selectedExamType.type, year.year, false);
    setView('exams');
  };

  const handleUnitClick = (unit) => {
    if (!selectedSubject) {
      toast.error('Please select subject first');
      return;
    }
    setSelectedUnit(unit);
    const unitValue = unit.unit === 'all' ? null : unit.unit;
    fetchExams(selectedSubject.name, 'quiz', unitValue, true);
    setView('exams');
  };

  const handleViewExam = (examId) => {
    // Store current state before navigating
    const currentState = {
      selectedSubject,
      selectedExamType,
      selectedYear,
      selectedUnit,
      view
    };
    navigate(`/dashboard/teacher/exam/view/${examId}`, {
      state: { returnState: currentState }
    });
  };

  const handleEditExam = (examId) => {
    navigate(`/dashboard/teacher/exam/edit/${examId}`);
  };

  const handleDeleteClick = (exam) => {
    setSelectedExam(exam);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedExam) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${selectedExam.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`"${selectedExam.title}" deleted successfully`);
        setShowDeleteModal(false);
        setSelectedExam(null);

        if (selectedExamType && selectedExamType.type === 'quiz') {
          const isScholasticAptitudeSubject = selectedSubject?.name?.includes('Scholastic Aptitude');
          if (isScholasticAptitudeSubject) {
            fetchExams(selectedSubject.name, 'quiz');
          } else {
            const unitValue = selectedUnit?.unit === 'all' ? null : selectedUnit?.unit;
            if (selectedSubject) {
              fetchExams(selectedSubject.name, 'quiz', unitValue, true);
            }
          }
        } else if (selectedExamType && selectedSubject) {
          fetchExams(selectedSubject.name, selectedExamType.type, selectedYear?.year, false);
        }
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Failed to delete exam');
    }
  };

  const handlePublishExam = async (examId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${examId}/publish`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('✅ Exam published! Students can now take this exam.');

        if (selectedExamType && selectedExamType.type === 'quiz') {
          const isScholasticAptitudeSubject = selectedSubject?.name?.includes('Scholastic Aptitude');
          if (isScholasticAptitudeSubject) {
            fetchExams(selectedSubject.name, 'quiz');
          } else {
            const unitValue = selectedUnit?.unit === 'all' ? null : selectedUnit?.unit;
            if (selectedSubject) {
              fetchExams(selectedSubject.name, 'quiz', unitValue, true);
            }
          }
        } else if (selectedExamType && selectedSubject) {
          fetchExams(selectedSubject.name, selectedExamType.type, selectedYear?.year, false);
        }
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Publish failed');
      }
    } catch (error) {
      toast.error('Failed to publish exam');
    }
  };

  const handleViewStats = async (exam) => {
    setSelectedExam(exam);
    setExamStats(null);
    setShowStats(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${exam.id}/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExamStats(data.data);
      } else {
        toast.error(data.error?.message || 'Failed to load stats');
        setShowStats(false);
      }
    } catch (error) {
      toast.error('Failed to load exam statistics');
      setShowStats(false);
    }
  };

  const handleBackToSubjects = () => {
    setView('subjects');
    setSelectedSubject(null);
    setSelectedExamType(null);
    setSelectedYear(null);
    setSelectedUnit(null);
    setExamTypes([]);
    setYears([]);
    setUnits([]);
    setExams([]);
  };

  const handleBackToExamTypes = () => {
    setView('examTypes');
    setSelectedExamType(null);
    setSelectedYear(null);
    setSelectedUnit(null);
    setYears([]);
    setUnits([]);
    setExams([]);
  };

  const handleBackToYearsOrUnits = () => {
    if (selectedExamType && selectedExamType.type === 'quiz') {
      // Check if it's SA Quiz
      const isScholasticAptitudeSubject = selectedSubject?.name?.includes('Scholastic Aptitude');
      if (isScholasticAptitudeSubject) {
        setView('examTypes');
      } else {
        setView('units');
      }
    } else {
      setView('years');
    }
    setSelectedYear(null);
    setSelectedUnit(null);
    setExams([]);
  };

  const handleCreateExam = () => {
    navigate('/dashboard/teacher/create_exam');
  };

  // Render functions (subjects, examTypes, years, units, exams)
  const renderSubjectsGrid = () => {
    if (!subjects || subjects.length === 0) {
      return (
        <div className="subjects-container">
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h4>Loading subjects...</h4>
            <p>Please wait while we load your subjects</p>
          </div>
        </div>
      );
    }

    return (
      <div className="subjects-container">
        <div className="section-header">
          <h2>📋 Select Subject</h2>
          <p>Choose which subject to manage exams for</p>
        </div>
        <div className="subjects-grid">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="subject-card"
              onClick={() => handleSubjectClick(subject)}
              style={{ borderTopColor: subject.color || primaryColor }}
            >
              <div className="subject-icon" style={{ background: `${subject.color || primaryColor}15`, color: subject.color || primaryColor }}>
                <span className="subject-emoji">{subject.icon}</span>
              </div>
              <h3 className="subject-name">{subject.displayName || subject.name}</h3>
              <p className="subject-type">{subject.type === 'scholastic' ? 'University Entrance Preparation' : 'Regular Curriculum'}</p>
              <button className="select-subject-btn" style={{ borderColor: subject.color || primaryColor, color: subject.color || primaryColor }}>
                View Exams <FaChevronRight />
              </button>
            </div>
          ))}
        </div>
        <div className="create-exam-btn-container">
          <button className="btn-create-exam" onClick={handleCreateExam} style={{ background: primaryColor }}>
            <FaPlus /> Create New Exam
          </button>
        </div>
      </div>
    );
  };

  const renderExamTypes = () => {
    if (!selectedSubject) {
      return (
        <div className="exam-types-container">
          <button className="back-btn" onClick={hasScholasticAptitude ? handleBackToSubjects : () => navigate('/dashboard/teacher')}>
            <FaArrowLeft /> Back
          </button>
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h4>No subject selected</h4>
            <p>Please go back and select a subject first.</p>
            <button className="btn-back" onClick={handleBackToSubjects} style={{ background: primaryColor, color: 'white' }}>
              Go Back to Subjects
            </button>
          </div>
        </div>
      );
    }

    if (!examTypes || examTypes.length === 0) {
      return (
        <div className="exam-types-container">
          <button className="back-btn" onClick={hasScholasticAptitude ? handleBackToSubjects : () => navigate('/dashboard/teacher')}>
            <FaArrowLeft /> Back
          </button>
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h4>No exam types available</h4>
            <p>You haven't created any exams yet.</p>
            <button className="btn-create" onClick={handleCreateExam} style={{ background: primaryColor }}>
              <FaPlus /> Create Exam
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="exam-types-container">
        <button className="back-btn" onClick={hasScholasticAptitude ? handleBackToSubjects : () => navigate('/dashboard/teacher')}>
          <FaArrowLeft /> Back
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">{getSubjectIcon(selectedSubject.name)}</span>
            <h2>{selectedSubject.displayName || selectedSubject.name}</h2>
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
                    {examType.count || 0} Available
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
    if (!selectedExamType) {
      return (
        <div className="years-container">
          <button className="back-btn" onClick={handleBackToExamTypes}>
            <FaArrowLeft /> Back to Exam Types
          </button>
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h4>No exam type selected</h4>
            <button className="btn-back" onClick={handleBackToExamTypes}>
              Go Back
            </button>
          </div>
        </div>
      );
    }

    const typeInfo = getExamTypeLabel(selectedExamType.type);

    if (!years || years.length === 0) {
      return (
        <div className="years-container">
          <button className="back-btn" onClick={handleBackToExamTypes}>
            <FaArrowLeft /> Back to Exam Types
          </button>
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h4>No exams found for this type</h4>
            <button className="btn-create" onClick={handleCreateExam} style={{ background: primaryColor }}>
              <FaPlus /> Create Exam
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="years-container">
        <button className="back-btn" onClick={handleBackToExamTypes}>
          <FaArrowLeft /> Back to Exam Types
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">{getSubjectIcon(selectedSubject?.name)}</span>
            <div>
              <h2>{selectedSubject?.displayName || selectedSubject?.name}</h2>
              <span className="exam-type-badge" style={{ background: typeInfo.bg, color: typeInfo.color }}>
                {typeInfo.icon} {typeInfo.label}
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
              <p className="year-count">{year.examCount || 0} exams available</p>
              <button className="select-year-btn" style={{ background: primaryColor }}>
                Select <FaChevronRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderUnits = () => {
    if (!selectedExamType) {
      return (
        <div className="units-container">
          <button className="back-btn" onClick={handleBackToExamTypes}>
            <FaArrowLeft /> Back to Exam Types
          </button>
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h4>No exam type selected</h4>
            <button className="btn-back" onClick={handleBackToExamTypes}>
              Go Back
            </button>
          </div>
        </div>
      );
    }

    const typeInfo = getExamTypeLabel('quiz');

    if (!units || units.length === 0) {
      return (
        <div className="units-container">
          <button className="back-btn" onClick={handleBackToExamTypes}>
            <FaArrowLeft /> Back to Exam Types
          </button>
          <div className="empty-state">
            <FaQuestionCircle className="empty-icon" />
            <h4>No quizzes found</h4>
            <p>Click "Create New Exam" to create a quiz</p>
            <button className="btn-create" onClick={handleCreateExam} style={{ background: primaryColor }}>
              <FaPlus /> Create Quiz
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="units-container">
        <button className="back-btn" onClick={handleBackToExamTypes}>
          <FaArrowLeft /> Back to Exam Types
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">{getSubjectIcon(selectedSubject?.name)}</span>
            <div>
              <h2>{selectedSubject?.displayName || selectedSubject?.name}</h2>
              <span className="exam-type-badge" style={{ background: typeInfo.bg, color: typeInfo.color }}>
                {typeInfo.icon} {typeInfo.label}
              </span>
            </div>
          </div>
          <p className="section-subtitle">Select unit to continue</p>
        </div>

        <div className="units-grid">
          <div className="unit-card" onClick={() => handleUnitClick({ unit: 'all', displayName: 'All Units' })}>
            <div className="unit-icon">📚</div>
            <h3 className="unit-title">All Units</h3>
            <p className="unit-count">View all quizzes</p>
            <button className="select-unit-btn" style={{ background: primaryColor }}>
              Select <FaChevronRight />
            </button>
          </div>
          {units.map((unit) => (
            <div
              key={unit.unit}
              className="unit-card"
              onClick={() => handleUnitClick(unit)}
            >
              <div className="unit-icon">📑</div>
              <h3 className="unit-title">{unit.unit}</h3>
              <p className="unit-count">{unit.quizCount || 0} quizzes available</p>
              <button className="select-unit-btn" style={{ background: primaryColor }}>
                Select <FaChevronRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderExams = () => {
    if (!selectedExamType) {
      return (
        <div className="exams-container">
          <button className="back-btn" onClick={handleBackToYearsOrUnits}>
            <FaArrowLeft /> Back
          </button>
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h4>No exam type selected</h4>
            <button className="btn-back" onClick={handleBackToExamTypes}>
              Go Back
            </button>
          </div>
        </div>
      );
    }

    const typeInfo = getExamTypeLabel(selectedExamType.type);
    const isQuiz = selectedExamType.type === 'quiz';
    const isScholasticAptitudeSubject = selectedSubject?.name?.includes('Scholastic Aptitude');
    const filterLabel = isQuiz ? (selectedUnit?.displayName || selectedUnit?.unit) : selectedYear?.year;

    if (!exams || exams.length === 0) {
      return (
        <div className="exams-container">
          <button className="back-btn" onClick={handleBackToYearsOrUnits}>
            <FaArrowLeft /> Back to {isQuiz ? (isScholasticAptitudeSubject ? 'Exam Types' : 'Units') : 'Years'}
          </button>
          <div className="empty-state">
            <FaFileAlt className="empty-icon" />
            <h4>No exams found</h4>
            <p>Click "Create New Exam" to get started</p>
            <button className="btn-create" onClick={handleCreateExam} style={{ background: primaryColor }}>
              <FaPlus /> Create Exam
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="exams-container">
        <button className="back-btn" onClick={handleBackToYearsOrUnits}>
          <FaArrowLeft /> Back to {isQuiz ? (isScholasticAptitudeSubject ? 'Exam Types' : 'Units') : 'Years'}
        </button>

        <div className="section-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">{getSubjectIcon(selectedSubject?.name)}</span>
            <div>
              <h2>{selectedSubject?.displayName || selectedSubject?.name}</h2>
              <div className="exam-meta-badges">
                <span className="exam-type-badge" style={{ background: typeInfo.bg, color: typeInfo.color }}>
                  {typeInfo.icon} {typeInfo.label}
                </span>
                {filterLabel && filterLabel !== 'all' && filterLabel !== 'All Units' && (
                  <span className="filter-badge" style={{ background: primaryColor }}>
                    {filterLabel}
                  </span>
                )}
                {isScholasticAptitudeSubject && isQuiz && (
                  <span className="sa-badge" style={{ background: '#8e44ad', color: 'white' }}>
                    🧠 Practice Mode
                  </span>
                )}
              </div>
            </div>
          </div>
          <p className="section-subtitle">Select exam to manage</p>
        </div>

        <div className="exams-list">
          {exams.map((exam) => (
            <div key={exam.id} className={`exam-card ${exam.type}`}>
              <div className="exam-icon-wrapper">
                <div className="exam-icon" style={{ background: `${typeInfo.color}15`, color: typeInfo.color }}>
                  {getExamTypeIcon(exam.type)}
                </div>
              </div>
              <div className="exam-info">
                <div className="exam-header">
                  <h3 className="exam-title">{exam.title}</h3>
                  {getStatusBadge(exam.status)}
                </div>
                <div className="exam-details">
                  <span className="detail-item"><FaClock /> {exam.duration} min</span>
                  <span className="detail-item"><FaStar /> {exam.totalMarks} marks</span>
                  <span className="detail-item"><FaCheckCircle /> Pass: {exam.passingMarks || exam.totalMarks / 2}</span>
                  {exam.gradeLevel && <span className="detail-item"><FaGraduationCap /> Grade {exam.gradeLevel}</span>}
                  {exam.year && <span className="detail-item"><FaCalendarAlt /> {exam.year}</span>}
                  {exam.unit && exam.unit !== 'General' && <span className="detail-item">📑 {exam.unit}</span>}
                  {exam.schoolName && <span className="detail-item"><FaSchool /> {exam.schoolName}</span>}
                  {exam.subject?.includes('Scholastic Aptitude') && (
                    <span className="detail-item sa-badge-small">🧠 SA Practice</span>
                  )}
                </div>
                {exam.description && <p className="exam-description">{exam.description}</p>}
              </div>
              <div className="exam-actions">
                <button onClick={() => handleViewExam(exam.id)} className="action-btn view" title="View Details">
                  <FaEye /> {!isMobile && 'View'}
                </button>
                <button onClick={() => handleEditExam(exam.id)} className="action-btn edit" title="Edit Exam">
                  <FaEdit /> {!isMobile && 'Edit'}
                </button>
                <button onClick={() => handleViewStats(exam)} className="action-btn stats" title="Statistics">
                  <FaChartLine /> {!isMobile && 'Stats'}
                </button>
                {exam.status === 'draft' ? (
                  <button onClick={() => handlePublishExam(exam.id)} className="action-btn publish" title="Publish">
                    <FaCheckCircle /> {!isMobile && 'Publish'}
                  </button>
                ) : (
                  <button onClick={() => handleDeleteClick(exam)} className="action-btn delete" title="Delete">
                    <FaTrash /> {!isMobile && 'Delete'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading && view === 'subjects') {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your exams...</p>
      </div>
    );
  }

  return (
    <div className="exams-tab">
      {/* Delete Modal */}
      {showDeleteModal && selectedExam && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Exam</h3>
              <button className="close-btn" onClick={() => setShowDeleteModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>"{selectedExam.title}"</strong>?</p>
              <p className="warning-text">⚠️ This action cannot be undone. All questions and student attempts will be permanently deleted.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button className="btn-confirm-delete" onClick={confirmDelete}>Delete Exam</button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {showStats && selectedExam && (
        <div className="modal-overlay" onClick={() => setShowStats(false)}>
          <div className="modal-content stats-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📊 Exam Statistics: {selectedExam.title}</h3>
              <button className="close-btn" onClick={() => setShowStats(false)}>×</button>
            </div>
            <div className="modal-body">
              {!examStats ? (
                <div className="stats-loading">
                  <div className="loading-spinner-small"></div>
                  <p>Loading statistics...</p>
                </div>
              ) : (
                <div className="stats-container">
                  <div className="stat-row">
                    <div className="stat-box">
                      <div className="stat-value">{examStats.totalAttempts || 0}</div>
                      <div className="stat-label">Total Attempts</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-value" style={{ color: '#27ae60' }}>{examStats.passedAttempts || 0}</div>
                      <div className="stat-label">Passed</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-value" style={{ color: '#e74c3c' }}>{examStats.failedAttempts || 0}</div>
                      <div className="stat-label">Failed</div>
                    </div>
                    <div className="stat-box">
                      <div className="stat-value">{examStats.averageScore || 0}%</div>
                      <div className="stat-label">Average Score</div>
                    </div>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-label">Pass Rate</div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${examStats.passRate || 0}%`, background: primaryColor }}></div>
                    </div>
                    <div className="progress-percent">{examStats.passRate || 0}%</div>
                  </div>
                  {examStats.topStudents && examStats.topStudents.length > 0 && (
                    <div className="top-students">
                      <h4>🏆 Top Performers</h4>
                      {examStats.topStudents.map((student, idx) => (
                        <div key={idx} className="top-student">
                          <span>{idx + 1}. {student.name}</span>
                          <span className="score">{student.score}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="exams-header">
        <h1>📋 My Exams</h1>
        <p>Manage and publish exams for your students</p>
        {hasScholasticAptitude && (
          <p className="sa-note">
            {isEnglishTeacher ? '✨ You can create both English and Scholastic Aptitude - English Part exams' : '✨ You can create both Mathematics and Scholastic Aptitude - Mathematics Part exams'}
          </p>
        )}
      </div>

      {view === 'subjects' && hasScholasticAptitude && renderSubjectsGrid()}
      {view === 'subjects' && !hasScholasticAptitude && renderExamTypes()}
      {view === 'examTypes' && renderExamTypes()}
      {view === 'years' && renderYears()}
      {view === 'units' && renderUnits()}
      {view === 'exams' && renderExams()}

      <style>{`
        .exams-tab {
          padding: 24px;
          max-width: 1400px;
          margin: 0 auto;
          background: linear-gradient(135deg, #f5f7fa 0%, #f8fafc 100%);
          min-height: 100vh;
        }
        .exams-header { margin-bottom: 32px; text-align: center; }
        .exams-header h1 { font-size: 28px; color: #1e293b; margin: 0 0 8px 0; }
        .exams-header p { color: #64748b; font-size: 15px; margin: 0 0 8px 0; }
        .sa-note { font-size: 13px; color: #8e44ad; background: #f4ecf7; display: inline-block; padding: 6px 16px; border-radius: 30px; margin-top: 8px; }
        .back-btn { background: none; border: none; color: ${primaryColor}; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; margin-bottom: 28px; padding: 8px 16px; border-radius: 30px; transition: all 0.2s; }
        .back-btn:hover { background: ${primaryColor}10; transform: translateX(-4px); }
        .section-header { text-align: center; margin-bottom: 40px; }
        .subject-badge { display: inline-flex; align-items: center; gap: 16px; background: white; padding: 16px 32px; border-radius: 60px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); margin-bottom: 16px; }
        .subject-badge-icon { font-size: 40px; }
        .subject-badge h2 { margin: 0; font-size: 24px; color: #1e293b; }
        .section-subtitle { color: #64748b; font-size: 14px; }
        .exam-meta-badges { display: flex; gap: 10px; margin-top: 8px; justify-content: center; flex-wrap: wrap; }
        .exam-type-badge, .filter-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px; color: white; }
        .sa-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px; }
        .subjects-container { max-width: 800px; margin: 0 auto; }
        .subjects-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 28px; margin-bottom: 32px; }
        .subject-card { background: white; border-radius: 24px; padding: 32px 24px; text-align: center; cursor: pointer; transition: all 0.35s ease; border: 2px solid #e2e8f0; border-top: 4px solid; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .subject-card:hover { transform: translateY(-8px); border-color: ${primaryColor}; box-shadow: 0 20px 35px -12px ${primaryColor}40; }
        .subject-icon { width: 70px; height: 70px; border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
        .subject-emoji { font-size: 36px; }
        .subject-name { font-size: 20px; font-weight: 700; color: #1e293b; margin: 0 0 8px 0; }
        .subject-type { font-size: 12px; color: #64748b; margin: 0 0 20px 0; }
        .select-subject-btn { background: transparent; border: 2px solid; border-radius: 30px; padding: 10px 20px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s; width: 100%; }
        .select-subject-btn:hover { background: ${primaryColor}; color: white !important; }
        .exam-types-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        .exam-type-card { background: white; border-radius: 20px; padding: 28px 20px; text-align: center; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-top: 4px solid; }
        .exam-type-card:hover { transform: translateY(-6px); box-shadow: 0 16px 32px -12px rgba(0,0,0,0.15); }
        .exam-type-icon { font-size: 40px; margin-bottom: 12px; }
        .exam-type-title { font-size: 18px; font-weight: 700; margin: 0 0 8px 0; color: #1e293b; }
        .exam-type-description { font-size: 12px; color: #64748b; margin: 0 0 16px 0; }
        .exam-type-count { margin-bottom: 16px; }
        .count-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; color: white; }
        .select-exam-type-btn { border: none; color: white; padding: 10px 20px; border-radius: 30px; font-weight: 600; cursor: pointer; width: 100%; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
        .years-grid, .units-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 24px; }
        .year-card, .unit-card { background: white; border-radius: 20px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.3s; border: 1px solid #e2e8f0; }
        .year-card:hover, .unit-card:hover { transform: translateY(-5px); border-color: ${primaryColor}; box-shadow: 0 10px 25px -10px rgba(0,0,0,0.1); }
        .year-icon, .unit-icon { font-size: 40px; margin-bottom: 12px; }
        .year-title, .unit-title { font-size: 24px; font-weight: 700; color: #1e293b; margin: 0 0 8px 0; }
        .year-count, .unit-count { font-size: 12px; color: #64748b; margin: 0 0 16px 0; }
        .select-year-btn, .select-unit-btn { border: none; color: white; padding: 8px 16px; border-radius: 25px; font-weight: 600; cursor: pointer; width: 100%; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .exams-list { display: flex; flex-direction: column; gap: 20px; }
        .exam-card { background: white; border-radius: 20px; padding: 20px; display: flex; gap: 20px; transition: all 0.3s; border: 1px solid #e2e8f0; }
        .exam-card:hover { transform: translateX(6px); border-color: ${primaryColor}; box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
        .exam-icon-wrapper { flex-shrink: 0; }
        .exam-icon { width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; }
        .exam-info { flex: 1; }
        .exam-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
        .exam-title { font-size: 16px; font-weight: 700; color: #1e293b; margin: 0; }
        .exam-details { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 8px; }
        .detail-item { font-size: 12px; color: #64748b; display: inline-flex; align-items: center; gap: 5px; }
        .sa-badge-small { background: #8e44ad15; color: #8e44ad; padding: 2px 8px; border-radius: 12px; font-size: 10px; }
        .exam-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .action-btn { padding: 6px 12px; border: none; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s; color: white; }
        .action-btn.view { background: #3498db; }
        .action-btn.edit { background: #f39c12; }
        .action-btn.stats { background: #1abc9c; }
        .action-btn.publish { background: #27ae60; }
        .action-btn.delete { background: #e74c3c; }
        .action-btn:hover { transform: translateY(-2px); opacity: 0.9; }
        .status-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .status-badge.published { background: #e8f5e9; color: #2ecc71; }
        .status-badge.draft { background: #f1f5f9; color: #64748b; }
        .btn-create-exam { background: ${primaryColor}; color: white; border: none; padding: 12px 28px; border-radius: 40px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; font-size: 14px; transition: all 0.2s; }
        .btn-create-exam:hover { transform: translateY(-2px); opacity: 0.9; }
        .btn-create { background: ${primaryColor}; color: white; border: none; padding: 10px 24px; border-radius: 30px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; }
        .empty-state { text-align: center; padding: 60px 20px; background: white; border-radius: 20px; }
        .empty-icon { font-size: 60px; color: #cbd5e1; margin-bottom: 16px; }
        .loading-container { text-align: center; padding: 60px; }
        .loading-spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: ${primaryColor}; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: white; border-radius: 20px; width: 90%; max-width: 500px; overflow: hidden; }
        .stats-modal { max-width: 550px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; }
        .modal-header h3 { margin: 0; font-size: 18px; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #94a3b8; }
        .modal-body { padding: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 24px; border-top: 1px solid #e2e8f0; }
        .warning-text { color: #e74c3c; font-size: 12px; margin-top: 12px; padding: 8px; background: #fef2f0; border-radius: 8px; }
        .btn-cancel { background: #e2e8f0; color: #475569; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; }
        .btn-confirm-delete { background: #e74c3c; color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; }
        .stat-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; }
        .stat-box { text-align: center; padding: 16px; background: #f8fafc; border-radius: 16px; }
        .stat-value { font-size: 28px; font-weight: 700; }
        .stat-label { font-size: 12px; color: #64748b; margin-top: 4px; }
        .progress-bar-container { margin-top: 20px; }
        .progress-label { font-size: 13px; margin-bottom: 8px; color: #475569; }
        .progress-bar-bg { background: #e2e8f0; border-radius: 10px; height: 8px; overflow: hidden; }
        .progress-bar-fill { height: 100%; border-radius: 10px; transition: width 0.3s; }
        .progress-percent { text-align: right; font-size: 12px; margin-top: 6px; color: #64748b; }
        .top-students { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
        .top-students h4 { margin: 0 0 12px 0; font-size: 14px; color: #1e293b; }
        .top-student { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
        .top-student .score { font-weight: 600; color: ${primaryColor}; }
        @media (max-width: 1100px) { .exam-types-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) { 
          .exams-tab { padding: 16px; }
          .subjects-grid { grid-template-columns: 1fr; }
          .exam-types-grid { grid-template-columns: 1fr; }
          .years-grid, .units-grid { grid-template-columns: repeat(2, 1fr); }
          .exam-card { flex-direction: column; }
          .exam-actions { justify-content: center; }
          .subject-badge { flex-direction: column; text-align: center; padding: 16px 24px; }
          .exam-header { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 480px) { .years-grid, .units-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default ExamsTab;