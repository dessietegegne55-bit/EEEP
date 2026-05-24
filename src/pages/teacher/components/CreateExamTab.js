// eeep-frontend/src/pages/teacher/components/CreateExamTab.js
// COMPLETE - All exams auto-fill Grade 12, Subject auto-fill based on teacher
// Past, Model, Mock exams: Grade 12 auto-filled
// Year manual input (1900-2100)
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaCalendarAlt, FaSchool, FaQuestionCircle, FaSave,
  FaPlus, FaTrash, FaUpload, FaListOl, FaFileAlt,
  FaCheckCircle, FaTimesCircle, FaInfoCircle,
  FaSpinner, FaFlask, FaClock,
  FaStar, FaEdit, FaBrain, FaLanguage, FaCalculator,
  FaRegCircle, FaRegCheckSquare, FaEye, FaDownload
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

// ===========================================
// UNITS 1-15 DROPDOWN OPTIONS
// ===========================================
const UNITS = [
  { value: '', label: '-- Select Unit --' },
  { value: 'Unit 1', label: '📚 Unit 1' },
  { value: 'Unit 2', label: '📚 Unit 2' },
  { value: 'Unit 3', label: '📚 Unit 3' },
  { value: 'Unit 4', label: '📚 Unit 4' },
  { value: 'Unit 5', label: '📚 Unit 5' },
  { value: 'Unit 6', label: '📚 Unit 6' },
  { value: 'Unit 7', label: '📚 Unit 7' },
  { value: 'Unit 8', label: '📚 Unit 8' },
  { value: 'Unit 9', label: '📚 Unit 9' },
  { value: 'Unit 10', label: '📚 Unit 10' },
  { value: 'Unit 11', label: '📚 Unit 11' },
  { value: 'Unit 12', label: '📚 Unit 12' },
  { value: 'Unit 13', label: '📚 Unit 13' },
  { value: 'Unit 14', label: '📚 Unit 14' },
  { value: 'Unit 15', label: '📚 Unit 15' },
  { value: 'General', label: '📖 General Review' },
];

// ===========================================
// QUESTION TYPES
// ===========================================
const ALL_QUESTION_TYPES = [
  { value: 'multipleChoice', label: 'Multiple Choice', icon: '🔘', description: 'Select one correct answer from options', color: '#3498db' },
  { value: 'trueFalse', label: 'True / False', icon: '✓✗', description: 'True or False question', color: '#e74c3c' },
  { value: 'fillBlank', label: 'Fill in the Blank', icon: '___', description: 'Complete the sentence with correct word/phrase', color: '#f39c12' },
  { value: 'workOut', label: 'Work Out', icon: '📝', description: 'Short answer / calculation question', color: '#9b59b6' },
];

// Only Multiple Choice for Past and Model exams
const LIMITED_QUESTION_TYPES = [
  { value: 'multipleChoice', label: 'Multiple Choice', icon: '🔘', description: 'Select one correct answer from options', color: '#3498db' },
];

// Question slots options
const QUESTION_SLOTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100];

const CreateExamTab = ({ teacherSubject, teacherDepartment, editExamId, primaryColor = '#27ae60' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeExamType, setActiveExamType] = useState('past');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingExam, setLoadingExam] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if teacher is English or Mathematics (for Scholastic Aptitude subject dropdown)
  const isEnglishTeacher = teacherSubject === 'English';
  const isMathTeacher = teacherSubject === 'Mathematics';
  const hasSubjectDropdown = isEnglishTeacher || isMathTeacher;

  // Subject options for dropdown (for English and Math teachers)
  const getSubjectOptions = () => {
    if (isEnglishTeacher) {
      return [
        { value: 'English', label: '📖 English', department: 'Both', isScholasticAptitude: false, gradeLevel: 12, icon: <FaLanguage /> },
        { value: 'Scholastic Aptitude - English Part', label: '🧠 Scholastic Aptitude - English Part', department: 'Both', isScholasticAptitude: true, gradeLevel: 12, icon: <FaBrain /> }
      ];
    }
    if (isMathTeacher) {
      return [
        { value: 'Mathematics', label: '📐 Mathematics', department: 'Both', isScholasticAptitude: false, gradeLevel: 12, icon: <FaCalculator /> },
        { value: 'Scholastic Aptitude - Mathematics Part', label: '🧠 Scholastic Aptitude - Mathematics Part', department: 'Both', isScholasticAptitude: true, gradeLevel: 12, icon: <FaBrain /> }
      ];
    }
    return [];
  };

  const subjectOptions = getSubjectOptions();

  // Selected subject state
  const [selectedSubject, setSelectedSubject] = useState(
    subjectOptions.length > 0 ? subjectOptions[0].value : teacherSubject
  );

  // Get current subject config
  const currentSubjectConfig = subjectOptions.find(opt => opt.value === selectedSubject) ||
    { value: teacherSubject, department: teacherDepartment, isScholasticAptitude: false, gradeLevel: 12 };

  const isScholasticAptitude = currentSubjectConfig.isScholasticAptitude;

  // Auto-fill department based on selected subject
  const autoDepartment = currentSubjectConfig.department;

  // Detect if in edit mode from URL
  const isEditModeFromUrl = location.pathname.includes('/exam/edit/');
  const effectiveEditExamId = editExamId || (isEditModeFromUrl ? location.pathname.split('/').pop() : null);
  const isEditMode = !!effectiveEditExamId;

  // Exam details
  const [examDetails, setExamDetails] = useState({
    title: '',
    description: '',
    type: 'past',
    year: new Date().getFullYear(),
    duration: '',
    totalMarks: '',
    passingMarks: '',
    instructions: '',
    schoolName: '',
    unit: '',
    gradeLevel: '12',  // Default to Grade 12
    numberOfQuestions: 10,
    department: teacherDepartment || 'Both'
  });

  // Questions
  const [questions, setQuestions] = useState([
    {
      id: 1,
      text: '',
      type: 'multipleChoice',
      options: ['', '', '', ''],
      correctAnswer: 0,
      marks: 1,
      blankAnswer: '',
      workOutAnswer: '',
      explanation: '',
      imageFile: null,
      imagePreview: null,
      imageUrl: null
    }
  ]);

  // ===========================================
  // EXAM TYPES CONFIGURATION
  // ===========================================
  const examTypes = [
    {
      id: 'past',
      label: 'Past Exam',
      icon: <FaCalendarAlt />,
      color: '#f39c12',
      bgColor: '#FFF5E8',
      borderColor: '#f39c12',
      source: 'National Ethiopian Entrance Exam (NEAEA)',
      description: 'Official past exam papers',
      questionType: 'Multiple Choice Only',
      showUnit: false,
      showGrade: false,  // Grade auto-filled
      showSchool: false,
      showYear: true,
      autoGrade: 12
    },
    {
      id: 'model',
      label: 'Model Exam',
      icon: <FaSchool />,
      color: '#2ecc71',
      bgColor: '#E8F8F0',
      borderColor: '#2ecc71',
      source: 'Various Schools',
      description: 'Practice exams from top preparatory schools',
      questionType: 'Multiple Choice Only',
      showUnit: false,
      showGrade: false,  // Grade auto-filled
      showSchool: true,
      showYear: true,
      autoGrade: 12
    },
    {
      id: 'mock',
      label: 'Mock Exam',
      icon: <FaFlask />,
      color: '#9b59b6',
      bgColor: '#F3E8FF',
      borderColor: '#9b59b6',
      source: 'Teacher Created',
      description: 'Full-length simulation exam for final preparation',
      questionType: 'All Types',
      showUnit: false,
      showGrade: false,  // Grade auto-filled
      showSchool: false,
      showYear: true,
      autoGrade: 12
    },
    {
      id: 'quiz',
      label: 'Quiz',
      icon: <FaQuestionCircle />,
      color: '#e74c3c',
      bgColor: '#FEF2F0',
      borderColor: '#e74c3c',
      source: 'Teacher Created',
      description: 'Chapter/Unit quizzes for regular curriculum',
      questionType: 'All Types',
      showUnit: true,
      showGrade: true,  // User selects grade
      showSchool: false,
      showYear: false,
      autoGrade: null
    }
  ];

  const gradeOptions = [9, 10, 11, 12];

  // Auto-set grade for Past, Model, Mock exams (Grade 12)
  useEffect(() => {
    const currentExamType = examTypes.find(t => t.id === activeExamType);
    if (currentExamType?.autoGrade) {
      setExamDetails(prev => ({
        ...prev,
        gradeLevel: currentExamType.autoGrade.toString()
      }));
    }
  }, [activeExamType]);

  // Handle window resize for mobile
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update department and grade when selected subject changes
  useEffect(() => {
    setExamDetails(prev => ({
      ...prev,
      department: autoDepartment,
      gradeLevel: currentSubjectConfig.gradeLevel || prev.gradeLevel
    }));
  }, [selectedSubject, autoDepartment, currentSubjectConfig.gradeLevel]);

  // Check for pre-filled values from navigation state (for year)
  useEffect(() => {
    const state = location.state;
    if (state) {
      if (state.presetYear) {
        setExamDetails(prev => ({ ...prev, year: state.presetYear }));
      }
      if (state.presetExamType) {
        setActiveExamType(state.presetExamType);
        setExamDetails(prev => ({ ...prev, type: state.presetExamType }));
      }
      if (state.presetSubject) {
        setSelectedSubject(state.presetSubject);
      }
    }
  }, [location.state]);

  // Get available question types based on exam type and whether it's SA
  const getAvailableQuestionTypes = () => {
    // Scholastic Aptitude allows all question types
    if (isScholasticAptitude) return ALL_QUESTION_TYPES;
    // Past and Model exams are limited to Multiple Choice
    if (activeExamType === 'past' || activeExamType === 'model') return LIMITED_QUESTION_TYPES;
    // Mock and Quiz allow all question types
    return ALL_QUESTION_TYPES;
  };

  const availableQuestionTypes = getAvailableQuestionTypes();
  const isLimitedQuestions = !isScholasticAptitude && (activeExamType === 'past' || activeExamType === 'model');

  // Show/Hide logic for fields
  const currentType = examTypes.find(t => t.id === activeExamType);

  // Unit field: Only for regular Quiz, NOT for SA Quiz
  const showUnit = !isScholasticAptitude && currentType?.showUnit;
  // Grade field: For Quiz only (Past, Model, Mock auto-filled)
  const showGrade = !isScholasticAptitude && currentType?.showGrade && activeExamType === 'quiz';
  // School field: Only for Model exams
  const showSchool = !isScholasticAptitude && currentType?.showSchool;
  // Year field: For Past, Model, Mock
  const showYear = currentType?.showYear;

  // Load exam data if in edit mode
  useEffect(() => {
    if (effectiveEditExamId) {
      fetchExamData();
    }
  }, [effectiveEditExamId]);

  const fetchExamData = async () => {
    setLoadingExam(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/exams/${effectiveEditExamId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const exam = data.data;
        const examData = exam.exam || exam;

        const isSA = examData.subject?.includes('Scholastic Aptitude');

        if (hasSubjectDropdown && isSA) {
          setSelectedSubject(examData.subject);
        } else if (hasSubjectDropdown && !isSA) {
          setSelectedSubject(subjectOptions[0]?.value || teacherSubject);
        }

        setExamDetails({
          title: examData.title || '',
          description: examData.description || '',
          type: examData.type || 'past',
          year: examData.year || new Date().getFullYear(),
          duration: examData.duration || '',
          totalMarks: examData.totalMarks || '',
          passingMarks: examData.passingMarks || '',
          instructions: examData.instructions || '',
          schoolName: examData.schoolName || '',
          unit: examData.unit || examData.chapter || '',
          gradeLevel: examData.gradeLevel || '12',
          numberOfQuestions: examData.questions?.length || 10,
          department: examData.department || autoDepartment
        });

        setActiveExamType(examData.type || 'past');

        if (examData.questions && examData.questions.length > 0) {
          const loadedQuestions = examData.questions.map((q, idx) => ({
            id: idx + 1,
            text: q.questionText || '',
            type: q.questionType || 'multipleChoice',
            options: q.options || ['', '', '', ''],
            correctAnswer: q.correctAnswer,
            marks: q.marks || 1,
            blankAnswer: q.correctAnswer || '',
            workOutAnswer: q.correctAnswer || '',
            explanation: q.explanation || '',
            imageFile: null,
            imagePreview: null,
            imageUrl: q.imageUrl || null
          }));
          setQuestions(loadedQuestions);
        }

        toast.info('Loading exam data for editing...');
      } else {
        toast.error(data.error?.message || 'Failed to load exam');
      }
    } catch (error) {
      console.error('Error loading exam:', error);
      toast.error('Failed to load exam data');
    } finally {
      setLoadingExam(false);
    }
  };

  const safeParseInt = (value, defaultValue = 0) => {
    if (!value || value === '') return defaultValue;
    const parsed = parseInt(value);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedTypes.includes(fileExt)) {
        toast.error('Please select PDF, DOC, DOCX, PPT, or PPTX file');
        event.target.value = '';
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        event.target.value = '';
        return;
      }
      setSelectedFile(file);
      toast.success(`File selected: ${file.name}`);
    }
  };

  const generateQuestions = () => {
    const numQuestions = examDetails.numberOfQuestions || 10;
    if (numQuestions > 200) {
      toast.warning('Maximum 200 questions allowed');
      return;
    }
    const newQuestions = [];
    const defaultType = isLimitedQuestions ? 'multipleChoice' : 'multipleChoice';
    for (let i = 1; i <= numQuestions; i++) {
      newQuestions.push({
        id: i,
        text: '',
        type: defaultType,
        options: ['', '', '', ''],
        correctAnswer: 0,
        marks: 1,
        blankAnswer: '',
        workOutAnswer: '',
        explanation: '',
        imageFile: null,
        imagePreview: null,
        imageUrl: null
      });
    }
    setQuestions(newQuestions);
    toast.info(`${numQuestions} question slots created. Fill in the details.`);
  };

  const handleAddQuestion = () => {
    if (questions.length >= 200) {
      toast.warning('Maximum 200 questions allowed');
      return;
    }
    const defaultType = isLimitedQuestions ? 'multipleChoice' : 'multipleChoice';
    setQuestions([...questions, {
      id: questions.length + 1,
      text: '',
      type: defaultType,
      options: ['', '', '', ''],
      correctAnswer: 0,
      marks: 1,
      blankAnswer: '',
      workOutAnswer: '',
      explanation: '',
      imageFile: null,
      imagePreview: null,
      imageUrl: null
    }]);
  };

  const handleRemoveQuestion = (id) => {
    if (questions.length > 1) {
      setQuestions(questions.filter(q => q.id !== id));
      toast.info('Question removed');
    } else {
      toast.warning('At least one question is required');
    }
  };

  const handleQuestionChange = (id, field, value) => {
    setQuestions(prevQuestions => {
      const updated = prevQuestions.map(q => q.id === id ? { ...q, [field]: value } : q);
      console.log(`🔄 Question ${id} updated - ${field}:`, field === 'imageFile' ? value?.name : value);
      return updated;
    });
  };

  const handleOptionChange = (qId, optIndex, value) => {
    setQuestions(prevQuestions => prevQuestions.map(q =>
      q.id === qId ? {
        ...q,
        options: q.options.map((opt, idx) => idx === optIndex ? value : opt)
      } : q
    ));
  };

  const handleViewUploadedFile = () => {
    if (uploadedFileUrl) {
      window.open(uploadedFileUrl, '_blank');
    } else if (selectedFile) {
      const fileUrl = URL.createObjectURL(selectedFile);
      window.open(fileUrl, '_blank');
    } else {
      toast.error('No file to view');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!examDetails.title.trim()) {
      toast.error('Please enter exam title');
      return;
    }

    const durationNum = safeParseInt(examDetails.duration);
    const totalMarksNum = safeParseInt(examDetails.totalMarks);
    const passingMarksNum = safeParseInt(examDetails.passingMarks);
    const yearNum = safeParseInt(examDetails.year, new Date().getFullYear());

    if (durationNum <= 0) {
      toast.error('Duration must be a valid positive number');
      return;
    }
    if (totalMarksNum <= 0) {
      toast.error('Total marks must be a valid positive number');
      return;
    }
    if (passingMarksNum <= 0) {
      toast.error('Passing marks must be a valid positive number');
      return;
    }
    if (passingMarksNum > totalMarksNum) {
      toast.error('Passing marks cannot be greater than total marks');
      return;
    }

    // Year validation for Past, Model, Mock exams
    if (showYear) {
      if (!examDetails.year) {
        toast.error('Please enter Year');
        return;
      }
      if (yearNum < 1900 || yearNum > 2100) {
        toast.error('Year must be between 1900 and 2100');
        return;
      }
    }

    // Unit validation - only for regular Quiz
    if (showUnit && !examDetails.unit) {
      toast.error('Please select a Unit for this quiz');
      return;
    }

    // Grade validation - only for Quiz
    if (showGrade && !examDetails.gradeLevel) {
      toast.error('Please select Grade Level');
      return;
    }

    // Validate questions based on type
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        toast.error(`Please enter text for question ${i + 1}`);
        return;
      }
      if (q.type === 'multipleChoice') {
        const hasEmptyOption = q.options.some(opt => !opt.trim());
        if (hasEmptyOption) {
          toast.error(`Please fill all options for question ${i + 1}`);
          return;
        }
        if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
          toast.error(`Please select correct answer for question ${i + 1}`);
          return;
        }
      }
      if (q.type === 'fillBlank' && !q.blankAnswer.trim()) {
        toast.error(`Please enter the correct answer for fill-in-the-blank question ${i + 1}`);
        return;
      }
      if (q.type === 'workOut' && !q.workOutAnswer.trim()) {
        toast.error(`Please enter the correct answer for work-out question ${i + 1}`);
        return;
      }
      if (!q.explanation.trim()) {
        toast.error(`Please enter explanation for question ${i + 1}`);
        return;
      }
    }

    setUploading(true);

    try {
      const token = localStorage.getItem('token');

      // DEBUG: Check questions state at the start of submission
      console.log('🔍 [DEBUG] Questions state at submission start:', questions.map(q => ({
        id: q.id,
        hasImageFile: !!q.imageFile,
        imageFile: q.imageFile,
        imageFileName: q.imageFile?.name
      })));

      const examData = {
        title: examDetails.title.trim(),
        description: examDetails.description || '',
        type: activeExamType,
        subject: selectedSubject,
        department: autoDepartment,
        duration: durationNum,
        totalMarks: totalMarksNum,
        passingMarks: passingMarksNum,
        gradeLevel: isScholasticAptitude ? 12 : (activeExamType === 'quiz' ? safeParseInt(examDetails.gradeLevel, 12) : 12),
        unit: (showUnit && activeExamType === 'quiz') ? examDetails.unit : null,
        isScholasticAptitude: isScholasticAptitude
      };

      // Add year for Past, Model, Mock exams
      if (showYear) {
        examData.year = yearNum;
      }

      if (showSchool && examDetails.schoolName) {
        examData.schoolName = examDetails.schoolName;
      }

      let examResponse;
      let examId;

      if (isEditMode && effectiveEditExamId) {
        examResponse = await fetch(`${API_URL}/exams/${effectiveEditExamId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(examData)
        });
        const examResult = await examResponse.json();
        if (!examResult.success) throw new Error(examResult.error?.message || 'Failed to update exam');
        examId = effectiveEditExamId;
        toast.success(`Exam updated successfully!`);

        if (selectedFile) {
          const formData = new FormData();
          formData.append('examFile', selectedFile);
          const uploadResponse = await fetch(`${API_URL}/exams/${examId}/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
          });
          const uploadData = await uploadResponse.json();
          if (uploadData.success && uploadData.data?.fileUrl) {
            setUploadedFileUrl(uploadData.data.fileUrl);
          }
          toast.success('File uploaded successfully!');
        }
      } else {
        if (selectedFile) {
          const formData = new FormData();
          formData.append('examFile', selectedFile);
          Object.keys(examData).forEach(key => {
            if (examData[key] !== null && examData[key] !== undefined) {
              formData.append(key, examData[key]);
            }
          });

          examResponse = await fetch(`${API_URL}/exams`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
          });
        } else {
          examResponse = await fetch(`${API_URL}/exams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(examData)
          });
        }

        const examResult = await examResponse.json();
        if (!examResult.success) throw new Error(examResult.error?.message || 'Failed to create exam');
        examId = examResult.data.id;
        if (examResult.data.fileUrl) {
          setUploadedFileUrl(examResult.data.fileUrl);
        }
        toast.success(`${activeExamType === 'quiz' ? 'Quiz' : 'Exam'} created as DRAFT!`);
      }

      // Upload question images first
      console.log('📤 Starting to upload question images...');
      console.log('📤 ExamId:', examId);
      console.log('📤 Total questions:', questions.length);
      console.log('📤 Questions state:', questions.map(q => ({
        id: q.id,
        text: q.text.substring(0, 30) + '...',
        hasImageFile: !!q.imageFile,
        hasImageUrl: !!q.imageUrl,
        hasImagePreview: !!q.imagePreview,
        imageFileName: q.imageFile?.name
      })));
      console.log('📤 Questions with imageFile:', questions.filter(q => q.imageFile).length);

      const questionsWithImages = await Promise.all(questions.map(async (q, index) => {
        let imageUrl = q.imageUrl; // Keep existing URL if editing

        if (q.imageFile) {
          console.log(`📸 Uploading image for question ${index + 1}...`);
          console.log(`📸 File details:`, {
            name: q.imageFile.name,
            size: q.imageFile.size,
            type: q.imageFile.type
          });

          try {
            const imageFormData = new FormData();
            imageFormData.append('questionImage', q.imageFile);

            console.log(`📤 Sending request to: ${API_URL}/exams/${examId}/question-image`);

            const imageResponse = await fetch(`${API_URL}/exams/${examId}/question-image`, {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${token}` },
              body: imageFormData
            });

            console.log(`📥 Response status for question ${index + 1}:`, imageResponse.status);

            if (!imageResponse.ok) {
              const errorText = await imageResponse.text();
              console.error(`❌ HTTP Error ${imageResponse.status}:`, errorText);
              throw new Error(`Upload failed with status ${imageResponse.status}`);
            }

            const imageData = await imageResponse.json();
            console.log(`📥 Response data for question ${index + 1}:`, imageData);

            if (imageData.success && imageData.data?.imageUrl) {
              imageUrl = imageData.data.imageUrl;
              console.log(`✅ Image uploaded for question ${index + 1}:`, imageUrl);
              toast.success(`Image uploaded for question ${index + 1}`);
            } else {
              console.error(`❌ Image upload failed for question ${index + 1}:`, imageData);
              toast.error(`Image upload failed for question ${index + 1}: ${imageData.error?.message || 'Unknown error'}`);
            }
          } catch (error) {
            console.error(`❌ Exception uploading image for question ${index + 1}:`, error);
            toast.warning(`Image upload failed for question ${index + 1}: ${error.message}`);
          }
        } else if (q.imageUrl) {
          console.log(`ℹ️ Question ${index + 1} keeping existing image:`, q.imageUrl);
        } else {
          console.log(`ℹ️ Question ${index + 1} has no image`);
        }

        let correctAnswer = '';
        if (q.type === 'multipleChoice') {
          const correctIndex = safeParseInt(q.correctAnswer, 0);
          correctAnswer = q.options[correctIndex] || '';
        } else if (q.type === 'trueFalse') {
          correctAnswer = q.correctAnswer === 'true' ? 'True' : 'False';
        } else if (q.type === 'fillBlank') {
          correctAnswer = q.blankAnswer;
        } else if (q.type === 'workOut') {
          correctAnswer = q.workOutAnswer;
        }

        return {
          questionText: q.text,
          questionType: q.type,
          options: q.type === 'multipleChoice' ? q.options : null,
          correctAnswer: correctAnswer,
          marks: safeParseInt(q.marks, 1),
          orderIndex: index + 1,
          explanation: q.explanation,
          imageUrl: imageUrl
        };
      }));

      console.log('📋 Questions with images prepared:', questionsWithImages.filter(q => q.imageUrl).length);
      console.log('Full questions data:', questionsWithImages);

      const questionsResponse = await fetch(`${API_URL}/exams/${examId}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ questions: questionsWithImages })
      });

      if (!questionsResponse.ok) {
        throw new Error('Failed to add questions');
      }

      const questionsResult = await questionsResponse.json();
      console.log('✅ Questions saved:', questionsResult);

      navigate('/dashboard/teacher', { state: { refresh: true, activeTab: 'exams' } });

    } catch (error) {
      console.error('Error saving exam:', error);
      toast.error(error.message || 'Failed to save exam');
    } finally {
      setUploading(false);
    }
  };

  if (loadingExam) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading exam data...</p>
      </div>
    );
  }

  const getSubjectDisplayLabel = () => {
    const option = subjectOptions.find(opt => opt.value === selectedSubject);
    if (option) return option.label;
    return selectedSubject;
  };

  return (
    <div className="create-exam-tab">
      {/* Edit Mode Banner */}
      {isEditMode && (
        <div className="edit-banner">
          <FaEdit className="edit-icon" />
          <span>Editing Exam: <strong>{examDetails.title || 'Untitled'}</strong></span>
        </div>
      )}

      {/* Exam Type Selector - 4 in one line */}
      <div className="exam-type-selector">
        {examTypes.map(type => (
          <button
            key={type.id}
            className={`exam-type-card ${activeExamType === type.id ? 'active' : ''}`}
            style={{
              borderColor: activeExamType === type.id ? type.borderColor : '#e2e8f0',
              background: activeExamType === type.id ? type.bgColor : 'white'
            }}
            onClick={() => {
              setActiveExamType(type.id);
              setExamDetails({ ...examDetails, type: type.id });
            }}
            type="button"
          >
            <div className="exam-type-icon" style={{ color: type.color }}>{type.icon}</div>
            <div className="exam-type-label" style={{ color: type.color }}>{type.label}</div>
            <div className="exam-type-source">{type.source}</div>
            <div className="exam-type-desc">{type.description}</div>
            <div className="exam-type-badge" style={{ background: type.color }}>
              {type.questionType}
            </div>
          </button>
        ))}
      </div>

      <div className="create-exam-wrapper">
        {/* Left Panel - File Upload */}
        <div className="exam-file-panel">
          <h3><FaUpload /> Exam File (Optional)</h3>
          <div className="file-upload-area" onClick={() => document.getElementById('examFile').click()}>
            <input type="file" id="examFile" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={handleFileSelect} style={{ display: 'none' }} />
            <FaUpload className="upload-icon" />
            <h4>Click to upload exam file</h4>
            <p>PDF, Word, or PowerPoint files (Max 50MB)</p>
          </div>
          {selectedFile && (
            <div className="selected-file">
              <FaFileAlt className="file-icon" />
              <span>{selectedFile.name}</span>
              <div className="file-actions">
                <button type="button" className="view-file" onClick={handleViewUploadedFile}>
                  <FaEye /> View
                </button>
                <button type="button" className="remove-file" onClick={() => setSelectedFile(null)}>×</button>
              </div>
            </div>
          )}
          <div className="exam-info-card" style={{ background: isScholasticAptitude ? '#F4ECF7' : currentType?.bgColor, borderLeftColor: isScholasticAptitude ? '#8e44ad' : currentType?.color }}>
            <h4 style={{ color: isScholasticAptitude ? '#8e44ad' : currentType?.color }}>
              {isScholasticAptitude ? '🧠 Scholastic Aptitude Info' :
                activeExamType === 'past' ? '📋 Past Exam Info' :
                  activeExamType === 'model' ? '📋 Model Exam Info' :
                    activeExamType === 'mock' ? '🧪 Mock Exam Info' : '📋 Quiz Info'}
            </h4>
            <p><strong>Subject:</strong> {getSubjectDisplayLabel()}</p>
            <p><strong>Department:</strong> {autoDepartment}</p>
            <p><strong>Source:</strong> {isScholasticAptitude ? 'Teacher Created - SA Prep' : currentType?.source}</p>
            {currentType?.autoGrade && (
              <p><strong>Grade Level:</strong> Grade {currentType.autoGrade} (Auto-set)</p>
            )}
            {showUnit && !isScholasticAptitude && <p><strong>Unit:</strong> Required (Select from dropdown)</p>}
            {isScholasticAptitude && activeExamType === 'quiz' && <p><strong>Practice Mode:</strong> No unit selection - Practice questions for SA</p>}
            {showYear && <p><strong>Year:</strong> Required (Enter any year 1900-2100)</p>}
            <div className="info-note">
              <FaInfoCircle /> Exam will be saved as DRAFT. Publish it later to make visible to students.
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="exam-form-panel">
          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>
                {isScholasticAptitude ? '🧠 Scholastic Aptitude Details' :
                  activeExamType === 'past' ? '📜 Past Exam Details' :
                    activeExamType === 'model' ? '📝 Model Exam Details' :
                      activeExamType === 'mock' ? '🧪 Mock Exam Details' : '📋 Quiz Details'}
              </h3>

              <div className="form-group">
                <label>Exam Title <span className="required">*</span></label>
                <input
                  type="text"
                  value={examDetails.title}
                  onChange={(e) => setExamDetails({ ...examDetails, title: e.target.value })}
                  placeholder={isScholasticAptitude ?
                    (isEnglishTeacher ? 'e.g., SA English Part - Practice Test 1' : 'e.g., SA Mathematics Part - Practice Test 1') :
                    `e.g., ${selectedSubject} ${activeExamType === 'quiz' ? 'Unit 1 Quiz' : `${activeExamType === 'past' ? 'National Exam' : activeExamType === 'model' ? 'Model Exam' : 'Mock Exam'} ${examDetails.year || '2024'}`}`}
                  required
                />
              </div>

              <div className="form-row">
                {hasSubjectDropdown ? (
                  <div className="form-group">
                    <label>Subject <span className="required">*</span></label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="subject-select"
                      style={{ borderColor: isScholasticAptitude ? '#8e44ad' : primaryColor }}
                    >
                      {subjectOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <small className="subject-hint">
                      {isScholasticAptitude ?
                        '🧠 Scholastic Aptitude questions prepare students for university entrance exams (Grade 12 only)' :
                        `📚 Standard ${selectedSubject} curriculum`}
                    </small>
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Subject</label>
                    <input type="text" value={teacherSubject} disabled className="readonly-input" />
                  </div>
                )}

                <div className="form-group">
                  <label>Department</label>
                  <input type="text" value={autoDepartment} disabled className="readonly-input" />
                </div>
              </div>

              <div className="form-row">
                {/* Year Input - Manual (1900-2100) */}
                {showYear && (
                  <div className="form-group">
                    <label>Year <span className="required">*</span></label>
                    <input
                      type="number"
                      value={examDetails.year}
                      onChange={(e) => setExamDetails({ ...examDetails, year: e.target.value })}
                      placeholder="e.g., 2024"
                      min="1900"
                      max="2100"
                      step="1"
                      required
                    />
                    <small className="year-hint">Enter any year between 1900 and 2100</small>
                  </div>
                )}

                {showSchool && (
                  <div className="form-group">
                    <label>School Name</label>
                    <input
                      type="text"
                      value={examDetails.schoolName}
                      onChange={(e) => setExamDetails({ ...examDetails, schoolName: e.target.value })}
                      placeholder="e.g., Addis Ababa Preparatory School"
                    />
                  </div>
                )}

                {/* Grade Level - Auto-filled for Past, Model, Mock */}
                {currentType?.autoGrade && (
                  <div className="form-group">
                    <label>Grade Level</label>
                    <input
                      type="text"
                      value={`Grade ${currentType.autoGrade} (Auto-set for ${currentType.label})`}
                      disabled
                      className="readonly-input"
                      style={{ background: `${currentType.color}15`, color: currentType.color, fontWeight: 'bold' }}
                    />
                  </div>
                )}

                {/* Grade Level - User selects for Quiz only */}
                {showGrade && (
                  <div className="form-group">
                    <label>Grade Level <span className="required">*</span></label>
                    <select
                      value={examDetails.gradeLevel}
                      onChange={(e) => setExamDetails({ ...examDetails, gradeLevel: e.target.value })}
                      required
                    >
                      <option value="">Select Grade</option>
                      {gradeOptions.map(grade => (
                        <option key={grade} value={grade}>Grade {grade}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Unit field - Only for regular Quiz */}
                {showUnit && (
                  <div className="form-group">
                    <label>Unit <span className="required">*</span></label>
                    <select
                      value={examDetails.unit}
                      onChange={(e) => setExamDetails({ ...examDetails, unit: e.target.value })}
                      required
                    >
                      {UNITS.map(unit => (
                        <option key={unit.value} value={unit.value} disabled={!unit.value}>
                          {unit.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* SA Quiz Info - No Unit */}
                {isScholasticAptitude && activeExamType === 'quiz' && (
                  <div className="form-group">
                    <label>Practice Mode</label>
                    <input
                      type="text"
                      value="Full Syllabus Practice (No Unit Selection)"
                      disabled
                      className="readonly-input"
                      style={{ background: '#fef2f0', color: '#e74c3c', fontWeight: 'bold' }}
                    />
                    <small>SA Quizzes cover all units for comprehensive practice</small>
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><FaClock /> Duration (minutes) <span className="required">*</span></label>
                  <input
                    type="number"
                    value={examDetails.duration}
                    onChange={(e) => setExamDetails({ ...examDetails, duration: e.target.value })}
                    placeholder="e.g., 30"
                    required
                  />
                </div>
                <div className="form-group">
                  <label><FaStar /> Total Marks <span className="required">*</span></label>
                  <input
                    type="number"
                    value={examDetails.totalMarks}
                    onChange={(e) => setExamDetails({ ...examDetails, totalMarks: e.target.value })}
                    placeholder="e.g., 20"
                    required
                  />
                </div>
                <div className="form-group">
                  <label><FaCheckCircle /> Passing Marks <span className="required">*</span></label>
                  <input
                    type="number"
                    value={examDetails.passingMarks}
                    onChange={(e) => setExamDetails({ ...examDetails, passingMarks: e.target.value })}
                    placeholder="e.g., 10"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label><FaInfoCircle /> Instructions for Students</label>
                <textarea
                  rows="3"
                  value={examDetails.instructions}
                  onChange={(e) => setExamDetails({ ...examDetails, instructions: e.target.value })}
                  placeholder="Enter exam instructions for students..."
                />
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  rows="2"
                  value={examDetails.description}
                  onChange={(e) => setExamDetails({ ...examDetails, description: e.target.value })}
                  placeholder="Brief description of the exam..."
                />
              </div>
            </div>

            {/* Questions Section */}
            <div className="form-section">
              <div className="section-header">
                <h3><FaQuestionCircle /> Questions ({questions.length})</h3>
                <div className="header-buttons">
                  <div className="slot-selector">
                    <label className="slot-label">Question Slots:</label>
                    <select
                      value={examDetails.numberOfQuestions}
                      onChange={(e) => setExamDetails({ ...examDetails, numberOfQuestions: parseInt(e.target.value) })}
                      className="slot-select"
                    >
                      {QUESTION_SLOTS.map(slot => (
                        <option key={slot} value={slot}>{slot} Questions</option>
                      ))}
                    </select>
                    <button type="button" className="btn-generate-slots" onClick={generateQuestions}>
                      <FaListOl /> Generate
                    </button>
                  </div>
                  <button type="button" className="btn-add-question" onClick={handleAddQuestion}>
                    <FaPlus /> Add Question
                  </button>
                </div>
              </div>

              {questions.map((q, index) => {
                const questionTypes = availableQuestionTypes;
                return (
                  <div key={q.id} className="question-card">
                    <div className="question-header">
                      <div className="question-number">
                        <span className="num-badge">{index + 1}</span>
                        {questionTypes.length > 1 && (
                          <select
                            value={q.type}
                            onChange={(e) => handleQuestionChange(q.id, 'type', e.target.value)}
                            className="question-type-select"
                            style={{ borderColor: questionTypes.find(t => t.value === q.type)?.color }}
                          >
                            {questionTypes.map(type => (
                              <option key={type.value} value={type.value}>
                                {type.icon} {type.label}
                              </option>
                            ))}
                          </select>
                        )}
                        {questionTypes.length === 1 && (
                          <span className="question-type-badge" style={{ background: questionTypes[0].color }}>
                            {questionTypes[0].icon} {questionTypes[0].label}
                          </span>
                        )}
                      </div>
                      {questions.length > 1 && (
                        <button type="button" className="btn-remove-question" onClick={() => handleRemoveQuestion(q.id)}>
                          <FaTrash /> Remove
                        </button>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Question Text <span className="required">*</span></label>
                      <textarea
                        rows="2"
                        value={q.text}
                        onChange={(e) => handleQuestionChange(q.id, 'text', e.target.value)}
                        placeholder="Enter question text"
                        required
                      />
                    </div>

                    {/* Image Upload for Question */}
                    <div className="form-group">
                      <label><FaUpload /> Question Image/Diagram (Optional)</label>
                      <div className="question-image-upload">
                        <input
                          type="file"
                          id={`question-image-${q.id}`}
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            console.log('📸 File input changed:', file ? file.name : 'No file');
                            if (file) {
                              console.log('📸 File details:', {
                                name: file.name,
                                size: file.size,
                                type: file.type
                              });
                              if (file.size > 5 * 1024 * 1024) {
                                toast.error('Image size must be less than 5MB');
                                e.target.value = '';
                                return;
                              }
                              console.log(`📸 Setting imageFile for question ${q.id}`);
                              handleQuestionChange(q.id, 'imageFile', file);
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                console.log(`📸 Preview generated for question ${q.id}`);
                                handleQuestionChange(q.id, 'imagePreview', reader.result);
                                toast.success(`Image selected: ${file.name}`);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          style={{ display: 'none' }}
                        />
                        <button
                          type="button"
                          className="btn-upload-image"
                          onClick={() => document.getElementById(`question-image-${q.id}`).click()}
                        >
                          <FaUpload /> {q.imagePreview || q.imageUrl ? 'Change Image' : 'Upload Image'}
                        </button>
                        {(q.imagePreview || q.imageUrl) && (
                          <div className="image-preview-container">
                            <div className="image-preview-header">
                              <span className="image-status">✅ Image Selected</span>
                              <span className="image-size">{q.imageFile ? `${(q.imageFile.size / 1024).toFixed(1)} KB` : 'Existing'}</span>
                            </div>
                            <img
                              src={q.imagePreview || q.imageUrl}
                              alt="Question"
                              className="question-image-preview"
                            />
                            <button
                              type="button"
                              className="btn-remove-image"
                              onClick={() => {
                                handleQuestionChange(q.id, 'imageFile', null);
                                handleQuestionChange(q.id, 'imagePreview', null);
                                handleQuestionChange(q.id, 'imageUrl', null);
                                const input = document.getElementById(`question-image-${q.id}`);
                                if (input) input.value = '';
                                toast.info('Image removed');
                              }}
                            >
                              <FaTrash /> Remove
                            </button>
                          </div>
                        )}
                      </div>
                      <small className="image-hint">Upload diagrams, charts, or images for this question (Max 5MB)</small>
                    </div>

                    <div className="form-group">
                      <label>Marks</label>
                      <input
                        type="number"
                        value={q.marks}
                        onChange={(e) => handleQuestionChange(q.id, 'marks', safeParseInt(e.target.value, 1))}
                        min="1"
                        step="0.5"
                      />
                    </div>

                    {/* Multiple Choice Options */}
                    {q.type === 'multipleChoice' && (
                      <div className="options-section">
                        <label>Answer Options <span className="required">*</span></label>
                        {q.options.map((opt, optIndex) => (
                          <div key={optIndex} className="option-row">
                            <span className="option-letter">{String.fromCharCode(65 + optIndex)}.</span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => handleOptionChange(q.id, optIndex, e.target.value)}
                              placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                            />
                            <label className="correct-label">
                              <input
                                type="radio"
                                name={`correct_${q.id}`}
                                checked={Number(q.correctAnswer) === optIndex}
                                onChange={() => handleQuestionChange(q.id, 'correctAnswer', optIndex)}
                              />
                              <FaCheckCircle /> Correct
                            </label>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* True/False Options */}
                    {q.type === 'trueFalse' && (
                      <div className="options-section true-false">
                        <label>Select Correct Answer <span className="required">*</span></label>
                        <div className="true-false-options">
                          <label className={`tf-option ${q.correctAnswer === 'true' ? 'selected' : ''}`}>
                            <input
                              type="radio"
                              name={`tf_${q.id}`}
                              checked={q.correctAnswer === 'true'}
                              onChange={() => handleQuestionChange(q.id, 'correctAnswer', 'true')}
                            />
                            <span className="tf-icon">✓</span> True
                          </label>
                          <label className={`tf-option ${q.correctAnswer === 'false' ? 'selected' : ''}`}>
                            <input
                              type="radio"
                              name={`tf_${q.id}`}
                              checked={q.correctAnswer === 'false'}
                              onChange={() => handleQuestionChange(q.id, 'correctAnswer', 'false')}
                            />
                            <span className="tf-icon">✗</span> False
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Fill in the Blank */}
                    {q.type === 'fillBlank' && (
                      <div className="options-section fill-blank">
                        <label>Correct Answer <span className="required">*</span></label>
                        <input
                          type="text"
                          value={q.blankAnswer}
                          onChange={(e) => handleQuestionChange(q.id, 'blankAnswer', e.target.value)}
                          placeholder="Enter the correct word/phrase for the blank"
                          className="blank-input"
                        />
                        <small>Students will need to fill in the blank with this exact answer.</small>
                      </div>
                    )}

                    {/* Work Out / Short Answer */}
                    {q.type === 'workOut' && (
                      <div className="options-section work-out">
                        <label>Correct Answer / Solution <span className="required">*</span></label>
                        <textarea
                          rows="3"
                          value={q.workOutAnswer}
                          onChange={(e) => handleQuestionChange(q.id, 'workOutAnswer', e.target.value)}
                          placeholder="Enter the correct answer or expected solution..."
                          className="workout-input"
                        />
                        <small>This is the reference answer for grading.</small>
                      </div>
                    )}

                    {/* Explanation */}
                    <div className="form-group">
                      <label><FaInfoCircle /> Explanation <span className="required">*</span></label>
                      <textarea
                        rows="2"
                        value={q.explanation}
                        onChange={(e) => handleQuestionChange(q.id, 'explanation', e.target.value)}
                        placeholder="Explain why the correct answer is right..."
                        required
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate('/dashboard/teacher')}>
                Cancel
              </button>
              <button type="submit" className="btn-submit" style={{ background: isScholasticAptitude ? '#8e44ad' : currentType?.color }} disabled={uploading}>
                {uploading ? <FaSpinner className="spinning" /> : <FaSave />}
                {isEditMode ? ' Update Exam' : ' Save as Draft'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .create-exam-tab { 
          padding: 24px; 
          max-width: 1400px; 
          margin: 0 auto; 
          background: #f8fafc;
          min-height: 100vh;
        }
        
        .edit-banner {
          background: linear-gradient(135deg, #e3f2fd, #bbdef5);
          border-radius: 12px;
          padding: 12px 20px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-left: 4px solid #2196f3;
        }
        .edit-icon { color: #2196f3; font-size: 18px; }
        .edit-banner span { color: #1565c0; font-size: 14px; }
        
        .exam-type-selector { 
          display: grid; 
          grid-template-columns: repeat(4, 1fr); 
          gap: 16px; 
          margin-bottom: 28px; 
        }
        
        .exam-type-card { 
          padding: 20px 16px; 
          border: 2px solid #e2e8f0; 
          border-radius: 20px; 
          cursor: pointer; 
          transition: all 0.3s ease; 
          background: white; 
          text-align: left;
        }
        
        .exam-type-card:hover { 
          transform: translateY(-4px); 
          box-shadow: 0 12px 24px -12px rgba(0,0,0,0.15);
        }
        
        .exam-type-card.active { 
          box-shadow: 0 8px 20px -8px rgba(0,0,0,0.15);
        }
        
        .exam-type-icon { font-size: 28px; display: block; margin-bottom: 10px; }
        .exam-type-label { font-size: 16px; font-weight: 700; display: block; margin-bottom: 6px; }
        .exam-type-source { font-size: 10px; display: block; margin-bottom: 8px; font-weight: 500; color: #64748b; }
        .exam-type-desc { font-size: 11px; color: #64748b; line-height: 1.4; }
        .exam-type-badge { 
          display: inline-block; 
          margin-top: 10px; 
          padding: 3px 10px; 
          border-radius: 20px; 
          font-size: 10px; 
          color: white;
          font-weight: 500;
        }
        
        .create-exam-wrapper { display: grid; grid-template-columns: 300px 1fr; gap: 24px; }
        
        .exam-file-panel { 
          background: white; 
          border-radius: 20px; 
          padding: 20px; 
          box-shadow: 0 4px 12px rgba(0,0,0,0.05); 
          position: sticky; 
          top: 20px; 
          height: fit-content; 
          border: 1px solid #e2e8f0;
        }
        
        .exam-file-panel h3 { font-size: 16px; font-weight: 600; margin-bottom: 16px; color: #1e293b; display: flex; align-items: center; gap: 8px; }
        
        .file-upload-area { 
          border: 2px dashed #cbd5e1; 
          border-radius: 16px; 
          padding: 28px 16px; 
          text-align: center; 
          cursor: pointer; 
          transition: all 0.3s ease; 
          background: #f8fafc; 
          margin-bottom: 16px;
        }
        
        .file-upload-area:hover { border-color: #27ae60; background: #f0fdf4; }
        .upload-icon { font-size: 36px; color: #27ae60; margin-bottom: 10px; }
        .file-upload-area h4 { font-size: 13px; margin: 6px 0; color: #1e293b; }
        .file-upload-area p { font-size: 10px; color: #64748b; margin: 0; }
        
        .selected-file { 
          display: flex; 
          align-items: center; 
          justify-content: space-between;
          gap: 8px; 
          padding: 8px 12px; 
          background: #e8f8f5; 
          border-radius: 10px; 
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .file-icon { color: #27ae60; font-size: 16px; }
        .selected-file span { flex: 1; font-size: 12px; color: #1e293b; }
        .file-actions { display: flex; gap: 8px; }
        .view-file { background: #3498db; color: white; border: none; padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 11px; display: flex; align-items: center; gap: 4px; }
        .remove-file { background: #e74c3c; color: white; border: none; width: 24px; height: 24px; border-radius: 6px; cursor: pointer; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; }
        
        .exam-info-card { margin-top: 16px; padding: 14px; border-radius: 12px; border-left: 3px solid; }
        .exam-info-card h4 { margin: 0 0 10px 0; font-size: 13px; }
        .exam-info-card p { margin: 6px 0; font-size: 11px; color: #334155; }
        .info-note { margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(0,0,0,0.05); font-size: 10px; color: #e67e22; display: flex; align-items: center; gap: 6px; }
        
        .exam-form-panel { 
          background: white; 
          border-radius: 20px; 
          padding: 24px; 
          box-shadow: 0 4px 12px rgba(0,0,0,0.05); 
          border: 1px solid #e2e8f0;
        }
        
        .form-section { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px solid #e2e8f0; }
        .form-section h3 { margin-bottom: 20px; color: #1e293b; font-size: 17px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
        
        .form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px; }
        .form-group { margin-bottom: 16px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; color: #334155; font-size: 12px; }
        .required { color: #e74c3c; margin-left: 4px; }
        
        .form-group input, .form-group select, .form-group textarea { 
          width: 100%; 
          padding: 10px 12px; 
          border: 1px solid #cbd5e1; 
          border-radius: 10px; 
          font-size: 13px; 
          transition: all 0.2s;
          font-family: inherit;
        }
        
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { 
          outline: none; 
          border-color: #27ae60; 
          box-shadow: 0 0 0 3px rgba(39,174,96,0.1);
        }
        
        .readonly-input { 
          background: #f1f5f9; 
          color: #64748b; 
          cursor: not-allowed; 
          border-color: #e2e8f0;
        }
        
        .subject-select { font-weight: 500; }
        .subject-hint { display: block; font-size: 10px; color: #64748b; margin-top: 4px; }
        .year-hint { display: block; font-size: 10px; color: #64748b; margin-top: 4px; }
        
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
        .header-buttons { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        
        .slot-selector { display: flex; align-items: center; gap: 8px; background: #f1f5f9; padding: 4px 10px; border-radius: 40px; }
        .slot-label { font-size: 12px; font-weight: 500; color: #334155; }
        .slot-select { padding: 5px 10px; border: 1px solid #cbd5e1; border-radius: 20px; background: white; font-size: 12px; }
        .btn-generate-slots { background: #27ae60; color: white; border: none; padding: 5px 14px; border-radius: 20px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 500; transition: all 0.2s; }
        .btn-generate-slots:hover { background: #1e8449; }
        
        .btn-add-question { background: #27ae60; color: white; border: none; padding: 8px 14px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; transition: all 0.2s; }
        .btn-add-question:hover { background: #1e8449; transform: translateY(-1px); }
        
        .question-card { 
          background: #f8fafc; 
          border-radius: 16px; 
          padding: 18px; 
          margin-bottom: 18px; 
          border-left: 4px solid #27ae60; 
          transition: all 0.2s;
        }
        .question-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        
        .question-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }
        .question-number { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .num-badge { background: #27ae60; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; }
        
        .question-type-select { 
          padding: 5px 10px; 
          border-radius: 20px; 
          border: 1px solid; 
          background: white; 
          font-size: 11px; 
          cursor: pointer;
        }
        
        .question-type-badge {
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          color: white;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        
        .btn-remove-question { background: #e74c3c; color: white; border: none; padding: 5px 10px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 5px; font-size: 10px; transition: all 0.2s; }
        .btn-remove-question:hover { background: #c0392b; }
        
        .options-section { margin: 14px 0; padding: 14px; background: white; border-radius: 12px; border: 1px solid #e2e8f0; }
        .options-section label { display: block; margin-bottom: 10px; font-weight: 600; color: #334155; font-size: 12px; }
        
        .option-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
        .option-row input { flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px; min-width: 150px; }
        .option-letter { font-weight: bold; width: 22px; color: #27ae60; }
        .correct-label { display: flex; align-items: center; gap: 5px; white-space: nowrap; font-size: 11px; cursor: pointer; }
        
        .true-false-options { display: flex; gap: 15px; flex-wrap: wrap; }
        .tf-option { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border: 2px solid #e2e8f0; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
        .tf-option.selected { border-color: #27ae60; background: #e8f8f5; }
        .tf-icon { font-size: 16px; font-weight: bold; }
        
        .blank-input, .workout-input { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 13px; }
        .blank-input:focus, .workout-input:focus { outline: none; border-color: #27ae60; }
        
        /* Question Image Upload Styles */
        .question-image-upload { margin: 10px 0; }
        .btn-upload-image { 
          background: #3498db; 
          color: white; 
          border: none; 
          padding: 8px 16px; 
          border-radius: 8px; 
          cursor: pointer; 
          display: inline-flex; 
          align-items: center; 
          gap: 6px; 
          font-size: 12px; 
          font-weight: 500; 
          transition: all 0.2s; 
        }
        .btn-upload-image:hover { background: #2980b9; transform: translateY(-1px); }
        .image-preview-container { 
          margin-top: 12px; 
          padding: 12px; 
          background: white; 
          border-radius: 12px; 
          border: 1px solid #e2e8f0; 
        }
        .question-image-preview { 
          max-width: 100%; 
          max-height: 300px; 
          border-radius: 8px; 
          display: block; 
          margin-bottom: 10px; 
        }
        .btn-remove-image { 
          background: #e74c3c; 
          color: white; 
          border: none; 
          padding: 6px 12px; 
          border-radius: 6px; 
          cursor: pointer; 
          display: inline-flex; 
          align-items: center; 
          gap: 5px; 
          font-size: 11px; 
          transition: all 0.2s; 
        }
        .btn-remove-image:hover { background: #c0392b; }
        .image-hint { display: block; font-size: 10px; color: #64748b; margin-top: 6px; }
        
        .form-actions { display: flex; justify-content: flex-end; gap: 14px; margin-top: 28px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
        .btn-cancel { background: #e2e8f0; border: none; padding: 10px 22px; border-radius: 10px; cursor: pointer; font-weight: 500; transition: all 0.2s; color: #475569; font-size: 13px; }
        .btn-cancel:hover { background: #cbd5e1; }
        .btn-submit { border: none; color: white; padding: 10px 24px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 13px; transition: all 0.2s; }
        .btn-submit:hover { opacity: 0.9; transform: translateY(-1px); }
        
        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        .loading-container { text-align: center; padding: 60px; }
        .loading-spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: #27ae60; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
        
        @media (max-width: 1100px) {
          .exam-type-selector { grid-template-columns: repeat(2, 1fr); }
        }
        
        @media (max-width: 768px) { 
          .create-exam-tab { padding: 15px; }
          .create-exam-wrapper { grid-template-columns: 1fr; gap: 20px; }
          .exam-file-panel { position: static; padding: 16px; }
          .exam-form-panel { padding: 16px; }
          .exam-type-selector { grid-template-columns: 1fr; gap: 12px; }
          .form-row { grid-template-columns: 1fr; gap: 12px; }
          .section-header { flex-direction: column; align-items: stretch; }
          .question-header { flex-direction: column; align-items: flex-start; }
          .option-row { flex-direction: column; align-items: flex-start; }
          .option-row input { width: 100%; }
          .correct-label { margin-left: 28px; }
          .true-false-options { flex-direction: column; gap: 8px; }
          .form-actions { flex-direction: column-reverse; gap: 10px; }
          .btn-cancel, .btn-submit { width: 100%; justify-content: center; }
        }
        
        @media (max-width: 480px) {
          .create-exam-tab { padding: 10px; }
          .exam-file-panel, .exam-form-panel { padding: 12px; }
          .question-card { padding: 12px; }
          .options-section { padding: 10px; }
        }
      `}</style>
    </div>
  );
};

export default CreateExamTab;