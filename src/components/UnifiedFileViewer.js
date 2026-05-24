// eeep-frontend/src/components/UnifiedFileViewer.js
// COMPLETE - Works with backend, handles all file types, prevents download manager interception

import React, { useState, useEffect } from 'react';
import {
    FaYoutube, FaFilePdf, FaFileWord, FaFilePowerpoint,
    FaFileAlt, FaDownload, FaTimes, FaSpinner, FaExternalLinkAlt,
    FaPlay, FaPause, FaVolumeUp, FaExpand
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const UnifiedFileViewer = ({ material, onClose, apiBaseUrl = 'http://localhost:5000' }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [fileType, setFileType] = useState(null);
    const [fileUrl, setFileUrl] = useState(null);
    const [embedUrl, setEmbedUrl] = useState(null);
    const [content, setContent] = useState(null);

    useEffect(() => {
        if (!material) return;

        console.log('🔍 UnifiedFileViewer analyzing:', material);
        analyzeContent();
    }, [material]);

    const analyzeContent = async () => {
        setLoading(true);

        try {
            // Check for YouTube content
            const isYouTube = detectYouTube(material);

            if (isYouTube) {
                const youtubeUrl = getYouTubeUrl(material);
                const embed = getYouTubeEmbedUrl(youtubeUrl);
                setFileType('youtube');
                setEmbedUrl(embed);
                setLoading(false);
                return;
            }

            // Check for file content
            if (material.fileUrl) {
                const url = getFullFileUrl(material.fileUrl);
                const type = detectFileType(material.fileUrl);
                setFileUrl(url);
                setFileType(type);

                // For non-PDF files that need preview, try to fetch content
                if (type !== 'pdf' && type !== 'image' && type !== 'video') {
                    await fetchFileContent(url);
                }

                setLoading(false);
                return;
            }

            setError('No viewable content found');
        } catch (err) {
            console.error('Error analyzing content:', err);
            setError('Failed to load content');
        } finally {
            setLoading(false);
        }
    };

    const fetchFileContent = async (url) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const text = await response.text();
                setContent(text);
            }
        } catch (err) {
            console.error('Error fetching file content:', err);
        }
    };

    const detectYouTube = (material) => {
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
            if (links.length > 0) return true;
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
            if (links.length > 0) return links[0];
        }
        return null;
    };

    const getYouTubeEmbedUrl = (url) => {
        if (!url) return null;

        let videoId = null;

        if (url.includes('youtube.com/watch')) {
            const match = url.match(/[?&]v=([^&]+)/);
            if (match) videoId = match[1];
        }
        else if (url.includes('youtu.be/')) {
            const match = url.match(/youtu\.be\/([^?]+)/);
            if (match) videoId = match[1];
        }
        else if (url.includes('youtube.com/embed/')) {
            const match = url.match(/embed\/([^?]+)/);
            if (match) videoId = match[1];
        }
        else if (url.includes('youtube.com/shorts/')) {
            const match = url.match(/shorts\/([^?]+)/);
            if (match) videoId = match[1];
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
        }
        return url;
    };

    const getFullFileUrl = (filePath) => {
        if (!filePath) return null;
        let cleanPath = filePath.replace(/\\/g, '/');
        if (cleanPath.startsWith('uploads/')) {
            return `${apiBaseUrl}/${cleanPath}`;
        }
        if (cleanPath.startsWith('/uploads/')) {
            return `${apiBaseUrl}${cleanPath}`;
        }
        return `${apiBaseUrl}/${cleanPath}`;
    };

    const detectFileType = (fileName) => {
        if (!fileName) return 'unknown';
        const ext = fileName.split('.').pop().toLowerCase();

        const types = {
            'pdf': 'pdf',
            'doc': 'word',
            'docx': 'word',
            'ppt': 'powerpoint',
            'pptx': 'powerpoint',
            'xls': 'excel',
            'xlsx': 'excel',
            'jpg': 'image',
            'jpeg': 'image',
            'png': 'image',
            'gif': 'image',
            'webp': 'image',
            'mp4': 'video',
            'webm': 'video',
            'mp3': 'audio',
            'txt': 'text',
            'md': 'text'
        };

        return types[ext] || 'unknown';
    };

    const getFileIcon = () => {
        const iconStyle = { fontSize: '60px' };
        if (fileType === 'youtube') return <FaYoutube style={{ ...iconStyle, color: '#e74c3c' }} />;
        if (fileType === 'pdf') return <FaFilePdf style={{ ...iconStyle, color: '#e74c3c' }} />;
        if (fileType === 'word') return <FaFileWord style={{ ...iconStyle, color: '#2ecc71' }} />;
        if (fileType === 'powerpoint') return <FaFilePowerpoint style={{ ...iconStyle, color: '#f39c12' }} />;
        if (fileType === 'excel') return <FaFileAlt style={{ ...iconStyle, color: '#27ae60' }} />;
        return <FaFileAlt style={{ ...iconStyle, color: '#6c757d' }} />;
    };

    const getFileTypeLabel = () => {
        const labels = {
            'youtube': 'YouTube Video',
            'pdf': 'PDF Document',
            'word': 'Word Document',
            'powerpoint': 'PowerPoint Presentation',
            'excel': 'Excel Spreadsheet',
            'image': 'Image',
            'video': 'Video',
            'audio': 'Audio',
            'text': 'Text File'
        };
        return labels[fileType] || 'File';
    };

    // FIXED: Download using blob to avoid IDM
    const handleDownload = async () => {
        if (!fileUrl) return;

        try {
            toast.info('Preparing download...');

            const token = localStorage.getItem('token');
            const response = await fetch(fileUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = material.title + getFileExtension(material.fileUrl);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);

            toast.success('Download started!');
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Download failed. Try opening in new tab instead.');
        }
    };

    const getFileExtension = (filePath) => {
        if (!filePath) return '';
        const ext = filePath.split('.').pop().toLowerCase();
        return `.${ext}`;
    };

    const handleOpenInNewTab = () => {
        if (fileType === 'youtube' && embedUrl) {
            window.open(embedUrl, '_blank', 'noopener,noreferrer');
        } else if (fileUrl) {
            window.open(fileUrl, '_blank', 'noopener,noreferrer');
        }
    };

    if (loading) {
        return (
            <div className="viewer-loading">
                <FaSpinner className="spinner" />
                <p>Loading content...</p>
                <style>{`
          .viewer-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            min-height: 400px;
            text-align: center;
            background: white;
          }
          .spinner {
            animation: spin 1s linear infinite;
            font-size: 40px;
            color: #27ae60;
            margin-bottom: 20px;
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        );
    }

    if (error) {
        return (
            <div className="viewer-error">
                <div className="error-icon">⚠️</div>
                <h3>Cannot Preview</h3>
                <p>{error}</p>
                <button onClick={onClose} className="close-viewer-btn">Close</button>
                <style>{`
          .viewer-error {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            min-height: 400px;
            text-align: center;
            padding: 40px;
            background: white;
          }
          .error-icon {
            font-size: 60px;
            margin-bottom: 20px;
          }
          .close-viewer-btn {
            margin-top: 20px;
            padding: 8px 20px;
            background: #6c757d;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
          }
        `}</style>
            </div>
        );
    }

    return (
        <div className="unified-viewer">
            <div className="viewer-header">
                <div className="viewer-title">
                    {getFileIcon()}
                    <div>
                        <h3>{material.title}</h3>
                        <p className="viewer-subtitle">
                            {getFileTypeLabel()} •
                            Grade {material.gradeLevel || '12'} •
                            {material.unit || 'General'}
                        </p>
                    </div>
                </div>
                <div className="viewer-actions">
                    {fileUrl && fileType !== 'youtube' && (
                        <button onClick={handleDownload} className="action-btn download">
                            <FaDownload /> Download
                        </button>
                    )}
                    <button onClick={handleOpenInNewTab} className="action-btn external">
                        <FaExternalLinkAlt /> Open in New Tab
                    </button>
                    <button onClick={onClose} className="action-btn close">
                        <FaTimes /> Close
                    </button>
                </div>
            </div>

            <div className="viewer-content">
                {fileType === 'youtube' && embedUrl ? (
                    <div className="youtube-container">
                        <iframe
                            src={embedUrl}
                            title={material.title}
                            className="youtube-player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                            allowFullScreen
                        />
                    </div>
                ) : fileType === 'pdf' && fileUrl ? (
                    <div className="pdf-container">
                        <iframe
                            src={`${fileUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
                            title={material.title}
                            className="pdf-viewer"
                            frameBorder="0"
                            allowFullScreen
                        />
                    </div>
                ) : fileType === 'image' && fileUrl ? (
                    <div className="image-container">
                        <img src={fileUrl} alt={material.title} className="image-viewer" />
                    </div>
                ) : fileType === 'video' && fileUrl ? (
                    <div className="video-container">
                        <video controls className="video-player" src={fileUrl}>
                            Your browser does not support the video tag.
                        </video>
                    </div>
                ) : fileType === 'audio' && fileUrl ? (
                    <div className="audio-container">
                        <audio controls className="audio-player" src={fileUrl}>
                            Your browser does not support the audio tag.
                        </audio>
                        <div className="audio-placeholder">
                            {getFileIcon()}
                            <h4>Audio File</h4>
                            <p>{material.title}</p>
                        </div>
                    </div>
                ) : fileType === 'text' && content ? (
                    <div className="text-container">
                        <pre className="text-preview">{content.substring(0, 5000)}</pre>
                        {content.length > 5000 && <p className="truncated">... content truncated. Download to view full file.</p>}
                    </div>
                ) : fileUrl ? (
                    <div className="fallback-container">
                        {getFileIcon()}
                        <h4>Preview Not Available</h4>
                        <p>This {getFileTypeLabel().toLowerCase()} cannot be previewed directly in the browser.</p>
                        <button onClick={handleDownload} className="download-btn-large">
                            <FaDownload /> Download {material.title}
                        </button>
                    </div>
                ) : (
                    <div className="no-content">
                        <div className="no-content-icon">📄</div>
                        <h4>No Preview Available</h4>
                        <p>This material doesn't have viewable content.</p>
                    </div>
                )}
            </div>

            {material.description && (
                <div className="viewer-description">
                    <strong>Description:</strong>
                    <p>{material.description}</p>
                </div>
            )}

            <style>{`
        .unified-viewer {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: white;
          border-radius: 16px;
          overflow: hidden;
        }

        .viewer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          background: #f8f9fa;
          border-bottom: 1px solid #e0e0e0;
          flex-wrap: wrap;
          gap: 15px;
        }

        .viewer-title {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .viewer-title h3 {
          margin: 0 0 5px 0;
          font-size: 18px;
          color: #2c3e50;
        }

        .viewer-subtitle {
          margin: 0;
          font-size: 12px;
          color: #666;
        }

        .viewer-actions {
          display: flex;
          gap: 10px;
        }

        .action-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          transition: all 0.2s;
        }

        .action-btn.download { background: #2ecc71; color: white; }
        .action-btn.external { background: #3498db; color: white; }
        .action-btn.close { background: #e74c3c; color: white; }
        .action-btn:hover { transform: translateY(-1px); opacity: 0.9; }

        .viewer-content {
          flex: 1;
          min-height: 500px;
          background: #f5f5f5;
          padding: 20px;
        }

        .youtube-container, .pdf-container {
          width: 100%;
          height: 100%;
          min-height: 500px;
          background: #000;
          border-radius: 8px;
          overflow: hidden;
        }

        .youtube-player, .pdf-viewer {
          width: 100%;
          height: 100%;
          min-height: 500px;
          border: none;
        }

        .image-container {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 500px;
          background: #f5f5f5;
        }

        .image-viewer {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          border-radius: 8px;
        }

        .video-container {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 500px;
          background: #000;
          border-radius: 8px;
        }

        .video-player {
          max-width: 100%;
          max-height: 100%;
          border-radius: 8px;
        }

        .audio-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 500px;
          background: #f5f5f5;
        }

        .audio-player {
          width: 80%;
          margin-bottom: 30px;
        }

        .audio-placeholder {
          text-align: center;
        }

        .text-container {
          background: white;
          border-radius: 8px;
          padding: 20px;
          height: 100%;
          overflow: auto;
        }

        .text-preview {
          font-family: monospace;
          font-size: 14px;
          white-space: pre-wrap;
          word-wrap: break-word;
          margin: 0;
        }

        .truncated {
          margin-top: 10px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 6px;
          font-size: 12px;
          color: #666;
        }

        .fallback-container, .no-content {
          text-align: center;
          padding: 80px 40px;
          background: white;
          border-radius: 12px;
        }

        .download-btn-large {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 24px;
          background: #27ae60;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 16px;
          margin-top: 20px;
        }

        .download-btn-large:hover {
          background: #219a52;
          transform: translateY(-1px);
        }

        .viewer-description {
          padding: 15px 20px;
          background: #f8f9fa;
          border-top: 1px solid #e0e0e0;
        }

        .viewer-description p {
          margin: 8px 0 0 0;
          font-size: 14px;
          color: #555;
          line-height: 1.5;
        }

        @media (max-width: 768px) {
          .viewer-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .viewer-actions {
            width: 100%;
            justify-content: flex-end;
          }
          
          .youtube-container, .pdf-container,
          .image-container, .video-container,
          .audio-container {
            min-height: 300px;
          }
          
          .youtube-player, .pdf-viewer {
            min-height: 300px;
          }
          
          .audio-player {
            width: 95%;
          }
        }
      `}</style>
        </div>
    );
};

export default UnifiedFileViewer;