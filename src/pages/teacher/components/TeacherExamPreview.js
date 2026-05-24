// eeep-frontend/src/pages/teacher/components/TeacherExamPreview.js
// COMPLETE FIXED - Fully responsive Mobile + PC
// FIXED: Duplicate React import removed
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FaSpinner, FaEye, FaArrowLeft, FaCheckCircle, FaClock,
  FaStar, FaInfoCircle, FaPrint, FaShare, FaCopy, FaCheck,
  FaChevronDown, FaChevronUp, FaFileAlt, FaBook, FaGraduationCap
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const TeacherExamPreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const examData = data.data;
        setExam(examData.exam || examData);
        const questionsList = examData.questions || [];
        setQuestions(questionsList);

        console.log('📸 [PREVIEW] Questions loaded:', questionsList.length);
        console.log('📸 [PREVIEW] Questions with images:', questionsList.filter(q => q.imageUrl).length);
        questionsList.forEach((q, idx) => {
          if (q.imageUrl) {
            console.log(`📸 [PREVIEW] Question ${idx + 1} has image:`, q.imageUrl);
          }
        });

        // Debug: Log questions with images
        const questionsWithImages = questionsList.filter(q => q.imageUrl);
        console.log('📸 [TEACHER PREVIEW] Questions with images:', questionsWithImages.length);
        if (questionsWithImages.length > 0) {
          console.log('Image URLs:', questionsWithImages.map(q => ({ id: q.id, url: q.imageUrl })));
        }

        // Initialize expanded state
        const expanded = {};
        questionsList.forEach((_, idx) => {
          expanded[idx] = !isMobile;
        });
        setExpandedQuestions(expanded);
      } else {
        toast.error(data.error?.message || 'Failed to load exam');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load exam preview');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied to clipboard');
  };

  const toggleQuestion = (index) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading preview...</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="error-container">
        <p>Exam not found</p>
        <button onClick={() => navigate('/dashboard/teacher', { replace: true })}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="exam-preview-page">
      {/* Preview Banner */}
      <div className="preview-banner">
        <FaEye /> PREVIEW MODE - This is how students will see the exam
      </div>

      {/* Header Actions */}
      <div className="preview-actions">
        <button className="btn-back" onClick={() => navigate('/dashboard/teacher', { replace: true })}>
          <FaArrowLeft /> {!isMobile && 'Back to Dashboard'}
        </button>
        <div className="action-group">
          <button className="btn-copy" onClick={handleCopyLink}>
            {copied ? <FaCheck /> : <FaCopy />} {!isMobile && (copied ? 'Copied!' : 'Copy Link')}
          </button>
          <button className="btn-print" onClick={handlePrint}>
            <FaPrint /> {!isMobile && 'Print'}
          </button>
        </div>
      </div>

      {/* Exam Info */}
      <div className="exam-info-card">
        <h2>{exam.title}</h2>
        <div className="exam-details-grid">
          <div className="detail-item">
            <span className="detail-label">Subject:</span>
            <span className="detail-value">{exam.subject}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label"><FaClock /> Duration:</span>
            <span className="detail-value">{exam.duration} minutes</span>
          </div>
          <div className="detail-item">
            <span className="detail-label"><FaStar /> Total Marks:</span>
            <span className="detail-value">{exam.totalMarks}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Passing Marks:</span>
            <span className="detail-value">{exam.passingMarks}</span>
          </div>
          {exam.gradeLevel && (
            <div className="detail-item">
              <span className="detail-label">Grade Level:</span>
              <span className="detail-value">Grade {exam.gradeLevel}</span>
            </div>
          )}
          {exam.department && (
            <div className="detail-item">
              <span className="detail-label">Department:</span>
              <span className="detail-value">{exam.department}</span>
            </div>
          )}
        </div>
        {exam.instructions && (
          <div className="instructions-box">
            <strong><FaInfoCircle /> Instructions:</strong>
            <p>{exam.instructions}</p>
          </div>
        )}
      </div>

      {/* Questions Section */}
      <div className="questions-section">
        <h3>Questions ({questions.length})</h3>
        <div className="questions-list">
          {questions.map((q, idx) => {
            const isExpanded = expandedQuestions[idx] !== false;
            return (
              <div key={q.id} className="question-preview-card">
                <div className="question-header" onClick={() => toggleQuestion(idx)}>
                  <div className="question-number-badge">
                    <span className="num-badge">{idx + 1}</span>
                    <span className="question-marks">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                  </div>
                  <div className="question-title">
                    {q.imageUrl && <span style={{ marginRight: '8px', color: '#3498db' }}>📷</span>}
                    {q.questionText.substring(0, isMobile ? 60 : 100)}...
                  </div>
                  {isMobile && (
                    <button className="expand-btn">
                      {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                  )}
                </div>

                {isExpanded && (
                  <div className="question-body">
                    <p className="full-question-text">{q.questionText}</p>

                    {/* Display Question Image if exists */}
                    {q.imageUrl && (
                      <div className="question-image-container">
                        <img
                          src={q.imageUrl.startsWith('http') ? q.imageUrl : `${API_URL.replace('/api', '')}/${q.imageUrl}`}
                          alt="Question diagram"
                          className="question-image"
                          onLoad={() => console.log('✅ [PREVIEW] Image loaded:', q.imageUrl)}
                          onError={(e) => {
                            console.error('❌ [PREVIEW] Image failed to load:', q.imageUrl);
                            console.error('❌ [PREVIEW] Full URL:', e.target.src);
                          }}
                        />
                      </div>
                    )}
                    {!q.imageUrl && console.log('ℹ️ [PREVIEW] Question has no imageUrl:', q)}

                    {/* Options */}
                    {q.options && q.options.length > 0 && (
                      <div className="options-container">
                        <strong>Answer Options:</strong>
                        {q.options.map((opt, optIdx) => {
                          const isCorrect = opt === q.correctAnswer;
                          return (
                            <div key={optIdx} className={`option-row ${isCorrect ? 'correct' : ''}`}>
                              <span className="option-letter">{String.fromCharCode(65 + optIdx)}.</span>
                              <span className="option-text">{opt}</span>
                              {isCorrect && <span className="correct-badge"><FaCheckCircle /> Correct Answer</span>}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* True/False */}
                    {q.questionType === 'trueFalse' && (
                      <div className="true-false-container">
                        <strong>Correct Answer:</strong>
                        <div className={`tf-option ${q.correctAnswer === 'True' ? 'correct' : ''}`}>
                          <span className="tf-icon">✓</span> True
                        </div>
                        <div className={`tf-option ${q.correctAnswer === 'False' ? 'correct' : ''}`}>
                          <span className="tf-icon">✗</span> False
                        </div>
                      </div>
                    )}

                    {/* Fill in Blank */}
                    {q.questionType === 'fillBlank' && (
                      <div className="blank-answer-container">
                        <strong>Correct Answer:</strong>
                        <div className="correct-answer">{q.correctAnswer}</div>
                      </div>
                    )}

                    {/* Work Out */}
                    {q.questionType === 'workOut' && (
                      <div className="workout-answer-container">
                        <strong>Sample Answer / Solution:</strong>
                        <p>{q.correctAnswer}</p>
                      </div>
                    )}

                    {/* Explanation */}
                    {q.explanation && (
                      <div className="explanation-container">
                        <strong>💡 Explanation:</strong>
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="preview-footer">
        <p>This is a preview. Students will see the same format when taking the exam.</p>
        <button className="btn-primary" onClick={() => navigate('/dashboard/teacher', { replace: true })}>
          Back to Dashboard
        </button>
      </div>

      <style>{`
        .exam-preview-page {
          max-width: 900px;
          margin: 0 auto;
          padding: 20px;
          background: #f8fafc;
          min-height: 100vh;
        }
        
        .loading-container, .error-container {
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
        
        .preview-banner {
          background: #f39c12;
          color: white;
          padding: 12px 20px;
          border-radius: 12px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-weight: bold;
        }
        
        .preview-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }
        
        .btn-back {
          background: #64748b;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .action-group {
          display: flex;
          gap: 10px;
        }
        
        .btn-copy, .btn-print {
          background: #3498db;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .exam-info-card {
          background: white;
          border-radius: 20px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .exam-info-card h2 {
          margin: 0 0 16px 0;
          color: #1e293b;
        }
        
        .exam-details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }
        
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: #f8fafc;
          border-radius: 8px;
        }
        
        .detail-label {
          font-size: 13px;
          color: #64748b;
        }
        
        .detail-value {
          font-weight: 500;
          color: #1e293b;
        }
        
        .instructions-box {
          padding: 16px;
          background: #fef9e7;
          border-radius: 12px;
          border-left: 4px solid #f39c12;
        }
        
        .instructions-box p {
          margin: 8px 0 0 0;
          line-height: 1.5;
        }
        
        .questions-section h3 {
          margin: 0 0 16px 0;
          font-size: 18px;
        }
        
        .questions-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .question-preview-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          border-left: 4px solid #27ae60;
        }
        
        .question-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          cursor: pointer;
          background: #f8fafc;
          transition: background 0.2s;
        }
        
        .question-header:hover {
          background: #f1f5f9;
        }
        
        .question-number-badge {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .num-badge {
          background: #27ae60;
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }
        
        .question-marks {
          font-size: 12px;
          color: #64748b;
        }
        
        .question-title {
          flex: 1;
          font-weight: 500;
          color: #1e293b;
          margin: 0 12px;
        }
        
        .expand-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 4px;
        }
        
        .question-body {
          padding: 20px;
          border-top: 1px solid #e2e8f0;
        }
        
        .full-question-text {
          font-size: 16px;
          line-height: 1.5;
          margin-bottom: 20px;
          color: #1e293b;
        }
        
        .question-image-container { 
          margin: 20px 0; 
          padding: 15px; 
          background: #f8fafc; 
          border-radius: 12px; 
          border: 1px solid #e2e8f0; 
          text-align: center; 
        }
        
        .question-image { 
          max-width: 100%; 
          max-height: 400px; 
          border-radius: 8px; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
        }
        
        .options-container {
          margin: 16px 0;
        }
        
        .options-container strong {
          display: block;
          margin-bottom: 10px;
          font-size: 13px;
        }
        
        .option-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          margin: 5px 0;
          background: #f8fafc;
          border-radius: 8px;
          transition: all 0.2s;
        }
        
        .option-row.correct {
          background: #d4edda;
          border-left: 3px solid #27ae60;
        }
        
        .option-letter {
          font-weight: bold;
          min-width: 28px;
          color: #27ae60;
        }
        
        .option-text {
          flex: 1;
        }
        
        .correct-badge {
          font-size: 12px;
          color: #27ae60;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .true-false-container {
          margin: 16px 0;
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        
        .tf-option {
          padding: 10px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .tf-option.correct {
          border-color: #27ae60;
          background: #d4edda;
        }
        
        .blank-answer-container, .workout-answer-container, .explanation-container {
          margin: 16px 0;
          padding: 16px;
          border-radius: 12px;
        }
        
        .blank-answer-container { background: #fff3e0; }
        .workout-answer-container { background: #fce4ec; }
        .explanation-container { background: #e8f4fd; }
        
        .correct-answer {
          font-weight: bold;
          color: #27ae60;
          margin-top: 8px;
          padding: 8px;
          background: white;
          border-radius: 8px;
        }
        
        .preview-footer {
          text-align: center;
          margin-top: 30px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 16px;
        }
        
        .preview-footer p {
          color: #64748b;
          margin-bottom: 16px;
        }
        
        .btn-primary {
          background: #27ae60;
          color: white;
          border: none;
          padding: 10px 24px;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 500;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .exam-preview-page { padding: 12px; }
          .exam-details-grid { grid-template-columns: 1fr; }
          .question-header { flex-wrap: wrap; }
          .question-title { margin: 8px 0; }
          .btn-back, .btn-copy, .btn-print { padding: 6px 12px; font-size: 12px; }
        }
        
        @media print {
          .preview-banner, .preview-actions, .preview-footer {
            display: none;
          }
          .exam-preview-page { background: white; padding: 0; }
          .question-preview-card { break-inside: avoid; }
        }
      `}</style>
    </div>
  );
};

export default TeacherExamPreview;