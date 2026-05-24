// eeep-frontend/src/pages/teacher/components/TeacherStatsTab.js
// COMPLETE FIXED - Fully responsive for Mobile + PC
// Shows pass/fail, materials, exams, student performance
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import {
    FaChartLine, FaBook, FaFileAlt, FaUsers, FaCheckCircle, FaTimesCircle,
    FaSpinner, FaDownload, FaEye, FaGraduationCap, FaCalendarAlt,
    FaTrophy, FaAward, FaExclamationTriangle, FaUserGraduate, FaPercentage,
    FaFilter, FaChevronDown, FaChevronUp, FaSearch, FaTimes, FaSort,
    FaSortUp, FaSortDown
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const TeacherStatsTab = ({ teacherSubject, teacherDepartment, primaryColor = '#27ae60' }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showStudentModal, setShowStudentModal] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [sortField, setSortField] = useState('name');
    const [sortDirection, setSortDirection] = useState('asc');
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [gradeFilter, setGradeFilter] = useState('all');

    // Handle window resize for mobile detection
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/teacher/stats`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setStats(data.data);
            } else {
                toast.error(data.error?.message || 'Failed to load statistics');
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
            toast.error('Failed to load statistics');
        } finally {
            setLoading(false);
        }
    };

    const viewStudentDetails = async (studentId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/teacher/student/${studentId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setSelectedStudent(data.data);
                setShowStudentModal(true);
            } else {
                toast.error(data.error?.message);
            }
        } catch (error) {
            toast.error('Failed to load student details');
        }
    };

    const exportReport = () => {
        if (!stats) return;

        const reportData = {
            teacher: stats.teacher,
            generatedAt: new Date().toISOString(),
            exams: stats.exams,
            materials: stats.materials,
            students: stats.students,
            performance: stats.performance,
            gradeBreakdown: stats.gradeBreakdown,
            studentDetails: stats.studentDetails,
            recentAttempts: stats.recentAttempts
        };

        const dataStr = JSON.stringify(reportData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', `teacher_report_${stats.teacher?.subject || teacherSubject}_${new Date().toISOString().split('T')[0]}.json`);
        linkElement.click();
        toast.success('Report downloaded!');
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const getSortIcon = (field) => {
        if (sortField !== field) return <FaSort className="sort-icon" />;
        return sortDirection === 'asc' ? <FaSortUp className="sort-icon active" /> : <FaSortDown className="sort-icon active" />;
    };

    const getFilteredAndSortedStudents = () => {
        if (!stats?.studentDetails) return [];

        let filtered = [...stats.studentDetails];

        // Apply search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(student =>
                (student.firstName?.toLowerCase() || '').includes(term) ||
                (student.lastName?.toLowerCase() || '').includes(term) ||
                (student.idNumber?.toLowerCase() || '').includes(term)
            );
        }

        // Apply grade filter
        if (gradeFilter !== 'all') {
            filtered = filtered.filter(student => student.gradeLevel === parseInt(gradeFilter));
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aVal, bVal;
            switch (sortField) {
                case 'name':
                    aVal = `${a.firstName} ${a.lastName}`;
                    bVal = `${b.firstName} ${b.lastName}`;
                    break;
                case 'idNumber':
                    aVal = a.idNumber || '';
                    bVal = b.idNumber || '';
                    break;
                case 'gradeLevel':
                    aVal = a.gradeLevel || 0;
                    bVal = b.gradeLevel || 0;
                    break;
                case 'totalExamsTaken':
                    aVal = a.totalExamsTaken || 0;
                    bVal = b.totalExamsTaken || 0;
                    break;
                case 'averagePercentage':
                    aVal = a.averagePercentage || 0;
                    bVal = b.averagePercentage || 0;
                    break;
                default:
                    aVal = `${a.firstName} ${a.lastName}`;
                    bVal = `${b.firstName} ${b.lastName}`;
            }

            if (sortDirection === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        return filtered;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading statistics...</p>
                <style>{`
                    .loading-container { text-align: center; padding: 60px; }
                    .loading-spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: ${primaryColor}; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                `}</style>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="empty-state">
                <FaExclamationTriangle className="empty-icon" />
                <h3>No Data Available</h3>
                <p>No statistics available yet. Students need to take exams first.</p>
                <button className="btn-refresh" onClick={fetchStats} style={{ background: primaryColor }}>
                    <FaSpinner className="spinner" /> Refresh
                </button>
            </div>
        );
    }

    const filteredStudents = getFilteredAndSortedStudents();
    const uniqueGrades = [...new Set(stats.studentDetails?.map(s => s.gradeLevel) || [])].sort();

    return (
        <div className="teacher-stats-tab">
            {/* Header */}
            <div className="stats-header">
                <div className="header-title">
                    <h2>📊 {teacherSubject} Teacher Statistics</h2>
                    <p className="header-subtitle">
                        Department: <strong>{teacherDepartment}</strong> |
                        Teacher: <strong>{stats.teacher?.name || stats.teacher?.firstName + ' ' + stats.teacher?.lastName}</strong>
                    </p>
                </div>
                <button className="export-btn" onClick={exportReport} style={{ background: primaryColor }}>
                    <FaDownload /> {!isMobile && 'Export Report'}
                </button>
            </div>

            {/* Summary Cards - Responsive Grid */}
            <div className="stats-cards">
                <div className="stat-card exams" style={{ borderTop: `3px solid #3498db` }}>
                    <div className="stat-icon exams"><FaFileAlt /></div>
                    <div className="stat-info">
                        <h3>{stats.exams?.total || 0}</h3>
                        <p>Total Exams</p>
                        <small>{stats.exams?.published || 0} Published | {stats.exams?.draft || 0} Draft</small>
                    </div>
                </div>

                <div className="stat-card materials" style={{ borderTop: `3px solid #27ae60` }}>
                    <div className="stat-icon materials"><FaBook /></div>
                    <div className="stat-info">
                        <h3>{stats.materials?.total || 0}</h3>
                        <p>Total Materials</p>
                        <small>{stats.materials?.published || 0} Published | {stats.materials?.draft || 0} Draft</small>
                    </div>
                </div>

                <div className="stat-card students" style={{ borderTop: `3px solid #f39c12` }}>
                    <div className="stat-icon students"><FaUsers /></div>
                    <div className="stat-info">
                        <h3>{stats.students?.total || 0}</h3>
                        <p>Students Who Took Exams</p>
                        <small>{stats.students?.withPass || 0} Passed | {stats.students?.withFail || 0} Failed</small>
                    </div>
                </div>

                <div className="stat-card performance" style={{ borderTop: `3px solid #9b59b6` }}>
                    <div className="stat-icon performance"><FaChartLine /></div>
                    <div className="stat-info">
                        <h3>{stats.performance?.overallPassRate || 0}%</h3>
                        <p>Overall Pass Rate</p>
                        <small>Avg Score: {stats.performance?.overallAverageScore || 0}%</small>
                    </div>
                </div>
            </div>

            {/* Exam Performance Summary */}
            <div className="performance-summary">
                <div className="summary-card total">
                    <div className="summary-title">📝 Exams Taken</div>
                    <div className="summary-value">{stats.performance?.totalExamsTaken || 0}</div>
                    <div className="summary-desc">Total exam attempts</div>
                </div>
                <div className="summary-card passed">
                    <div className="summary-title"><FaCheckCircle /> Passed</div>
                    <div className="summary-value">{stats.performance?.totalExamsPassed || 0}</div>
                    <div className="summary-desc">
                        {stats.performance?.totalExamsTaken > 0
                            ? ((stats.performance.totalExamsPassed / stats.performance.totalExamsTaken) * 100).toFixed(1)
                            : 0}% of attempts
                    </div>
                </div>
                <div className="summary-card failed">
                    <div className="summary-title"><FaTimesCircle /> Failed</div>
                    <div className="summary-value">{stats.performance?.totalExamsFailed || 0}</div>
                    <div className="summary-desc">
                        {stats.performance?.totalExamsTaken > 0
                            ? ((stats.performance.totalExamsFailed / stats.performance.totalExamsTaken) * 100).toFixed(1)
                            : 0}% of attempts
                    </div>
                </div>
                <div className="summary-card average">
                    <div className="summary-title">⭐ Average Score</div>
                    <div className="summary-value">{stats.performance?.overallAverageScore || 0}%</div>
                    <div className="summary-desc">Across all students</div>
                </div>
            </div>

            {/* Grade Level Breakdown */}
            {stats.gradeBreakdown && stats.gradeBreakdown.length > 0 && (
                <div className="grade-breakdown">
                    <h3>📊 Performance by Grade Level</h3>
                    <div className="grade-grid">
                        {stats.gradeBreakdown.map(grade => (
                            <div key={grade.gradeLevel} className="grade-card">
                                <div className="grade-title">
                                    <FaGraduationCap /> Grade {grade.gradeLevel}
                                </div>
                                <div className="grade-stats">
                                    <div><strong>{grade.studentCount}</strong> Students</div>
                                    <div><strong>{grade.totalAttempts}</strong> Attempts</div>
                                    <div><strong>{grade.passedAttempts || 0}</strong> Passed</div>
                                    <div className="grade-score">
                                        <span style={{ color: primaryColor }}>{grade.avgPercentage || 0}%</span> Average
                                    </div>
                                </div>
                                <div className="grade-progress">
                                    <div className="progress-bar" style={{ width: `${grade.avgPercentage || 0}%`, background: primaryColor }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Student Performance Table */}
            <div className="student-performance">
                <div className="table-header">
                    <h3>👨‍🎓 Student Performance Details</h3>
                    <div className="table-controls">
                        {isMobile && (
                            <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
                                <FaFilter /> Filters {showFilters ? <FaChevronUp /> : <FaChevronDown />}
                            </button>
                        )}
                    </div>
                </div>

                {/* Filters */}
                <div className={`filters-bar ${isMobile && !showFilters ? 'hidden' : ''}`}>
                    <div className="search-box">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button className="clear-search" onClick={() => setSearchTerm('')}>
                                <FaTimes />
                            </button>
                        )}
                    </div>
                    <div className="grade-filter">
                        <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
                            <option value="all">All Grades</option>
                            {uniqueGrades.map(grade => (
                                <option key={grade} value={grade}>Grade {grade}</option>
                            ))}
                        </select>
                    </div>
                    <button className="btn-refresh-small" onClick={fetchStats}>
                        <FaSpinner className="spinner-small" /> Refresh
                    </button>
                </div>

                <div className="table-container">
                    <table className="student-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('name')} className="sortable">
                                    Student Name {getSortIcon('name')}
                                </th>
                                {!isMobile && <th onClick={() => handleSort('idNumber')} className="sortable">
                                    ID Number {getSortIcon('idNumber')}
                                </th>}
                                <th onClick={() => handleSort('gradeLevel')} className="sortable">
                                    Grade {getSortIcon('gradeLevel')}
                                </th>
                                <th onClick={() => handleSort('totalExamsTaken')} className="sortable">
                                    Exams {getSortIcon('totalExamsTaken')}
                                </th>
                                {!isMobile && <th>Passed</th>}
                                {!isMobile && <th>Failed</th>}
                                <th onClick={() => handleSort('averagePercentage')} className="sortable">
                                    Avg Score {getSortIcon('averagePercentage')}
                                </th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={isMobile ? 7 : 9} className="no-results">
                                        No students found matching your criteria
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map(student => (
                                    <tr key={student.studentid}>
                                        <td className="student-name">
                                            {student.firstName} {student.lastName}
                                            {isMobile && <small className="mobile-id">{student.idNumber}</small>}
                                        </td>
                                        {!isMobile && <td className="student-id">{student.idNumber}</td>}
                                        <td>{student.gradeLevel}</td>
                                        <td className="text-center">{student.totalExamsTaken || 0}</td>
                                        {!isMobile && <td className="passed-text">{student.examsPassed || 0}</td>}
                                        {!isMobile && <td className="failed-text">{student.examsFailed || 0}</td>}
                                        <td>
                                            <span className="score-badge" style={{ background: (student.averagePercentage || 0) >= 50 ? '#27ae60' : '#e74c3c' }}>
                                                {student.averagePercentage || 0}%
                                            </span>
                                        </td>
                                        <td>
                                            {(student.examsPassed || 0) > 0 ? (
                                                <span className="status-badge passed">✓ Passing</span>
                                            ) : (student.totalExamsTaken || 0) > 0 ? (
                                                <span className="status-badge failed">✗ Failing</span>
                                            ) : (
                                                <span className="status-badge pending">No Attempts</span>
                                            )}
                                        </td>
                                        <td>
                                            <button className="view-btn" onClick={() => viewStudentDetails(student.studentid)}>
                                                <FaEye /> {!isMobile && 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Attempts */}
            {stats.recentAttempts && stats.recentAttempts.length > 0 && (
                <div className="recent-attempts">
                    <h3>🕐 Recent Exam Attempts</h3>
                    <div className="attempts-list">
                        {stats.recentAttempts.slice(0, isMobile ? 5 : 10).map(attempt => (
                            <div key={attempt.id} className={`attempt-item ${attempt.isPassed ? 'passed' : 'failed'}`}>
                                <div className="attempt-info">
                                    <strong>{attempt.studentName}</strong>
                                    <span className="attempt-exam">{attempt.examTitle}</span>
                                    <div className="attempt-date">
                                        <FaCalendarAlt /> {new Date(attempt.submittedAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="attempt-score">
                                    <span className="score">{attempt.score}/{attempt.totalMarks}</span>
                                    <span className="percentage">({attempt.percentage}%)</span>
                                    <span className={`result-badge ${attempt.isPassed ? 'passed' : 'failed'}`}>
                                        {attempt.isPassed ? '✓ Passed' : '✗ Failed'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Student Details Modal */}
            {showStudentModal && selectedStudent && (
                <div className="modal-overlay" onClick={() => setShowStudentModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Student Details: {selectedStudent.student?.name}</h3>
                            <button className="close-btn" onClick={() => setShowStudentModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="student-info">
                                <p><strong>ID Number:</strong> {selectedStudent.student?.idNumber}</p>
                                <p><strong>Email:</strong> {selectedStudent.student?.email}</p>
                                <p><strong>Department:</strong> {selectedStudent.student?.department}</p>
                                <p><strong>Grade Level:</strong> {selectedStudent.student?.gradeLevel}</p>
                                <p><strong>School:</strong> {selectedStudent.student?.schoolName || 'N/A'}</p>
                            </div>

                            <div className="student-summary">
                                <div className="summary-item">
                                    <span>Total Exams</span>
                                    <strong>{selectedStudent.summary?.totalExams}</strong>
                                </div>
                                <div className="summary-item passed">
                                    <span>Passed</span>
                                    <strong style={{ color: '#27ae60' }}>{selectedStudent.summary?.passedExams}</strong>
                                </div>
                                <div className="summary-item failed">
                                    <span>Failed</span>
                                    <strong style={{ color: '#e74c3c' }}>{selectedStudent.summary?.failedExams}</strong>
                                </div>
                                <div className="summary-item">
                                    <span>Avg Score</span>
                                    <strong>{selectedStudent.summary?.averageScore}%</strong>
                                </div>
                            </div>

                            <div className="exam-results">
                                <h4>Exam Results</h4>
                                <div className="exam-results-list">
                                    {selectedStudent.examResults?.map((exam, idx) => (
                                        <div key={idx} className={`exam-result-item ${exam.result === 'Passed' ? 'passed' : 'failed'}`}>
                                            <div className="exam-title">{exam.examTitle}</div>
                                            <div className="exam-score">
                                                <span className="score">{exam.score}/{exam.totalMarks}</span>
                                                <span className={`result ${exam.result === 'Passed' ? 'passed' : 'failed'}`}>
                                                    {exam.result}
                                                </span>
                                            </div>
                                            <div className="exam-date">
                                                {new Date(exam.submittedAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        .teacher-stats-tab { 
            padding: 24px; 
            max-width: 1400px; 
            margin: 0 auto;
            background: #f8fafc;
            min-height: 100vh;
        }
        
        /* Header */
        .stats-header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            margin-bottom: 28px; 
            flex-wrap: wrap; 
            gap: 16px; 
        }
        
        .header-title h2 { 
            margin: 0 0 6px 0; 
            color: #1e293b; 
            font-size: 24px; 
        }
        
        .header-subtitle { 
            margin: 0; 
            color: #64748b; 
            font-size: 13px; 
        }
        
        .export-btn { 
            padding: 10px 24px; 
            border: none; 
            border-radius: 12px; 
            color: white; 
            cursor: pointer; 
            display: flex; 
            align-items: center; 
            gap: 8px; 
            font-weight: 500;
            transition: all 0.2s;
        }
        
        .export-btn:hover { 
            opacity: 0.9; 
            transform: translateY(-2px);
        }
        
        /* Stats Cards */
        .stats-cards { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); 
            gap: 20px; 
            margin-bottom: 28px; 
        }
        
        .stat-card { 
            background: white; 
            border-radius: 20px; 
            padding: 20px; 
            display: flex; 
            align-items: center; 
            gap: 16px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            transition: all 0.2s;
        }
        
        .stat-card:hover { 
            transform: translateY(-3px); 
            box-shadow: 0 8px 24px rgba(0,0,0,0.1); 
        }
        
        .stat-icon { 
            width: 56px; 
            height: 56px; 
            border-radius: 16px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 26px; 
        }
        
        .stat-icon.exams { background: #e8f4fd; color: #3498db; }
        .stat-icon.materials { background: #e8f8f5; color: #27ae60; }
        .stat-icon.students { background: #fef9e7; color: #f39c12; }
        .stat-icon.performance { background: #f4ecf7; color: #9b59b6; }
        
        .stat-info h3 { 
            margin: 0; 
            font-size: 28px; 
            font-weight: 700;
            color: #1e293b;
        }
        
        .stat-info p { 
            margin: 4px 0 0; 
            color: #64748b; 
            font-size: 13px; 
        }
        
        .stat-info small { 
            color: #94a3b8; 
            font-size: 11px; 
        }
        
        /* Performance Summary */
        .performance-summary { 
            display: grid; 
            grid-template-columns: repeat(4, 1fr); 
            gap: 20px; 
            margin-bottom: 28px; 
        }
        
        .summary-card { 
            background: white; 
            border-radius: 20px; 
            padding: 20px; 
            text-align: center; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            transition: all 0.2s;
        }
        
        .summary-card:hover { transform: translateY(-2px); }
        
        .summary-title { 
            font-size: 13px; 
            color: #64748b; 
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        
        .summary-value { 
            font-size: 32px; 
            font-weight: 700; 
            color: #1e293b; 
        }
        
        .summary-desc { 
            font-size: 11px; 
            color: #94a3b8; 
            margin-top: 8px; 
        }
        
        .summary-card.passed .summary-value { color: #27ae60; }
        .summary-card.failed .summary-value { color: #e74c3c; }
        .summary-card.average .summary-value { color: ${primaryColor}; }
        
        /* Grade Breakdown */
        .grade-breakdown { 
            background: white; 
            border-radius: 20px; 
            padding: 24px; 
            margin-bottom: 28px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .grade-breakdown h3 { margin: 0 0 20px 0; font-size: 18px; }
        
        .grade-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 20px; 
        }
        
        .grade-card { 
            background: #f8fafc; 
            border-radius: 16px; 
            padding: 16px; 
            text-align: center; 
        }
        
        .grade-title { 
            font-weight: 600; 
            margin-bottom: 12px; 
            font-size: 14px;
        }
        
        .grade-stats { 
            font-size: 12px; 
            margin-bottom: 12px; 
        }
        
        .grade-stats div { margin: 6px 0; }
        .grade-score { font-weight: 600; margin-top: 8px; }
        
        .grade-progress { 
            height: 6px; 
            background: #e2e8f0; 
            border-radius: 3px; 
            overflow: hidden; 
        }
        
        .progress-bar { 
            height: 100%; 
            transition: width 0.3s; 
        }
        
        /* Student Table */
        .student-performance { 
            background: white; 
            border-radius: 20px; 
            padding: 24px; 
            margin-bottom: 28px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .table-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            flex-wrap: wrap;
            gap: 12px;
        }
        
        .student-performance h3 { margin: 0; font-size: 18px; }
        
        .table-controls {
            display: flex;
            gap: 12px;
        }
        
        .filter-toggle {
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            padding: 8px 16px;
            border-radius: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
        }
        
        .filters-bar {
            display: flex;
            gap: 16px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }
        
        .filters-bar.hidden {
            display: none;
        }
        
        .search-box {
            flex: 1;
            position: relative;
            min-width: 200px;
        }
        
        .search-box input {
            width: 100%;
            padding: 10px 35px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            font-size: 14px;
        }
        
        .search-icon {
            position: absolute;
            left: 12px;
            top: 12px;
            color: #94a3b8;
        }
        
        .clear-search {
            position: absolute;
            right: 12px;
            top: 10px;
            background: none;
            border: none;
            cursor: pointer;
            color: #94a3b8;
        }
        
        .grade-filter select {
            padding: 10px 16px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            background: white;
            cursor: pointer;
        }
        
        .btn-refresh-small {
            padding: 10px 16px;
            border: none;
            border-radius: 10px;
            color: white;
            cursor: pointer;
            background: ${primaryColor};
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .table-container {
            overflow-x: auto;
        }
        
        .student-table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .student-table th, 
        .student-table td {
            padding: 14px 12px;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .student-table th {
            background: #f8fafc;
            font-weight: 600;
            font-size: 13px;
            color: #475569;
            cursor: pointer;
            user-select: none;
        }
        
        .student-table th.sortable:hover {
            background: #f1f5f9;
        }
        
        .sort-icon {
            margin-left: 6px;
            font-size: 12px;
            color: #cbd5e1;
        }
        
        .sort-icon.active {
            color: ${primaryColor};
        }
        
        .student-name {
            font-weight: 500;
        }
        
        .mobile-id {
            display: block;
            font-size: 11px;
            color: #94a3b8;
            margin-top: 2px;
        }
        
        .text-center {
            text-align: center;
        }
        
        .passed-text {
            color: #27ae60;
            font-weight: 500;
        }
        
        .failed-text {
            color: #e74c3c;
            font-weight: 500;
        }
        
        .score-badge {
            padding: 4px 10px;
            border-radius: 20px;
            color: white;
            font-size: 12px;
            font-weight: 500;
            display: inline-block;
        }
        
        .status-badge {
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 500;
            display: inline-block;
        }
        
        .status-badge.passed { background: #d4edda; color: #155724; }
        .status-badge.failed { background: #f8d7da; color: #721c24; }
        .status-badge.pending { background: #fff3cd; color: #856404; }
        
        .view-btn {
            background: none;
            border: none;
            color: #3498db;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 12px;
        }
        
        .view-btn:hover {
            text-decoration: underline;
        }
        
        .no-results {
            text-align: center;
            padding: 40px;
            color: #94a3b8;
        }
        
        /* Recent Attempts */
        .recent-attempts {
            background: white;
            border-radius: 20px;
            padding: 24px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        
        .recent-attempts h3 {
            margin: 0 0 20px 0;
            font-size: 18px;
        }
        
        .attempts-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        
        .attempt-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px;
            border-radius: 12px;
            background: #f8fafc;
            flex-wrap: wrap;
            gap: 12px;
        }
        
        .attempt-item.passed { border-left: 3px solid #27ae60; }
        .attempt-item.failed { border-left: 3px solid #e74c3c; }
        
        .attempt-info {
            flex: 1;
        }
        
        .attempt-info strong {
            display: block;
            margin-bottom: 4px;
        }
        
        .attempt-exam {
            font-size: 13px;
            color: #64748b;
        }
        
        .attempt-date {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 6px;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        
        .attempt-score {
            text-align: right;
        }
        
        .score {
            font-weight: 700;
            font-size: 16px;
        }
        
        .percentage {
            font-size: 12px;
            color: #64748b;
            margin-left: 5px;
        }
        
        .result-badge {
            display: inline-block;
            margin-left: 10px;
            padding: 2px 8px;
            border-radius: 20px;
            font-size: 11px;
        }
        
        .result-badge.passed { background: #d4edda; color: #155724; }
        .result-badge.failed { background: #f8d7da; color: #721c24; }
        
        /* Modal */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            backdrop-filter: blur(4px);
        }
        
        .modal-content {
            background: white;
            border-radius: 24px;
            width: 90%;
            max-width: 700px;
            max-height: 90vh;
            overflow: auto;
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 24px;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .modal-header h3 {
            margin: 0;
            font-size: 18px;
        }
        
        .close-btn {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #94a3b8;
        }
        
        .modal-body {
            padding: 24px;
        }
        
        .student-info {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
            background: #f8fafc;
            padding: 16px;
            border-radius: 16px;
            margin-bottom: 20px;
        }
        
        .student-info p {
            margin: 0;
            font-size: 13px;
        }
        
        .student-summary {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin-bottom: 20px;
            text-align: center;
        }
        
        .summary-item span {
            display: block;
            font-size: 11px;
            color: #64748b;
        }
        
        .summary-item strong {
            font-size: 24px;
        }
        
        .exam-results h4 {
            margin: 0 0 16px 0;
            font-size: 16px;
        }
        
        .exam-results-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        
        .exam-result-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            border-radius: 12px;
            background: #f8fafc;
            flex-wrap: wrap;
            gap: 10px;
        }
        
        .exam-result-item.passed { border-left: 3px solid #27ae60; }
        .exam-result-item.failed { border-left: 3px solid #e74c3c; }
        
        .exam-title {
            font-weight: 500;
            font-size: 14px;
        }
        
        .exam-score {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .result.passed { color: #27ae60; font-weight: 500; }
        .result.failed { color: #e74c3c; font-weight: 500; }
        
        .exam-date {
            font-size: 11px;
            color: #94a3b8;
        }
        
        .empty-state {
            text-align: center;
            padding: 60px;
        }
        
        .empty-icon {
            font-size: 60px;
            color: #cbd5e1;
            margin-bottom: 16px;
        }
        
        .btn-refresh {
            padding: 10px 24px;
            border: none;
            border-radius: 10px;
            color: white;
            cursor: pointer;
            margin-top: 16px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        
        .spinner-small {
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        
        /* =========================================== */
        /* MOBILE RESPONSIVE (max-width: 768px) */
        /* =========================================== */
        @media (max-width: 768px) {
            .teacher-stats-tab { padding: 16px; }
            
            .stats-header { flex-direction: column; text-align: center; }
            .header-title h2 { font-size: 20px; }
            
            .stats-cards { grid-template-columns: 1fr; gap: 12px; }
            .stat-card { padding: 16px; }
            .stat-icon { width: 48px; height: 48px; font-size: 22px; }
            .stat-info h3 { font-size: 24px; }
            
            .performance-summary { grid-template-columns: repeat(2, 1fr); gap: 12px; }
            .summary-value { font-size: 24px; }
            
            .grade-grid { grid-template-columns: 1fr; }
            
            .filters-bar { flex-direction: column; }
            .search-box { width: 100%; }
            .grade-filter select { width: 100%; }
            .btn-refresh-small { width: 100%; justify-content: center; }
            
            .student-table th, 
            .student-table td { padding: 10px 8px; font-size: 12px; }
            
            .attempt-item { flex-direction: column; text-align: center; }
            .attempt-score { text-align: center; }
            
            .student-info { grid-template-columns: 1fr; }
            .student-summary { grid-template-columns: repeat(2, 1fr); }
            
            .exam-result-item { flex-direction: column; text-align: center; }
        }
        
        /* =========================================== */
        /* SMALL MOBILE (max-width: 480px) */
        /* =========================================== */
        @media (max-width: 480px) {
            .teacher-stats-tab { padding: 12px; }
            
            .stat-card { padding: 12px; gap: 12px; }
            .stat-icon { width: 40px; height: 40px; font-size: 18px; }
            .stat-info h3 { font-size: 20px; }
            
            .summary-value { font-size: 20px; }
            
            .student-table th, 
            .student-table td { padding: 8px 6px; font-size: 11px; }
            
            .score-badge, .status-badge { padding: 2px 6px; font-size: 10px; }
            
            .view-btn { font-size: 10px; }
            .view-btn svg { font-size: 10px; }
        }
      `}</style>
        </div>
    );
};

export default TeacherStatsTab;