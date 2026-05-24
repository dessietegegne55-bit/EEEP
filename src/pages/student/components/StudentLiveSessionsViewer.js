// eeep-frontend/src/pages/student/components/StudentLiveSessionsViewer.js
// COMPLETE FIXED - Whiteboard fullscreen works, drawing sync works, fully responsive

import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { FaSpinner, FaFilePdf, FaYoutube, FaChalkboardTeacher, FaExpand, FaCompress, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentLiveSessionsViewer = ({ sessionId, onClose }) => {
  const [socket, setSocket] = useState(null);
  const [sharedPdf, setSharedPdf] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sharedVideo, setSharedVideo] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoType, setVideoType] = useState('');
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [teacherMessage, setTeacherMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fullscreenCanvasRef = useRef(null);
  const ctxRef = useRef(null);
  const fullscreenCtxRef = useRef(null);

  // Check mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(API_URL.replace('/api', ''), {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5
    });

    setSocket(newSocket);
    setConnectionStatus('connected');

    newSocket.on('connect', () => {
      console.log('✅ Socket connected');
      setConnectionStatus('connected');
      newSocket.emit('student-join-session', sessionId);
      toast.success('Connected to live session');
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setConnectionStatus('disconnected');
      toast.warning('Connection lost. Attempting to reconnect...');
    });

    newSocket.on('reconnect', () => {
      console.log('🔄 Socket reconnected');
      setConnectionStatus('connected');
      newSocket.emit('student-join-session', sessionId);
      toast.success('Reconnected to session');
    });

    // Listen for PDF share
    newSocket.on('share-pdf', (data) => {
      console.log('📄 PDF received from teacher:', data);
      setSharedPdf(data);
      setCurrentPage(data.pageNumber || 1);
      setSharedVideo(null);
      setShowWhiteboard(false);
      setLoading(false);
    });

    // Listen for PDF page change
    newSocket.on('pdf-page-change', (data) => {
      console.log('📄 Page changed to:', data.pageNumber);
      setCurrentPage(data.pageNumber);
    });

    // Listen for video share
    newSocket.on('share-video', (data) => {
      console.log('🎥 Video received:', data);
      setSharedVideo(data);
      setVideoUrl(data.videoUrl);
      setVideoType(data.videoType);
      setSharedPdf(null);
      setShowWhiteboard(false);
      setLoading(false);
    });

    // Listen for video sync (play/pause/seek)
    newSocket.on('video-control', (data) => {
      if (videoRef.current) {
        if (data.action === 'play') {
          videoRef.current.play().catch(e => console.log('Play error:', e));
        } else if (data.action === 'pause') {
          videoRef.current.pause();
        }
        if (data.currentTime !== undefined && !isNaN(data.currentTime)) {
          videoRef.current.currentTime = data.currentTime;
        }
      }
    });

    // Listen for whiteboard share
    newSocket.on('whiteboard-shared', () => {
      console.log('🎨 Whiteboard shared');
      setShowWhiteboard(true);
      setSharedPdf(null);
      setSharedVideo(null);
      setLoading(false);
    });

    // Listen for drawing actions
    newSocket.on('draw-action', (data) => {
      drawOnCanvas(data, canvasRef.current);
    });

    // Listen for whiteboard clear
    newSocket.on('clear-whiteboard', () => {
      clearCanvas(canvasRef.current);
    });

    // Listen for stop sharing
    newSocket.on('stop-sharing', () => {
      setSharedPdf(null);
      setSharedVideo(null);
      setShowWhiteboard(false);
      setLoading(true);
      toast.info('Teacher stopped sharing content');
    });

    // Listen for teacher messages
    newSocket.on('teacher-message', (data) => {
      console.log('💬 Message from teacher:', data);
      setTeacherMessage(data);
      setTimeout(() => setTeacherMessage(null), 5000);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  // Initialize whiteboard canvas
  useEffect(() => {
    if (showWhiteboard && canvasRef.current) {
      const canvas = canvasRef.current;
      const container = canvas.parentElement;

      canvas.width = container?.clientWidth || 800;
      canvas.height = isMobile ? 350 : 500;

      const ctx = canvas.getContext('2d');
      ctxRef.current = ctx;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      console.log('Student whiteboard initialized:', canvas.width, 'x', canvas.height);
    }
  }, [showWhiteboard, isMobile]);

  // Handle window resize for whiteboard
  useEffect(() => {
    if (showWhiteboard && canvasRef.current) {
      const canvas = canvasRef.current;
      const oldData = canvas.toDataURL();

      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = isMobile ? 350 : 500;

      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctxRef.current = ctx;
      };
      img.src = oldData;
    }
  }, [isMobile, showWhiteboard]);

  const drawOnCanvas = (data, canvas) => {
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const x = data.x * canvas.width;
    const y = data.y * canvas.height;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (data.action === 'start') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = data.color || '#ff0000';
      ctx.lineWidth = data.lineWidth || 3;
    } else if (data.action === 'draw') {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (data.action === 'end') {
      ctx.beginPath();
    }
  };

  const clearCanvas = (canvas) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 3;
  };

  // Open fullscreen whiteboard
  const openFullscreenWhiteboard = () => {
    if (!canvasRef.current) return;

    // Save current canvas image
    const imageData = canvasRef.current.toDataURL();
    setIsFullscreen(true);

    // Initialize fullscreen canvas after state update
    setTimeout(() => {
      if (fullscreenCanvasRef.current) {
        const canvas = fullscreenCanvasRef.current;
        const container = canvas.parentElement;

        canvas.width = container?.clientWidth || window.innerWidth;
        canvas.height = (container?.clientHeight || window.innerHeight) - 60;

        const ctx = canvas.getContext('2d');
        fullscreenCtxRef.current = ctx;

        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = '#ff0000';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        };
        img.src = imageData;
      }
    }, 100);
  };

  // Draw on fullscreen canvas (receiving from teacher)
  useEffect(() => {
    if (!socket) return;

    const handleDrawAction = (data) => {
      if (isFullscreen && fullscreenCanvasRef.current && fullscreenCtxRef.current) {
        const canvas = fullscreenCanvasRef.current;
        const ctx = fullscreenCtxRef.current;
        const x = data.x * canvas.width;
        const y = data.y * canvas.height;

        if (data.action === 'start') {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.strokeStyle = data.color || '#ff0000';
          ctx.lineWidth = data.lineWidth || 3;
        } else if (data.action === 'draw') {
          ctx.lineTo(x, y);
          ctx.stroke();
        } else if (data.action === 'end') {
          ctx.beginPath();
        }
      } else if (!isFullscreen && canvasRef.current && ctxRef.current) {
        drawOnCanvas(data, canvasRef.current);
      }
    };

    socket.on('draw-action', handleDrawAction);

    return () => {
      socket.off('draw-action', handleDrawAction);
    };
  }, [socket, isFullscreen]);

  const closeFullscreen = () => {
    setIsFullscreen(false);
  };

  const getVideoId = (url) => {
    if (!url) return null;
    const patterns = [
      /[?&]v=([^&]+)/,
      /youtu\.be\/([^?&]+)/,
      /\/embed\/([^?&]+)/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) return match[1];
    }
    return null;
  };

  if (loading && !sharedPdf && !sharedVideo && !showWhiteboard) {
    return (
      <div className="viewer-loading">
        <div className="loading-spinner"></div>
        <p>Waiting for teacher to share content...</p>
        <p className="loading-hint">The teacher will share a PDF, video, or whiteboard soon.</p>
        {connectionStatus === 'disconnected' && (
          <p className="connection-warning">⚠️ Connection issues. Reconnecting...</p>
        )}
      </div>
    );
  }

  return (
    <div className="live-session-viewer">
      {/* Header */}
      <div className="viewer-header">
        <h3>Live Session Viewer</h3>
        {onClose && (
          <button className="close-viewer" onClick={onClose}>×</button>
        )}
      </div>

      {/* Teacher Message Alert */}
      {teacherMessage && (
        <div className="teacher-message">
          <strong>📢 {teacherMessage.teacherName}:</strong> {teacherMessage.message}
        </div>
      )}

      {/* Connection Status */}
      {connectionStatus === 'disconnected' && (
        <div className="connection-status disconnected">
          ⚠️ Connection lost. Reconnecting...
        </div>
      )}

      {/* PDF Viewer */}
      {sharedPdf && (
        <div className="content-viewer pdf-viewer">
          <div className="content-header">
            <div><FaFilePdf /> <strong>{sharedPdf.fileName || 'PDF Document'}</strong></div>
            <span>📖 Following teacher's view - Page {currentPage}</span>
          </div>
          <div className="pdf-container">
            <iframe
              src={`${sharedPdf.pdfUrl}#page=${currentPage}&view=FitH&toolbar=0&navpanes=0`}
              title={sharedPdf.fileName || 'PDF Document'}
              className="pdf-iframe"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
          <div className="pdf-footer">
            <p>📖 Teacher is on page {currentPage}</p>
          </div>
        </div>
      )}

      {/* Video Viewer */}
      {sharedVideo && (
        <div className="content-viewer video-viewer">
          <div className="content-header">
            <FaYoutube /> <strong>Shared Video</strong>
            <span>Following teacher's playback</span>
          </div>
          {videoType === 'youtube' ? (
            <div className="video-container">
              <iframe
                width="100%"
                height={isMobile ? "250" : "500"}
                src={`https://www.youtube.com/embed/${getVideoId(videoUrl)}?autoplay=1`}
                title="YouTube Video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="video-container">
              <video
                ref={videoRef}
                controls
                className="video-player"
              >
                <source src={videoUrl} />
              </video>
            </div>
          )}
        </div>
      )}

      {/* Whiteboard Viewer */}
      {showWhiteboard && (
        <div className="content-viewer whiteboard-viewer">
          <div className="content-header">
            <div><FaChalkboardTeacher /> <strong>Teacher's Whiteboard</strong></div>
            <button className="fullscreen-btn" onClick={openFullscreenWhiteboard}>
              <FaExpand /> {!isMobile && 'Fullscreen'}
            </button>
          </div>
          <div className="whiteboard-container">
            <canvas
              ref={canvasRef}
              className="whiteboard-canvas"
            />
          </div>
          <p className="whiteboard-hint">🎨 Teacher is drawing - you see it live!</p>
        </div>
      )}

      {/* Fullscreen Whiteboard Modal */}
      {isFullscreen && (
        <div className="fullscreen-overlay">
          <div className="fullscreen-header">
            <span>Whiteboard - Fullscreen Mode</span>
            <button className="exit-fullscreen" onClick={closeFullscreen}>
              <FaCompress /> Exit Fullscreen
            </button>
          </div>
          <div className="fullscreen-content">
            <canvas
              ref={fullscreenCanvasRef}
              className="fullscreen-canvas"
            />
          </div>
        </div>
      )}

      <style>{`
        .live-session-viewer {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
          min-height: 100vh;
          background: #f8fafc;
        }
        
        .viewer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #27ae60;
        }
        
        .viewer-header h3 {
          margin: 0;
          color: #1e293b;
        }
        
        .close-viewer {
          background: #e74c3c;
          color: white;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .viewer-loading {
          text-align: center;
          padding: 60px;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid #e2e8f0;
          border-top-color: #27ae60;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        
        .loading-hint {
          font-size: 12px;
          color: #94a3b8;
          margin-top: 10px;
        }
        
        .connection-warning {
          color: #e74c3c;
          margin-top: 15px;
        }
        
        .teacher-message {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #3498db;
          color: white;
          padding: 12px 20px;
          border-radius: 12px;
          z-index: 1000;
          box-shadow: 0 4px 15px rgba(0,0,0,0.2);
          animation: slideIn 0.3s ease;
          max-width: 300px;
        }
        
        .connection-status {
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          text-align: center;
        }
        
        .connection-status.disconnected {
          background: #fef2f0;
          color: #e74c3c;
          border-left: 3px solid #e74c3c;
        }
        
        .content-viewer {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        
        .content-header {
          padding: 15px 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        
        .fullscreen-btn {
          background: rgba(255,255,255,0.2);
          border: none;
          padding: 6px 12px;
          border-radius: 8px;
          cursor: pointer;
          color: white;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .fullscreen-btn:hover {
          background: rgba(255,255,255,0.3);
        }
        
        .pdf-container {
          height: 600px;
          background: #f5f5f5;
        }
        
        .pdf-iframe {
          width: 100%;
          height: 100%;
          border: none;
        }
        
        .pdf-footer {
          text-align: center;
          padding: 12px;
          background: #f8fafc;
          color: #64748b;
          font-size: 13px;
        }
        
        .video-container {
          padding: 20px;
          background: #0a0a0a;
        }
        
        .video-player {
          width: 100%;
          border-radius: 12px;
        }
        
        .whiteboard-container {
          padding: 20px;
          background: #f8fafc;
        }
        
        .whiteboard-canvas {
          width: 100%;
          height: 500px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          background: white;
          cursor: crosshair;
        }
        
        .whiteboard-hint {
          text-align: center;
          padding: 12px;
          margin: 0;
          background: #f1f5f9;
          color: #64748b;
          font-size: 12px;
        }
        
        /* Fullscreen */
        .fullscreen-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: #1a1a2e;
          z-index: 10000;
          display: flex;
          flex-direction: column;
        }
        
        .fullscreen-header {
          background: #2c3e50;
          padding: 15px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
        }
        
        .exit-fullscreen {
          background: #e74c3c;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .fullscreen-content {
          flex: 1;
          background: white;
        }
        
        .fullscreen-canvas {
          width: 100%;
          height: 100%;
          display: block;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .live-session-viewer { padding: 12px; }
          .viewer-header h3 { font-size: 16px; }
          .content-header { flex-direction: column; text-align: center; }
          .pdf-container { height: 400px; }
          .whiteboard-canvas { height: 350px; }
          .teacher-message { max-width: 260px; font-size: 12px; top: 70px; }
          .fullscreen-header { padding: 10px 15px; }
          .fullscreen-header span { font-size: 14px; }
          .exit-fullscreen { padding: 6px 12px; font-size: 12px; }
        }
        
        @media (max-width: 480px) {
          .pdf-container { height: 300px; }
          .whiteboard-canvas { height: 280px; }
        }
      `}</style>
    </div>
  );
};

export default StudentLiveSessionsViewer;