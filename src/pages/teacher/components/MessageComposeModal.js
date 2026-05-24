// eeep-frontend/src/pages/teacher/components/MessageComposeModal.js
// COMPLETE FIXED - Students dropdown, Teachers dropdown, Schools dropdown ALL WORKING
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import {
    FaTimes, FaPaperPlane, FaUser, FaSchool, FaUserShield, FaSpinner,
    FaSearch, FaChevronDown, FaCheck, FaUsers, FaBuilding, FaShieldAlt,
    FaFlask, FaBook, FaGraduationCap, FaFilter, FaEnvelope, FaChalkboardTeacher,
    FaUsers as FaTeachersIcon
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const MessageComposeModal = ({ onClose, onSend, userRole, teacherName, teacherDepartment, teacherSubject, teacherId, primaryColor = '#27ae60' }) => {

    const [formData, setFormData] = useState({
        recipientType: 'students',
        recipientDepartment: 'all',
        subject: '',
        message: '',
        studentIds: [],
        teacherIds: [],
        schoolIds: [],
        adminId: null,
    });

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [recipientOptions, setRecipientOptions] = useState({
        students: [],
        teachers: [],
        schools: [],
        admins: []
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [showStudentDropdown, setShowStudentDropdown] = useState(false);
    const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
    const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
    const [showAdminDropdown, setShowAdminDropdown] = useState(false);
    const [studentStats, setStudentStats] = useState({ total: 0, natural: 0, social: 0 });
    const [teacherStats, setTeacherStats] = useState({ total: 0, natural: 0, social: 0 });
    const [schoolStats, setSchoolStats] = useState({ total: 0 });

    const getDepartmentIcon = (dept) => {
        if (dept === 'Natural Science') return <FaFlask />;
        if (dept === 'Social Science') return <FaBook />;
        return <FaGraduationCap />;
    };

    const getSubjectIcon = () => {
        const icons = {
            'Biology': '🔬', 'Chemistry': '🧪', 'Physics': '⚡',
            'History': '📜', 'Geography': '🌍', 'Economics': '📈',
            'Mathematics': '📐', 'English': '📖', 'Citizenship Education': '⚖️'
        };
        return icons[teacherSubject] || '📚';
    };

    // Fetch all options on mount and when department changes
    useEffect(() => {
        fetchRecipientOptions();
    }, [formData.recipientDepartment]);

    const fetchRecipientOptions = async () => {
        setFetching(true);
        try {
            const token = localStorage.getItem('token');

            // 1. FETCH STUDENTS with department filter
            let studentsUrl = `${API_URL}/teacher/students`;
            if (formData.recipientDepartment === 'natural_science') {
                studentsUrl += '?department=Natural%20Science';
            } else if (formData.recipientDepartment === 'social_science') {
                studentsUrl += '?department=Social%20Science';
            }

            const studentsRes = await fetch(studentsUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (studentsRes.ok) {
                const data = await studentsRes.json();
                if (data.success) {
                    const students = data.data || [];
                    setRecipientOptions(prev => ({ ...prev, students: students }));

                    const natural = students.filter(s => s.department === 'Natural Science').length;
                    const social = students.filter(s => s.department === 'Social Science').length;
                    setStudentStats({
                        total: students.length,
                        natural: natural,
                        social: social
                    });
                }
            }

            // 2. FETCH ALL TEACHERS (excluding current teacher)
            const teachersRes = await fetch(`${API_URL}/teacher/all-teachers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (teachersRes.ok) {
                const data = await teachersRes.json();
                if (data.success) {
                    let teachers = data.data || [];
                    setRecipientOptions(prev => ({ ...prev, teachers: teachers }));

                    const naturalTeachers = teachers.filter(t => t.department === 'Natural Science').length;
                    const socialTeachers = teachers.filter(t => t.department === 'Social Science').length;
                    setTeacherStats({
                        total: teachers.length,
                        natural: naturalTeachers,
                        social: socialTeachers
                    });
                }
            }

            // 3. FETCH ALL SCHOOLS (dropdown list)
            const schoolsRes = await fetch(`${API_URL}/teacher/all-schools`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (schoolsRes.ok) {
                const data = await schoolsRes.json();
                if (data.success) {
                    const schools = data.data || [];
                    setRecipientOptions(prev => ({ ...prev, schools: schools }));
                    setSchoolStats({ total: schools.length });
                }
            } else {
                // Fallback: try admin schools endpoint
                const fallbackRes = await fetch(`${API_URL}/admin/schools`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (fallbackRes.ok) {
                    const data = await fallbackRes.json();
                    if (data.success) {
                        const schools = data.data || [];
                        setRecipientOptions(prev => ({ ...prev, schools: schools }));
                        setSchoolStats({ total: schools.length });
                    }
                }
            }

            // 4. FETCH ADMINS
            const adminsRes = await fetch(`${API_URL}/teacher/admins`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (adminsRes.ok) {
                const data = await adminsRes.json();
                if (data.success) {
                    setRecipientOptions(prev => ({ ...prev, admins: data.data || [] }));
                }
            }
        } catch (error) {
            console.error('Error fetching recipient options:', error);
            toast.error('Failed to load recipient options');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'recipientDepartment') {
            setFormData(prev => ({ ...prev, studentIds: [] }));
        }
    };

    // Student selection handlers
    const handleSelectStudent = (studentId) => {
        setFormData(prev => {
            const newStudentIds = prev.studentIds.includes(studentId)
                ? prev.studentIds.filter(id => id !== studentId)
                : [...prev.studentIds, studentId];
            return { ...prev, studentIds: newStudentIds };
        });
    };

    const handleSelectAllStudents = () => {
        const allStudentIds = recipientOptions.students.map(s => s.userId || s.id);
        setFormData(prev => ({ ...prev, studentIds: allStudentIds }));
    };

    const handleClearStudents = () => {
        setFormData(prev => ({ ...prev, studentIds: [] }));
    };

    // Teacher selection handlers
    const handleSelectTeacher = (teacherIdVal) => {
        setFormData(prev => {
            const newTeacherIds = prev.teacherIds.includes(teacherIdVal)
                ? prev.teacherIds.filter(id => id !== teacherIdVal)
                : [...prev.teacherIds, teacherIdVal];
            return { ...prev, teacherIds: newTeacherIds };
        });
    };

    const handleSelectAllTeachers = () => {
        const allTeacherIds = recipientOptions.teachers.map(t => t.userId || t.id);
        setFormData(prev => ({ ...prev, teacherIds: allTeacherIds }));
    };

    const handleClearTeachers = () => {
        setFormData(prev => ({ ...prev, teacherIds: [] }));
    };

    // School selection handlers
    const handleSelectSchool = (schoolId) => {
        setFormData(prev => {
            const newSchoolIds = prev.schoolIds.includes(schoolId)
                ? prev.schoolIds.filter(id => id !== schoolId)
                : [...prev.schoolIds, schoolId];
            return { ...prev, schoolIds: newSchoolIds };
        });
    };

    const handleSelectAllSchools = () => {
        const allSchoolIds = recipientOptions.schools.map(s => s.id);
        setFormData(prev => ({ ...prev, schoolIds: allSchoolIds }));
    };

    const handleClearSchools = () => {
        setFormData(prev => ({ ...prev, schoolIds: [] }));
    };

    const getFilteredStudents = () => {
        if (!searchTerm.trim()) return recipientOptions.students;
        const term = searchTerm.toLowerCase();
        return recipientOptions.students.filter(student => {
            const fullName = `${student.name || ''} ${student.fatherName || ''} ${student.grandfatherName || ''}`.toLowerCase();
            const idNumber = (student.idNumber || '').toLowerCase();
            return fullName.includes(term) || idNumber.includes(term);
        });
    };

    const getFilteredTeachers = () => {
        if (!searchTerm.trim()) return recipientOptions.teachers;
        const term = searchTerm.toLowerCase();
        return recipientOptions.teachers.filter(teacher => {
            const fullName = `${teacher.user?.name || teacher.name || ''} ${teacher.user?.fatherName || teacher.fatherName || ''} ${teacher.user?.grandfatherName || teacher.grandfatherName || ''}`.toLowerCase();
            const specialization = (teacher.specialization || '').toLowerCase();
            return fullName.includes(term) || specialization.includes(term);
        });
    };

    const getFilteredSchools = () => {
        if (!searchTerm.trim()) return recipientOptions.schools;
        const term = searchTerm.toLowerCase();
        return recipientOptions.schools.filter(school => {
            const schoolName = (school.schoolName || school.name || '').toLowerCase();
            return schoolName.includes(term);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.subject.trim()) {
            toast.error('Please enter a subject');
            return;
        }

        if (!formData.message.trim()) {
            toast.error('Please enter a message');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            let endpoint = '';
            let body = {};

            switch (formData.recipientType) {
                case 'students':
                    if (formData.studentIds.length === 0) {
                        toast.error('Please select at least one student');
                        setLoading(false);
                        return;
                    }
                    endpoint = '/api/teacher/send-message';
                    body = {
                        subject: formData.subject,
                        message: formData.message,
                        studentIds: formData.studentIds,
                        department: formData.recipientDepartment !== 'all' ?
                            (formData.recipientDepartment === 'natural_science' ? 'Natural Science' : 'Social Science') : null,
                        isBulk: formData.studentIds.length === studentStats.total
                    };
                    break;

                case 'teachers':
                    if (formData.teacherIds.length === 0) {
                        toast.error('Please select at least one teacher');
                        setLoading(false);
                        return;
                    }
                    endpoint = '/api/teacher/send-to-teachers';
                    body = {
                        subject: formData.subject,
                        message: formData.message,
                        teacherIds: formData.teacherIds
                    };
                    break;

                case 'schools':
                    if (formData.schoolIds.length === 0) {
                        toast.error('Please select at least one school');
                        setLoading(false);
                        return;
                    }
                    endpoint = '/api/teacher/send-to-schools';
                    body = {
                        subject: formData.subject,
                        message: formData.message,
                        schoolIds: formData.schoolIds
                    };
                    break;

                case 'admin':
                    endpoint = '/api/teacher/send-to-admin';
                    body = {
                        subject: formData.subject,
                        message: formData.message,
                        adminId: formData.adminId || null
                    };
                    break;

                default:
                    toast.error('Invalid recipient type');
                    setLoading(false);
                    return;
            }

            const response = await fetch(`${API_URL}${endpoint.replace('/api', '')}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (data.success) {
                toast.success(data.message || 'Message sent successfully');
                if (onSend) onSend();
                onClose();
            } else {
                toast.error(data.error?.message || 'Failed to send message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            toast.error('Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getDepartmentOptions = () => {
        const options = [
            { value: 'all', label: 'All Departments', icon: <FaUsers />, count: studentStats.total }
        ];
        if (teacherDepartment === 'Natural Science' || teacherDepartment === 'Both') {
            options.push({
                value: 'natural_science',
                label: 'Natural Science',
                icon: <FaFlask />,
                count: studentStats.natural
            });
        }
        if (teacherDepartment === 'Social Science' || teacherDepartment === 'Both') {
            options.push({
                value: 'social_science',
                label: 'Social Science',
                icon: <FaBook />,
                count: studentStats.social
            });
        }
        return options;
    };

    const filteredStudents = getFilteredStudents();
    const filteredTeachers = getFilteredTeachers();
    const filteredSchools = getFilteredSchools();
    const selectedStudentCount = formData.studentIds.length;
    const selectedTeacherCount = formData.teacherIds.length;
    const selectedSchoolCount = formData.schoolIds.length;
    const departmentOptions = getDepartmentOptions();

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3><FaPaperPlane /> Compose Message</h3>
                    <div className="modal-header-actions">
                        <div className="teacher-info-badge" style={{ background: `${primaryColor}15`, color: primaryColor }}>
                            <FaChalkboardTeacher /> {teacherSubject} Teacher
                        </div>
                        <button className="modal-close" onClick={onClose}>
                            <FaTimes />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {/* Recipient Type Selection */}
                        <div className="form-group">
                            <label>Send To:</label>
                            <div className="recipient-type-buttons">
                                <button
                                    type="button"
                                    className={`recipient-type-btn ${formData.recipientType === 'students' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFormData(prev => ({ ...prev, recipientType: 'students', studentIds: [] }));
                                        setShowStudentDropdown(false);
                                        setShowTeacherDropdown(false);
                                        setShowSchoolDropdown(false);
                                    }}
                                    style={formData.recipientType === 'students' ? { background: primaryColor } : {}}
                                >
                                    <FaUsers /> Students
                                </button>
                                <button
                                    type="button"
                                    className={`recipient-type-btn ${formData.recipientType === 'teachers' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFormData(prev => ({ ...prev, recipientType: 'teachers', teacherIds: [] }));
                                        setShowTeacherDropdown(false);
                                        setShowStudentDropdown(false);
                                        setShowSchoolDropdown(false);
                                    }}
                                    style={formData.recipientType === 'teachers' ? { background: primaryColor } : {}}
                                >
                                    <FaTeachersIcon /> Other Teachers
                                </button>
                                <button
                                    type="button"
                                    className={`recipient-type-btn ${formData.recipientType === 'schools' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFormData(prev => ({ ...prev, recipientType: 'schools', schoolIds: [] }));
                                        setShowSchoolDropdown(false);
                                        setShowStudentDropdown(false);
                                        setShowTeacherDropdown(false);
                                    }}
                                    style={formData.recipientType === 'schools' ? { background: primaryColor } : {}}
                                >
                                    <FaSchool /> Schools
                                </button>
                                <button
                                    type="button"
                                    className={`recipient-type-btn ${formData.recipientType === 'admin' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFormData(prev => ({ ...prev, recipientType: 'admin' }));
                                        setShowStudentDropdown(false);
                                        setShowTeacherDropdown(false);
                                        setShowSchoolDropdown(false);
                                    }}
                                    style={formData.recipientType === 'admin' ? { background: primaryColor } : {}}
                                >
                                    <FaUserShield /> System Admin
                                </button>
                            </div>
                        </div>

                        {/* Department Filter (only for Students) */}
                        {formData.recipientType === 'students' && (
                            <div className="form-group">
                                <label><FaFilter /> Filter by Department:</label>
                                <div className="department-filters">
                                    {departmentOptions.map(opt => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            className={`dept-filter-btn ${formData.recipientDepartment === opt.value ? 'active' : ''}`}
                                            onClick={() => {
                                                setFormData(prev => ({
                                                    ...prev,
                                                    recipientDepartment: opt.value,
                                                    studentIds: []
                                                }));
                                            }}
                                            style={formData.recipientDepartment === opt.value ? {
                                                background: primaryColor,
                                                borderColor: primaryColor
                                            } : {}}
                                        >
                                            {opt.icon}
                                            <span>{opt.label}</span>
                                            <span className="dept-count">{opt.count}</span>
                                        </button>
                                    ))}
                                </div>
                                <div className="teacher-department-note" style={{ background: `${primaryColor}10`, borderLeftColor: primaryColor }}>
                                    <span>{getSubjectIcon()}</span>
                                    <span>You are a <strong>{teacherSubject}</strong> teacher. Messages will be sent to students in your department.</span>
                                </div>
                            </div>
                        )}

                        {/* Teacher Info Note */}
                        {formData.recipientType === 'teachers' && (
                            <div className="teacher-department-note" style={{ background: `${primaryColor}10`, borderLeftColor: primaryColor }}>
                                <FaChalkboardTeacher />
                                <span>Send messages to other teachers. You will be excluded from the list automatically.</span>
                            </div>
                        )}

                        {/* School Info Note */}
                        {formData.recipientType === 'schools' && (
                            <div className="teacher-department-note" style={{ background: `${primaryColor}10`, borderLeftColor: primaryColor }}>
                                <FaSchool />
                                <span>Send messages to school administrators. Select one or multiple schools.</span>
                            </div>
                        )}

                        {/* Student Selection Dropdown */}
                        {formData.recipientType === 'students' && (
                            <div className="form-group">
                                <label>Select Students:</label>
                                <div className="dropdown-container">
                                    <div className="dropdown-trigger" onClick={() => setShowStudentDropdown(!showStudentDropdown)}>
                                        <div className="dropdown-selected">
                                            {selectedStudentCount === 0 ? (
                                                <span className="placeholder">Select students...</span>
                                            ) : selectedStudentCount === studentStats.total ? (
                                                <span>All {studentStats.total} students selected</span>
                                            ) : (
                                                <span>{selectedStudentCount} student{selectedStudentCount !== 1 ? 's' : ''} selected</span>
                                            )}
                                        </div>
                                        <FaChevronDown className={`dropdown-icon ${showStudentDropdown ? 'rotate' : ''}`} />
                                    </div>

                                    {showStudentDropdown && (
                                        <div className="dropdown-content student-dropdown">
                                            <div className="dropdown-header">
                                                <div className="search-box">
                                                    <FaSearch className="search-icon" />
                                                    <input type="text" placeholder="Search students..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
                                                </div>
                                                <div className="dropdown-actions">
                                                    <button type="button" className="action-btn select-all-btn" onClick={handleSelectAllStudents}><FaCheck /> Select All</button>
                                                    <button type="button" className="action-btn clear-btn" onClick={handleClearStudents}>Clear</button>
                                                </div>
                                            </div>
                                            <div className="dropdown-list">
                                                {fetching ? (<div className="loading-message"><FaSpinner className="spinner" /> Loading students...</div>)
                                                    : filteredStudents.length === 0 ? (<div className="no-results">No students found</div>)
                                                        : (filteredStudents.map((student) => {
                                                            const studentFullName = `${student.name || ''} ${student.fatherName || ''} ${student.grandfatherName || ''}`.trim();
                                                            const studentId = student.userId || student.id;
                                                            const isSelected = formData.studentIds.includes(studentId);
                                                            return (
                                                                <div key={studentId} className={`dropdown-item ${isSelected ? 'selected' : ''}`} onClick={() => handleSelectStudent(studentId)}>
                                                                    <div className="item-checkbox">{isSelected && <FaCheck />}</div>
                                                                    <div className="item-info">
                                                                        <div className="item-name">{studentFullName || `Student ${student.idNumber}`}<span className="item-department" style={{ color: primaryColor }}>{getDepartmentIcon(student.department)} {student.department}</span></div>
                                                                        <div className="item-details">ID: {student.idNumber} • Grade {student.gradeLevel}</div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }))}
                                            </div>
                                            <div className="dropdown-footer">
                                                <div className="selected-count">{selectedStudentCount} of {filteredStudents.length} selected</div>
                                                <button type="button" className="done-btn" onClick={() => setShowStudentDropdown(false)} style={{ background: primaryColor }}>Done</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Teacher Selection Dropdown */}
                        {formData.recipientType === 'teachers' && (
                            <div className="form-group">
                                <label>Select Teachers:</label>
                                <div className="dropdown-container">
                                    <div className="dropdown-trigger" onClick={() => setShowTeacherDropdown(!showTeacherDropdown)}>
                                        <div className="dropdown-selected">
                                            {selectedTeacherCount === 0 ? (<span className="placeholder">Select teachers...</span>)
                                                : selectedTeacherCount === teacherStats.total ? (<span>All {teacherStats.total} teachers selected</span>)
                                                    : (<span>{selectedTeacherCount} teacher{selectedTeacherCount !== 1 ? 's' : ''} selected</span>)}
                                        </div>
                                        <FaChevronDown className={`dropdown-icon ${showTeacherDropdown ? 'rotate' : ''}`} />
                                    </div>

                                    {showTeacherDropdown && (
                                        <div className="dropdown-content teacher-dropdown">
                                            <div className="dropdown-header">
                                                <div className="search-box"><FaSearch className="search-icon" /><input type="text" placeholder="Search teachers..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" /></div>
                                                <div className="dropdown-actions">
                                                    <button type="button" className="action-btn select-all-btn" onClick={handleSelectAllTeachers}><FaCheck /> Select All</button>
                                                    <button type="button" className="action-btn clear-btn" onClick={handleClearTeachers}>Clear</button>
                                                </div>
                                            </div>
                                            <div className="dropdown-list">
                                                {fetching ? (<div className="loading-message"><FaSpinner className="spinner" /> Loading teachers...</div>)
                                                    : filteredTeachers.length === 0 ? (<div className="no-results">No other teachers found</div>)
                                                        : (filteredTeachers.map((teacher) => {
                                                            const teacherFullName = `${teacher.user?.name || teacher.name || ''} ${teacher.user?.fatherName || teacher.fatherName || ''} ${teacher.user?.grandfatherName || teacher.grandfatherName || ''}`.trim();
                                                            const teacherIdVal = teacher.userId || teacher.id;
                                                            const isSelected = formData.teacherIds.includes(teacherIdVal);
                                                            return (
                                                                <div key={teacherIdVal} className={`dropdown-item ${isSelected ? 'selected' : ''}`} onClick={() => handleSelectTeacher(teacherIdVal)}>
                                                                    <div className="item-checkbox">{isSelected && <FaCheck />}</div>
                                                                    <div className="item-info">
                                                                        <div className="item-name"><FaChalkboardTeacher style={{ color: primaryColor, marginRight: '8px' }} />{teacherFullName || teacher.name || 'Teacher'}<span className="item-specialization" style={{ background: `${primaryColor}15`, color: primaryColor }}>{teacher.specialization}</span></div>
                                                                        <div className="item-details">Department: {teacher.department}</div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }))}
                                            </div>
                                            <div className="dropdown-footer">
                                                <div className="selected-count">{selectedTeacherCount} of {filteredTeachers.length} selected</div>
                                                <button type="button" className="done-btn" onClick={() => setShowTeacherDropdown(false)} style={{ background: primaryColor }}>Done</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* School Selection Dropdown */}
                        {formData.recipientType === 'schools' && (
                            <div className="form-group">
                                <label>Select Schools:</label>
                                <div className="dropdown-container">
                                    <div className="dropdown-trigger" onClick={() => setShowSchoolDropdown(!showSchoolDropdown)}>
                                        <div className="dropdown-selected">
                                            {selectedSchoolCount === 0 ? (<span className="placeholder">Select schools...</span>)
                                                : selectedSchoolCount === schoolStats.total ? (<span>All {schoolStats.total} schools selected</span>)
                                                    : (<span>{selectedSchoolCount} school{selectedSchoolCount !== 1 ? 's' : ''} selected</span>)}
                                        </div>
                                        <FaChevronDown className={`dropdown-icon ${showSchoolDropdown ? 'rotate' : ''}`} />
                                    </div>

                                    {showSchoolDropdown && (
                                        <div className="dropdown-content school-dropdown">
                                            <div className="dropdown-header">
                                                <div className="search-box"><FaSearch className="search-icon" /><input type="text" placeholder="Search schools..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" /></div>
                                                <div className="dropdown-actions">
                                                    <button type="button" className="action-btn select-all-btn" onClick={handleSelectAllSchools}><FaCheck /> Select All</button>
                                                    <button type="button" className="action-btn clear-btn" onClick={handleClearSchools}>Clear</button>
                                                </div>
                                            </div>
                                            <div className="dropdown-list">
                                                {fetching ? (<div className="loading-message"><FaSpinner className="spinner" /> Loading schools...</div>)
                                                    : filteredSchools.length === 0 ? (<div className="no-results">No schools found</div>)
                                                        : (filteredSchools.map((school) => {
                                                            const schoolIdVal = school.id;
                                                            const isSelected = formData.schoolIds.includes(schoolIdVal);
                                                            return (
                                                                <div key={schoolIdVal} className={`dropdown-item ${isSelected ? 'selected' : ''}`} onClick={() => handleSelectSchool(schoolIdVal)}>
                                                                    <div className="item-checkbox">{isSelected && <FaCheck />}</div>
                                                                    <div className="item-info">
                                                                        <div className="item-name"><FaSchool style={{ color: primaryColor, marginRight: '8px' }} />{school.schoolName || school.name}</div>
                                                                        <div className="item-details">Admin: {school.adminName || 'N/A'} • {school.email || 'No email'}</div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }))}
                                            </div>
                                            <div className="dropdown-footer">
                                                <div className="selected-count">{selectedSchoolCount} of {filteredSchools.length} selected</div>
                                                <button type="button" className="done-btn" onClick={() => setShowSchoolDropdown(false)} style={{ background: primaryColor }}>Done</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Admin Selection */}
                        {formData.recipientType === 'admin' && (
                            <div className="form-group">
                                <label>Select Administrator:</label>
                                <div className="dropdown-container">
                                    <div className="dropdown-trigger" onClick={() => setShowAdminDropdown(!showAdminDropdown)}>
                                        <div className="dropdown-selected">
                                            {formData.adminId ? (() => { const admin = recipientOptions.admins.find(a => a.id === formData.adminId); return admin ? `${admin.name} (${admin.role === 'superadmin' ? 'Super Admin' : 'Sub Admin'})` : 'Select admin...'; })() : (<span className="placeholder">All Administrators</span>)}
                                        </div>
                                        <FaChevronDown className={`dropdown-icon ${showAdminDropdown ? 'rotate' : ''}`} />
                                    </div>

                                    {showAdminDropdown && (
                                        <div className="dropdown-content admin-dropdown">
                                            <div className="dropdown-list">
                                                <div className={`dropdown-item ${!formData.adminId ? 'selected' : ''}`} onClick={() => { setFormData(prev => ({ ...prev, adminId: null })); setShowAdminDropdown(false); }}>
                                                    <div className="item-checkbox">{!formData.adminId && <FaCheck />}</div>
                                                    <div className="item-info"><div className="item-name"><FaUsers /> All Administrators</div><div className="item-details">Send to all superadmins and subadmins</div></div>
                                                </div>
                                                {recipientOptions.admins.map((admin) => {
                                                    const isSelected = formData.adminId === admin.id;
                                                    return (
                                                        <div key={admin.id} className={`dropdown-item ${isSelected ? 'selected' : ''}`} onClick={() => { setFormData(prev => ({ ...prev, adminId: admin.id })); setShowAdminDropdown(false); }}>
                                                            <div className="item-checkbox">{isSelected && <FaCheck />}</div>
                                                            <div className="item-info"><div className="item-name">{admin.role === 'superadmin' ? <FaShieldAlt /> : <FaUserShield />}{admin.name}</div><div className="item-details">{admin.role === 'superadmin' ? 'Super Admin' : 'Sub Admin'} • {admin.email}</div></div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <div className="dropdown-footer">
                                                <button type="button" className="done-btn" onClick={() => setShowAdminDropdown(false)} style={{ background: primaryColor }}>Done</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Subject */}
                        <div className="form-group">
                            <label>Subject:</label>
                            <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Enter message subject" required className="form-input" />
                        </div>

                        {/* Message */}
                        <div className="form-group">
                            <label>Message:</label>
                            <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Type your message here..." rows={6} required className="form-textarea" />
                        </div>

                        {/* Sender Info */}
                        <div className="sender-info">
                            <FaEnvelope style={{ color: primaryColor, marginRight: '5px' }} />
                            <strong>From:</strong> {teacherName} ({teacherSubject} Teacher)
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-send" disabled={loading} style={{ background: primaryColor }}>
                            {loading ? (<><FaSpinner className="spinner" /> Sending...</>) : (<><FaPaperPlane /> Send Message</>)}
                        </button>
                    </div>
                </form>
            </div>

            <style>{`
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
                .modal-content { background: white; border-radius: 16px; width: 90%; max-width: 650px; max-height: 90vh; overflow: auto; }
                .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #f0f0f0; flex-wrap: wrap; gap: 10px; }
                .modal-header h3 { margin: 0; display: flex; align-items: center; gap: 10px; }
                .modal-header-actions { display: flex; align-items: center; gap: 12px; }
                .teacher-info-badge { padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; display: flex; align-items: center; gap: 6px; }
                .modal-close { background: none; border: none; font-size: 20px; cursor: pointer; color: #999; padding: 4px; }
                .modal-body { padding: 20px; }
                .form-group { margin-bottom: 20px; }
                .form-group label { display: block; font-weight: 600; margin-bottom: 8px; font-size: 13px; color: #2c3e50; }
                .recipient-type-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
                .recipient-type-btn { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.3s; font-size: 14px; }
                .recipient-type-btn.active { color: white; border-color: transparent; }
                .recipient-type-btn:hover:not(.active) { background: #f8f9fa; }
                .department-filters { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
                .dept-filter-btn { padding: 8px 16px; border: 2px solid #e2e8f0; background: white; border-radius: 30px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.3s; font-size: 13px; }
                .dept-filter-btn.active { color: white; border-color: transparent; }
                .dept-filter-btn:hover:not(.active) { border-color: #27ae60; }
                .dept-count { background: #e2e8f0; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
                .dept-filter-btn.active .dept-count { background: rgba(255,255,255,0.3); }
                .teacher-department-note { display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 8px; font-size: 12px; border-left: 3px solid; margin-top: 12px; }
                .dropdown-container { position: relative; }
                .dropdown-trigger { display: flex; justify-content: space-between; align-items: center; padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; background: white; cursor: pointer; transition: border-color 0.3s; }
                .dropdown-trigger:hover { border-color: #27ae60; }
                .dropdown-selected { flex: 1; color: #2c3e50; }
                .placeholder { color: #999; }
                .dropdown-icon { transition: transform 0.3s; }
                .dropdown-icon.rotate { transform: rotate(180deg); }
                .dropdown-content { position: absolute; top: 100%; left: 0; right: 0; background: white; border: 1px solid #e0e0e0; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); z-index: 1000; margin-top: 4px; max-height: 320px; display: flex; flex-direction: column; min-width: 100%; }
                .student-dropdown, .teacher-dropdown, .school-dropdown, .admin-dropdown { min-width: 100%; }
                .dropdown-header { padding: 12px; border-bottom: 1px solid #f0f0f0; }
                .search-box { position: relative; margin-bottom: 10px; }
                .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #999; }
                .search-input { width: 100%; padding: 8px 8px 8px 32px; border: 1px solid #e0e0e0; border-radius: 6px; font-size: 13px; }
                .search-input:focus { outline: none; border-color: #27ae60; }
                .dropdown-actions { display: flex; gap: 8px; }
                .action-btn { padding: 4px 8px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; font-size: 11px; display: flex; align-items: center; gap: 4px; }
                .select-all-btn:hover { background: #e8f8f5; border-color: #27ae60; }
                .clear-btn:hover { background: #fee2e2; border-color: #e74c3c; }
                .dropdown-list { flex: 1; overflow-y: auto; padding: 8px; max-height: 200px; }
                .dropdown-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; cursor: pointer; margin-bottom: 4px; transition: background 0.3s; }
                .dropdown-item:hover { background: #f8f9fa; }
                .dropdown-item.selected { background: #e8f8f5; }
                .item-checkbox { width: 18px; height: 18px; border: 2px solid #ddd; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: white; background: #ddd; flex-shrink: 0; }
                .dropdown-item.selected .item-checkbox { background: #27ae60; border-color: #27ae60; }
                .item-info { flex: 1; }
                .item-name { font-weight: 500; color: #2c3e50; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; flex-wrap: wrap; }
                .item-department { font-size: 11px; font-weight: normal; display: inline-flex; align-items: center; gap: 4px; }
                .item-specialization { font-size: 10px; font-weight: normal; padding: 2px 8px; border-radius: 12px; }
                .item-details { font-size: 11px; color: #666; margin-top: 2px; }
                .loading-message, .no-results { padding: 20px; text-align: center; color: #999; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .dropdown-footer { padding: 12px; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
                .selected-count { font-size: 12px; color: #666; }
                .done-btn { padding: 6px 12px; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; }
                .form-input, .form-textarea { width: 100%; padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; box-sizing: border-box; font-family: inherit; }
                .form-textarea { resize: vertical; }
                .form-input:focus, .form-textarea:focus { outline: none; border-color: ${primaryColor}; box-shadow: 0 0 0 2px rgba(39,174,96,0.1); }
                .sender-info { margin-top: 15px; padding: 12px; background: #f8f9fa; border-radius: 8px; font-size: 13px; color: #666; display: flex; align-items: center; }
                .modal-footer { padding: 20px; border-top: 1px solid #f0f0f0; display: flex; justify-content: flex-end; gap: 12px; }
                .btn-cancel { background: #6c757d; color: white; border: none; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 500; }
                .btn-send { color: white; border: none; padding: 10px 24px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; }
                .btn-send:disabled { opacity: 0.7; cursor: not-allowed; }
                .spinner { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @media (max-width: 768px) {
                    .modal-content { width: 95%; max-height: 95vh; }
                    .recipient-type-buttons { flex-direction: column; }
                    .recipient-type-btn { width: 100%; justify-content: center; }
                    .department-filters { flex-direction: column; }
                    .dept-filter-btn { justify-content: center; }
                    .modal-header { flex-direction: column; text-align: center; }
                    .item-name { flex-direction: column; align-items: flex-start; }
                }
            `}</style>
        </div>
    );
};

export default MessageComposeModal;