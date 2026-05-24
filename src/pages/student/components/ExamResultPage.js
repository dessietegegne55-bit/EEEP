// eeep-frontend/src/pages/student/components/ExamResultPage.js
// COMPLETE - Uses jspdf + html2canvas (no warnings)

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  FaCheckCircle, FaTimesCircle, FaArrowLeft, FaPrint,
  FaChartLine, FaStar, FaMedal, FaClipboardList,
  FaChevronDown, FaChevronUp, FaRedo, FaHome, FaTrophy,
  FaLightbulb, FaBookOpen, FaBrain, FaClock, FaCalendarAlt,
  FaPercentage, FaQuestionCircle, FaInfoCircle, FaSpinner,
  FaFilePdf
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const ExamResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [examAttempt, setExamAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [activeFilter, setActiveFilter] = useState('all');
  const [exporting, setExporting] = useState(false);
  const contentRef = useRef();

  useEffect(() => {
    fetchExamResult();
  }, [id]);

  const fetchExamResult = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${id}/result`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setExam(data.data.exam);
        setExamAttempt({
          score: data.data.score,
          totalMarks: data.data.totalMarks,
          passingMarks: data.data.passingMarks,
          isPassed: data.data.isPassed,
          submittedAt: data.data.submittedAt,
          percentage: data.data.percentage
        });
        
        const processedQuestions = data.data.results.map((result, index) => ({
          id: result.id,
          questionText: result.questionText,
          questionType: result.questionType,
          options: result.options,
          marks: result.marks,
          orderIndex: index,
          userAnswer: result.userAnswer || '',
          correctAnswer: result.correctAnswer,
          isCorrect: result.isCorrect,
          explanation: result.explanation || 'No explanation provided.'
        }));
        
        setQuestions(processedQuestions);
      } else {
        toast.error(data.error?.message || 'Failed to load exam results');
      }
    } catch (error) {
      console.error('Error fetching exam result:', error);
      toast.error('Failed to load exam results');
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestionExpand = (questionId) => {
    setExpandedQuestions(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const getFilteredQuestions = () => {
    if (activeFilter === 'correct') return questions.filter(q => q.isCorrect);
    if (activeFilter === 'incorrect') return questions.filter(q => !q.isCorrect);
    return questions;
  };

  const calculateStats = () => {
    const correctCount = questions.filter(q => q.isCorrect).length;
    const wrongCount = questions.length - correctCount;
    const percentage = examAttempt?.percentage || 0;
    
    let grade = '', gradeColor = '#27ae60', gradeIcon = <FaTrophy />;
    let feedback = '', recommendation = '';

    if (percentage >= 90) {
      grade = 'A+'; gradeColor = '#27ae60'; gradeIcon = <FaTrophy />;
      feedback = 'Excellent! Outstanding performance!';
      recommendation = 'You\'ve mastered this subject. Consider helping peers or exploring advanced topics.';
    } else if (percentage >= 80) {
      grade = 'A'; gradeColor = '#2ecc71'; gradeIcon = <FaMedal />;
      feedback = 'Very Good! Great job!';
      recommendation = 'Keep up the great work! Review the few questions you missed for perfection.';
    } else if (percentage >= 70) {
      grade = 'B'; gradeColor = '#3498db'; gradeIcon = <FaStar />;
      feedback = 'Good! Keep practicing!';
      recommendation = 'Focus on the topics where you made mistakes and practice more.';
    } else if (percentage >= 60) {
      grade = 'C'; gradeColor = '#f39c12'; gradeIcon = <FaBookOpen />;
      feedback = 'Satisfactory. Review the questions you missed.';
      recommendation = 'Spend more time on weak areas. Use study materials and retake the exam.';
    } else if (percentage >= 50) {
      grade = 'D'; gradeColor = '#e67e22'; gradeIcon = <FaBrain />;
      feedback = 'Need improvement. Focus on weak areas.';
      recommendation = 'Review all topics, use study guides, and practice with more exams.';
    } else {
      grade = 'F'; gradeColor = '#e74c3c'; gradeIcon = <FaLightbulb />;
      feedback = 'Need significant improvement. Consider reviewing study materials.';
      recommendation = 'Don\'t give up! Start from basics, use textbooks, and practice regularly.';
    }

    return { correctCount, wrongCount, percentage, grade, gradeColor, gradeIcon, feedback, recommendation };
  };

  const stats = calculateStats();
  const filteredQuestions = getFilteredQuestions();

  // PDF Export Function using jspdf + html2canvas
  const exportAsPDF = async () => {
    setExporting(true);
    toast.info('Generating PDF...');
    
    try {
      const element = contentRef.current;
      if (!element) throw new Error('Content not found');

      // Expand all questions for PDF
      const allExpanded = {};
      questions.forEach(q => { allExpanded[q.id] = true; });
      setExpandedQuestions(allExpanded);
      
      // Wait for render
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      });
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`exam_result_${exam?.title?.replace(/[^a-z0-9]/gi, '_') || 'result'}_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to generate PDF. Please try printing instead.');
    } finally {
      setExporting(false);
    }
  };

  const printResults = () => window.print();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px' }}>
        <div className="green-spinner">
          <div className="spinner-circle"></div>
          <div className="spinner-circle"></div>
          <div className="spinner-circle"></div>
          <div className="spinner-circle"></div>
        </div>
        <p>Loading your results...</p>
        <style>{`
          .green-spinner { position: relative; width: 60px; height: 60px; margin: 0 auto 20px; }
          .spinner-circle { position: absolute; width: 100%; height: 100%; border-radius: 50%; border: 3px solid transparent; animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite; }
          .spinner-circle:nth-child(1) { border-top-color: #27ae60; animation-delay: -0.45s; }
          .spinner-circle:nth-child(2) { border-right-color: #2ecc71; animation-delay: -0.3s; }
          .spinner-circle:nth-child(3) { border-bottom-color: #27ae60; animation-delay: -0.15s; }
          .spinner-circle:nth-child(4) { border-left-color: #2ecc71; animation-delay: 0s; }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!exam || questions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px' }}>
        <p>No results found for this exam.</p>
        <button onClick={() => navigate('/dashboard/student')} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="exam-result-page">
      {/* Header - Not printed */}
      <div className="result-header no-print">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/dashboard/student')}>
            <FaArrowLeft /> Back to Dashboard
          </button>
        </div>
        <h1 className="page-title">
          <FaClipboardList /> Exam Results
        </h1>
        <div className="result-actions">
          <button className="action-btn print" onClick={printResults}>
            <FaPrint /> Print
          </button>
          <button className="action-btn pdf" onClick={exportAsPDF} disabled={exporting}>
            {exporting ? <FaSpinner className="spinning" /> : <FaFilePdf />}
            {exporting ? ' Generating...' : ' PDF'}
          </button>
        </div>
      </div>

      {/* Main Content - Single instance for both web and PDF */}
      <div ref={contentRef} className="result-content">
        {/* Score Card */}
        <div className={`score-card ${examAttempt?.isPassed ? 'passed' : 'failed'}`}>
          <div className="score-icon">{examAttempt?.isPassed ? <FaCheckCircle /> : <FaTimesCircle />}</div>
          <h2 className="score-title">{examAttempt?.isPassed ? '🎉 Congratulations!' : '📝 Keep Practicing!'}</h2>
          <div className="score-number">
            <span className="score-value">{examAttempt?.score || 0}</span>
            <span className="score-total">/{examAttempt?.totalMarks || 0}</span>
          </div>
          <div className="score-percentage">
            <FaPercentage /> {stats.percentage.toFixed(1)}%
          </div>
          <div className="passing-info">
            <FaBookOpen /> Passing Marks: {examAttempt?.passingMarks || 0} / {examAttempt?.totalMarks || 0}
            <span className={`passing-status ${examAttempt?.isPassed ? 'passed' : 'failed'}`}>
              {examAttempt?.isPassed ? ' ✓ Passed' : ' ✗ Failed'}
            </span>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="performance-summary">
          <h3 className="section-title"><FaChartLine /> Performance Summary</h3>
          <div className="summary-grid">
            <div className="summary-card correct">
              <div className="summary-value">{stats.correctCount}</div>
              <div className="summary-label"><FaCheckCircle /> Correct</div>
            </div>
            <div className="summary-card wrong">
              <div className="summary-value">{stats.wrongCount}</div>
              <div className="summary-label"><FaTimesCircle /> Wrong</div>
            </div>
            <div className="summary-card accuracy">
              <div className="summary-value">{stats.percentage.toFixed(0)}%</div>
              <div className="summary-label"><FaChartLine /> Accuracy</div>
            </div>
            <div className="summary-card grade" style={{ borderColor: stats.gradeColor }}>
              <div className="summary-value" style={{ color: stats.gradeColor }}>
                {stats.gradeIcon} {stats.grade}
              </div>
              <div className="summary-label">Grade</div>
            </div>
          </div>
          <div className="feedback-message">{stats.gradeIcon} {stats.feedback}</div>
          {stats.recommendation && (
            <div className="recommendation-box"><strong>💡 Recommendation:</strong> {stats.recommendation}</div>
          )}
        </div>

        {/* Exam Details */}
        <div className="exam-details-card">
          <h3 className="section-title"><FaClipboardList /> Exam Details</h3>
          <div className="details-grid">
            <div className="detail-item"><span className="detail-icon">📋</span><span className="detail-label">Title:</span><span className="detail-value">{exam?.title}</span></div>
            <div className="detail-item"><span className="detail-icon">📖</span><span className="detail-label">Subject:</span><span className="detail-value">{exam?.subject}</span></div>
            <div className="detail-item"><span className="detail-icon">⏱️</span><span className="detail-label">Duration:</span><span className="detail-value">{exam?.duration} minutes</span></div>
            <div className="detail-item"><span className="detail-icon">❓</span><span className="detail-label">Total Questions:</span><span className="detail-value">{questions.length}</span></div>
            <div className="detail-item"><span className="detail-icon">📅</span><span className="detail-label">Date Taken:</span><span className="detail-value">{examAttempt?.submittedAt ? new Date(examAttempt.submittedAt).toLocaleString() : new Date().toLocaleString()}</span></div>
          </div>
        </div>

        {/* Question Review */}
        <div className="questions-review">
          <div className="review-header-section no-print">
            <h3 className="section-title"><FaQuestionCircle /> Question Review</h3>
            <div className="filter-buttons">
              <button className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`} onClick={() => setActiveFilter('all')}>
                All ({questions.length})
              </button>
              <button className={`filter-btn correct ${activeFilter === 'correct' ? 'active' : ''}`} onClick={() => setActiveFilter('correct')}>
                <FaCheckCircle /> Correct ({stats.correctCount})
              </button>
              <button className={`filter-btn incorrect ${activeFilter === 'incorrect' ? 'active' : ''}`} onClick={() => setActiveFilter('incorrect')}>
                <FaTimesCircle /> Incorrect ({stats.wrongCount})
              </button>
            </div>
          </div>

          {filteredQuestions.map((question, index) => {
            const isExpanded = expandedQuestions[question.id];
            return (
              <div key={question.id} className={`review-card ${question.isCorrect ? 'correct' : 'incorrect'}`}>
                <div className="review-header" onClick={() => toggleQuestionExpand(question.id)}>
                  <div className="review-header-left">
                    <span className="question-number">Question {index + 1}</span>
                    <span className={`result-badge ${question.isCorrect ? 'correct' : 'incorrect'}`}>
                      {question.isCorrect ? <FaCheckCircle /> : <FaTimesCircle />}
                      {question.isCorrect ? ' Correct' : ' Incorrect'}
                    </span>
                    <span className="question-marks">{question.marks} mark{question.marks > 1 ? 's' : ''}</span>
                  </div>
                  <div className="review-header-right no-print">
                    {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="review-body">
                    <p className="question-text">{question.questionText}</p>

                    {question.questionType === 'multipleChoice' && question.options && (
                      <div className="options-section">
                        {(() => {
                          let options = question.options;
                          if (typeof options === 'string') {
                            try { options = JSON.parse(options); } catch(e) { options = []; }
                          }
                          return options.map((opt, idx) => {
                            const isUserSelected = question.userAnswer === opt;
                            const isCorrectAnswer = question.correctAnswer === opt;
                            return (
                              <div key={idx} className={`option-item ${isUserSelected ? 'user-selected' : ''} ${isCorrectAnswer ? 'correct-option' : ''}`}>
                                <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                                <span className="option-text">{opt}</span>
                                {isUserSelected && (
                                  <span className="user-indicator">
                                    {question.isCorrect ? <FaCheckCircle /> : <FaTimesCircle />} Your Answer
                                  </span>
                                )}
                                {isCorrectAnswer && !isUserSelected && (
                                  <span className="correct-indicator"><FaCheckCircle /> Correct Answer</span>
                                )}
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}

                    <div className="answer-section">
                      <div className={`your-answer ${question.isCorrect ? 'correct' : 'wrong'}`}>
                        <strong>Your Answer:</strong> {question.userAnswer || 'Not answered'}
                      </div>
                      <div className="correct-answer-section">
                        <strong>Correct Answer:</strong> {question.correctAnswer}
                      </div>
                    </div>

                    <div className="explanation-section">
                      <div className="explanation-header">
                        <FaInfoCircle style={{ color: '#27ae60', marginRight: '8px' }} />
                        <strong>Explanation:</strong>
                      </div>
                      <p className="explanation-text">{question.explanation}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions - Not printed */}
      <div className="result-actions-bottom no-print">
        <button className="btn-retake" onClick={() => navigate(`/dashboard/student/exam/${id}`)}>
          <FaRedo /> Retake Exam
        </button>
        <button className="btn-dashboard" onClick={() => navigate('/dashboard/student')}>
          <FaHome /> Back to Dashboard
        </button>
      </div>

      <style>{`
        .exam-result-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
          min-height: 100vh;
        }
        
        .no-print { display: flex; }
        @media print { 
          .no-print { display: none !important; } 
          .exam-result-page { padding: 0; background: white; }
          .review-header { cursor: default; }
          .result-content { margin: 0; padding: 0; }
        }
        
        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 15px;
          background: white;
          padding: 15px 25px;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .btn-back {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 500;
          background: #6c757d;
          color: white;
        }
        
        .page-title {
          font-size: 24px;
          color: #2c3e50;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0;
        }
        
        .result-actions { display: flex; gap: 10px; }
        .action-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        .action-btn.print { background: #6c757d; color: white; }
        .action-btn.pdf { background: #e74c3c; color: white; }
        .action-btn:hover { transform: translateY(-2px); opacity: 0.9; }
        
        .score-card {
          background: white;
          border-radius: 24px;
          padding: 40px;
          text-align: center;
          margin-bottom: 30px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          border-bottom: 6px solid;
        }
        .score-card.passed { border-bottom-color: #27ae60; }
        .score-card.failed { border-bottom-color: #e74c3c; }
        .score-icon { font-size: 80px; margin-bottom: 15px; }
        .score-card.passed .score-icon { color: #27ae60; }
        .score-card.failed .score-icon { color: #e74c3c; }
        .score-title { margin: 0 0 15px 0; color: #2c3e50; font-size: 28px; }
        .score-number { font-size: 64px; font-weight: bold; }
        .score-total { color: #999; font-size: 32px; }
        .score-percentage { font-size: 24px; color: #666; margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .passing-info { margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 12px; font-size: 14px; display: inline-flex; align-items: center; gap: 10px; }
        .passing-status { font-weight: bold; margin-left: 10px; }
        .passing-status.passed { color: #27ae60; }
        .passing-status.failed { color: #e74c3c; }
        
        .performance-summary {
          background: white;
          border-radius: 20px;
          padding: 25px;
          margin-bottom: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .section-title { font-size: 18px; font-weight: 600; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; color: #2c3e50; }
        .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
        .summary-card { text-align: center; padding: 20px; background: #f8f9fa; border-radius: 16px; }
        .summary-card.correct .summary-value { color: #27ae60; }
        .summary-card.wrong .summary-value { color: #e74c3c; }
        .summary-card.accuracy .summary-value { color: #3498db; }
        .summary-card.grade { border-top: 3px solid; }
        .summary-value { font-size: 32px; font-weight: bold; }
        .summary-label { font-size: 12px; color: #666; margin-top: 8px; display: flex; align-items: center; justify-content: center; gap: 5px; }
        .feedback-message { padding: 15px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; color: white; margin-bottom: 15px; }
        .recommendation-box { padding: 15px; background: #fff8e8; border-radius: 12px; border-left: 4px solid #f39c12; }
        
        .exam-details-card {
          background: white;
          border-radius: 20px;
          padding: 25px;
          margin-bottom: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .details-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; }
        .detail-item { display: flex; align-items: center; gap: 10px; padding: 12px; background: #f8f9fa; border-radius: 10px; }
        .detail-label { font-weight: 600; color: #666; font-size: 13px; }
        .detail-value { color: #2c3e50; font-weight: 500; margin-left: auto; }
        
        .questions-review {
          background: white;
          border-radius: 20px;
          padding: 25px;
          margin-bottom: 30px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .review-header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 15px;
        }
        .filter-buttons { display: flex; gap: 10px; }
        .filter-btn {
          padding: 8px 16px;
          border: 2px solid #e0e0e0;
          background: white;
          border-radius: 30px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        .filter-btn.active { background: #27ae60; border-color: #27ae60; color: white; }
        .filter-btn.correct.active { background: #27ae60; }
        .filter-btn.incorrect.active { background: #e74c3c; }
        
        .review-card {
          border: 1px solid #e0e0e0;
          border-radius: 16px;
          margin-bottom: 15px;
          overflow: hidden;
        }
        .review-card.correct { border-left: 4px solid #27ae60; }
        .review-card.incorrect { border-left: 4px solid #e74c3c; }
        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 20px;
          background: #fafafa;
          cursor: pointer;
        }
        .review-header:hover { background: #f0f0f0; }
        .review-header-left { display: flex; align-items: center; gap: 15px; flex-wrap: wrap; }
        .result-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
        .result-badge.correct { background: #d4edda; color: #155724; }
        .result-badge.incorrect { background: #f8d7da; color: #721c24; }
        .review-body { padding: 20px; border-top: 1px solid #eee; }
        .question-text { font-size: 16px; margin-bottom: 15px; line-height: 1.5; }
        
        .options-section { margin-top: 15px; }
        .option-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          margin: 5px 0;
          border-radius: 8px;
          background: #f8f9fa;
        }
        .option-item.user-selected { background: #e8f8f5; }
        .option-item.correct-option { background: #d4edda; }
        .option-letter { font-weight: bold; min-width: 30px; }
        .option-text { flex: 1; }
        .user-indicator, .correct-indicator { font-size: 11px; margin-left: auto; }
        
        .answer-section { margin-bottom: 15px; }
        .your-answer.correct { color: #27ae60; }
        .your-answer.wrong { color: #e74c3c; }
        .correct-answer-section { margin-top: 8px; }
        
        .explanation-section {
          padding: 15px;
          background: #e8f4fd;
          border-radius: 12px;
          border-left: 4px solid #27ae60;
        }
        .explanation-header { display: flex; align-items: center; margin-bottom: 8px; }
        
        .result-actions-bottom {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-top: 20px;
        }
        .btn-retake, .btn-dashboard {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 28px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
        }
        .btn-retake { background: #27ae60; color: white; }
        .btn-dashboard { background: #6c757d; color: white; }
        .btn-retake:hover, .btn-dashboard:hover { transform: translateY(-2px); opacity: 0.9; }
        
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .exam-result-page { padding: 15px; }
          .result-header { flex-direction: column; text-align: center; }
          .summary-grid { grid-template-columns: repeat(2, 1fr); }
          .filter-buttons { justify-content: center; width: 100%; }
          .result-actions-bottom { flex-direction: column; align-items: center; }
          .btn-retake, .btn-dashboard { width: 100%; justify-content: center; }
          .review-header-left { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </div>
  );
};

export default ExamResultPage;