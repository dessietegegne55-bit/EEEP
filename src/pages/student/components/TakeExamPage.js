// eeep-frontend/src/pages/student/components/TakeExamPage.js
// COMPLETE FIXED - Preview mode fully working

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    FaClock, FaArrowLeft, FaArrowRight, FaFlagCheckered, FaSpinner,
    FaSave, FaCheckCircle, FaEye, FaExclamationTriangle, FaHourglassHalf
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const TakeExamPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [attemptId, setAttemptId] = useState(null);
    const [autoSubmitTriggered, setAutoSubmitTriggered] = useState(false);
    const timerRef = useRef(null);
    const autoSubmitRef = useRef(false);

    const queryParams = new URLSearchParams(location.search);
    const isPreview = queryParams.get('preview') === 'true';

    const formatTime = (seconds) => {
        if (!seconds && seconds !== 0) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const autoSubmitExam = async () => {
        if (autoSubmitRef.current || isPreview) return;
        autoSubmitRef.current = true;
        setAutoSubmitTriggered(true);
        toast.warning('⏰ Time is up! Auto-submitting your exam...');
        await handleSubmit(true);
    };

    useEffect(() => {
        if (isPreview) return;
        if (!timeLeft || timeLeft <= 0 || submitting || autoSubmitTriggered) {
            if (timeLeft === 0 && !autoSubmitTriggered && !isPreview) autoSubmitExam();
            return;
        }
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    if (!autoSubmitTriggered && !isPreview) autoSubmitExam();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [timeLeft, submitting, isPreview, autoSubmitTriggered]);

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (!isPreview && Object.keys(answers).length > 0 && !submitting && !autoSubmitTriggered) {
                e.preventDefault();
                e.returnValue = 'You have unsaved progress. Are you sure you want to leave?';
                return e.returnValue;
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [answers, isPreview, submitting, autoSubmitTriggered]);

    useEffect(() => {
        if (isPreview) return;
        if (Object.keys(answers).length > 0 && exam) {
            const saveInterval = setInterval(() => {
                localStorage.setItem(`exam_${id}_answers`, JSON.stringify(answers));
                localStorage.setItem(`exam_${id}_time`, timeLeft);
            }, 30000);
            return () => clearInterval(saveInterval);
        }
    }, [answers, id, isPreview, exam, timeLeft]);

    useEffect(() => {
        if (!isPreview) {
            const savedAnswers = localStorage.getItem(`exam_${id}_answers`);
            const savedTime = localStorage.getItem(`exam_${id}_time`);
            if (savedAnswers) {
                try { setAnswers(JSON.parse(savedAnswers)); toast.info('📀 Loaded saved progress'); } catch (e) { }
            }
            if (savedTime && !timeLeft) setTimeLeft(parseInt(savedTime));
        }
    }, [id, isPreview]);

    const fetchExam = async () => {
        try {
            const token = localStorage.getItem('token');
            if (isPreview) {
                const response = await fetch(`${API_URL}/exams/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await response.json();
                if (data.success) {
                    setExam(data.data);
                    setQuestions(data.data.questions || []);

                    // Debug: Log questions with images
                    const questionsWithImages = (data.data.questions || []).filter(q => q.imageUrl);
                    console.log('📸 [PREVIEW] Questions with images:', questionsWithImages.length);
                    if (questionsWithImages.length > 0) {
                        console.log('Image URLs:', questionsWithImages.map(q => ({ id: q.id, url: q.imageUrl })));
                    }

                    setTimeLeft(data.data.duration * 60);
                } else {
                    toast.error(data.error?.message || 'Failed to load exam preview');
                }
                setLoading(false);
                return;
            }

            await fetch(`${API_URL}/exams/${id}/start`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });

            const response = await fetch(`${API_URL}/exams/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setExam(data.data);
                setQuestions(data.data.questions || []);

                // Debug: Log questions with images
                const questionsWithImages = (data.data.questions || []).filter(q => q.imageUrl);
                console.log('📸 [EXAM] Questions with images:', questionsWithImages.length);
                if (questionsWithImages.length > 0) {
                    console.log('Image URLs:', questionsWithImages.map(q => ({ id: q.id, url: q.imageUrl })));
                }

                if (!timeLeft) setTimeLeft(data.data.duration * 60);
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Failed to load exam');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExam();
    }, [id, isPreview]);

    const handleAnswer = (questionId, answer) => {
        if (isPreview || submitting || autoSubmitTriggered) return;
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    };

    const saveProgress = () => {
        if (isPreview || submitting || autoSubmitTriggered) return;
        localStorage.setItem(`exam_${id}_answers`, JSON.stringify(answers));
        localStorage.setItem(`exam_${id}_time`, timeLeft);
        toast.success('Progress saved!');
    };

    const handleSubmit = async (isAutoSubmit = false) => {
        if (submitting || isPreview) return;
        const answeredCount = Object.keys(answers).length;
        if (!isAutoSubmit && answeredCount < questions.length) {
            if (!window.confirm(`You've answered ${answeredCount}/${questions.length} questions. Submit anyway?`)) return;
        }
        setSubmitting(true);
        localStorage.removeItem(`exam_${id}_answers`);
        localStorage.removeItem(`exam_${id}_time`);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/exams/${id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ answers })
            });
            const data = await response.json();
            if (data.success) {
                toast.success(`✅ Exam submitted! Score: ${data.data.score}/${data.data.totalMarks}`);
                navigate(`/dashboard/student/exam/result/${id}`, {
                    state: {
                        score: data.data.score,
                        totalMarks: data.data.totalMarks,
                        passingMarks: data.data.passingMarks,
                        isPassed: data.data.isPassed,
                        percentage: data.data.percentage
                    }
                });
            } else {
                toast.error(data.error?.message || 'Submission failed');
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Failed to submit exam');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="green-spinner">
                    <div className="spinner-circle"></div>
                    <div className="spinner-circle"></div>
                    <div className="spinner-circle"></div>
                    <div className="spinner-circle"></div>
                </div>
                <p>{isPreview ? 'Loading exam preview...' : 'Loading exam...'}</p>
                <style>{`
                    .loading-container { text-align: center; padding: 60px; }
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

    if (!exam) {
        return (
            <div className="error-container">
                <FaExclamationTriangle size={48} color="#e74c3c" />
                <p>Exam not found</p>
                <button onClick={() => navigate(isPreview ? '/dashboard/teacher' : '/dashboard/student')}>Back to Dashboard</button>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = questions.length > 0 ? (Object.keys(answers).length / questions.length) * 100 : 0;
    const isTimeLow = timeLeft < 60 && !isPreview;
    const timePercentage = timeLeft ? (timeLeft / (exam.duration * 60)) * 100 : 0;

    return (
        <div className="take-exam-page">
            <div className="exam-header">
                <div className="exam-header-left">
                    <button className="exit-btn" onClick={() => {
                        if (isPreview) navigate('/dashboard/teacher', { replace: true });
                        else if (window.confirm('Exit exam? Your progress will be saved.')) {
                            saveProgress();
                            navigate('/dashboard/student');
                        }
                    }}>
                        <FaArrowLeft /> Exit
                    </button>
                    <div className="exam-info">
                        <h2>{exam.title}</h2>
                        <p>{exam.subject} • {exam.type.toUpperCase()} • {questions.length} Questions</p>
                    </div>
                </div>
                {!isPreview && (
                    <div className={`timer ${isTimeLow ? 'warning' : ''} ${timeLeft === 0 ? 'expired' : ''}`}>
                        <FaClock />
                        <span className="timer-value">{formatTime(timeLeft)}</span>
                        {isTimeLow && timeLeft > 0 && <FaHourglassHalf className="warning-icon" />}
                        {timeLeft === 0 && <span className="expired-text">Time's Up!</span>}
                    </div>
                )}
            </div>

            {!isPreview && (
                <div className="progress-section">
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                        <div className="time-progress" style={{ width: `${timePercentage}%`, background: '#e74c3c', opacity: 0.3 }}></div>
                    </div>
                    <div className="progress-stats">
                        <span>Answered: {Object.keys(answers).length}/{questions.length}</span>
                        <span>Progress: {Math.round(progress)}%</span>
                        <span>Time Left: {formatTime(timeLeft)}</span>
                    </div>
                </div>
            )}

            {isPreview && (
                <div className="preview-badge">
                    <FaEye /> PREVIEW MODE - You can view the exam but answers will NOT be saved
                </div>
            )}

            {!isPreview && timeLeft < 30 && timeLeft > 0 && (
                <div className="auto-submit-warning">
                    <FaExclamationTriangle /> Time is running out! Exam will auto-submit when time reaches 0.
                </div>
            )}

            {currentQuestion && (
                <div className="question-card">
                    <div className="question-header">
                        <div className="question-number">Question {currentIndex + 1} of {questions.length}</div>
                        <div className="question-marks">{currentQuestion.marks} mark{currentQuestion.marks > 1 ? 's' : ''}</div>
                    </div>
                    <div className="question-text">{currentQuestion.questionText}</div>

                    {/* Display Question Image if exists */}
                    {currentQuestion.imageUrl && (
                        <div className="question-image-container">
                            <img
                                src={currentQuestion.imageUrl.startsWith('http') ? currentQuestion.imageUrl : `${API_URL.replace('/api', '')}/${currentQuestion.imageUrl}`}
                                alt="Question diagram"
                                className="question-image"
                                onError={(e) => {
                                    console.error('❌ Failed to load image:', currentQuestion.imageUrl);
                                    e.target.style.display = 'none';
                                }}
                                onLoad={() => {
                                    console.log('✅ Image loaded successfully:', currentQuestion.imageUrl);
                                }}
                            />
                        </div>
                    )}
                    {!currentQuestion.imageUrl && console.log('ℹ️ Question', currentIndex + 1, 'has no image')}

                    {currentQuestion.questionType === 'multipleChoice' && (
                        <div className="options-list">
                            {(() => {
                                let options = currentQuestion.options;
                                if (typeof options === 'string') {
                                    try { options = JSON.parse(options); } catch (e) { options = []; }
                                }
                                return options.map((opt, idx) => (
                                    <label key={idx} className={`option ${answers[currentQuestion.id] === opt ? 'selected' : ''}`}>
                                        <input type="radio" name={`q${currentQuestion.id}`} value={opt}
                                            checked={answers[currentQuestion.id] === opt}
                                            onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                            disabled={isPreview || submitting || autoSubmitTriggered} />
                                        <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                                        <span className="option-text">{opt}</span>
                                        {answers[currentQuestion.id] === opt && <FaCheckCircle className="check-icon" />}
                                    </label>
                                ));
                            })()}
                        </div>
                    )}

                    {currentQuestion.questionType === 'trueFalse' && (
                        <div className="options-list true-false">
                            {['True', 'False'].map((opt, idx) => (
                                <label key={idx} className={`option tf-option ${answers[currentQuestion.id] === opt ? 'selected' : ''}`}>
                                    <input type="radio" name={`q${currentQuestion.id}`} value={opt}
                                        checked={answers[currentQuestion.id] === opt}
                                        onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                        disabled={isPreview || submitting || autoSubmitTriggered} />
                                    <span className="tf-icon">{opt === 'True' ? '✓' : '✗'}</span>
                                    <span className="option-text">{opt}</span>
                                </label>
                            ))}
                        </div>
                    )}

                    {currentQuestion.questionType === 'fillBlank' && (
                        <div className="fill-blank">
                            <input type="text" value={answers[currentQuestion.id] || ''}
                                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                placeholder="Type your answer here..." disabled={isPreview || submitting || autoSubmitTriggered}
                                className="blank-input" />
                        </div>
                    )}

                    {currentQuestion.questionType === 'workOut' && (
                        <div className="work-out">
                            <textarea rows={5} value={answers[currentQuestion.id] || ''}
                                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                placeholder="Write your answer here..." disabled={isPreview || submitting || autoSubmitTriggered}
                                className="workout-textarea" />
                        </div>
                    )}

                    <div className="question-nav">
                        <button className="nav-btn prev" onClick={() => setCurrentIndex(i => i - 1)} disabled={currentIndex === 0}>
                            <FaArrowLeft /> Previous
                        </button>
                        <div className="nav-center"><span className="question-indicator">{currentIndex + 1} / {questions.length}</span></div>
                        {currentIndex === questions.length - 1 ? (
                            !isPreview && (
                                <button className="nav-btn submit" onClick={() => handleSubmit(false)} disabled={submitting || autoSubmitTriggered}>
                                    {submitting ? <FaSpinner className="spinning" /> : <FaFlagCheckered />}
                                    {submitting ? ' Submitting...' : ' Submit Exam'}
                                </button>
                            )
                        ) : (
                            <button className="nav-btn next" onClick={() => setCurrentIndex(i => i + 1)}>Next <FaArrowRight /></button>
                        )}
                    </div>
                </div>
            )}

            {!isPreview && (
                <div className="question-palette">
                    <div className="palette-header">
                        <span>Question Navigator</span>
                        <button className="save-progress-btn" onClick={saveProgress} disabled={submitting}><FaSave /> Save Progress</button>
                    </div>
                    <div className="palette-grid">
                        {questions.map((q, idx) => (
                            <button key={q.id} className={`palette-btn ${answers[q.id] ? 'answered' : 'unanswered'} ${currentIndex === idx ? 'current' : ''}`}
                                onClick={() => setCurrentIndex(idx)}>{idx + 1}</button>
                        ))}
                    </div>
                    <div className="palette-legend">
                        <span><span className="legend-color answered"></span> Answered</span>
                        <span><span className="legend-color unanswered"></span> Unanswered</span>
                        <span><span className="legend-color current"></span> Current</span>
                    </div>
                </div>
            )}

            <style>{`
                .take-exam-page { max-width: 900px; margin: 0 auto; padding: 20px; min-height: 100vh; background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%); }
                .exam-header { display: flex; justify-content: space-between; align-items: center; background: white; padding: 15px 25px; border-radius: 16px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); flex-wrap: wrap; gap: 15px; }
                .exam-header-left { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
                .exit-btn { display: flex; align-items: center; gap: 8px; background: #6c757d; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; transition: all 0.3s; }
                .exit-btn:hover { background: #5a6268; transform: translateY(-2px); }
                .exam-info h2 { margin: 0; font-size: 1.2rem; color: #2c3e50; }
                .exam-info p { margin: 4px 0 0; font-size: 12px; color: #7f8c8d; }
                .timer { display: flex; align-items: center; gap: 10px; background: #f0fdf4; padding: 8px 20px; border-radius: 40px; font-weight: bold; color: #27ae60; }
                .timer.warning { background: #fef3c7; color: #f59e0b; animation: pulse 1s infinite; }
                .timer.expired { background: #fee2e2; color: #e74c3c; }
                .timer-value { font-size: 24px; font-family: monospace; }
                @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
                .progress-section { background: white; border-radius: 12px; padding: 15px; margin-bottom: 20px; }
                .progress-bar { background: #e0e0e0; border-radius: 10px; height: 8px; overflow: hidden; position: relative; }
                .progress-fill { height: 100%; background: #27ae60; transition: width 0.3s; position: relative; z-index: 2; }
                .time-progress { position: absolute; top: 0; left: 0; height: 100%; transition: width 0.3s; z-index: 1; }
                .progress-stats { display: flex; justify-content: space-between; margin-top: 10px; font-size: 12px; color: #64748b; }
                .preview-badge { background: #fef3c7; color: #d97706; padding: 12px; border-radius: 10px; text-align: center; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: bold; }
                .auto-submit-warning { background: #fee2e2; color: #e74c3c; padding: 10px 15px; border-radius: 10px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; font-size: 13px; animation: pulse 1s infinite; }
                .question-card { background: white; border-radius: 20px; padding: 25px; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
                .question-header { display: flex; justify-content: space-between; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #e2e8f0; }
                .question-number { font-weight: 600; color: #27ae60; }
                .question-marks { font-size: 13px; color: #64748b; }
                .question-text { font-size: 18px; line-height: 1.5; margin-bottom: 25px; color: #1e293b; }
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
                .options-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 30px; }
                .option { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border: 2px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s; background: white; }
                .option:hover { border-color: #27ae60; background: #f0fdf4; }
                .option.selected { border-color: #27ae60; background: #e8f8f5; }
                .option-letter { font-weight: bold; min-width: 28px; color: #64748b; }
                .option.selected .option-letter { color: #27ae60; }
                .option-text { flex: 1; }
                .check-icon { color: #27ae60; }
                .blank-input, .workout-textarea { width: 100%; padding: 14px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 16px; margin-bottom: 30px; font-family: inherit; }
                .blank-input:focus, .workout-textarea:focus { outline: none; border-color: #27ae60; }
                .question-nav { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
                .nav-btn { display: flex; align-items: center; gap: 8px; padding: 10px 20px; border: none; border-radius: 10px; cursor: pointer; font-weight: 500; transition: all 0.2s; }
                .nav-btn.prev { background: #e2e8f0; color: #475569; }
                .nav-btn.next { background: #27ae60; color: white; }
                .nav-btn.submit { background: #e74c3c; color: white; }
                .nav-btn:hover { transform: translateY(-2px); }
                .nav-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
                .question-indicator { font-size: 13px; color: #64748b; }
                .question-palette { background: white; border-radius: 16px; padding: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
                .palette-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; font-weight: 600; color: #2c3e50; }
                .save-progress-btn { background: #3498db; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 6px; }
                .palette-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; margin-bottom: 15px; }
                .palette-btn { aspect-ratio: 1; border: 2px solid #e2e8f0; background: white; border-radius: 10px; cursor: pointer; font-weight: 500; transition: all 0.2s; }
                .palette-btn.answered { background: #27ae60; color: white; border-color: #27ae60; }
                .palette-btn.unanswered { background: white; color: #475569; }
                .palette-btn.current { border-color: #f59e0b; background: #fef3c7; color: #d97706; transform: scale(1.05); }
                .palette-legend { display: flex; gap: 15px; font-size: 11px; color: #64748b; justify-content: center; }
                .legend-color { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 5px; }
                .legend-color.answered { background: #27ae60; }
                .legend-color.unanswered { background: white; border: 1px solid #cbd5e1; }
                .legend-color.current { background: #f59e0b; }
                .spinning { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .error-container { text-align: center; padding: 60px; }
                @media (max-width: 768px) {
                    .take-exam-page { padding: 15px; }
                    .exam-header { flex-direction: column; text-align: center; }
                    .exam-header-left { flex-direction: column; }
                    .question-text { font-size: 16px; }
                    .option { padding: 10px 14px; }
                    .palette-grid { grid-template-columns: repeat(6, 1fr); }
                }
            `}</style>
        </div>
    );
};

export default TakeExamPage;