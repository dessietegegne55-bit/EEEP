// eeep-frontend/src/pages/teacher/components/TeacherLiveSessions.js
// COMPLETE FIXED - PDF Upload and Display Working

import React, { useState, useEffect, useRef } from 'react';
import {
  FaVideo, FaCalendarPlus, FaUsers, FaPlay, FaStop, FaTrash,
  FaLink, FaClock, FaSpinner, FaChalkboardTeacher, FaFilePdf,
  FaYoutube, FaShareAlt, FaEraser, FaUpload, FaCheckCircle,
  FaExpand, FaCompress, FaTimes
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import io from 'socket.io-client';
import { API_URL } from '../../../config/api.config';

const TeacherLiveSessions = ({ teacherDepartment, teacherSubject }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [socket, setSocket] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareType, setShareType] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenContent, setFullscreenContent] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // PDF Sharing State
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfName, setPdfName] = useState('');
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Video Sharing State
  const [videoUrl, setVideoUrl] = useState('');
  const [videoType, setVideoType] = useState('youtube');
  const videoRef = useRef(null);

  // Whiteboard State
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#27ae60');
  const [brushSize, setBrushSize] = useState(3);
  const canvasRef = useRef(null);
  const fullscreenCanvasRef = useRef(null);
  const ctxRef = useRef(null);
  const fullscreenCtxRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '',
    platform: 'google_meet',
    meetingLink: '',
    gradeLevel: 12,
    maxParticipants: 100
  });

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize Socket.IO
  useEffect(() => {
    const newSocket = io(API_URL.replace('/api', ''));
    setSocket(newSocket);
    return () => newSocket.disconnect();
  }, []);

  useEffect(() => {
    if (!socket || !selectedSession) return;
    socket.emit('teacher-join-session', selectedSession.id);
    socket.on('student-question', (data) => {
      toast.info(`📝 Question from ${data.studentName}: ${data.question}`);
    });
    socket.on('participant-joined', (data) => {
      toast.success(`🎉 ${data.studentName || 'A student'} joined the session!`);
    });
    return () => {
      socket.off('student-question');
      socket.off('participant-joined');
    };
  }, [socket, selectedSession]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/teacher`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSessions(data.data);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 30000);
    return () => clearInterval(interval);
  }, []);

  // ===========================================
  // PDF UPLOAD - FIXED
  // ===========================================
  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    if (file.type !== 'application/pdf') {
      toast.error('Please select a valid PDF file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size must be less than 50MB');
      return;
    }

    setPdfFile(file);
    setPdfName(file.name);
    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('type', 'document');
    formData.append('subject', teacherSubject);
    formData.append('department', teacherDepartment);
    formData.append('gradeLevel', '12');

    try {
      const token = localStorage.getItem('token');

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200 || xhr.status === 201) {
          try {
            const response = JSON.parse(xhr.responseText);
            if (response.success && response.data && response.data.fileUrl) {
              const fileUrl = response.data.fileUrl;
              console.log('✅ PDF uploaded successfully:', fileUrl);
              setUploadedPdfUrl(fileUrl);
              toast.success('PDF uploaded successfully!');

              // Estimate pages (rough estimate based on file size)
              const estimatedPages = Math.max(1, Math.ceil(file.size / 100000));
              setTotalPages(estimatedPages);
              setCurrentPage(1);
            } else {
              toast.error(response.error?.message || 'Upload failed - invalid response');
            }
          } catch (parseError) {
            console.error('Error parsing response:', parseError);
            toast.error('Upload failed - invalid server response');
          }
        } else {
          toast.error(`Upload failed: HTTP ${xhr.status}`);
        }
        setIsUploading(false);
      });

      xhr.addEventListener('error', () => {
        toast.error('Upload failed - network error');
        setIsUploading(false);
      });

      xhr.open('POST', `${API_URL}/materials/upload`);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload PDF: ' + error.message);
      setIsUploading(false);
    }
  };

  const sharePdf = () => {
    if (!uploadedPdfUrl) {
      toast.error('Please upload a PDF first');
      return;
    }
    if (!socket) {
      toast.error('Socket not connected');
      return;
    }
    if (!selectedSession) {
      toast.error('No session selected');
      return;
    }

    const fullPdfUrl = `${API_URL.replace('/api', '')}/${uploadedPdfUrl}`;

    setIsSharing(true);
    setShareType('pdf');

    socket.emit('share-pdf', {
      sessionId: selectedSession.id,
      pdfUrl: fullPdfUrl,
      pageNumber: currentPage,
      totalPages: totalPages,
      fileName: pdfName
    });

    toast.success('PDF shared with students!');
  };

  const changePage = (delta) => {
    const newPage = currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      if (socket && selectedSession && isSharing && shareType === 'pdf') {
        socket.emit('pdf-page-change', { sessionId: selectedSession.id, pageNumber: newPage });
      }
    }
  };

  // ===========================================
  // WHITEBOARD FUNCTIONS (simplified)
  // ===========================================

  const initCanvas = (canvas, width = 800, height = 500) => {
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
  };

  useEffect(() => {
    if (showWhiteboard && canvasRef.current) {
      const ctx = initCanvas(canvasRef.current, 800, 500);
      ctxRef.current = ctx;
      if (socket && selectedSession) {
        socket.emit('whiteboard-shared', selectedSession.id);
      }
    }
  }, [showWhiteboard]);

  useEffect(() => {
    if (ctxRef.current) {
      ctxRef.current.strokeStyle = color;
      ctxRef.current.lineWidth = brushSize;
    }
  }, [color, brushSize]);

  const getCanvasCoordinates = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    return { x: Math.max(0, Math.min(canvas.width, x)), y: Math.max(0, Math.min(canvas.height, y)) };
  };

  const startDrawing = (e) => {
    if (!canvasRef.current || !ctxRef.current) return;
    e.preventDefault();
    const coords = getCanvasCoordinates(e, canvasRef.current);
    setIsDrawing(true);
    ctxRef.current.beginPath();
    ctxRef.current.moveTo(coords.x, coords.y);
    if (socket && selectedSession) {
      socket.emit('draw-action', {
        sessionId: selectedSession.id,
        action: 'start',
        x: coords.x / canvasRef.current.width,
        y: coords.y / canvasRef.current.height,
        color: color,
        lineWidth: brushSize
      });
    }
  };

  const draw = (e) => {
    if (!isDrawing || !canvasRef.current || !ctxRef.current) return;
    e.preventDefault();
    const coords = getCanvasCoordinates(e, canvasRef.current);
    ctxRef.current.lineTo(coords.x, coords.y);
    ctxRef.current.stroke();
    if (socket && selectedSession) {
      socket.emit('draw-action', {
        sessionId: selectedSession.id,
        action: 'draw',
        x: coords.x / canvasRef.current.width,
        y: coords.y / canvasRef.current.height
      });
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (ctxRef.current) ctxRef.current.beginPath();
    if (socket && selectedSession) {
      socket.emit('draw-action', { sessionId: selectedSession.id, action: 'end' });
    }
  };

  const clearWhiteboard = () => {
    if (!canvasRef.current || !ctxRef.current) return;
    ctxRef.current.fillStyle = '#FFFFFF';
    ctxRef.current.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    if (socket && selectedSession) {
      socket.emit('clear-whiteboard', selectedSession.id);
    }
    toast.success('Whiteboard cleared');
  };

  const startWhiteboard = () => {
    setShowWhiteboard(true);
    setShareType('whiteboard');
    setIsSharing(true);
    toast.success('Whiteboard ready! Start drawing.');
  };

  const stopSharing = () => {
    setIsSharing(false);
    setShareType(null);
    setShowWhiteboard(false);
    if (socket && selectedSession) {
      socket.emit('stop-sharing', selectedSession.id);
    }
    toast.info('Stopped sharing content');
  };

  const openFullscreenWhiteboard = () => {
    if (!canvasRef.current) return;
    const imageData = canvasRef.current.toDataURL();
    setFullscreenContent({
      type: 'whiteboard',
      title: 'Whiteboard',
      imageData: imageData,
      color: color,
      brushSize: brushSize
    });
    setIsFullscreen(true);
  };

  // Fullscreen canvas setup
  useEffect(() => {
    if (isFullscreen && fullscreenContent?.type === 'whiteboard' && fullscreenCanvasRef.current) {
      const canvas = fullscreenCanvasRef.current;
      const container = canvas.parentElement;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight - 60;
      const ctx = canvas.getContext('2d');
      fullscreenCtxRef.current = ctx;

      if (fullscreenContent.imageData) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = fullscreenContent.color || color;
          ctx.lineWidth = fullscreenContent.brushSize || brushSize;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        };
        img.src = fullscreenContent.imageData;
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
      }
    }
  }, [isFullscreen, fullscreenContent]);

  const startFullscreenDrawing = (e) => {
    if (!fullscreenCanvasRef.current || !fullscreenCtxRef.current) return;
    e.preventDefault();
    const canvas = fullscreenCanvasRef.current;
    const ctx = fullscreenCtxRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = fullscreenContent?.color || color;
    ctx.lineWidth = fullscreenContent?.brushSize || brushSize;
    if (socket && selectedSession) {
      socket.emit('draw-action', { sessionId: selectedSession.id, action: 'start', x: x / canvas.width, y: y / canvas.height, color: ctx.strokeStyle, lineWidth: ctx.lineWidth });
    }
  };

  const drawFullscreen = (e) => {
    if (!isDrawing || !fullscreenCanvasRef.current || !fullscreenCtxRef.current) return;
    e.preventDefault();
    const canvas = fullscreenCanvasRef.current;
    const ctx = fullscreenCtxRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    ctx.lineTo(x, y);
    ctx.stroke();
    if (socket && selectedSession) {
      socket.emit('draw-action', { sessionId: selectedSession.id, action: 'draw', x: x / canvas.width, y: y / canvas.height });
    }
  };

  const stopFullscreenDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (fullscreenCtxRef.current) fullscreenCtxRef.current.beginPath();
    if (socket && selectedSession) {
      socket.emit('draw-action', { sessionId: selectedSession.id, action: 'end' });
    }
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    setFullscreenContent(null);
  };

  // ===========================================
  // VIDEO FUNCTIONS
  // ===========================================

  const extractYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2]?.length === 11) ? match[2] : null;
  };

  const shareVideo = () => {
    if (!videoUrl) {
      toast.error('Please enter a video URL');
      return;
    }
    let embedUrl = videoUrl;
    if (videoType === 'youtube') {
      const videoId = extractYouTubeId(videoUrl);
      if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      else { toast.error('Invalid YouTube URL'); return; }
    }
    setIsSharing(true);
    setShareType('video');
    socket.emit('share-video', {
      sessionId: selectedSession.id,
      videoUrl: embedUrl,
      videoType: videoType,
      currentTime: 0,
      isPlaying: true
    });
    toast.success('Video shared with students!');
  };

  const sendMessageToStudents = () => {
    const message = prompt('Enter message to send to all students:');
    if (message && selectedSession && socket) {
      socket.emit('teacher-message', {
        sessionId: selectedSession.id,
        message: message,
        teacherName: `${teacherSubject} Teacher`
      });
      toast.success('Message sent to all students');
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.startTime || !formData.meetingLink) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...formData, department: teacherDepartment, subject: teacherSubject })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Live session created successfully!');
        setShowCreateModal(false);
        resetForm();
        fetchSessions();
      } else toast.error(data.error?.message || 'Failed to create session');
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error('Failed to create session');
    }
  };

  const handleStartSession = async (sessionId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/${sessionId}/start`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Session started! Students can now join.');
        fetchSessions();
      } else toast.error(data.error?.message || 'Failed to start session');
    } catch (error) { toast.error('Failed to start session'); }
  };

  const handleEndSession = async (sessionId) => {
    if (!window.confirm('End this session?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/${sessionId}/end`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Session ended');
        setIsSharing(false);
        setShareType(null);
        setShowShareModal(false);
        fetchSessions();
      }
    } catch (error) { toast.error('Failed to end session'); }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Delete this session permanently?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/live-sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Session deleted');
        fetchSessions();
      }
    } catch (error) { toast.error('Failed to delete session'); }
  };

  const resetForm = () => {
    setFormData({
      title: '', description: '', startTime: '', platform: 'google_meet',
      meetingLink: '', gradeLevel: 12, maxParticipants: 100
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      scheduled: { bg: '#3498db', text: 'Scheduled', icon: '⏰' },
      live: { bg: '#e74c3c', text: 'LIVE NOW', icon: '🔴' },
      ended: { bg: '#95a5a6', text: 'Ended', icon: '✅' }
    };
    const c = config[status] || config.scheduled;
    return <span className={`status-badge ${status}`}>{c.icon} {c.text}</span>;
  };

  const canStartSession = (session) => {
    if (session.status !== 'scheduled') return false;
    const startTime = new Date(session.startTime);
    const now = currentTime;
    return startTime <= now;
  };

  const handleShareClick = (session) => {
    setSelectedSession(session);
    setShowShareModal(true);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading sessions...</p>
      </div>
    );
  }

  return (
    <div className="live-sessions-container">
      <div className="sessions-header">
        <div>
          <h2><FaVideo className="header-icon" /> Live Sessions</h2>
          <p>Create and manage live classes for your students</p>
          <div className="teacher-badge"><FaChalkboardTeacher /> {teacherSubject} Teacher ({teacherDepartment})</div>
        </div>
        <button className="btn-create-session" onClick={() => setShowCreateModal(true)}>
          <FaCalendarPlus /> Create Live Session
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          <FaVideo className="empty-icon" />
          <h3>No Live Sessions Created</h3>
          <p>Click "Create Live Session" to start hosting live classes</p>
        </div>
      ) : (
        <div className="sessions-grid">
          {sessions.map(session => {
            const isLive = session.status === 'live';
            const canStart = canStartSession(session);

            return (
              <div key={session.id} className={`session-card ${session.status}`}>
                <div className="session-header">
                  <div className="session-title">
                    <h3>{session.title}</h3>
                    {getStatusBadge(session.status)}
                  </div>
                  <div className="session-actions">
                    {canStart && (
                      <button onClick={() => handleStartSession(session.id)} className="btn-start">
                        <FaPlay /> Start
                      </button>
                    )}
                    {isLive && (
                      <>
                        <button onClick={() => handleShareClick(session)} className="btn-share">
                          <FaShareAlt /> Share
                        </button>
                        <button onClick={() => sendMessageToStudents()} className="btn-message">
                          💬 Message
                        </button>
                        <button onClick={() => handleEndSession(session.id)} className="btn-end">
                          <FaStop /> End
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDeleteSession(session.id)} className="btn-delete">
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <p className="session-description">{session.description || 'No description provided'}</p>
                <div className="session-info">
                  <span><strong>Subject:</strong> {session.subject}</span>
                  <span><strong>Grade:</strong> {session.gradeLevel}</span>
                  <span><FaClock /> {new Date(session.startTime).toLocaleString()}</span>
                  {isLive && <span><FaUsers /> {session.currentParticipants}/{session.maxParticipants} online</span>}
                </div>
                {session.meetingUrl && (
                  <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" className="meeting-link">
                    <FaLink /> Join Meeting
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Session Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Live Session</h3>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateSession} className="modal-body">
              <div className="form-group"><label>Session Title *</label><input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., English Grammar - Unit 3" /></div>
              <div className="form-group"><label>Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows="3" placeholder="What will be covered?" /></div>
              <div className="form-row">
                <div className="form-group"><label>Start Time *</label><input type="datetime-local" required value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} /></div>
                <div className="form-group"><label>Grade Level</label><select value={formData.gradeLevel} onChange={(e) => setFormData({ ...formData, gradeLevel: parseInt(e.target.value) })}>{[9, 10, 11, 12].map(g => <option key={g} value={g}>Grade {g}</option>)}</select></div>
              </div>
              <div className="form-group"><label>Platform</label><select value={formData.platform} onChange={(e) => setFormData({ ...formData, platform: e.target.value })}><option value="google_meet">Google Meet</option></select></div>
              <div className="form-group"><label>Meeting Link *</label><input type="url" required value={formData.meetingLink} onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })} placeholder="https://meet.google.com/..." /></div>
              <div className="auto-fill-info"><FaCheckCircle /> Subject: {teacherSubject} | Department: {teacherDepartment}</div>
              <div className="modal-footer"><button type="button" className="btn-cancel" onClick={() => setShowCreateModal(false)}>Cancel</button><button type="submit" className="btn-submit">Create Session</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Share Content Modal */}
      {showShareModal && selectedSession && (
        <div className="modal-overlay" onClick={() => { setShowShareModal(false); setSelectedSession(null); stopSharing(); }}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Share Content - {selectedSession.title}</h3>
              <button className="close-btn" onClick={() => { setShowShareModal(false); setSelectedSession(null); stopSharing(); }}>×</button>
            </div>
            <div className="share-tabs">
              <button className={`tab ${shareType === 'pdf' ? 'active' : ''}`} onClick={() => { setShareType('pdf'); setShowWhiteboard(false); }}><FaFilePdf /> PDF</button>
              <button className={`tab ${showWhiteboard ? 'active' : ''}`} onClick={startWhiteboard}><FaChalkboardTeacher /> Whiteboard</button>
            </div>
            <div className="share-content">
              {shareType === 'pdf' && (
                <div>
                  <div className="upload-area" onClick={() => document.getElementById('pdf-upload-input').click()}>
                    <input type="file" accept=".pdf" onChange={handlePdfUpload} id="pdf-upload-input" style={{ display: 'none' }} />
                    <FaUpload size={40} />
                    <p>Click to upload PDF file</p>
                    <small>Maximum file size: 50MB</small>
                  </div>
                  {isUploading && (
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                      <span>{uploadProgress}%</span>
                    </div>
                  )}
                  {uploadedPdfUrl && !isUploading && (
                    <div>
                      <div className="pdf-toolbar">
                        <div className="pdf-name"><FaFilePdf /> {pdfName}</div>
                        <div className="pdf-controls">
                          <button onClick={() => changePage(-1)} disabled={currentPage <= 1}>← Prev</button>
                          <span>Page {currentPage} of {totalPages}</span>
                          <button onClick={() => changePage(1)} disabled={currentPage >= totalPages}>Next →</button>
                          <button onClick={() => {
                            setFullscreenContent({
                              url: `${API_URL.replace('/api', '')}/${uploadedPdfUrl}`,
                              type: 'pdf',
                              title: pdfName,
                              page: currentPage
                            });
                            setIsFullscreen(true);
                          }} className="btn-fullscreen">
                            <FaExpand /> Fullscreen
                          </button>
                        </div>
                      </div>
                      {/* FIXED: PDF Viewer using iframe with proper URL */}
                      <div className="pdf-viewer">
                        <iframe
                          src={`${API_URL.replace('/api', '')}/${uploadedPdfUrl}#toolbar=1&navpanes=1&view=FitH`}
                          title={pdfName}
                          className="pdf-iframe"
                          style={{ width: '100%', height: '500px', border: '1px solid #ddd', borderRadius: '8px' }}
                        />
                      </div>
                      <button className="btn-share-content" onClick={sharePdf}>
                        <FaShareAlt /> Share PDF with Students
                      </button>
                    </div>
                  )}
                </div>
              )}
              {shareType === 'video' && (
                <div>
                  <div className="form-group"><label>Video Type</label><select value={videoType} onChange={(e) => setVideoType(e.target.value)}><option value="youtube">YouTube</option><option value="mp4">MP4 File URL</option></select></div>
                  <div className="form-group"><label>Video URL</label><input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></div>
                  {videoUrl && (
                    <div>
                      <div className="video-preview">
                        {videoType === 'youtube' ? (
                          <iframe src={`https://www.youtube.com/embed/${extractYouTubeId(videoUrl)}?autoplay=1`} title="Video Preview" width="100%" height="300px" />
                        ) : (
                          <video controls src={videoUrl} style={{ width: '100%', height: '300px' }} />
                        )}
                      </div>
                      <button onClick={() => {
                        setFullscreenContent({ url: videoUrl, type: 'video', title: 'Video Player' });
                        setIsFullscreen(true);
                      }} className="btn-fullscreen">
                        <FaExpand /> Fullscreen
                      </button>
                    </div>
                  )}
                  <button className="btn-share-content" onClick={shareVideo} disabled={!videoUrl}><FaShareAlt /> Share Video with Students</button>
                </div>
              )}
              {showWhiteboard && (
                <div>
                  <div className="whiteboard-tools">
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                    <input type="range" min="1" max="20" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))} />
                    <span>{brushSize}px</span>
                    <button onClick={clearWhiteboard}><FaEraser /> Clear</button>
                    <button onClick={openFullscreenWhiteboard}><FaExpand /> Fullscreen</button>
                  </div>
                  <div className="whiteboard-container">
                    <canvas
                      ref={canvasRef}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="whiteboard-canvas"
                      style={{ width: '100%', height: '500px', border: '1px solid #ddd', borderRadius: '8px', background: 'white' }}
                    />
                  </div>
                  <p className="whiteboard-hint">🎨 Draw here - students will see in real-time!</p>
                </div>
              )}
              {isSharing && (
                <div className="sharing-status">
                  <FaCheckCircle /> Currently sharing: {shareType === 'pdf' ? pdfName : (shareType === 'video' ? 'Video' : 'Whiteboard')}
                  <button onClick={stopSharing}>Stop Sharing</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Modal */}
      {isFullscreen && fullscreenContent && (
        <div className="fullscreen-overlay">
          <div className="fullscreen-header">
            <span>{fullscreenContent.title} - Fullscreen Mode</span>
            <button onClick={closeFullscreen} className="exit-fullscreen-btn">
              <FaCompress /> Exit Fullscreen
            </button>
          </div>
          <div className="fullscreen-content">
            {fullscreenContent.type === 'pdf' && (
              <iframe
                src={`${fullscreenContent.url}#toolbar=1&navpanes=1&view=FitH`}
                title={fullscreenContent.title}
                className="fullscreen-iframe"
                allowFullScreen
              />
            )}
            {fullscreenContent.type === 'video' && (
              <iframe
                src={fullscreenContent.url}
                title={fullscreenContent.title}
                className="fullscreen-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
            {fullscreenContent.type === 'whiteboard' && (
              <canvas
                ref={fullscreenCanvasRef}
                onMouseDown={startFullscreenDrawing}
                onMouseMove={drawFullscreen}
                onMouseUp={stopFullscreenDrawing}
                onMouseLeave={stopFullscreenDrawing}
                onTouchStart={startFullscreenDrawing}
                onTouchMove={drawFullscreen}
                onTouchEnd={stopFullscreenDrawing}
                className="fullscreen-canvas"
              />
            )}
          </div>
        </div>
      )}

      <style>{`
        .live-sessions-container { padding: 24px; max-width: 1400px; margin: 0 auto; background: #f8fafc; min-height: 100vh; }
        .sessions-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; flex-wrap: wrap; gap: 16px; }
        .sessions-header h2 { margin: 0 0 8px 0; display: flex; align-items: center; gap: 10px; color: #1e293b; }
        .header-icon { color: #e74c3c; }
        .sessions-header p { margin: 0 0 8px 0; color: #64748b; }
        .teacher-badge { background: #e8f5e9; padding: 6px 12px; border-radius: 20px; font-size: 12px; color: #27ae60; display: inline-block; }
        .btn-create-session { background: #e74c3c; color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 500; transition: all 0.2s; }
        .sessions-grid { display: flex; flex-direction: column; gap: 20px; }
        .session-card { background: white; border-radius: 20px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: all 0.2s; border-left: 4px solid #3498db; }
        .session-card.live { border-left-color: #e74c3c; }
        .session-card.ended { border-left-color: #95a5a6; }
        .session-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
        .session-title h3 { margin: 0; font-size: 18px; }
        .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; color: white; display: inline-flex; align-items: center; gap: 5px; }
        .status-badge.scheduled { background: #3498db; }
        .status-badge.live { background: #e74c3c; animation: pulse 1.5s infinite; }
        .status-badge.ended { background: #95a5a6; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        .session-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .session-actions button { padding: 6px 12px; border: none; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; transition: all 0.2s; color: white; }
        .btn-start { background: #27ae60; }
        .btn-share { background: #9b59b6; }
        .btn-message { background: #3498db; }
        .btn-end { background: #e74c3c; }
        .btn-delete { background: #c0392b; }
        .session-description { color: #64748b; margin: 12px 0; font-size: 14px; }
        .session-info { display: flex; flex-wrap: wrap; gap: 20px; font-size: 13px; color: #64748b; margin: 12px 0; }
        .meeting-link { display: inline-flex; align-items: center; gap: 8px; color: #3498db; text-decoration: none; font-size: 13px; margin-top: 8px; }
        .loading-container { text-align: center; padding: 60px; }
        .loading-spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: #27ae60; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
        .modal-content { background: white; border-radius: 24px; width: 90%; max-width: 550px; max-height: 90vh; overflow: auto; }
        .modal-content.large { max-width: 900px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #94a3b8; }
        .modal-body { padding: 24px; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 24px; border-top: 1px solid #e2e8f0; }
        .form-group { margin-bottom: 18px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 14px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .auto-fill-info { background: #e8f5e9; padding: 10px; border-radius: 8px; font-size: 12px; color: #27ae60; margin-top: 16px; }
        .btn-cancel { padding: 10px 20px; background: #e2e8f0; color: #475569; border: none; border-radius: 10px; cursor: pointer; }
        .btn-submit { padding: 10px 20px; background: #e74c3c; color: white; border: none; border-radius: 10px; cursor: pointer; }
        .share-tabs { display: flex; gap: 8px; padding: 16px 24px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
        .tab { flex: 1; padding: 10px; background: none; border: none; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s; }
        .tab.active { background: #27ae60; color: white; }
        .share-content { padding: 24px; }
        .upload-area { border: 2px dashed #cbd5e1; border-radius: 16px; padding: 40px; text-align: center; cursor: pointer; transition: all 0.2s; }
        .upload-area:hover { border-color: #27ae60; background: #e8f5e9; }
        .progress-bar { background: #e2e8f0; border-radius: 10px; height: 8px; margin: 16px 0; position: relative; }
        .progress-fill { background: #27ae60; height: 100%; border-radius: 10px; transition: width 0.3s; }
        .pdf-toolbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; padding: 10px; background: #f1f5f9; border-radius: 10px; }
        .pdf-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .pdf-controls button { padding: 4px 12px; background: #3498db; color: white; border: none; border-radius: 6px; cursor: pointer; }
        .pdf-viewer { width: 100%; margin-bottom: 16px; }
        .btn-share-content { width: 100%; padding: 12px; background: #27ae60; color: white; border: none; border-radius: 10px; cursor: pointer; margin-top: 16px; font-weight: 500; }
        .whiteboard-tools { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 16px; padding: 12px; background: #f1f5f9; border-radius: 12px; }
        .whiteboard-tools button { padding: 6px 12px; border: none; border-radius: 8px; cursor: pointer; background: white; }
        .whiteboard-container { border: 2px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: white; margin-bottom: 16px; }
        .whiteboard-canvas { width: 100%; height: 500px; cursor: crosshair; touch-action: none; }
        .sharing-status { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #e8f5e9; border-radius: 10px; margin-top: 20px; }
        .fullscreen-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #1a1a2e; z-index: 10000; display: flex; flex-direction: column; }
        .fullscreen-header { background: #2c3e50; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; color: white; }
        .exit-fullscreen-btn { background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .fullscreen-content { flex: 1; background: white; }
        .fullscreen-iframe, .fullscreen-canvas { width: 100%; height: 100%; border: none; }
        @media (max-width: 768px) {
          .live-sessions-container { padding: 16px; }
          .sessions-header { flex-direction: column; text-align: center; }
          .session-header { flex-direction: column; align-items: stretch; }
          .session-actions { justify-content: center; }
          .session-info { flex-direction: column; gap: 8px; text-align: center; }
          .form-row { grid-template-columns: 1fr; gap: 12px; }
          .share-tabs { flex-wrap: wrap; }
          .tab { padding: 8px; font-size: 12px; }
          .pdf-toolbar { flex-direction: column; text-align: center; }
          .pdf-controls { justify-content: center; }
          .pdf-viewer iframe { height: 400px; }
          .whiteboard-canvas { height: 350px; }
        }
      `}</style>
    </div>
  );
};

export default TeacherLiveSessions;