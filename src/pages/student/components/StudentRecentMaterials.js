// eeep-frontend/src/pages/student/components/StudentRecentMaterials.js
// COMPLETE CAMELCASE VERSION

import React from 'react';
import { FaBook, FaFilePdf, FaYoutube, FaDownload, FaEye, FaClock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../../config/api.config';

const StudentRecentMaterials = ({ materials, department, showAll = false, primaryColor }) => {
  const navigate = useNavigate();

  const getMaterialIcon = (type) => {
    switch (type) {
      case 'textbook': return <FaBook />;
      case 'youtube': return <FaYoutube />;
      default: return <FaFilePdf />;
    }
  };

  const getMaterialTypeLabel = (type) => {
    const labels = {
      'textbook': 'Textbook',
      'pastExam': 'Past Exam',
      'modelExam': 'Model Exam',
      'youtube': 'YouTube'
    };
    return labels[type] || type;
  };

  const handleView = (material) => {
    if (material.type === 'youtube') {
      window.open(material.linkUrl, '_blank');
    } else if (material.fileUrl) {
      window.open(`${API_URL.replace('/api', '')}/${material.fileUrl}`, '_blank');
    }
  };

  if (!materials || materials.length === 0) {
    return (
      <div className="recent-materials">
        <h3>Recent Materials</h3>
        <div className="empty-state">
          <p>No study materials available yet.</p>
        </div>
      </div>
    );
  }

  const displayMaterials = showAll ? materials : materials.slice(0, 5);

  return (
    <div className="recent-materials">
      <div className="section-header">
        <h3>Recent Materials</h3>
        {!showAll && materials.length > 5 && (
          <button className="view-all" onClick={() => navigate('/dashboard/student/materials')} style={{ color: primaryColor }}>
            View All
          </button>
        )}
      </div>
      <div className="materials-list">
        {displayMaterials.map((material) => (
          <div key={material.id} className="material-item">
            <div className="material-icon" style={{ color: primaryColor }}>
              {getMaterialIcon(material.type)}
            </div>
            <div className="material-info">
              <h4>{material.title}</h4>
              <p>{material.subject} • {getMaterialTypeLabel(material.type)}</p>
              <div className="material-meta">
                <span><FaClock /> {new Date(material.createdAt).toLocaleDateString()}</span>
                <span><FaDownload /> {material.downloads || 0}</span>
                <span><FaEye /> {material.views || 0}</span>
              </div>
            </div>
            <div className="material-action">
              {material.type === 'youtube' ? (
                <a href={material.linkUrl} target="_blank" rel="noopener noreferrer" className="btn-watch" style={{ background: primaryColor }}>
                  <FaYoutube /> Watch
                </a>
              ) : (
                <button onClick={() => handleView(material)} className="btn-download" style={{ background: primaryColor }}>
                  <FaEye /> View
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .recent-materials {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .section-header h3 { margin: 0; }
        .view-all { background: none; border: none; cursor: pointer; font-size: 13px; }
        
        .materials-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .material-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 12px;
          border: 1px solid #f0f0f0;
          border-radius: 8px;
          transition: all 0.2s;
        }
        
        .material-item:hover {
          background: #f8f9fa;
          border-color: #ddd;
        }
        
        .material-icon { font-size: 28px; }
        .material-info { flex: 1; }
        .material-info h4 { margin: 0 0 5px 0; font-size: 14px; }
        .material-info p { margin: 0 0 5px 0; font-size: 12px; color: #666; }
        
        .material-meta {
          display: flex;
          gap: 12px;
          font-size: 11px;
          color: #999;
        }
        
        .btn-watch, .btn-download {
          border: none;
          padding: 6px 12px;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          text-decoration: none;
        }
        
        .empty-state {
          text-align: center;
          padding: 40px;
          color: #999;
        }
      `}</style>
    </div>
  );
};

export default StudentRecentMaterials;