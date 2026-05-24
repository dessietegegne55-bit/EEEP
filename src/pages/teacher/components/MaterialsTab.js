// eeep-frontend/src/pages/teacher/components/MaterialsTab.js
// COMPLETE - Files & YouTube columns, YouTube preview, Draft/Publish

import React, { useState, useEffect } from 'react';
import {
  FaFileAlt, FaYoutube, FaPlus, FaTrash, FaSearch,
  FaUpload, FaClock, FaList, FaCloudUploadAlt,
  FaSpinner, FaCheckCircle, FaGraduationCap,
  FaEdit, FaDownload, FaEye, FaTimes,
  FaFilePdf, FaFileWord, FaFilePowerpoint, FaExpand, FaCompress, FaCheck,
  FaBrain, FaLanguage, FaCalculator, FaFilter, FaTimesCircle,
  FaVideo, FaHeadphones, FaFileImage, FaChartLine,
  FaPlay, FaSave
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const MaterialsTab = ({
  materials = [],
  teacherSubject,
  teacherDepartment,
  onRefresh,
  primaryColor = '#27ae60'
}) => {
  const [activeTab, setActiveTab] = useState('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterGrade, setFilterGrade] = useState('all');
  const [filterUnit, setFilterUnit] = useState('all');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localMaterials, setLocalMaterials] = useState([]);
  const [editingMaterialId, setEditingMaterialId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [publishingId, setPublishingId] = useState(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalUrl, setModalUrl] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalType, setModalType] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Check if teacher is English or Mathematics
  const isEnglishTeacher = teacherSubject === 'English';
  const isMathTeacher = teacherSubject === 'Mathematics';
  const hasSubjectDropdown = isEnglishTeacher || isMathTeacher;

  const getSubjectOptions = () => {
    if (isEnglishTeacher) {
      return [
        { value: 'English', label: '📖 English', department: 'Both', isScholasticAptitude: false, gradeLevel: null, icon: <FaLanguage />, placeholder: 'English study materials' },
        { value: 'Scholastic Aptitude - English Part', label: '🧠 Scholastic Aptitude - English Part', department: 'Both', isScholasticAptitude: true, gradeLevel: 12, icon: <FaBrain />, placeholder: 'SA English Part study materials' }
      ];
    }
    if (isMathTeacher) {
      return [
        { value: 'Mathematics', label: '📐 Mathematics', department: 'Both', isScholasticAptitude: false, gradeLevel: null, icon: <FaCalculator />, placeholder: 'Mathematics study materials' },
        { value: 'Scholastic Aptitude - Mathematics Part', label: '🧠 Scholastic Aptitude - Mathematics Part', department: 'Both', isScholasticAptitude: true, gradeLevel: 12, icon: <FaBrain />, placeholder: 'SA Mathematics Part study materials' }
      ];
    }
    return [];
  };

  const subjectOptions = getSubjectOptions();
  const [selectedSubject, setSelectedSubject] = useState(
    subjectOptions.length > 0 ? subjectOptions[0].value : teacherSubject
  );

  const currentSubjectConfig = subjectOptions.find(opt => opt.value === selectedSubject) ||
    { value: teacherSubject, department: teacherDepartment, isScholasticAptitude: false, gradeLevel: null, placeholder: '' };

  const isScholasticAptitude = currentSubjectConfig.isScholasticAptitude;
  const autoDepartment = currentSubjectConfig.department;
  const autoGradeLevel = currentSubjectConfig.gradeLevel;

  // Upload type state
  const [uploadType, setUploadType] = useState('file');
  const [youtubeLinks, setYoutubeLinks] = useState(['']);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');

  // YouTube preview state
  const [youtubeValidStatus, setYoutubeValidStatus] = useState({});
  const [youtubePreviewUrls, setYoutubePreviewUrls] = useState({});

  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    materialType: '',
    gradeLevel: '12',
    subject: teacherSubject || '',
    unit: '',
    department: teacherDepartment || 'Both',
  });

  const gradeLevels = [
    { value: '9', label: 'Grade 9' },
    { value: '10', label: 'Grade 10' },
    { value: '11', label: 'Grade 11' },
    { value: '12', label: 'Grade 12' }
  ];

  const generateUnits = () => {
    const unitList = ['General'];
    for (let i = 1; i <= 20; i++) {
      unitList.push(`Unit ${i}`);
    }
    return unitList;
  };

  const units = generateUnits();

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/materials`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setLocalMaterials(data.data.materials || []);
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (materials && materials.length > 0) {
      setLocalMaterials(materials);
    } else {
      fetchMaterials();
    }
  }, [materials]);

  useEffect(() => {
    setUploadData(prev => ({
      ...prev,
      subject: selectedSubject,
      department: autoDepartment,
      gradeLevel: autoGradeLevel ? autoGradeLevel.toString() : prev.gradeLevel
    }));
  }, [selectedSubject, autoDepartment, autoGradeLevel]);

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const isYouTubeMaterial = (material) => {
    if (material.type === 'youtube') return true;
    if (material.linkUrl && (material.linkUrl.includes('youtube.com') || material.linkUrl.includes('youtu.be'))) return true;
    if (material.youtubeLinks) {
      let links = material.youtubeLinks;
      if (typeof links === 'string') {
        try {
          links = JSON.parse(links);
        } catch (e) {
          links = [];
        }
      }
      if (Array.isArray(links) && links.length > 0) return true;
    }
    return false;
  };

  const getYouTubeUrl = (material) => {
    if (material.linkUrl && (material.linkUrl.includes('youtube.com') || material.linkUrl.includes('youtu.be'))) {
      return material.linkUrl;
    }
    if (material.youtubeLinks) {
      let links = material.youtubeLinks;
      if (typeof links === 'string') {
        try {
          links = JSON.parse(links);
        } catch (e) {
          links = [];
        }
      }
      if (Array.isArray(links) && links.length > 0) {
        return links[0];
      }
    }
    return null;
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
      if (match && match[1] && match[1].length === 11) return match[1];
    }
    return null;
  };

  const getEmbedUrl = (url) => {
    const videoId = getVideoId(url);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    }
    return url;
  };

  const getPreviewEmbedUrl = (url) => {
    const videoId = getVideoId(url);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`;
    }
    return url;
  };

  const getPdfUrl = (fileUrl) => {
    if (!fileUrl) return '';
    let url = fileUrl;
    if (!url.startsWith('http')) {
      url = `${API_URL.replace('/api', '')}/${url.replace(/\\/g, '/')}`;
    }
    return url;
  };

  const getFileIconByType = (fileUrl, materialType) => {
    if (materialType === 'youtube') return <FaYoutube style={{ color: '#e74c3c' }} />;
    if (fileUrl) {
      const ext = fileUrl.split('.').pop()?.toLowerCase();
      if (ext === 'pdf') return <FaFilePdf style={{ color: '#e74c3c' }} />;
      if (ext === 'doc' || ext === 'docx') return <FaFileWord style={{ color: '#2c3e50' }} />;
      if (ext === 'ppt' || ext === 'pptx') return <FaFilePowerpoint style={{ color: '#f39c12' }} />;
      if (ext === 'jpg' || ext === 'jpeg' || ext === 'png') return <FaFileImage style={{ color: '#3498db' }} />;
      if (ext === 'mp4') return <FaVideo style={{ color: '#9b59b6' }} />;
      if (ext === 'mp3') return <FaHeadphones style={{ color: '#1abc9c' }} />;
    }
    return <FaFileAlt />;
  };

  const validateYouTubeLink = (link, index) => {
    const videoId = getVideoId(link);
    if (videoId) {
      setYoutubeValidStatus(prev => ({ ...prev, [index]: true }));
      setYoutubePreviewUrls(prev => ({ ...prev, [index]: getPreviewEmbedUrl(link) }));
    } else {
      setYoutubeValidStatus(prev => ({ ...prev, [index]: false }));
      setYoutubePreviewUrls(prev => ({ ...prev, [index]: '' }));
    }
  };

  const handleYouTubeLinkChange = (index, value) => {
    const newLinks = [...youtubeLinks];
    newLinks[index] = value;
    setYoutubeLinks(newLinks);
    validateYouTubeLink(value, index);
  };

  const addYouTubeLink = () => {
    setYoutubeLinks([...youtubeLinks, '']);
  };

  const removeYouTubeLink = (index) => {
    const newLinks = youtubeLinks.filter((_, i) => i !== index);
    setYoutubeLinks(newLinks);
    const newStatus = { ...youtubeValidStatus };
    const newPreviews = { ...youtubePreviewUrls };
    delete newStatus[index];
    delete newPreviews[index];
    setYoutubeValidStatus(newStatus);
    setYoutubePreviewUrls(newPreviews);
  };

  // ============================================
  // MODAL FUNCTIONS
  // ============================================

  const openModal = (material) => {
    const isYouTube = isYouTubeMaterial(material);

    if (isYouTube) {
      const youtubeUrl = getYouTubeUrl(material);
      if (youtubeUrl) {
        const embedUrl = getEmbedUrl(youtubeUrl);
        setModalUrl(embedUrl);
        setModalType('youtube');
        setModalTitle(material.title);
        setShowModal(true);
        setIsFullscreen(false);
      } else {
        toast.error('Invalid YouTube URL');
      }
    } else if (material.fileUrl) {
      const pdfUrl = getPdfUrl(material.fileUrl);
      setModalUrl(pdfUrl);
      setModalType('pdf');
      setModalTitle(material.title);
      setShowModal(true);
      setIsFullscreen(false);
    } else {
      toast.error('No content to view');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalUrl('');
    setModalTitle('');
    setModalType('');
    setIsFullscreen(false);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // ============================================
  // RENDER MODAL
  // ============================================
  const renderModal = () => {
    if (!showModal) return null;

    if (isFullscreen) {
      return (
        <div className="fullscreen-overlay">
          <div className="fullscreen-header">
            <h3>{modalTitle}</h3>
            <button onClick={toggleFullscreen} className="exit-fullscreen-btn">
              <FaCompress /> Exit Fullscreen
            </button>
          </div>
          <div className="fullscreen-content">
            {modalType === 'youtube' && (
              <iframe
                src={modalUrl}
                title={modalTitle}
                frameBorder="0"
                className="fullscreen-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
            {modalType === 'pdf' && (
              <iframe
                src={modalUrl + '#toolbar=1&navpanes=1&view=FitH'}
                title={modalTitle}
                frameBorder="0"
                className="fullscreen-iframe"
                allowFullScreen
              />
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-container" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header" style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, #1e8449 100%)` }}>
            <h3>{modalTitle}</h3>
            <div className="modal-header-buttons">
              <button className="fullscreen-btn" onClick={toggleFullscreen}>
                <FaExpand /> Fullscreen
              </button>
              <button className="modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>
          </div>
          <div className="modal-body">
            {modalType === 'youtube' && (
              <div className="video-container">
                <iframe
                  src={modalUrl}
                  title={modalTitle}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
            {modalType === 'pdf' && (
              <iframe
                src={modalUrl + '#toolbar=1&navpanes=1&view=FitH'}
                title={modalTitle}
                frameBorder="0"
                className="pdf-iframe"
                allowFullScreen
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  // ============================================
  // CRUD FUNCTIONS
  // ============================================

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
        fileUrl = `${API_URL.replace('/api', '')}/${fileUrl.replace(/\\/g, '/')}`;
      }

      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = '';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Download started: ${material.title}`);
      setTimeout(() => {
        fetchMaterials();
        if (onRefresh) onRefresh();
      }, 500);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png', '.mp4', '.mp3'];
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedExtensions.includes(fileExt)) {
        toast.error(`Invalid file type. Allowed: ${allowedExtensions.join(', ')}`);
        e.target.value = '';
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        toast.error('File size must be less than 100MB');
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
      setFileName(file.name);
      toast.success(`File selected: ${file.name}`);
    }
  };

  const handleEdit = (material) => {
    let youtubeLinksArray = [];
    if (material.youtubeLinks) {
      if (typeof material.youtubeLinks === 'string') {
        try {
          youtubeLinksArray = JSON.parse(material.youtubeLinks);
        } catch (e) {
          youtubeLinksArray = [];
        }
      } else if (Array.isArray(material.youtubeLinks)) {
        youtubeLinksArray = material.youtubeLinks;
      }
    }

    const isYouTube = isYouTubeMaterial(material);

    if (hasSubjectDropdown) {
      const matchedSubject = subjectOptions.find(opt => opt.value === material.subject);
      if (matchedSubject) {
        setSelectedSubject(matchedSubject.value);
      } else {
        setSelectedSubject(subjectOptions[0]?.value || teacherSubject);
      }
    }

    setUploadData({
      title: material.title,
      description: material.description || '',
      materialType: material.type === 'youtube' ? 'YouTube Video' : material.type,
      gradeLevel: material.gradeLevel || '12',
      subject: material.subject || teacherSubject,
      unit: material.unit || '',
      department: material.department || autoDepartment,
    });

    if (isYouTube) {
      setUploadType('youtube');
      setYoutubeLinks(youtubeLinksArray.length ? youtubeLinksArray : ['']);
      youtubeLinksArray.forEach((link, idx) => {
        if (link) validateYouTubeLink(link, idx);
      });
    } else {
      setUploadType('file');
      setSelectedFile(null);
      setFileName('');
      setYoutubeValidStatus({});
      setYoutubePreviewUrls({});
    }

    setEditingMaterialId(material.id);
    setActiveTab('upload');
    toast.info(`Editing: ${material.title}`);
  };

  // UPLOAD - SAVES AS DRAFT
  const handleUpload = async () => {
    if (!uploadData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (uploadType === 'file' && !selectedFile && !editingMaterialId) {
      toast.error('Please select a file to upload');
      return;
    }
    if (uploadType === 'youtube' && youtubeLinks.filter(link => link.trim()).length === 0) {
      toast.error('Please add at least one YouTube link');
      return;
    }

    const selectedGrade = uploadData.gradeLevel;
    if (!selectedGrade || selectedGrade === '') {
      toast.error('Please select a grade level');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('title', uploadData.title);
    formData.append('description', uploadData.description || '');

    if (uploadType === 'youtube') {
      formData.append('type', 'youtube');
    } else {
      formData.append('type', uploadData.materialType || 'document');
    }

    formData.append('gradeLevel', selectedGrade);
    formData.append('subject', selectedSubject);
    formData.append('unit', uploadData.unit || 'General');
    formData.append('department', autoDepartment);
    formData.append('status', 'draft');

    if (uploadType === 'file' && selectedFile) {
      formData.append('file', selectedFile);
    }

    if (uploadType === 'youtube') {
      const validLinks = youtubeLinks.filter(link => link.trim());
      if (validLinks.length > 0) {
        formData.append('youtubeLinks', JSON.stringify(validLinks));
        formData.append('linkUrl', validLinks[0]);
      }
    }

    try {
      const token = localStorage.getItem('token');
      let url = `${API_URL}/materials/upload`;
      let method = 'POST';

      if (editingMaterialId) {
        url = `${API_URL}/materials/${editingMaterialId}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method: method,
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        toast.success(editingMaterialId ? 'Material updated as DRAFT!' : `Material saved as DRAFT! Click Publish in the list to make it visible.`);
        resetForm();
        fetchMaterials();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to save material');
    } finally {
      setUploading(false);
    }
  };

  // PUBLISH FUNCTION
  const handlePublish = async (id) => {
    setPublishingId(id);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/materials/${id}/publish`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('✅ Material published! Students can now view it.');
        fetchMaterials();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Publish failed');
      }
    } catch (error) {
      console.error('Publish error:', error);
      toast.error('Failed to publish material');
    } finally {
      setPublishingId(null);
    }
  };

  const resetForm = () => {
    setUploadData({
      title: '', description: '', materialType: '', gradeLevel: '12',
      subject: teacherSubject,
      unit: '',
      department: teacherDepartment,
    });
    setSelectedSubject(subjectOptions.length > 0 ? subjectOptions[0].value : teacherSubject);
    setUploadType('file');
    setYoutubeLinks(['']);
    setSelectedFile(null);
    setFileName('');
    setEditingMaterialId(null);
    setYoutubeValidStatus({});
    setYoutubePreviewUrls({});
    if (document.getElementById('materialFile')) {
      document.getElementById('materialFile').value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/materials/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Material deleted');
        fetchMaterials();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete material');
    }
  };

  // ============================================
  // FILTER FUNCTIONS
  // ============================================

  const getFilteredMaterials = () => {
    let filtered = [...localMaterials];

    if (filterType !== 'all') {
      if (filterType === 'youtube') {
        filtered = filtered.filter(m => isYouTubeMaterial(m));
      } else {
        filtered = filtered.filter(m => m.type === filterType && !isYouTubeMaterial(m));
      }
    }

    if (filterGrade !== 'all') {
      filtered = filtered.filter(m => m.gradeLevel === filterGrade);
    }

    if (filterUnit !== 'all') {
      filtered = filtered.filter(m => {
        const materialUnit = m.unit || 'General';
        return materialUnit === filterUnit;
      });
    }

    if (searchTerm) {
      filtered = filtered.filter(m =>
        m.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.subject?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const groupMaterialsByType = () => {
    const filtered = getFilteredMaterials();
    const fileMaterials = filtered.filter(m => !isYouTubeMaterial(m));
    const youtubeMaterials = filtered.filter(m => isYouTubeMaterial(m));
    return { fileMaterials, youtubeMaterials };
  };

  // ============================================
  // RENDER FUNCTIONS
  // ============================================

  const renderMaterialsList = () => {
    const { fileMaterials, youtubeMaterials } = groupMaterialsByType();
    const totalCount = fileMaterials.length + youtubeMaterials.length;

    return (
      <>
        <div className="info-box" style={{ borderLeftColor: primaryColor, background: '#e8f8f5' }}>
          <div className="info-stats">
            <p>📚 <strong>Total:</strong> {totalCount}</p>
            <p>✅ <strong>Published:</strong> {localMaterials.filter(m => m.status === 'published').length}</p>
            <p>📝 <strong>Draft:</strong> {localMaterials.filter(m => m.status === 'draft' || !m.status).length}</p>
            <p>🎬 <strong>YouTube:</strong> {youtubeMaterials.length}</p>
            <p>📄 <strong>Files:</strong> {fileMaterials.length}</p>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by title, type, subject, or grade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <FaTimesCircle />
              </button>
            )}
          </div>

          <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
            <FaFilter /> Filters {showFilters ? '▲' : '▼'}
          </button>

          {showFilters && (
            <div className="filter-group">
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">All Types</option>
                <option value="youtube">🎬 YouTube Videos</option>
                <option value="document">📄 Documents</option>
                <option value="textbook">📚 Textbooks</option>
                <option value="note">📝 Notes</option>
              </select>

              <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)}>
                <option value="all">All Grades</option>
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12</option>
              </select>

              <select value={filterUnit} onChange={(e) => setFilterUnit(e.target.value)}>
                <option value="all">📑 All Units</option>
                <option value="General">📖 General</option>
                {[...Array(20)].map((_, i) => (
                  <option key={i + 1} value={`Unit ${i + 1}`}>📑 Unit {i + 1}</option>
                ))}
              </select>

              <button className="clear-filters" onClick={() => {
                setFilterType('all');
                setFilterGrade('all');
                setFilterUnit('all');
                setSearchTerm('');
              }}>
                Clear All
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="loading-state"><FaSpinner className="spinner" /> Loading materials...</div>
        ) : totalCount === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h4>No materials found</h4>
            <p>Upload your first material by clicking "Upload Material" above</p>
            <button className="btn-primary" onClick={() => setActiveTab('upload')} style={{ background: primaryColor }}>Upload Material</button>
          </div>
        ) : (
          <div className="two-column-layout">
            {/* LEFT COLUMN: FILES */}
            <div className="column files-column">
              <div className="column-header">
                <FaFileAlt className="column-icon" style={{ color: '#3498db' }} />
                <h3>📁 FILES</h3>
                <span className="column-count">{fileMaterials.length}</span>
              </div>
              <div className="column-content">
                {fileMaterials.length === 0 ? (
                  <div className="empty-column">
                    <FaFileAlt className="empty-icon" />
                    <p>No files uploaded</p>
                  </div>
                ) : (
                  fileMaterials.map((material) => (
                    <div key={material.id} className="material-card">
                      <div className="material-icon">{getFileIconByType(material.fileUrl, material.type)}</div>
                      <div className="material-info">
                        <h4>{material.title}</h4>
                        <div className="material-meta">
                          <span className="grade-badge" style={{ background: material.gradeLevel === '12' ? '#8b5cf6' : material.gradeLevel === '11' ? '#f59e0b' : material.gradeLevel === '10' ? '#3b82f6' : '#10b981' }}>
                            Grade {material.gradeLevel}
                          </span>
                          <span>{material.type || 'Document'}</span>
                          {material.unit && material.unit !== 'General' && <span>📑 {material.unit}</span>}
                          {material.status !== 'published' && <span className="draft-badge">📝 Draft</span>}
                          {material.status === 'published' && <span className="published-badge">✅ Published</span>}
                        </div>
                        <div className="material-stats">
                          <span><FaEye /> {material.views || 0}</span>
                          <span><FaDownload /> {material.downloads || 0}</span>
                          <span><FaClock /> {new Date(material.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="material-actions">
                        {material.fileUrl && (
                          <>
                            <button onClick={() => openModal(material)} className="action-btn view" title="View">
                              <FaEye />
                            </button>
                            <button onClick={() => handleDownload(material)} className="action-btn download" title="Download">
                              <FaDownload />
                            </button>
                          </>
                        )}
                        <button onClick={() => handleEdit(material)} className="action-btn edit" title="Edit">
                          <FaEdit />
                        </button>
                        {material.status !== 'published' && (
                          <button
                            onClick={() => handlePublish(material.id)}
                            className="action-btn publish"
                            title="Publish"
                            disabled={publishingId === material.id}
                          >
                            {publishingId === material.id ? <FaSpinner className="spinner" /> : <FaCheckCircle />} Publish
                          </button>
                        )}
                        <button onClick={() => handleDelete(material.id)} className="action-btn delete" title="Delete">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: YOUTUBE VIDEOS */}
            <div className="column youtube-column">
              <div className="column-header">
                <FaYoutube className="column-icon" style={{ color: '#e74c3c' }} />
                <h3>🎬 YOUTUBE VIDEOS</h3>
                <span className="column-count">{youtubeMaterials.length}</span>
              </div>
              <div className="column-content">
                {youtubeMaterials.length === 0 ? (
                  <div className="empty-column">
                    <FaYoutube className="empty-icon" />
                    <p>No YouTube videos added</p>
                  </div>
                ) : (
                  youtubeMaterials.map((material) => (
                    <div key={material.id} className="material-card youtube-card">
                      <div className="material-icon youtube-icon"><FaYoutube /></div>
                      <div className="material-info">
                        <h4>{material.title}</h4>
                        <div className="material-meta">
                          <span className="grade-badge" style={{ background: material.gradeLevel === '12' ? '#8b5cf6' : material.gradeLevel === '11' ? '#f59e0b' : material.gradeLevel === '10' ? '#3b82f6' : '#10b981' }}>
                            Grade {material.gradeLevel}
                          </span>
                          {material.unit && material.unit !== 'General' && <span>📑 {material.unit}</span>}
                          {material.status !== 'published' && <span className="draft-badge">📝 Draft</span>}
                          {material.status === 'published' && <span className="published-badge">✅ Published</span>}
                        </div>
                        <div className="material-stats">
                          <span><FaEye /> {material.views || 0}</span>
                          <span><FaClock /> {new Date(material.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="material-actions">
                        <button onClick={() => openModal(material)} className="action-btn watch" style={{ background: '#e74c3c' }}>
                          <FaPlay /> Watch
                        </button>
                        <button onClick={() => handleEdit(material)} className="action-btn edit" title="Edit">
                          <FaEdit />
                        </button>
                        {material.status !== 'published' && (
                          <button
                            onClick={() => handlePublish(material.id)}
                            className="action-btn publish"
                            title="Publish"
                            disabled={publishingId === material.id}
                          >
                            {publishingId === material.id ? <FaSpinner className="spinner" /> : <FaCheckCircle />} Publish
                          </button>
                        )}
                        <button onClick={() => handleDelete(material.id)} className="action-btn delete" title="Delete">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  const renderUploadTab = () => (
    <div className="upload-form-container">
      <div className="upload-type-selector">
        <button
          type="button"
          className={`type-btn ${uploadType === 'file' ? 'active' : ''}`}
          onClick={() => setUploadType('file')}
        >
          <FaFileAlt /> Upload File
        </button>
        <button
          type="button"
          className={`type-btn ${uploadType === 'youtube' ? 'active' : ''}`}
          onClick={() => setUploadType('youtube')}
        >
          <FaYoutube /> Add YouTube Video
        </button>
      </div>

      <div className="form-group">
        <label>Title <span className="required">*</span></label>
        <input
          type="text"
          value={uploadData.title}
          onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
          placeholder={isScholasticAptitude ? currentSubjectConfig.placeholder : `e.g., ${selectedSubject} - Unit 1 Study Guide`}
          required
        />
      </div>

      <div className="form-group">
        <label>Material Type <span className="required">*</span></label>
        <input
          type="text"
          value={uploadData.materialType}
          onChange={(e) => setUploadData({ ...uploadData, materialType: e.target.value })}
          placeholder={uploadType === 'youtube' ? "e.g., Video Tutorial, Lecture" : "e.g., Textbook, Note, Worksheet"}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Grade Level <span className="required">*</span></label>
          <select
            value={uploadData.gradeLevel}
            onChange={(e) => setUploadData({ ...uploadData, gradeLevel: e.target.value })}
            disabled={isScholasticAptitude}
          >
            {gradeLevels.map(grade => (
              <option key={grade.value} value={grade.value}>{grade.label}</option>
            ))}
          </select>
          {isScholasticAptitude && <small>✓ Auto-set to Grade 12 for SA</small>}
        </div>

        {hasSubjectDropdown ? (
          <div className="form-group">
            <label>Subject <span className="required">*</span></label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              {subjectOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="form-group">
            <label>Subject</label>
            <input type="text" value={uploadData.subject} disabled />
          </div>
        )}
      </div>

      <div className="form-group">
        <label>Department</label>
        <input type="text" value={autoDepartment} disabled />
        <small>Auto-detected based on subject</small>
      </div>

      <div className="form-group">
        <label>Unit <span className="required">*</span></label>
        <select value={uploadData.unit} onChange={(e) => setUploadData({ ...uploadData, unit: e.target.value })} required>
          <option value="">Select Unit</option>
          {units.map(unit => <option key={unit} value={unit}>{unit}</option>)}
        </select>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          rows="3"
          value={uploadData.description}
          onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
          placeholder="Brief description of the material..."
        />
      </div>

      {uploadType === 'file' && (
        <div className="form-group">
          <label>Upload File <span className="required">*</span></label>
          <div className="file-input-wrapper">
            <input type="file" id="materialFile" onChange={handleFileChange} accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.mp4,.mp3" />
            {fileName && <small className="selected-file">Selected: {fileName}</small>}
          </div>
        </div>
      )}

      {uploadType === 'youtube' && (
        <div className="form-group">
          <label>YouTube Links <span className="required">*</span></label>
          {youtubeLinks.map((link, index) => (
            <div key={index} className="youtube-input-group">
              <div className="youtube-input-wrapper">
                <FaYoutube className="youtube-icon" />
                <input
                  type="url"
                  value={link}
                  onChange={(e) => handleYouTubeLinkChange(index, e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={youtubeValidStatus[index] ? 'valid-input' : ''}
                />
                {youtubeValidStatus[index] && (
                  <FaCheck className="valid-icon" style={{ color: '#27ae60' }} />
                )}
                {youtubeLinks.length > 1 && (
                  <button type="button" onClick={() => removeYouTubeLink(index)} className="remove-youtube-btn">
                    <FaTrash />
                  </button>
                )}
              </div>
              {youtubeValidStatus[index] && youtubePreviewUrls[index] && (
                <div className="youtube-preview">
                  <div className="video-container">
                    <iframe
                      src={youtubePreviewUrls[index]}
                      title={`Video Preview ${index + 1}`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <p className="preview-success">✅ Valid YouTube video! Ready to upload.</p>
                </div>
              )}
            </div>
          ))}
          <button type="button" onClick={addYouTubeLink} className="add-youtube-btn">
            <FaPlus /> Add Another YouTube Video
          </button>
          <small className="youtube-hint">⚠️ Supports multiple YouTube videos. Each video will be shown separately.</small>
        </div>
      )}

      <div className="form-actions">
        <button className="btn-secondary" onClick={() => { resetForm(); setActiveTab('list'); }}>Cancel</button>
        <button className="btn-primary" onClick={handleUpload} disabled={uploading} style={{ background: primaryColor }}>
          {uploading ? <FaSpinner className="spinner" /> : <FaSave />} Save as Draft
        </button>
      </div>

      <div className="upload-info">
        💡 Material will be saved as <strong>DRAFT</strong>. Go to Materials List and click <strong>Publish</strong> to make it visible to students.
      </div>
    </div>
  );

  return (
    <div className="materials-section">
      {renderModal()}

      <div className="tabs-header">
        <button className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>
          <FaList /> Materials List
        </button>
        <button className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`} onClick={() => setActiveTab('upload')}>
          <FaCloudUploadAlt /> Upload Material
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'list' ? renderMaterialsList() : renderUploadTab()}
      </div>

      <style>{`
        .materials-section { padding: 20px; max-width: 1400px; margin: 0 auto; background: #f8fafc; min-height: 100vh; }
        
        .tabs-header { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid #e2e8f0; }
        .tab-btn { padding: 12px 24px; background: none; border: none; cursor: pointer; display: flex; align-items: center; gap: 8px; color: #64748b; font-weight: 500; border-bottom: 2px solid transparent; }
        .tab-btn.active { color: ${primaryColor}; border-bottom-color: ${primaryColor}; }
        
        .info-box { padding: 16px 20px; border-radius: 12px; margin-bottom: 20px; border-left: 4px solid ${primaryColor}; background: #e8f8f5; }
        .info-stats { display: flex; gap: 24px; flex-wrap: wrap; }
        .info-stats p { margin: 0; font-size: 13px; color: #2c3e50; }
        
        .filters-section { margin-bottom: 24px; }
        .search-box { position: relative; margin-bottom: 12px; }
        .search-box input { width: 100%; padding: 12px 40px; border: 1px solid #e2e8f0; border-radius: 12px; background: white; }
        .search-icon { position: absolute; left: 14px; top: 14px; color: #94a3b8; }
        .clear-search { position: absolute; right: 14px; top: 12px; background: none; border: none; cursor: pointer; color: #94a3b8; }
        .filter-toggle { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 8px 16px; border-radius: 10px; cursor: pointer; margin-bottom: 12px; display: inline-flex; align-items: center; gap: 8px; }
        .filter-group { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px; }
        .filter-group select { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 10px; background: white; flex: 1; min-width: 140px; }
        .clear-filters { background: #e2e8f0; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; }
        
        .two-column-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .column { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column; height: fit-content; max-height: calc(100vh - 200px); }
        .column-header { padding: 16px 20px; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-bottom: 2px solid #e2e8f0; display: flex; align-items: center; gap: 10px; position: sticky; top: 0; z-index: 10; }
        .column-icon { font-size: 22px; }
        .column-header h3 { margin: 0; font-size: 16px; flex: 1; color: #1e293b; }
        .column-count { background: #e2e8f0; padding: 2px 10px; border-radius: 30px; font-size: 12px; font-weight: 600; color: #475569; }
        .column-content { flex: 1; overflow-y: auto; padding: 16px; max-height: calc(100vh - 280px); }
        .column-content::-webkit-scrollbar { width: 4px; }
        .column-content::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
        .column-content::-webkit-scrollbar-thumb { background: ${primaryColor}; border-radius: 4px; }
        
        .material-card { background: #f8fafc; border-radius: 14px; padding: 14px; margin-bottom: 12px; transition: all 0.2s; border: 1px solid #e2e8f0; display: flex; gap: 12px; flex-wrap: wrap; }
        .material-card:hover { transform: translateX(4px); border-color: ${primaryColor}; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .material-icon { font-size: 40px; }
        .youtube-icon { color: #e74c3c; }
        .material-info { flex: 1; min-width: 150px; }
        .material-info h4 { margin: 0 0 8px 0; font-size: 14px; color: #1e293b; }
        .material-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
        .grade-badge { padding: 2px 8px; border-radius: 20px; font-size: 10px; font-weight: 600; color: white; }
        .draft-badge { background: #f59e0b; padding: 2px 8px; border-radius: 20px; font-size: 10px; font-weight: 600; color: white; }
        .published-badge { background: #27ae60; padding: 2px 8px; border-radius: 20px; font-size: 10px; font-weight: 600; color: white; }
        .material-stats { display: flex; gap: 12px; font-size: 10px; color: #94a3b8; }
        .material-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .action-btn { padding: 5px 10px; border: none; border-radius: 8px; cursor: pointer; font-size: 11px; font-weight: 500; display: inline-flex; align-items: center; gap: 5px; transition: all 0.2s; color: white; }
        .action-btn.view { background: #3498db; }
        .action-btn.download { background: #27ae60; }
        .action-btn.edit { background: #f39c12; }
        .action-btn.publish { background: #27ae60; }
        .action-btn.delete { background: #e74c3c; }
        .action-btn.watch { background: #e74c3c; }
        .action-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        
        .empty-column { text-align: center; padding: 40px 20px; color: #94a3b8; }
        .empty-column .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
        
        .upload-form-container { background: white; border-radius: 20px; padding: 28px; max-width: 700px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .upload-type-selector { display: flex; gap: 12px; margin-bottom: 24px; }
        .type-btn { flex: 1; padding: 12px; border: 2px solid #e2e8f0; background: white; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; }
        .type-btn.active { border-color: ${primaryColor}; background: #e8f8f5; color: ${primaryColor}; }
        
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 500; font-size: 13px; }
        .required { color: #e74c3c; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 10px; }
        .form-group input:focus, .form-group textarea:focus, .form-group select:focus { outline: none; border-color: ${primaryColor}; }
        
        .file-input-wrapper input { padding: 8px; }
        .selected-file { display: block; margin-top: 5px; color: #27ae60; }
        
        .youtube-input-group { margin-bottom: 16px; }
        .youtube-input-wrapper { display: flex; align-items: center; gap: 10px; position: relative; }
        .youtube-icon { position: absolute; left: 12px; color: #e74c3c; z-index: 1; }
        .youtube-input-wrapper input { width: 100%; padding: 10px 12px 10px 42px; border-radius: 10px; border: 1px solid #e2e8f0; }
        .youtube-input-wrapper input.valid-input { border-color: #27ae60; background: #f0fff4; }
        .valid-icon { position: absolute; right: 60px; top: 12px; }
        .remove-youtube-btn { background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; }
        .add-youtube-btn { background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; margin-top: 8px; }
        
        .youtube-preview { margin-top: 12px; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f5f5f5; }
        .video-container { position: relative; padding-bottom: 56.25%; height: 0; }
        .video-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; }
        .preview-success { font-size: 11px; text-align: center; padding: 8px; margin: 0; background: #e8f8f5; color: #27ae60; }
        .youtube-hint { display: block; margin-top: 8px; font-size: 11px; color: #94a3b8; }
        
        .form-actions { display: flex; justify-content: flex-end; gap: 16px; margin-top: 28px; }
        .btn-secondary { padding: 10px 24px; background: #e2e8f0; color: #475569; border: none; border-radius: 10px; cursor: pointer; font-weight: 500; }
        .btn-primary { padding: 10px 28px; background: ${primaryColor}; color: white; border: none; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 500; }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        
        .upload-info { margin-top: 20px; padding: 12px; background: #fff3cd; border-radius: 10px; text-align: center; font-size: 12px; color: #856404; }
        
        .empty-state { text-align: center; padding: 60px; background: white; border-radius: 20px; }
        .empty-icon { font-size: 64px; margin-bottom: 16px; }
        .loading-state { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; }
        
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center; }
        .modal-container { background: white; border-radius: 20px; width: 90%; max-width: 1100px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; color: white; }
        .modal-header-buttons { display: flex; gap: 10px; }
        .fullscreen-btn, .modal-close { background: rgba(255,255,255,0.2); border: none; color: white; padding: 6px 12px; border-radius: 8px; cursor: pointer; }
        .modal-body { flex: 1; overflow: auto; padding: 20px; background: #f1f5f9; min-height: 500px; }
        .pdf-iframe { width: 100%; height: 600px; border: none; background: white; }
        
        .fullscreen-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #000; z-index: 20000; display: flex; flex-direction: column; }
        .fullscreen-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #1a1a2e; color: white; }
        .exit-fullscreen-btn { background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }
        .fullscreen-content { flex: 1; }
        .fullscreen-iframe { width: 100%; height: 100%; border: none; }
        
        @media (max-width: 900px) {
          .two-column-layout { grid-template-columns: 1fr; }
          .form-row { grid-template-columns: 1fr; }
          .upload-type-selector { flex-direction: column; }
        }
        
        @media (max-width: 768px) {
          .materials-section { padding: 12px; }
          .material-card { flex-direction: column; text-align: center; }
          .material-actions { justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default MaterialsTab;