// eeep-frontend/src/components/MobilePDFViewer.js
// FIXED - Open in new tab instead of iframe

import React, { useEffect } from 'react';
import { FaTimes, FaDownload, FaShare, FaExternalLinkAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const MobilePDFViewer = ({ material, onClose, apiBaseUrl }) => {

  const handleOpenInNewTab = () => {
    const viewUrl = `${apiBaseUrl}/api/materials/${material.id}/view`;
    window.open(viewUrl, '_blank', 'noopener,noreferrer');
    onClose(); // Close the modal after opening
  };

  const handleDownload = async () => {
    try {
      const token = localStorage.getItem('token');
      const downloadUrl = `${apiBaseUrl}/api/materials/${material.id}/download`;
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', '');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(`Downloading: ${material.title}`);
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const handleShare = async () => {
    const shareUrl = `${apiBaseUrl}/api/materials/${material.id}/view`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: material.title,
          text: material.description || 'Check out this study material',
          url: shareUrl,
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    }
  };

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className="pdf-viewer-overlay" onClick={onClose}>
      <div className="pdf-viewer-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="pdf-viewer-header">
          <div className="pdf-viewer-title">
            <h3>{material?.title}</h3>
            <p>{material?.subject} - Grade {material?.gradeLevel}</p>
          </div>
          <button className="pdf-viewer-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* Toolbar */}
        <div className="pdf-viewer-toolbar">
          <button onClick={handleOpenInNewTab} className="toolbar-btn primary">
            <FaExternalLinkAlt /> Open in Browser
          </button>
          <button onClick={handleDownload} className="toolbar-btn download">
            <FaDownload /> Download
          </button>
          <button onClick={handleShare} className="toolbar-btn share">
            <FaShare /> Share
          </button>
        </div>

        {/* Preview Message */}
        <div className="pdf-viewer-content">
          <div className="preview-message">
            <div className="preview-icon">📄</div>
            <h4>{material?.title}</h4>
            <p>Click the button below to view this document</p>
            <button onClick={handleOpenInNewTab} className="open-btn">
              <FaExternalLinkAlt /> Open Document
            </button>
            <p className="security-note">
              🔒 For security reasons, documents open in a new tab
            </p>
          </div>
        </div>

        {/* Mobile Info Bar */}
        <div className="pdf-viewer-footer">
          <p className="mobile-tip">
            💡 Tip: Tap "Open in Browser" to read the document
          </p>
        </div>
      </div>

      <style>{`
        .pdf-viewer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.9);
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .pdf-viewer-modal {
          background: white;
          width: 90%;
          max-width: 500px;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .pdf-viewer-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: #2c3e50;
          color: white;
        }

        .pdf-viewer-title h3 {
          margin: 0;
          font-size: 16px;
        }

        .pdf-viewer-title p {
          margin: 4px 0 0 0;
          font-size: 11px;
          opacity: 0.8;
        }

        .pdf-viewer-close {
          background: none;
          border: none;
          color: white;
          font-size: 20px;
          cursor: pointer;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s;
        }

        .pdf-viewer-close:hover {
          background: rgba(255,255,255,0.1);
        }

        .pdf-viewer-toolbar {
          display: flex;
          gap: 10px;
          padding: 12px 16px;
          background: #f8f9fa;
          border-bottom: 1px solid #e0e0e0;
          flex-wrap: wrap;
        }

        .toolbar-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 500;
          transition: all 0.2s;
        }

        .toolbar-btn.primary {
          background: #3498db;
          color: white;
        }

        .toolbar-btn.download {
          background: #2ecc71;
          color: white;
        }

        .toolbar-btn.share {
          background: #9b59b6;
          color: white;
        }

        .toolbar-btn:hover {
          transform: translateY(-2px);
          opacity: 0.9;
        }

        .pdf-viewer-content {
          padding: 40px 20px;
          text-align: center;
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .preview-message {
          text-align: center;
        }

        .preview-icon {
          font-size: 64px;
          margin-bottom: 20px;
        }

        .preview-message h4 {
          margin: 0 0 10px 0;
          color: #2c3e50;
        }

        .preview-message p {
          color: #666;
          margin-bottom: 20px;
        }

        .open-btn {
          background: #3498db;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 30px;
          cursor: pointer;
          font-size: 16px;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          transition: all 0.2s;
        }

        .open-btn:hover {
          background: #2980b9;
          transform: translateY(-2px);
        }

        .security-note {
          font-size: 11px;
          color: #999;
          margin-top: 15px;
        }

        .pdf-viewer-footer {
          padding: 12px 16px;
          background: #f8f9fa;
          border-top: 1px solid #e0e0e0;
          text-align: center;
        }

        .mobile-tip {
          margin: 0;
          font-size: 11px;
          color: #666;
        }

        /* Mobile specific styles */
        @media (max-width: 768px) {
          .pdf-viewer-modal {
            width: 95%;
            margin: 10px;
          }

          .toolbar-btn {
            font-size: 11px;
            padding: 8px;
          }

          .preview-icon {
            font-size: 48px;
          }

          .open-btn {
            padding: 10px 20px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default MobilePDFViewer;