// eeep-frontend/src/pages/student/components/FileViewer.js
// COMPLETE FIXED VERSION - No ESLint errors

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaDownload, FaArrowLeft, FaYoutube, FaFilePdf, FaFileWord, FaFilePowerpoint, FaSpinner, FaExternalLinkAlt, FaFileAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL, API_BASE_URL } from '../../../config/api.config';

const FileViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaterial();
  }, [id]);

  const fetchMaterial = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/materials/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMaterial(data.data);
        await fetch(`${API_URL}/materials/${id}/view`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } else {
        setError(data.error?.message || 'Material not found');
      }
    } catch (error) {
      console.error('Error fetching material:', error);
      setError('Failed to load material');
    } finally {
      setLoading(false);
    }
  };

  const getFileType = (url) => {
    if (!url) return 'unknown';
    const ext = url.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['doc', 'docx'].includes(ext)) return 'word';
    if (['ppt', 'pptx'].includes(ext)) return 'powerpoint';
    return 'unknown';
  };

  const handleDownload = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/materials/${id}/download`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      window.open(`${API_URL}/materials/${id}/download`, '_blank');
      toast.success('Download started!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const getFileIcon = () => {
    if (!material) return <FaFileAlt />;
    if (material.type === 'youtube') return <FaYoutube style={{ color: '#e74c3c' }} />;
    const fileType = getFileType(material.fileUrl);
    if (fileType === 'pdf') return <FaFilePdf style={{ color: '#e74c3c' }} />;
    if (fileType === 'word') return <FaFileWord style={{ color: '#2ecc71' }} />;
    if (fileType === 'powerpoint') return <FaFilePowerpoint style={{ color: '#f39c12' }} />;
    return <FaFileAlt style={{ color: '#6c757d' }} />;
  };

  if (loading) {
    return (
      <div className="viewer-loading">
        <FaSpinner className="spinner" />
        <p>Loading material...</p>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="viewer-error">
        <div className="error-icon">❌</div>
        <h2>Material Not Found</h2>
        <p>{error || 'The requested material could not be found.'}</p>
        <button onClick={() => navigate('/dashboard/student')} className="back-btn">Back to Dashboard</button>
      </div>
    );
  }

  const isYouTube = material.type === 'youtube' || material.linkUrl?.includes('youtube');
  const fileType = getFileType(material.fileUrl);
  const isPDF = fileType === 'pdf';
  const isWord = fileType === 'word';
  const isPPT = fileType === 'powerpoint';

  return (
    <div className="file-viewer">
      <div className="viewer-header">
        <button className="back-btn" onClick={() => navigate('/dashboard/student')}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <div className="header-info">
          <div className="header-icon">{getFileIcon()}</div>
          <div>
            <h1>{material.title}</h1>
            <div className="meta-info">
              <span>📖 {material.subject || 'General'}</span>
              <span>🎓 Grade {material.gradeLevel || '12'}</span>
              {material.unit && <span>📑 {material.unit}</span>}
              <span>📅 {new Date(material.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <button className="download-btn" onClick={handleDownload}>
          <FaDownload /> Download
        </button>
      </div>

      <div className="viewer-content">
        {isYouTube ? (
          <div className="youtube-fallback">
            <FaYoutube className="youtube-fallback-icon" />
            <h3>YouTube Video</h3>
            <p>This video cannot be embedded due to the owner&apos;s privacy settings.</p>
            <a href={material.linkUrl} target="_blank" rel="noopener noreferrer" className="watch-on-youtube-btn">
              <FaYoutube /> Watch on YouTube
            </a>
          </div>
        ) : isPDF ? (
          <div className="pdf-container">
            <iframe src={`${API_BASE_URL}/${material.fileUrl}#toolbar=1`} title={material.title} className="pdf-viewer" />
            <div className="viewer-fallback">
              <p>If PDF doesn&apos;t load, <a href={`${API_BASE_URL}/${material.fileUrl}`} download>click here to download</a></p>
            </div>
          </div>
        ) : (isWord || isPPT) ? (
          <div className="document-fallback">
            {isWord ? <FaFileWord className="document-fallback-icon" /> : <FaFilePowerpoint className="document-fallback-icon" />}
            <h3>Document Preview Unavailable</h3>
            <p>This document cannot be previewed directly. Please download to view.</p>
            <button className="download-document-btn" onClick={handleDownload}>
              <FaDownload /> Download File
            </button>
          </div>
        ) : material.linkUrl && !material.fileUrl ? (
          <div className="link-container">
            <div className="link-info">
              <FaExternalLinkAlt className="link-icon" />
              <h3>External Resource</h3>
              <p>This material is available as an external link:</p>
              <a href={material.linkUrl} target="_blank" rel="noopener noreferrer" className="external-link">{material.linkUrl}</a>
              <button className="open-link-btn" onClick={() => window.open(material.linkUrl, '_blank')}>Open in New Tab</button>
            </div>
          </div>
        ) : (
          <div className="unsupported-container">
            <div className="unsupported-icon">📄</div>
            <h3>Preview Not Available</h3>
            <p>This file type cannot be previewed directly.</p>
            <button className="download-btn large" onClick={handleDownload}>
              <FaDownload /> Download File
            </button>
          </div>
        )}
      </div>

      {material.description && (
        <div className="viewer-description">
          <h3>Description</h3>
          <p>{material.description}</p>
        </div>
      )}

      <style>{`
        .file-viewer { min-height: 100vh; background: #f5f7fa; padding: 20px; }
        .viewer-header { background: white; border-radius: 16px; padding: 20px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .back-btn { background: #6c757d; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .header-info { display: flex; align-items: center; gap: 15px; }
        .header-icon { font-size: 40px; }
        .header-info h1 { margin: 0 0 8px 0; font-size: 20px; }
        .meta-info { display: flex; gap: 15px; font-size: 12px; color: #666; flex-wrap: wrap; }
        .download-btn { background: #2ecc71; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .viewer-content { background: white; border-radius: 16px; padding: 20px; min-height: 400px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        
        .youtube-fallback { text-align: center; padding: 60px; background: #fef2f0; border-radius: 12px; }
        .youtube-fallback-icon { font-size: 60px; color: #e74c3c; margin-bottom: 20px; }
        .watch-on-youtube-btn { display: inline-flex; align-items: center; gap: 8px; background: #e74c3c; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 15px; font-weight: 500; }
        
        .pdf-container { height: 70vh; }
        .pdf-viewer { width: 100%; height: 100%; border: none; }
        .viewer-fallback { margin-top: 10px; padding: 10px; background: #f0f0f0; border-radius: 8px; text-align: center; font-size: 12px; }
        
        .document-fallback { text-align: center; padding: 60px; background: #f8f9fa; border-radius: 12px; }
        .document-fallback-icon { font-size: 60px; color: #2ecc71; margin-bottom: 20px; }
        .download-document-btn { background: #2ecc71; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; margin-top: 15px; }
        
        .link-container { display: flex; justify-content: center; align-items: center; min-height: 400px; }
        .link-info { text-align: center; padding: 40px; }
        .link-icon { font-size: 60px; color: #3498db; margin-bottom: 20px; }
        .external-link { display: block; word-break: break-all; color: #3498db; margin: 15px 0; text-decoration: none; }
        .open-link-btn { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
        
        .unsupported-container { text-align: center; padding: 60px; }
        .unsupported-icon { font-size: 60px; margin-bottom: 20px; }
        .download-btn.large { padding: 12px 24px; font-size: 16px; margin-top: 20px; }
        
        .viewer-description { background: white; border-radius: 16px; padding: 20px; margin-top: 20px; }
        .viewer-description h3 { margin: 0 0 10px 0; }
        
        .viewer-loading, .viewer-error { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; }
        .spinner { animation: spin 1s linear infinite; font-size: 40px; color: #27ae60; margin-bottom: 20px; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .viewer-header { flex-direction: column; text-align: center; }
          .header-info { flex-direction: column; }
          .meta-info { justify-content: center; }
          .pdf-container { height: 50vh; }
        }
      `}</style>
    </div>
  );
};

export default FileViewer;