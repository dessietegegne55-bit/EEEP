// eeep-frontend/src/pages/school/components/SendExamFileModal.js
// COMPLETE FIXED - Supports both local and Vercel

import React, { useState, useEffect } from 'react';
import { FaTimes, FaUpload, FaSpinner, FaFilePdf, FaFileWord, FaFilePowerpoint, FaTrash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const SendExamFileModal = ({ onClose, onSend, subjects, schoolId }) => {
    const [loading, setLoading] = useState(false);
    const [loadingTeachers, setLoadingTeachers] = useState(false);
    const [teachers, setTeachers] = useState([]);
    const [allTeachers, setAllTeachers] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('regular');
    const [formData, setFormData] = useState({
        title: '',
        subjectId: '',
        teacherId: '',
        year: new Date().getFullYear(),
        description: '',
        file: null
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [errors, setErrors] = useState({});

    const regularSubjects = subjects?.filter(s =>
        !s.name.includes('Scholastic Aptitude')
    ) || [];

    const saOptions = [
        { id: 'sa_english', name: 'Scholastic Aptitude - English Part', baseSubject: 'English', teacherSpecialization: 'English' },
        { id: 'sa_math', name: 'Scholastic Aptitude - Mathematics Part', baseSubject: 'Mathematics', teacherSpecialization: 'Mathematics' }
    ];

    useEffect(() => {
        fetchAllTeachers();
    }, []);

    useEffect(() => {
        if (selectedCategory === 'sa') {
            if (formData.subjectId) {
                const selectedSA = saOptions.find(s => s.id === formData.subjectId);
                if (selectedSA && allTeachers.length > 0) {
                    const filtered = allTeachers.filter(teacher =>
                        teacher.specialization === selectedSA.teacherSpecialization
                    );
                    setTeachers(filtered);
                    setFormData(prev => ({ ...prev, teacherId: '' }));
                } else {
                    setTeachers([]);
                }
            } else {
                setTeachers([]);
            }
        } else if (formData.subjectId && allTeachers.length > 0) {
            filterTeachersBySubject();
        } else {
            setTeachers([]);
        }
    }, [formData.subjectId, allTeachers, selectedCategory]);

    const fetchAllTeachers = async () => {
        setLoadingTeachers(true);
        try {
            const token = localStorage.getItem('token');
            console.log('📡 Fetching all teachers...');

            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/school/teachers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setAllTeachers(data.data || []);
                console.log(`✅ Loaded ${data.data?.length || 0} total teachers`);
            } else {
                toast.error('Failed to load teachers');
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
            toast.error('Failed to load teachers list');
        } finally {
            setLoadingTeachers(false);
        }
    };

    const filterTeachersBySubject = () => {
        const selectedSubject = regularSubjects.find(s => s.id === parseInt(formData.subjectId));
        const subjectName = selectedSubject?.name || '';

        const filtered = allTeachers.filter(teacher => {
            const spec = teacher.specialization || '';
            return spec === subjectName;
        });

        setTeachers(filtered);
        setFormData(prev => ({ ...prev, teacherId: '' }));
    };

    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        setFormData(prev => ({ ...prev, subjectId: '', teacherId: '' }));
        setTeachers([]);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            const validTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
            const ext = '.' + file.name.split('.').pop().toLowerCase();
            const maxSize = 50 * 1024 * 1024;

            if (!validTypes.includes(ext)) {
                toast.error('Please upload PDF, DOC, DOCX, PPT, or PPTX file');
                return;
            }

            if (file.size > maxSize) {
                toast.error('File size must be less than 50MB');
                return;
            }

            setSelectedFile(file);
            setFormData(prev => ({ ...prev, file }));
        }
    };

    const removeFile = () => {
        setSelectedFile(null);
        setFormData(prev => ({ ...prev, file: null }));
        const fileInput = document.getElementById('exam-file-input');
        if (fileInput) fileInput.value = '';
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = 'Exam title is required';
        if (!formData.subjectId) newErrors.subjectId = 'Please select a subject';
        if (!formData.teacherId) newErrors.teacherId = 'Please select a teacher';
        if (!formData.file) newErrors.file = 'Please upload an exam file';
        if (!formData.year) newErrors.year = 'Year is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const submitData = new FormData();
            submitData.append('title', formData.title);

            let subjectIdToSend = formData.subjectId;
            if (selectedCategory === 'sa') {
                const selectedSA = saOptions.find(s => s.id === formData.subjectId);
                if (selectedSA) {
                    const baseSubject = regularSubjects.find(s => s.name === selectedSA.baseSubject);
                    if (baseSubject) {
                        subjectIdToSend = baseSubject.id;
                    }
                }
            }

            submitData.append('subjectId', subjectIdToSend);
            submitData.append('teacherId', formData.teacherId);
            submitData.append('year', formData.year);
            submitData.append('description', formData.description || '');
            submitData.append('file', formData.file);

            // ✅ FIXED: Use API_URL from config
            const response = await fetch(`${API_URL}/school/send-exam-file`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: submitData
            });

            const data = await response.json();
            if (data.success) {
                toast.success('Exam file sent to teacher successfully!');
                onSend(data.data);
                onClose();
            } else {
                toast.error(data.error?.message || 'Failed to send exam file');
            }
        } catch (error) {
            toast.error('Error sending exam file: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const getFileIcon = () => {
        if (!selectedFile) return <FaUpload />;
        const ext = selectedFile.name.split('.').pop().toLowerCase();
        if (ext === 'pdf') return <FaFilePdf />;
        if (ext === 'doc' || ext === 'docx') return <FaFileWord />;
        if (ext === 'ppt' || ext === 'pptx') return <FaFilePowerpoint />;
        return <FaFilePdf />;
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content send-exam-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2><FaUpload /> Send Exam File to Teacher</h2>
                    <button className="close-btn" onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Exam Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g., Grade 12 Biology Model Exam"
                                className={errors.title ? 'error' : ''}
                            />
                            {errors.title && <span className="error-text">{errors.title}</span>}
                        </div>

                        <div className="form-group">
                            <label>Exam Category *</label>
                            <div className="category-buttons">
                                <button
                                    type="button"
                                    className={`category-btn ${selectedCategory === 'regular' ? 'active' : ''}`}
                                    onClick={() => handleCategoryChange('regular')}
                                >
                                    📚 Regular Subject Exam
                                </button>
                                <button
                                    type="button"
                                    className={`category-btn ${selectedCategory === 'sa' ? 'active' : ''}`}
                                    onClick={() => handleCategoryChange('sa')}
                                >
                                    🧠 Scholastic Aptitude (SA)
                                </button>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Subject *</label>
                                {selectedCategory === 'regular' ? (
                                    <select
                                        name="subjectId"
                                        value={formData.subjectId}
                                        onChange={handleChange}
                                        className={errors.subjectId ? 'error' : ''}
                                    >
                                        <option value="">-- Select Subject --</option>
                                        {regularSubjects.map(subject => (
                                            <option key={subject.id} value={subject.id}>
                                                {subject.name}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <select
                                        name="subjectId"
                                        value={formData.subjectId}
                                        onChange={handleChange}
                                        className={errors.subjectId ? 'error' : ''}
                                    >
                                        <option value="">-- Select SA Subject --</option>
                                        {saOptions.map(option => (
                                            <option key={option.id} value={option.id}>
                                                {option.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                                {errors.subjectId && <span className="error-text">{errors.subjectId}</span>}
                            </div>

                            <div className="form-group">
                                <label>Select Teacher *</label>
                                <select
                                    name="teacherId"
                                    value={formData.teacherId}
                                    onChange={handleChange}
                                    disabled={!formData.subjectId || loadingTeachers}
                                    className={errors.teacherId ? 'error' : ''}
                                >
                                    <option value="">
                                        {!formData.subjectId ? '← First select a subject' :
                                            loadingTeachers ? 'Loading teachers...' :
                                                teachers.length === 0 ? 'No teachers available for this subject' : '-- Select Teacher --'}
                                    </option>
                                    {teachers.map(teacher => (
                                        <option key={teacher.id} value={teacher.id}>
                                            {teacher.name} ({teacher.specialization})
                                        </option>
                                    ))}
                                </select>
                                {errors.teacherId && <span className="error-text">{errors.teacherId}</span>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Year *</label>
                            <input
                                type="number"
                                name="year"
                                value={formData.year}
                                onChange={handleChange}
                                placeholder="2026"
                                min="2020"
                                max="2030"
                                className={errors.year ? 'error' : ''}
                            />
                            {errors.year && <span className="error-text">{errors.year}</span>}
                        </div>

                        <div className="form-group">
                            <label>Exam File * (PDF, DOCX, PPT)</label>
                            <div className={`file-upload-area ${selectedFile ? 'has-file' : ''}`} onClick={() => document.getElementById('exam-file-input')?.click()}>
                                {!selectedFile ? (
                                    <div className="upload-placeholder">
                                        <FaUpload className="upload-icon" />
                                        <p>Click to upload exam file</p>
                                        <small>PDF, DOCX, DOC, PPT (Max 50MB)</small>
                                    </div>
                                ) : (
                                    <div className="file-preview">
                                        <div className="file-icon">{getFileIcon()}</div>
                                        <div className="file-info">
                                            <span className="file-name">{selectedFile.name}</span>
                                            <span className="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                                        </div>
                                        <button type="button" className="remove-file-btn" onClick={(e) => {
                                            e.stopPropagation();
                                            removeFile();
                                        }}>
                                            <FaTrash />
                                        </button>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    id="exam-file-input"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                                    onChange={handleFileSelect}
                                    style={{ display: 'none' }}
                                />
                            </div>
                            {errors.file && <span className="error-text">{errors.file}</span>}
                        </div>

                        <div className="form-group">
                            <label>Description (Optional)</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Brief description of the exam..."
                                rows="3"
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? <><FaSpinner className="spinning" /> Sending...</> : <><FaUpload /> Send to Teacher</>}
                        </button>
                    </div>
                </form>

                <style>{`
                    .send-exam-modal {
                        max-width: 700px;
                        width: 90%;
                    }
                    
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
                        z-index: 2000;
                    }
                    
                    .modal-content {
                        background: white;
                        border-radius: 20px;
                        overflow: hidden;
                        max-height: 90vh;
                        overflow-y: auto;
                    }
                    
                    .modal-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 20px;
                        border-bottom: 1px solid #e2e8f0;
                        background: linear-gradient(135deg, #f8fafc, #ffffff);
                    }
                    
                    .modal-header h2 {
                        margin: 0;
                        font-size: 1.3rem;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                    
                    .close-btn {
                        background: none;
                        border: none;
                        font-size: 24px;
                        cursor: pointer;
                        color: #94a3b8;
                        transition: all 0.2s;
                    }
                    
                    .close-btn:hover {
                        color: #e74c3c;
                        transform: scale(1.1);
                    }
                    
                    .modal-body {
                        padding: 20px;
                    }
                    
                    .form-group {
                        margin-bottom: 20px;
                    }
                    
                    .form-group label {
                        display: block;
                        margin-bottom: 8px;
                        font-weight: 600;
                        color: #334155;
                        font-size: 14px;
                    }
                    
                    .category-buttons {
                        display: flex;
                        gap: 12px;
                    }
                    
                    .category-btn {
                        flex: 1;
                        padding: 10px;
                        border: 2px solid #e2e8f0;
                        background: white;
                        border-radius: 10px;
                        cursor: pointer;
                        font-weight: 500;
                        transition: all 0.3s;
                    }
                    
                    .category-btn.active {
                        background: #27ae60;
                        border-color: #27ae60;
                        color: white;
                    }
                    
                    .form-row {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 15px;
                    }
                    
                    input, select, textarea {
                        width: 100%;
                        padding: 10px 14px;
                        border: 1px solid #e2e8f0;
                        border-radius: 10px;
                        font-size: 14px;
                        transition: all 0.2s;
                    }
                    
                    input:focus, select:focus, textarea:focus {
                        outline: none;
                        border-color: #27ae60;
                        box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
                    }
                    
                    input.error, select.error {
                        border-color: #e74c3c;
                    }
                    
                    .error-text {
                        color: #e74c3c;
                        font-size: 11px;
                        margin-top: 4px;
                        display: block;
                    }
                    
                    .file-upload-area {
                        border: 2px dashed #cbd5e1;
                        border-radius: 12px;
                        padding: 30px;
                        text-align: center;
                        cursor: pointer;
                        transition: all 0.3s;
                    }
                    
                    .file-upload-area:hover {
                        border-color: #27ae60;
                        background: #f8fafc;
                    }
                    
                    .file-upload-area.has-file {
                        border-color: #27ae60;
                        background: #e8f8f5;
                        padding: 15px;
                    }
                    
                    .upload-placeholder .upload-icon {
                        font-size: 40px;
                        color: #94a3b8;
                        margin-bottom: 10px;
                    }
                    
                    .upload-placeholder p {
                        margin: 0 0 5px 0;
                        color: #64748b;
                    }
                    
                    .upload-placeholder small {
                        color: #94a3b8;
                        font-size: 11px;
                    }
                    
                    .file-preview {
                        display: flex;
                        align-items: center;
                        gap: 15px;
                    }
                    
                    .file-icon {
                        font-size: 40px;
                        color: #27ae60;
                    }
                    
                    .file-info {
                        flex: 1;
                        text-align: left;
                    }
                    
                    .file-name {
                        display: block;
                        font-weight: 500;
                        color: #1e293b;
                        word-break: break-all;
                        font-size: 14px;
                    }
                    
                    .file-size {
                        font-size: 11px;
                        color: #94a3b8;
                    }
                    
                    .remove-file-btn {
                        background: none;
                        border: none;
                        color: #e74c3c;
                        cursor: pointer;
                        font-size: 18px;
                        padding: 5px;
                        transition: all 0.2s;
                    }
                    
                    .remove-file-btn:hover {
                        color: #c0392b;
                        transform: scale(1.1);
                    }
                    
                    .modal-footer {
                        display: flex;
                        justify-content: flex-end;
                        gap: 12px;
                        padding: 16px 20px;
                        border-top: 1px solid #e2e8f0;
                        background: #f8fafc;
                    }
                    
                    .btn-cancel {
                        padding: 10px 24px;
                        background: #e2e8f0;
                        color: #475569;
                        border: none;
                        border-radius: 10px;
                        cursor: pointer;
                        font-weight: 500;
                        transition: all 0.2s;
                    }
                    
                    .btn-cancel:hover {
                        background: #cbd5e1;
                    }
                    
                    .btn-submit {
                        padding: 10px 28px;
                        background: #27ae60;
                        color: white;
                        border: none;
                        border-radius: 10px;
                        cursor: pointer;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        font-weight: 600;
                        transition: all 0.2s;
                    }
                    
                    .btn-submit:hover:not(:disabled) {
                        transform: translateY(-2px);
                        background: #1e8449;
                        box-shadow: 0 4px 12px rgba(39,174,96,0.3);
                    }
                    
                    .btn-submit:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }
                    
                    .spinning {
                        animation: spin 1s linear infinite;
                    }
                    
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    
                    @media (max-width: 600px) {
                        .form-row {
                            grid-template-columns: 1fr;
                            gap: 0;
                        }
                        
                        .category-buttons {
                            flex-direction: column;
                        }
                        
                        .modal-body {
                            padding: 16px;
                        }
                        
                        .modal-footer {
                            flex-direction: column;
                        }
                        
                        .btn-cancel, .btn-submit {
                            width: 100%;
                            justify-content: center;
                        }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default SendExamFileModal;