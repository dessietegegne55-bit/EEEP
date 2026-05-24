// eeep-frontend/src/pages/student/components/StudentMaterialsTab.js
// COMPLETE FIXED - Uses 'unit' instead of 'chapter'

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBook, FaYoutube, FaFileAlt, FaDownload, FaEye, FaPlay,
  FaSpinner, FaSearch, FaTimesCircle, FaQuestionCircle, FaClock,
  FaArrowLeft, FaArrowRight, FaStar, FaGraduationCap, FaChevronRight,
  FaFilePdf, FaFileWord, FaFilePowerpoint, FaRegClock, FaCheckCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL, API_BASE_URL } from '../../../config/api.config';

// ============================================
// SUBJECT + GRADE IMAGES
// ============================================

// Biology
import bio9 from '../../../assets/images/bio9.png';
import bio10 from '../../../assets/images/bio10.png';
import bio11 from '../../../assets/images/bio11.png';
import bio12 from '../../../assets/images/bio12.png';

// Chemistry
import che9 from '../../../assets/images/che9.png';
import che10 from '../../../assets/images/che10.png';
import che11 from '../../../assets/images/che11.png';
import che12 from '../../../assets/images/che12.png';

// Physics
import phy9 from '../../../assets/images/phy9.png';
import phy10 from '../../../assets/images/phy10.png';
import phy11 from '../../../assets/images/phy11.png';
import phy12 from '../../../assets/images/phy12.png';

// Mathematics
import mat9 from '../../../assets/images/mat9.png';
import mat10 from '../../../assets/images/mat10.png';
import mat11 from '../../../assets/images/mat11.png';
import mat12 from '../../../assets/images/mat12.png';

// English
import eng9 from '../../../assets/images/eng9.png';
import eng10 from '../../../assets/images/eng10.png';
import eng11 from '../../../assets/images/eng11.png';
import eng12 from '../../../assets/images/eng12.png';

// History
import his9 from '../../../assets/images/his9.png';
import his10 from '../../../assets/images/his10.png';
import his11 from '../../../assets/images/his11.png';
import his12 from '../../../assets/images/his12.png';

// Geography
import geo9 from '../../../assets/images/geo9.png';
import geo10 from '../../../assets/images/geo10.png';
import geo11 from '../../../assets/images/geo11.png';
import geo12 from '../../../assets/images/geo12.png';

// Economics
import eco9 from '../../../assets/images/eco9.png';
import eco10 from '../../../assets/images/eco10.png';
import eco11 from '../../../assets/images/eco11.png';
import eco12 from '../../../assets/images/eco12.png';

// Citizenship
import cit9 from '../../../assets/images/cit9.png';
import cit10 from '../../../assets/images/cit10.png';

// ============================================
// GRADE COLORS (for missing images)
// ============================================
const GRADE_COLORS = {
  9: '#10b981',
  10: '#f59e0b',
  11: '#ef4444',
  12: '#3b82f6'
};

const StudentMaterialsTab = ({ studentDepartment, studentGrade, primaryColor = '#27ae60' }) => {
  const navigate = useNavigate();

  // ============================================
  // STATE
  // ============================================
  const [view, setView] = useState('subjects');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [availableGrades, setAvailableGrades] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const [units, setUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [materials, setMaterials] = useState([]);
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalContent, setModalContent] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const getSubjectGradeImage = (subjectName, grade) => {
    const imageMap = {
      'Biology': { 9: bio9, 10: bio10, 11: bio11, 12: bio12 },
      'Chemistry': { 9: che9, 10: che10, 11: che11, 12: che12 },
      'Physics': { 9: phy9, 10: phy10, 11: phy11, 12: phy12 },
      'Mathematics': { 9: mat9, 10: mat10, 11: mat11, 12: mat12 },
      'English': { 9: eng9, 10: eng10, 11: eng11, 12: eng12 },
      'History': { 9: his9, 10: his10, 11: his11, 12: his12 },
      'Geography': { 9: geo9, 10: geo10, 11: geo11, 12: geo12 },
      'Economics': { 9: eco9, 10: eco10, 11: eco11, 12: eco12 },
      'Citizenship Education': { 9: cit9, 10: cit10 }
    };
    return imageMap[subjectName]?.[grade] || null;
  };

  const getGradeColor = (grade) => GRADE_COLORS[grade] || '#27ae60';

  const getSubjectIcon = (subjectName) => {
    const icons = {
      'Biology': '🔬', 'Chemistry': '🧪', 'Physics': '⚡',
      'Mathematics': '📐', 'English': '📖', 'History': '📜',
      'Geography': '🌍', 'Economics': '📈', 'Citizenship Education': '⚖️',
      'Scholastic Aptitude': '🧠'
    };
    return icons[subjectName] || '📚';
  };

  const getSubjectDescription = (subjectName) => {
    const descriptions = {
      'Biology': 'Study of living organisms, cells, genetics, and ecosystems',
      'Chemistry': 'Study of matter, chemical reactions, and periodic table',
      'Physics': 'Study of motion, forces, energy, and electricity',
      'Mathematics': 'Study of numbers, quantities, shapes, and patterns',
      'English': 'Language, literature, grammar, and writing skills',
      'History': 'Study of past events, civilizations, and historical figures',
      'Geography': 'Study of Earth\'s features, climate, and human geography',
      'Economics': 'Study of production, consumption, and distribution of goods',
      'Citizenship Education': 'Study of civic rights, responsibilities, and government',
      'Scholastic Aptitude': 'University entrance examination preparation'
    };
    return descriptions[subjectName] || 'Comprehensive study materials';
  };

  const getFileIcon = (fileUrl) => {
    if (!fileUrl) return <FaFileAlt />;
    const ext = fileUrl.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FaFilePdf style={{ color: '#e74c3c' }} />;
    if (ext === 'doc' || ext === 'docx') return <FaFileWord style={{ color: '#2c3e50' }} />;
    if (ext === 'ppt' || ext === 'pptx') return <FaFilePowerpoint style={{ color: '#f39c12' }} />;
    return <FaFileAlt style={{ color: '#3498db' }} />;
  };

  const getVideoId = (url) => {
    if (!url) return null;
    const patterns = [
      /[?&]v=([^&]+)/,
      /youtu\.be\/([^?&]+)/,
      /\/embed\/([^?&]+)/,
      /\/shorts\/([^?&]+)/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) return match[1];
    }
    return null;
  };

  const getEmbedUrl = (url) => {
    const videoId = getVideoId(url);
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : url;
  };

  // ============================================
  // API CALLS
  // ============================================

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/subjects-with-content`, {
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

  const fetchAvailableGrades = useCallback(async (subjectName) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/student/available-grades?subject=${encodeURIComponent(subjectName)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setAvailableGrades(data.data.availableGrades || []);
      }
    } catch (error) {
      console.error('Error fetching available grades:', error);
      setAvailableGrades([]);
    }
  }, []);

  const fetchUnits = useCallback(async (subjectName, grade) => {
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching units for:', { subjectName, grade });

      const response = await fetch(`${API_URL}/student/available-units?subject=${encodeURIComponent(subjectName)}&gradeLevel=${grade}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      console.log('Units response:', data);

      if (data.success) {
        const availableUnits = data.data.availableUnits || [];
        console.log('Available units:', availableUnits);
        setUnits(availableUnits);
        setSelectedUnit('all');
      } else {
        console.error('Failed to fetch units:', data.message);
        setUnits([]);
      }
    } catch (error) {
      console.error('Error fetching units:', error);
      toast.error('Failed to load units. Please try again.');
      setUnits([]);
    }
  }, []);

  // ============================================
  // FETCH MATERIALS AND QUIZZES - FIXED (uses unit)
  // ============================================
  const fetchMaterialsAndQuizzes = useCallback(async (subjectName, grade, unit = 'all') => {
    setLoadingContent(true);
    try {
      const token = localStorage.getItem('token');

      // ✅ FIXED: Use 'unit' instead of 'chapter'
      let materialUrl = `${API_URL}/student/materials?subject=${encodeURIComponent(subjectName)}&gradeLevel=${grade}`;
      if (unit !== 'all' && unit !== 'General') {
        materialUrl += `&unit=${encodeURIComponent(unit)}`;
      }

      let quizUrl = `${API_URL}/student/quizzes?subject=${encodeURIComponent(subjectName)}&gradeLevel=${grade}`;
      if (unit !== 'all' && unit !== 'General') {
        quizUrl += `&unit=${encodeURIComponent(unit)}`;
      }

      const materialResponse = await fetch(materialUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const materialData = await materialResponse.json();

      const quizResponse = await fetch(quizUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const quizData = await quizResponse.json();

      const allMaterials = materialData.data?.materials || [];
      const fileMaterials = allMaterials.filter(m => m.type !== 'youtube' && (!m.linkUrl || !m.linkUrl.includes('youtube')));
      const youtubeMaterials = allMaterials.filter(m => m.type === 'youtube' || (m.linkUrl && m.linkUrl.includes('youtube')));

      setMaterials(fileMaterials);
      setYoutubeVideos(youtubeMaterials);
      setQuizzes(quizData.data?.quizzes || []);
    } catch (error) {
      console.error('Error fetching content:', error);
      toast.error('Failed to load content');
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    fetchSubjects();
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchSubjects]);

  // ============================================
  // EVENT HANDLERS
  // ============================================
  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);
    if (subject.isScholasticAptitude) {
      setView('sa-parts');
    } else {
      if (studentGrade === 9) {
        setSelectedGrade(9);
        fetchUnits(subject.name, 9);
        setView('units');
      } else {
        fetchAvailableGrades(subject.name);
        setView('grades');
      }
    }
  };

  const handleGradeClick = (grade) => {
    setSelectedGrade(grade.grade);
    fetchUnits(selectedSubject.name, grade.grade);
    setView('units');
  };

  const handleUnitClick = (unit) => {
    setSelectedUnit(unit);
    fetchMaterialsAndQuizzes(selectedSubject.name, selectedGrade, unit);
    setView('content');
  };

  const handleSAPartClick = (part) => {
    setSelectedPart(part);
    fetchMaterialsAndQuizzes(part.name, 12, 'all');
    setView('content');
  };

  const handleStartQuiz = (quizId) => navigate(`/dashboard/student/exam/${quizId}`);

  const handleViewFile = (material) => {
    if (material.fileUrl) {
      let fileUrl = material.fileUrl;
      if (!fileUrl.startsWith('http')) fileUrl = `${API_URL.replace('/api', '')}/${fileUrl.replace(/\\/g, '/')}`;
      setModalContent({ type: 'file', item: material, url: fileUrl });
    }
  };

  const handleWatchVideo = (video) => {
    const videoUrl = video.linkUrl || (video.youtubeLinks?.[0]);
    if (videoUrl) setModalContent({ type: 'youtube', item: video, url: getEmbedUrl(videoUrl) });
  };

  const handleDownload = async (material) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/materials/${material.id}/download`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!material.fileUrl) {
        toast.error('No file available for download');
        return;
      }

      let fileUrl = material.fileUrl;
      if (!fileUrl.startsWith('http')) {
        fileUrl = `${API_BASE_URL}/${fileUrl.replace(/\\/g, '/')}`;
      }

      const response = await fetch(fileUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = material.title || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success(`Download started: ${material.title}`);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const handleBackToSubjects = () => {
    setView('subjects');
    setSelectedSubject(null);
    setSelectedGrade(null);
    setSelectedPart(null);
    setSelectedUnit('all');
    setAvailableGrades([]);
    setUnits([]);
    setMaterials([]);
    setYoutubeVideos([]);
    setQuizzes([]);
  };

  const handleBackToGrades = () => {
    setView('grades');
    setSelectedGrade(null);
    setSelectedUnit('all');
    setUnits([]);
    setMaterials([]);
    setYoutubeVideos([]);
    setQuizzes([]);
  };

  const handleBackToUnits = () => {
    setView('units');
    setSelectedUnit('all');
    setMaterials([]);
    setYoutubeVideos([]);
    setQuizzes([]);
  };

  const handleBackToSAParts = () => {
    setView('sa-parts');
    setSelectedPart(null);
    setMaterials([]);
    setYoutubeVideos([]);
    setQuizzes([]);
  };

  const closeModal = () => { setModalContent(null); setIsFullscreen(false); };
  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  // ============================================
  // RENDER MODAL
  // ============================================
  const renderModal = () => {
    if (!modalContent) return null;
    const { type, item, url } = modalContent;
    if (isFullscreen) {
      return (
        <div className="fullscreen-overlay">
          <div className="fullscreen-header">
            <span>{item.title}</span>
            <button onClick={toggleFullscreen} className="exit-fullscreen-btn">Exit Fullscreen</button>
          </div>
          <div className="fullscreen-content">
            {type === 'youtube' ? (
              <iframe src={url} title={item.title} frameBorder="0" className="fullscreen-iframe" allowFullScreen />
            ) : (
              <iframe src={url + '#toolbar=1&view=FitH'} title={item.title} className="fullscreen-iframe" allowFullScreen />
            )}
          </div>
        </div>
      );
    }
    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-container" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header" style={{ background: `linear-gradient(135deg, ${primaryColor}, #1e8449)` }}>
            <h3>{item.title}</h3>
            <div className="modal-header-buttons">
              <button className="fullscreen-btn" onClick={toggleFullscreen}>Fullscreen</button>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
          </div>
          <div className="modal-body">
            {type === 'youtube' ? (
              <div className="video-container"><iframe src={url} title={item.title} frameBorder="0" allowFullScreen /></div>
            ) : (
              <iframe src={url + '#toolbar=1&view=FitH'} title={item.title} className="pdf-iframe" allowFullScreen />
            )}
          </div>
        </div>
      </div>
    );
  };

  // ============================================
  // RENDER SUBJECTS GRID (3x3)
  // ============================================
  const renderSubjectsGrid = () => {
    if (subjects.length === 0) {
      return (
        <div className="empty-state">
          <FaBook className="empty-icon" />
          <h3>No Materials Available Yet</h3>
          <p>Teachers haven't published any materials for your grade level yet.</p>
          <p>Check back later!</p>
        </div>
      );
    }

    return (
      <div className="subjects-grid">
        {subjects.map((subject) => (
          <div
            key={subject.name}
            className={`subject-card ${subject.isScholasticAptitude ? 'sa-card' : ''}`}
            onClick={() => handleSubjectClick(subject)}
          >
            <div className="subject-icon-wrapper">
              <div className="subject-icon-circle" style={{ background: `${primaryColor}15`, borderColor: `${primaryColor}30` }}>
                <span className="subject-emoji">{getSubjectIcon(subject.name)}</span>
              </div>
            </div>

            <h3 className="subject-title">{subject.name}</h3>
            <p className="subject-description">{getSubjectDescription(subject.name)}</p>

            {subject.isScholasticAptitude && (
              <div className="sa-tag">
                <FaStar size={12} /> Grade 12 Only
              </div>
            )}

            <div className="subject-stats-grid">
              <div className="stat-box">
                <FaBook className="stat-icon" />
                <span className="stat-value">{subject.materialCount || 0}</span>
                <span className="stat-label">Materials</span>
              </div>
              <div className="stat-box">
                <FaQuestionCircle className="stat-icon" />
                <span className="stat-value">{subject.quizCount || 0}</span>
                <span className="stat-label">Quizzes</span>
              </div>
            </div>

            <button className="explore-subject-btn" style={{ borderColor: primaryColor, color: primaryColor }}>
              Explore <FaChevronRight className="btn-icon" />
            </button>
          </div>
        ))}
      </div>
    );
  };

  // ============================================
  // RENDER GRADE SELECTION
  // ============================================
  const renderGradeSelection = () => {
    return (
      <div className="grades-view">
        <button className="back-btn" onClick={handleBackToSubjects}>
          <FaArrowLeft /> Back to Subjects
        </button>

        <div className="grades-header">
          <div className="subject-badge">
            <span className="subject-badge-icon">{getSubjectIcon(selectedSubject?.name)}</span>
            <h2>{selectedSubject?.name}</h2>
          </div>
          <p className="grades-subtitle">Select a grade level to continue</p>
        </div>

        <div className="grades-container">
          {availableGrades.map((gradeItem) => {
            const gradeImage = getSubjectGradeImage(selectedSubject?.name, gradeItem.grade);
            const gradeColor = getGradeColor(gradeItem.grade);

            return (
              <div
                key={gradeItem.grade}
                className="grade-card"
                onClick={() => handleGradeClick(gradeItem)}
              >
                <div className="grade-card-inner" style={{ borderTopColor: gradeColor }}>
                  {gradeImage ? (
                    <div className="grade-image-wrapper">
                      <img src={gradeImage} alt={`Grade ${gradeItem.grade}`} className="grade-image" />
                    </div>
                  ) : (
                    <div className="grade-color-block" style={{ background: gradeColor }}>
                      <span className="grade-emoji">{gradeItem.grade === 11 ? '🔥' : '💎'}</span>
                    </div>
                  )}
                  <h3 className="grade-number">Grade {gradeItem.grade}</h3>
                  <div className="grade-stats">
                    <span className="grade-stat"><FaBook /> {gradeItem.materialCount} Materials</span>
                    <span className="grade-stat"><FaQuestionCircle /> {gradeItem.quizCount} Quizzes</span>
                  </div>
                  <button className="select-grade-btn" style={{ background: gradeColor }}>
                    Select Grade <FaArrowRight />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ============================================
  // RENDER SA PARTS
  // ============================================
  const renderSAParts = () => {
    const parts = selectedSubject?.parts || [];
    return (
      <div className="sa-parts-view">
        <button className="back-btn" onClick={handleBackToSubjects}>
          <FaArrowLeft /> Back to Subjects
        </button>

        <div className="sa-header">
          <div className="sa-icon">🧠</div>
          <h2>Scholastic Aptitude</h2>
          <p>University Entrance Examination Preparation • Grade 12 Only</p>
        </div>

        <div className="sa-parts-container">
          {parts.map((part, idx) => (
            <div
              key={idx}
              className={`sa-part-card ${part.shortName === 'English Part' ? 'english' : 'math'}`}
              onClick={() => handleSAPartClick(part)}
            >
              <div className="sa-part-icon">{part.icon}</div>
              <h3>{part.shortName}</h3>
              <div className="sa-part-details">
                <div className="detail"><FaBook /> {part.materialCount} Materials</div>
                <div className="detail"><FaQuestionCircle /> {part.quizCount} Quizzes</div>
              </div>
              <button className="select-part-btn" style={{ background: part.shortName === 'English Part' ? '#3b82f6' : '#f59e0b' }}>
                Start Learning <FaArrowRight />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ============================================
  // RENDER UNITS
  // ============================================
  const renderUnits = () => {
    const gradeColor = getGradeColor(selectedGrade);

    return (
      <div className="units-view">
        <button className="back-btn" onClick={studentGrade === 9 ? handleBackToSubjects : handleBackToGrades}>
          <FaArrowLeft /> Back to {studentGrade === 9 ? 'Subjects' : 'Grades'}
        </button>

        <div className="units-header">
          <div className="unit-subject-icon">{getSubjectIcon(selectedSubject?.name)}</div>
          <div>
            <h2>{selectedSubject?.name}</h2>
            <p className="grade-badge-header" style={{ color: gradeColor }}>Grade {selectedGrade}</p>
          </div>
        </div>

        <div className="units-grid">
          <div className="unit-card" onClick={() => handleUnitClick('all')}>
            <div className="unit-icon">📚</div>
            <h4>All Units</h4>
            <p>View all content</p>
            <span className="unit-action">Select →</span>
          </div>
          {units.map((unit) => (
            <div key={unit} className="unit-card" onClick={() => handleUnitClick(unit)}>
              <div className="unit-icon">📑</div>
              <h4>{unit}</h4>
              <p>Click to explore</p>
              <span className="unit-action">Select →</span>
            </div>
          ))}
        </div>

        {units.length === 0 && (
          <div className="empty-units">
            <FaBook className="empty-icon" />
            <p>No units available for {selectedSubject?.name} Grade {selectedGrade} yet.</p>
            <p className="empty-hint">Materials may not have been organized into units yet. Click "All Units" above to see all available content.</p>
          </div>
        )}
      </div>
    );
  };

  // ============================================
  // RENDER CONTENT (3 Columns)
  // ============================================
  const renderContent = () => {
    const displayTitle = selectedPart?.shortName || selectedSubject?.name;
    const displaySubtitle = selectedUnit !== 'all' ? `${selectedUnit}` : 'All Content';
    const gradeColor = getGradeColor(selectedGrade || 12);

    const filteredMaterials = materials.filter(m => m.title?.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredVideos = youtubeVideos.filter(v => v.title?.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredQuizzes = quizzes.filter(q => q.title?.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
      <div className="content-view">
        <button className="back-btn" onClick={selectedPart ? handleBackToSAParts : handleBackToUnits}>
          <FaArrowLeft /> Back to {selectedPart ? 'SA Parts' : 'Units'}
        </button>

        <div className="content-header">
          <div className="content-icon">{selectedPart?.icon || getSubjectIcon(selectedSubject?.name)}</div>
          <div>
            <h2>{displayTitle}</h2>
            <p className="content-subtitle" style={{ color: gradeColor }}>{displaySubtitle} • Grade {selectedGrade || 12}</p>
          </div>
        </div>

        <div className="search-wrapper">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search materials, videos, or quizzes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && <button className="clear-search" onClick={() => setSearchTerm('')}><FaTimesCircle /></button>}
        </div>

        {loadingContent ? (
          <div className="loading-content"><FaSpinner className="spinning" /><span>Loading content...</span></div>
        ) : (
          <div className="content-columns">
            {/* Column 1: Files */}
            <div className="content-column">
              <div className="column-title"><FaFileAlt className="col-icon files" /><h3>Study Materials</h3><span className="count">{filteredMaterials.length}</span></div>
              <div className="column-items">
                {filteredMaterials.length === 0 ? (
                  <div className="empty-column"><FaFileAlt /><p>No materials available</p></div>
                ) : (
                  filteredMaterials.map((material) => (
                    <div key={material.id} className="material-item">
                      <div className="material-icon">{getFileIcon(material.fileUrl)}</div>
                      <div className="material-details">
                        <h4>{material.title}</h4>
                        <div className="material-meta">
                          <span><FaEye /> {material.views || 0}</span>
                          <span><FaDownload /> {material.downloads || 0}</span>
                        </div>
                      </div>
                      <div className="material-actions">
                        <button onClick={() => handleViewFile(material)} className="action-view" title="View"><FaEye /></button>
                        <button onClick={() => handleDownload(material)} className="action-download" title="Download"><FaDownload /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Column 2: YouTube */}
            <div className="content-column">
              <div className="column-title"><FaYoutube className="col-icon youtube" /><h3>Video Lessons</h3><span className="count">{filteredVideos.length}</span></div>
              <div className="column-items">
                {filteredVideos.length === 0 ? (
                  <div className="empty-column"><FaYoutube /><p>No videos available</p></div>
                ) : (
                  filteredVideos.map((video) => (
                    <div key={video.id} className="video-item">
                      <div className="video-icon"><FaYoutube /></div>
                      <div className="video-details">
                        <h4>{video.title}</h4>
                        <div className="video-meta">
                          <span><FaEye /> {video.views || 0} views</span>
                        </div>
                      </div>
                      <button onClick={() => handleWatchVideo(video)} className="watch-btn"><FaPlay /> Watch</button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Column 3: Quizzes */}
            <div className="content-column">
              <div className="column-title"><FaQuestionCircle className="col-icon quizzes" /><h3>Quizzes & Tests</h3><span className="count">{filteredQuizzes.length}</span></div>
              <div className="column-items">
                {filteredQuizzes.length === 0 ? (
                  <div className="empty-column"><FaQuestionCircle /><p>No quizzes available</p></div>
                ) : (
                  filteredQuizzes.map((quiz) => (
                    <div key={quiz.id} className="quiz-item">
                      <div className="quiz-icon"><FaQuestionCircle /></div>
                      <div className="quiz-details">
                        <h4>{quiz.title}</h4>
                        <div className="quiz-meta">
                          <span><FaRegClock /> {quiz.duration} min</span>
                          <span><FaStar /> {quiz.totalMarks} marks</span>
                          <span><FaCheckCircle /> Pass: {quiz.passingMarks || quiz.totalMarks / 2}</span>
                        </div>
                      </div>
                      <button onClick={() => handleStartQuiz(quiz.id)} className="start-quiz-btn" style={{ background: gradeColor }}><FaPlay /> Start</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {!loadingContent && filteredMaterials.length === 0 && filteredVideos.length === 0 && filteredQuizzes.length === 0 && searchTerm && (
          <div className="no-results"><FaSearch /><h4>No results found for "{searchTerm}"</h4><p>Try a different search term</p></div>
        )}
      </div>
    );
  };

  // ============================================
  // MAIN RENDER
  // ============================================
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading your learning materials for Grade {studentGrade}...</p>
      </div>
    );
  }

  return (
    <div className="materials-tab">
      {renderModal()}

      <div className="tab-header">
        <h1><FaGraduationCap /> Study Materials & Quizzes</h1>
        <p>Grade {studentGrade} • {studentDepartment === 'Natural Science' ? '🔬 Natural Science' : '📚 Social Science'}</p>
      </div>

      {view === 'subjects' && renderSubjectsGrid()}
      {view === 'grades' && renderGradeSelection()}
      {view === 'sa-parts' && renderSAParts()}
      {view === 'units' && renderUnits()}
      {view === 'content' && renderContent()}

      <style>{`
        .materials-tab {
          padding: 24px;
          max-width: 1400px;
          margin: 0 auto;
          background: linear-gradient(135deg, #f5f7fa 0%, #f8fafc 100%);
          min-height: 100vh;
        }
        
        .tab-header {
          margin-bottom: 32px;
          text-align: center;
        }
        
        .tab-header h1 {
          font-size: 28px;
          color: #1e293b;
          margin: 0 0 8px 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        
        .tab-header p {
          color: #64748b;
          font-size: 15px;
          margin: 0;
        }
        
        /* 3x3 SUBJECTS GRID */
        .subjects-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }
        
        .subject-card {
          background: white;
          border-radius: 24px;
          padding: 28px 20px;
          cursor: pointer;
          transition: all 0.35s ease;
          border: 3px solid #27ae60;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
          text-align: center;
        }
        
        .subject-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 35px -12px rgba(39, 174, 96, 0.4);
        }
        
        .subject-card.sa-card {
          background: linear-gradient(135deg, #ffffff 0%, #f5f0ff 100%);
          border: 3px solid #27ae60;
        }
        
        .subject-icon-wrapper {
          margin-bottom: 20px;
        }
        
        .subject-icon-circle {
          width: 70px;
          height: 70px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid;
          margin: 0 auto;
          transition: all 0.3s;
        }
        
        .subject-card:hover .subject-icon-circle {
          transform: scale(1.05) rotate(5deg);
        }
        
        .subject-emoji {
          font-size: 36px;
        }
        
        .subject-title {
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 8px 0;
        }
        
        .subject-description {
          font-size: 12px;
          color: #64748b;
          line-height: 1.4;
          margin: 0 0 12px 0;
        }
        
        .sa-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #8e44ad15;
          color: #8e44ad;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 16px;
        }
        
        .subject-stats-grid {
          display: flex;
          justify-content: center;
          gap: 24px;
          background: #f8fafc;
          border-radius: 16px;
          padding: 12px;
          margin: 16px 0;
        }
        
        .stat-box {
          text-align: center;
        }
        
        .stat-icon {
          font-size: 18px;
          color: #94a3b8;
          display: block;
          margin-bottom: 4px;
        }
        
        .stat-value {
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
          display: block;
        }
        
        .stat-label {
          font-size: 10px;
          color: #94a3b8;
        }
        
        .explore-subject-btn {
          background: transparent;
          border: 2px solid;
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
        }
        
        .explore-subject-btn:hover {
          background: ${primaryColor};
          color: white !important;
        }
        
        .explore-subject-btn:hover .btn-icon {
          transform: translateX(5px);
          color: white !important;
        }
        
        .btn-icon {
          transition: transform 0.2s;
        }
        
        /* GRADE SELECTION */
        .grades-view { animation: fadeIn 0.3s ease; }
        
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
          margin-bottom: 28px;
          padding: 8px 16px;
          border-radius: 30px;
          transition: all 0.2s;
        }
        
        .back-btn:hover {
          background: ${primaryColor}10;
          transform: translateX(-4px);
        }
        
        .grades-header {
          text-align: center;
          margin-bottom: 40px;
        }
        
        .subject-badge {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 12px 28px;
          border-radius: 60px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        
        .subject-badge-icon { font-size: 32px; }
        .subject-badge h2 { margin: 0; font-size: 24px; color: #1e293b; }
        .grades-subtitle { margin-top: 16px; color: #64748b; }
        
        .grades-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 28px;
          max-width: 1100px;
          margin: 0 auto;
        }
        
        .grade-card { cursor: pointer; transition: all 0.3s; }
        .grade-card:hover { transform: translateY(-8px); }
        
        .grade-card-inner {
          background: white;
          border-radius: 24px;
          padding: 28px 20px;
          text-align: center;
          box-shadow: 0 8px 20px rgba(0,0,0,0.08);
          border-top: 4px solid;
          transition: all 0.3s;
        }
        
        .grade-card:hover .grade-card-inner { box-shadow: 0 16px 32px -12px rgba(0,0,0,0.15); }
        
        .grade-image-wrapper { margin-bottom: 20px; }
        .grade-image { width: 130px; height: 130px; object-fit: contain; margin: 0 auto; display: block; }
        
        .grade-color-block {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }
        
        .grade-emoji { font-size: 48px; }
        .grade-number { font-size: 22px; font-weight: 700; color: #1e293b; margin: 0 0 12px 0; }
        
        .grade-stats {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin: 16px 0;
          flex-wrap: wrap;
        }
        
        .grade-stat { font-size: 12px; color: #64748b; display: inline-flex; align-items: center; gap: 5px; }
        
        .select-grade-btn {
          border: none;
          color: white;
          padding: 10px 20px;
          border-radius: 30px;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
          margin-top: 12px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .select-grade-btn:hover { transform: translateY(-2px); opacity: 0.9; gap: 12px; }
        
        /* SA PARTS */
        .sa-parts-view { animation: fadeIn 0.3s ease; }
        .sa-header { text-align: center; margin-bottom: 40px; }
        .sa-icon { font-size: 70px; margin-bottom: 16px; }
        .sa-header h2 { font-size: 32px; margin: 0 0 8px 0; color: #1e293b; }
        .sa-header p { color: #64748b; }
        .sa-parts-container { display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px; max-width: 800px; margin: 0 auto; }
        .sa-part-card { background: white; border-radius: 28px; padding: 36px 28px; text-align: center; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 30px -15px rgba(0,0,0,0.1); }
        .sa-part-card.english { border-top: 5px solid #3b82f6; }
        .sa-part-card.math { border-top: 5px solid #f59e0b; }
        .sa-part-card:hover { transform: translateY(-8px); box-shadow: 0 20px 40px -15px rgba(0,0,0,0.2); }
        .sa-part-icon { font-size: 56px; margin-bottom: 20px; }
        .sa-part-card h3 { font-size: 22px; margin: 0 0 20px 0; color: #1e293b; }
        .sa-part-details { margin-bottom: 28px; }
        .detail { padding: 8px 0; color: #475569; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .select-part-btn { border: none; color: white; padding: 12px 24px; border-radius: 40px; font-weight: 600; cursor: pointer; width: 100%; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
        
        /* UNITS VIEW */
        .units-view { animation: fadeIn 0.3s ease; }
        .units-header { display: flex; align-items: center; gap: 20px; margin-bottom: 32px; padding: 20px; background: white; border-radius: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .unit-subject-icon { font-size: 56px; }
        .units-header h2 { margin: 0; color: #1e293b; }
        .grade-badge-header { font-size: 14px; font-weight: 600; margin: 5px 0 0; }
        .units-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 16px; }
        .unit-card { background: white; border-radius: 16px; padding: 20px; text-align: center; cursor: pointer; transition: all 0.2s; border: 1px solid #e2e8f0; position: relative; }
        .unit-card:hover { transform: translateY(-3px); border-color: ${primaryColor}; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .unit-icon { font-size: 32px; margin-bottom: 8px; }
        .unit-card h4 { margin: 0; font-size: 14px; color: #1e293b; }
        .unit-card p { margin: 0; font-size: 10px; color: #94a3b8; }
        .unit-action { position: absolute; bottom: 12px; right: 12px; font-size: 11px; color: ${primaryColor}; opacity: 0; transition: opacity 0.2s; }
        .unit-card:hover .unit-action { opacity: 1; }
        .empty-units { text-align: center; padding: 60px; background: white; border-radius: 20px; }
        .empty-icon { font-size: 48px; color: #cbd5e1; margin-bottom: 16px; }
        .empty-units p { color: #64748b; margin: 8px 0; }
        .empty-hint { font-size: 13px; color: #94a3b8; font-style: italic; }
        
        /* CONTENT VIEW - 3 COLUMNS */
        .content-view { animation: fadeIn 0.3s ease; }
        .content-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding: 20px; background: white; border-radius: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .content-icon { font-size: 48px; }
        .content-header h2 { margin: 0; color: #1e293b; }
        .content-subtitle { margin: 5px 0 0; font-weight: 500; }
        .search-wrapper { position: relative; margin-bottom: 24px; }
        .search-wrapper input { width: 100%; padding: 12px 45px; border: 1px solid #e2e8f0; border-radius: 50px; font-size: 14px; background: white; }
        .search-wrapper input:focus { outline: none; border-color: ${primaryColor}; box-shadow: 0 0 0 3px ${primaryColor}20; }
        .search-icon { position: absolute; left: 18px; top: 14px; color: #94a3b8; }
        .clear-search { position: absolute; right: 18px; top: 12px; background: none; border: none; cursor: pointer; color: #94a3b8; }
        
        .content-columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .content-column { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .column-title { padding: 16px 20px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 10px; }
        .col-icon { font-size: 18px; }
        .col-icon.files { color: #3498db; }
        .col-icon.youtube { color: #e74c3c; }
        .col-icon.quizzes { color: ${primaryColor}; }
        .column-title h3 { margin: 0; font-size: 15px; flex: 1; }
        .count { background: #e2e8f0; padding: 2px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .column-items { max-height: 500px; overflow-y: auto; padding: 12px; }
        .column-items::-webkit-scrollbar { width: 4px; }
        .column-items::-webkit-scrollbar-track { background: #f1f5f9; }
        .column-items::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
        .material-item, .video-item, .quiz-item { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 8px; background: #f8fafc; border-radius: 12px; transition: all 0.2s; }
        .material-item:hover, .video-item:hover, .quiz-item:hover { background: #f1f5f9; transform: translateX(4px); }
        .material-icon, .video-icon, .quiz-icon { font-size: 24px; min-width: 40px; text-align: center; }
        .material-details h4, .video-details h4, .quiz-details h4 { margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #1e293b; }
        .material-meta, .video-meta, .quiz-meta { display: flex; gap: 10px; font-size: 10px; color: #64748b; flex-wrap: wrap; }
        .quiz-meta span { display: inline-flex; align-items: center; gap: 4px; background: #e2e8f0; padding: 2px 8px; border-radius: 20px; }
        .material-actions { display: flex; gap: 6px; }
        .action-view, .action-download { width: 28px; height: 28px; border-radius: 8px; border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.2s; color: white; }
        .action-view { background: #3498db; }
        .action-download { background: ${primaryColor}; }
        .watch-btn, .start-quiz-btn { padding: 5px 12px; border: none; border-radius: 20px; font-size: 11px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.2s; color: white; }
        .watch-btn { background: #e74c3c; }
        .start-quiz-btn { background: ${primaryColor}; }
        .watch-btn:hover, .start-quiz-btn:hover, .action-view:hover, .action-download:hover { transform: translateY(-2px); opacity: 0.9; }
        
        .empty-column { text-align: center; padding: 40px 20px; color: #94a3b8; }
        .empty-column svg { font-size: 40px; margin-bottom: 8px; opacity: 0.5; }
        .loading-content { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 40px; color: ${primaryColor}; }
        .no-results { text-align: center; padding: 40px; background: white; border-radius: 20px; margin-top: 20px; }
        .no-results svg { font-size: 40px; color: #94a3b8; margin-bottom: 12px; }
        
        .empty-state { text-align: center; padding: 60px 20px; background: white; border-radius: 28px; }
        .empty-icon { font-size: 64px; color: #cbd5e1; margin-bottom: 20px; }
        .empty-state h3 { margin: 0 0 10px 0; color: #1e293b; }
        .empty-state p { color: #64748b; margin: 5px 0; }
        
        /* Modal */
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.85); z-index: 10000; display: flex; align-items: center; justify-content: center; }
        .modal-container { background: white; border-radius: 20px; width: 90%; max-width: 1100px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; color: white; }
        .modal-header h3 { margin: 0; font-size: 16px; }
        .modal-header-buttons { display: flex; gap: 10px; }
        .fullscreen-btn, .modal-close { background: rgba(255,255,255,0.2); border: none; color: white; padding: 6px 12px; border-radius: 8px; cursor: pointer; }
        .modal-body { flex: 1; overflow: auto; padding: 20px; background: #f1f5f9; }
        .video-container { position: relative; padding-bottom: 56.25%; height: 0; }
        .video-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; }
        .pdf-iframe { width: 100%; height: 600px; border: none; background: white; }
        
        .fullscreen-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #000; z-index: 20000; display: flex; flex-direction: column; }
        .fullscreen-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #1a1a2e; color: white; }
        .exit-fullscreen-btn { background: #e74c3c; color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; }
        .fullscreen-content { flex: 1; }
        .fullscreen-iframe { width: 100%; height: 100%; border: none; }
        
        .loading-screen { text-align: center; padding: 60px; }
        .loading-spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: ${primaryColor}; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        
        @media (max-width: 1100px) {
          .subjects-grid { grid-template-columns: repeat(2, 1fr); }
          .content-columns { grid-template-columns: 1fr; gap: 20px; } 
        }
        @media (max-width: 768px) { 
          .materials-tab { padding: 16px; } 
          .subjects-grid { grid-template-columns: 1fr; } 
          .grades-container { grid-template-columns: 1fr; } 
          .sa-parts-container { grid-template-columns: 1fr; } 
          .units-grid { grid-template-columns: repeat(2, 1fr); } 
          .content-header { flex-direction: column; text-align: center; } 
          .material-item, .video-item, .quiz-item { flex-wrap: wrap; } 
          .material-actions { width: 100%; justify-content: flex-end; } 
        }
        @media (max-width: 480px) { 
          .units-grid { grid-template-columns: 1fr; } 
          .grade-image { width: 80px; height: 80px; } 
        }
      `}</style>
    </div>
  );
};

export default StudentMaterialsTab;