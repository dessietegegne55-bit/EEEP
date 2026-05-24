// eeep-frontend/src/pages/auth/StudentRegister.js
// COMPLETE FIXED - Grade and Department as dropdowns (green theme), all blue removed
// COMPLETE FIXED - Supports both local and production

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaEye, FaEyeSlash, FaUser, FaUserFriends, FaEnvelope,
  FaLock, FaIdCard, FaGraduationCap, FaFlask, FaBook,
  FaSchool, FaPhone, FaMapMarkerAlt, FaVenusMars, FaCamera,
  FaArrowLeft, FaCheckCircle, FaExclamationTriangle
} from 'react-icons/fa';
import { API_URL } from '../../config/api.config';
import logo from '../../assets/images/logo.png';
import background from '../../assets/images/background.png';

const StudentRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    sex: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    idNumber: '',
    gradeLevel: '',
    department: '',
    schoolId: '',
    otherSchoolName: '',
    phone: '',
    address: ''
  });

  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [idPhoto, setIdPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [selectedSchoolType, setSelectedSchoolType] = useState('dropdown');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameMismatchError, setNameMismatchError] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const navigate = useNavigate();
  const greenColor = '#27ae60';
  const greenDark = '#1e8449';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';
  const redLight = '#fee2e2';

  // Radio button style for gender and school type (green, no blue)
  const radioInputStyle = {
    accentColor: greenColor,
    width: '16px',
    height: '16px',
    margin: '0 8px 0 0',
    cursor: 'pointer'
  };

  // Check mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch schools from public API
  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await fetch(`${API_URL}/public/schools`);
        const data = await response.json();
        if (data.success) {
          setSchools(data.data);
        } else {
          console.error('Failed to load schools:', data.error);
        }
      } catch (error) {
        console.error('Error fetching schools:', error);
        toast.error('Could not load schools. Please refresh the page.');
      } finally {
        setLoadingSchools(false);
      }
    };
    fetchSchools();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (nameMismatchError) setNameMismatchError(null);
  };

  // Phone number input handler - only allow numbers, +, spaces, and hyphens
  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // Allow only numbers, +, spaces, and hyphens
    const phoneRegex = /^[0-9+\s-]*$/;

    if (phoneRegex.test(value) || value === '') {
      setFormData({ ...formData, phone: value });
    }
    if (nameMismatchError) setNameMismatchError(null);
  };

  const handleSexChange = (value) => {
    setFormData({ ...formData, sex: value });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB');
        return;
      }
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPG, JPEG, and PNG files are allowed');
        return;
      }
      setIdPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSwitchToOtherSchool = () => {
    setSelectedSchoolType('other');
    setFormData({ ...formData, schoolId: '' });
    setNameMismatchError(null);
    toast.info('Now register as "Other School". Please upload your ID photo for verification.');
  };

  const handleSchoolTypeChange = (type) => {
    if (type === 'dropdown') {
      setSelectedSchoolType('dropdown');
      setIdPhoto(null);
      setPhotoPreview('');
      setNameMismatchError(null);
    } else {
      setSelectedSchoolType('other');
      setNameMismatchError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setNameMismatchError(null);

    // Validation - ALL THREE NAME FIELDS ARE REQUIRED
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!formData.fatherName.trim()) {
      toast.error('Father Name is required');
      return;
    }
    if (!formData.grandfatherName.trim()) {
      toast.error('Grandfather Name is required');
      return;
    }
    if (!formData.sex) {
      toast.error('Please select gender');
      return;
    }
    if (!formData.email.trim()) {
      toast.error('Email is required');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!formData.username.trim()) {
      toast.error('Username is required');
      return;
    }
    if (formData.username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (!formData.idNumber.trim()) {
      toast.error('ID Number is required');
      return;
    }
    if (!formData.gradeLevel) {
      toast.error('Please select grade level');
      return;
    }
    if (!formData.department) {
      toast.error('Please select department');
      return;
    }

    // School Validation
    let schoolIdToSend = null;
    let schoolNameToSend = '';
    let isOtherSchool = false;

    if (selectedSchoolType === 'dropdown') {
      if (!formData.schoolId) {
        toast.error('Please select your school');
        return;
      }
      const selectedSchool = schools.find(s => String(s.id) === String(formData.schoolId));
      if (!selectedSchool) {
        toast.error('Selected school not found. Please try again.');
        return;
      }
      schoolNameToSend = selectedSchool.schoolName;
      schoolIdToSend = parseInt(formData.schoolId, 10);
      isOtherSchool = false;
    } else {
      if (!formData.otherSchoolName.trim()) {
        toast.error('Please enter your school name');
        return;
      }
      schoolNameToSend = formData.otherSchoolName.trim();
      schoolIdToSend = null;
      isOtherSchool = true;

      if (!idPhoto) {
        toast.error('ID Photo is required for schools not in the list');
        return;
      }
    }

    setIsSubmitting(true);

    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name.trim());
    formDataToSend.append('fatherName', formData.fatherName.trim());
    formDataToSend.append('grandfatherName', formData.grandfatherName.trim());
    formDataToSend.append('sex', formData.sex);
    formDataToSend.append('email', formData.email.trim().toLowerCase());
    formDataToSend.append('username', formData.username.trim().toLowerCase());
    formDataToSend.append('password', formData.password);
    formDataToSend.append('idNumber', formData.idNumber.trim());
    formDataToSend.append('gradeLevel', formData.gradeLevel);
    formDataToSend.append('department', formData.department);
    formDataToSend.append('schoolId', schoolIdToSend === null ? '' : String(schoolIdToSend));
    formDataToSend.append('schoolName', schoolNameToSend);
    formDataToSend.append('isOtherSchool', String(isOtherSchool));
    if (formData.phone) formDataToSend.append('phone', formData.phone.trim());
    if (formData.address) formDataToSend.append('address', formData.address.trim());
    if (idPhoto) formDataToSend.append('idPhoto', idPhoto);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (data.success) {
        if (data.data?.autoApproved) {
          toast.success('Registration successful! Your account is automatically approved. You can now login.');
          navigate('/auth/student-login', {
            state: { message: 'Account approved! Please login with your credentials.' }
          });
        } else {
          toast.success('Registration submitted! Admin will review your ID photo. You will receive an email when approved.');
          navigate('/auth/student-login', {
            state: { message: 'Registration submitted. You will receive an email when your account is approved.' }
          });
        }
      } else {
        if (data.error === 'MISMATCH') {
          setNameMismatchError({
            message: data.message,
            schoolName: data.schoolName,
            schoolRecordName: data.schoolRecordName,
            schoolDepartment: data.schoolDepartment,
            yourName: data.yourName,
            yourDepartment: data.yourDepartment
          });
          return;
        }

        if (data.error === 'ID_NOT_FOUND') {
          toast.error('ID Number not found in school records. Please check your ID or select "My school is not listed".');
          return;
        }

        if (data.error === 'ID_PHOTO_REQUIRED') {
          toast.error('ID Photo Required! Please upload your student ID photo.');
          return;
        }

        if (data.error === 'USER_EXISTS') {
          toast.error('Email or username already exists. Please use different credentials.');
          return;
        }

        toast.error(data.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      toast.error('Registration failed. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showIdPhoto = selectedSchoolType === 'other';

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${background})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: isMobile ? 'scroll' : 'fixed',
      padding: isMobile ? '20px 16px' : '40px 20px'
    },
    container: {
      maxWidth: isMobile ? '100%' : '800px',
      margin: '0 auto'
    },
    registerBox: {
      background: '#ffffff',
      borderRadius: isMobile ? '16px' : '20px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
      padding: isMobile ? '24px' : '40px'
    },
    header: {
      textAlign: 'center',
      marginBottom: isMobile ? '24px' : '30px'
    },
    logo: {
      width: isMobile ? '60px' : '80px',
      height: isMobile ? '60px' : '80px',
      marginBottom: isMobile ? '16px' : '20px',
      objectFit: 'contain'
    },
    title: {
      color: greenColor,
      fontSize: isMobile ? '24px' : '28px',
      fontWeight: 'bold',
      marginBottom: '8px'
    },
    subtitle: {
      color: '#666666',
      fontSize: isMobile ? '13px' : '14px'
    },
    errorModal: {
      background: redLight,
      border: `1px solid #f5c6cb`,
      borderRadius: '12px',
      padding: isMobile ? '16px' : '20px',
      marginBottom: '20px',
      position: 'relative'
    },
    errorModalTitle: {
      color: '#721c24',
      marginTop: 0,
      marginBottom: '10px',
      fontSize: isMobile ? '16px' : '18px'
    },
    errorModalText: {
      color: '#721c24',
      marginBottom: '15px',
      fontSize: isMobile ? '13px' : '14px'
    },
    errorModalButton: {
      background: '#ffc107',
      color: '#856404',
      border: 'none',
      padding: isMobile ? '8px 16px' : '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: isMobile ? '13px' : '14px'
    },
    closeButton: {
      position: 'absolute',
      top: '10px',
      right: '15px',
      background: 'none',
      border: 'none',
      fontSize: '20px',
      cursor: 'pointer'
    },
    formRow: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr',
      gap: isMobile ? '12px' : '15px',
      marginBottom: '15px'
    },
    formRow2: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: isMobile ? '12px' : '15px',
      marginBottom: '15px'
    },
    formGroup: {
      marginBottom: '15px'
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#2c3e50',
      fontSize: isMobile ? '13px' : '14px'
    },
    inputWrapper: {
      position: 'relative'
    },
    inputIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: greenColor,
      fontSize: isMobile ? '14px' : '16px',
      zIndex: 1
    },
    input: {
      width: '100%',
      padding: isMobile ? '10px 14px 10px 40px' : '12px 16px 12px 42px',
      border: '1px solid #e0e0e0',
      borderRadius: '10px',
      fontSize: isMobile ? '14px' : '16px',
      transition: 'border-color 0.3s ease',
      outline: 'none',
      boxSizing: 'border-box'
    },
    // GREEN SELECT DROPDOWN (no blue)
    select: {
      width: '100%',
      padding: isMobile ? '10px 14px' : '12px 16px',
      border: `1px solid ${greenColor}`,
      borderRadius: '10px',
      fontSize: isMobile ? '14px' : '16px',
      background: '#ffffff',
      cursor: 'pointer',
      color: '#2c3e50',
      outline: 'none',
      transition: 'all 0.3s ease'
    },
    radioGroup: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: isMobile ? '15px' : '25px',
      marginTop: '8px'
    },
    radioLabel: {
      display: 'flex',
      alignItems: 'center',
      cursor: 'pointer',
      fontSize: isMobile ? '13px' : '14px',
      color: '#2c3e50'
    },
    passwordWrapper: {
      position: 'relative',
      width: '100%'
    },
    passwordToggle: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#999',
      fontSize: isMobile ? '16px' : '18px',
      padding: '0',
      zIndex: 2
    },
    formHint: {
      display: 'block',
      fontSize: isMobile ? '11px' : '12px',
      color: '#666666',
      marginTop: '5px'
    },
    photoUploadSection: {
      background: '#f8f9fa',
      padding: isMobile ? '15px' : '20px',
      borderRadius: '12px',
      marginBottom: '20px'
    },
    photoUploadContainer: {
      display: 'flex',
      gap: '20px',
      alignItems: 'center',
      flexWrap: 'wrap',
      flexDirection: isMobile ? 'column' : 'row'
    },
    photoPreview: {
      width: isMobile ? '100px' : '120px',
      height: isMobile ? '100px' : '120px',
      background: '#e0e0e0',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      margin: isMobile ? '0 auto' : '0'
    },
    previewImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    previewPlaceholder: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px',
      color: '#666666',
      fontSize: isMobile ? '12px' : '14px'
    },
    photoUploadControls: {
      flex: 1,
      textAlign: isMobile ? 'center' : 'left'
    },
    photoUploadLabel: {
      background: greenColor,
      color: '#ffffff',
      padding: isMobile ? '8px 16px' : '10px 20px',
      borderRadius: '8px',
      cursor: 'pointer',
      border: 'none',
      fontSize: isMobile ? '13px' : '14px',
      marginBottom: '8px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px'
    },
    registerBtn: {
      width: '100%',
      padding: isMobile ? '12px' : '14px',
      background: greenColor,
      color: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      fontSize: isMobile ? '15px' : '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'background 0.3s ease',
      marginTop: '20px'
    },
    registerFooter: {
      textAlign: 'center',
      marginTop: '20px',
      paddingTop: '20px',
      borderTop: '1px solid #e0e0e0',
      fontSize: isMobile ? '13px' : '14px'
    },
    link: {
      color: greenColor,
      textDecoration: 'none'
    },
    infoNotice: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginTop: '20px',
      padding: isMobile ? '12px' : '15px',
      background: greenLight,
      borderRadius: '10px',
      fontSize: isMobile ? '12px' : '13px',
      color: '#1e8449',
      flexWrap: 'wrap'
    },
    smallText: {
      fontSize: isMobile ? '11px' : '12px',
      color: '#666666',
      display: 'block',
      marginTop: '5px'
    },
    warningText: {
      color: redColor,
      fontSize: isMobile ? '11px' : '12px',
      marginTop: '5px'
    }
  };

  // Helper to render input with icon
  const renderInput = (name, placeholder, icon, type = 'text', required = true) => (
    <div style={styles.formGroup}>
      <label style={styles.label}>{placeholder} {required && '*'}</label>
      <div style={styles.inputWrapper}>
        <span style={styles.inputIcon}>{icon}</span>
        <input
          type={type}
          name={name}
          value={formData[name]}
          onChange={name === 'phone' ? handlePhoneChange : handleChange}
          style={styles.input}
          placeholder={name === 'phone' ? '+251 9XX XXX XXX' : `Enter ${placeholder.toLowerCase()}`}
          pattern={name === 'phone' ? '[0-9+\\s-]*' : undefined}
          inputMode={name === 'phone' ? 'tel' : undefined}
          required={required}
        />
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.registerBox}>
          <div style={styles.header}>
            <img src={logo} alt="EEEP Logo" style={styles.logo} />
            <h2 style={styles.title}>Student Registration</h2>
            <p style={styles.subtitle}>Create your account to get started</p>
          </div>

          {nameMismatchError && (
            <div style={styles.errorModal}>
              <button type="button" onClick={() => setNameMismatchError(null)} style={styles.closeButton}>×</button>
              <h3 style={styles.errorModalTitle}><FaExclamationTriangle /> Information Mismatch Detected!</h3>
              <p style={styles.errorModalText}>{nameMismatchError.message}</p>
              <button type="button" onClick={handleSwitchToOtherSchool} style={styles.errorModalButton}>
                Register as "My school is not listed"
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} encType="multipart/form-data">
            {/* Name Fields */}
            <div style={styles.formRow}>
              {renderInput('name', 'Name', <FaUser size={isMobile ? 14 : 16} />)}
              {renderInput('fatherName', 'Father Name', <FaUserFriends size={isMobile ? 14 : 16} />)}
              {renderInput('grandfatherName', 'Grandfather Name', <FaUserFriends size={isMobile ? 14 : 16} />)}
            </div>

            {/* Gender - GREEN RADIO BUTTONS (no blue) */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Gender *</label>
              <div style={styles.radioGroup}>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="sex"
                    value="Male"
                    checked={formData.sex === 'Male'}
                    onChange={() => handleSexChange('Male')}
                    style={radioInputStyle}
                  />
                  Male
                </label>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="sex"
                    value="Female"
                    checked={formData.sex === 'Female'}
                    onChange={() => handleSexChange('Female')}
                    style={radioInputStyle}
                  />
                  Female
                </label>
              </div>
            </div>

            {/* Email & Username */}
            <div style={styles.formRow2}>
              {renderInput('email', 'Email', <FaEnvelope size={isMobile ? 14 : 16} />, 'email')}
              {renderInput('username', 'Username', <FaUser size={isMobile ? 14 : 16} />)}
            </div>

            {/* Password Fields */}
            <div style={styles.formRow2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Password *</label>
                <div style={styles.passwordWrapper}>
                  <span style={styles.inputIcon}><FaLock size={isMobile ? 14 : 16} /></span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="Enter password"
                    minLength="8"
                    required
                  />
                  <button type="button" style={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Confirm Password *</label>
                <div style={styles.passwordWrapper}>
                  <span style={styles.inputIcon}><FaLock size={isMobile ? 14 : 16} /></span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="Confirm password"
                    required
                  />
                  <button type="button" style={styles.passwordToggle} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            {/* ID Number & Grade Level - DROPDOWN (green theme) */}
            <div style={styles.formRow2}>
              {renderInput('idNumber', 'ID Number', <FaIdCard size={isMobile ? 14 : 16} />)}
              <div style={styles.formGroup}>
                <label style={styles.label}>Grade Level *</label>
                <select
                  name="gradeLevel"
                  value={formData.gradeLevel}
                  onChange={handleChange}
                  style={styles.select}
                  required
                >
                  <option value="">Select Grade</option>
                  <option value="9">Grade 9</option>
                  <option value="10">Grade 10</option>
                  <option value="11">Grade 11</option>
                  <option value="12">Grade 12</option>
                </select>
              </div>
            </div>

            {/* Department - DROPDOWN (green theme) */}
            <div style={styles.formRow2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Department *</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  style={styles.select}
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Natural Science">🔬 Natural Science</option>
                  <option value="Social Science">📚 Social Science</option>
                </select>
              </div>
            </div>

            {/* School Selection with GREEN RADIO BUTTONS */}
            <div style={styles.formGroup}>
              <label style={styles.label}>School *</label>
              <div style={styles.radioGroup}>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="schoolType"
                    value="dropdown"
                    checked={selectedSchoolType === 'dropdown'}
                    onChange={() => handleSchoolTypeChange('dropdown')}
                    style={radioInputStyle}
                  />
                  <FaSchool /> Select from list
                </label>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="schoolType"
                    value="other"
                    checked={selectedSchoolType === 'other'}
                    onChange={() => handleSchoolTypeChange('other')}
                    style={radioInputStyle}
                  />
                  <FaSchool /> My school is not listed
                </label>
              </div>

              {selectedSchoolType === 'dropdown' && (
                <select
                  name="schoolId"
                  value={formData.schoolId}
                  onChange={handleChange}
                  style={{ ...styles.select, marginTop: '10px' }}
                  disabled={loadingSchools}
                >
                  <option value="">Select your school</option>
                  {schools.map(school => (
                    <option key={school.id} value={school.id}>{school.schoolName}</option>
                  ))}
                </select>
              )}

              {selectedSchoolType === 'other' && (
                <input
                  type="text"
                  name="otherSchoolName"
                  value={formData.otherSchoolName}
                  onChange={handleChange}
                  style={{ ...styles.input, marginTop: '10px' }}
                  placeholder="Enter your school name"
                  required
                />
              )}
              <small style={styles.formHint}>
                {selectedSchoolType === 'dropdown'
                  ? "Select your school. If your information matches school records, you will be automatically approved!"
                  : "ID Photo REQUIRED for verification. Admin will review your registration."}
              </small>
            </div>

            {/* ID Photo Upload */}
            {showIdPhoto && (
              <div style={styles.photoUploadSection}>
                <div style={styles.photoUploadContainer}>
                  <div style={styles.photoPreview}>
                    {photoPreview ? (
                      <img src={photoPreview} alt="ID Preview" style={styles.previewImage} />
                    ) : (
                      <div style={styles.previewPlaceholder}>
                        <FaCamera size={isMobile ? 32 : 40} />
                        <span>ID Photo</span>
                      </div>
                    )}
                  </div>
                  <div style={styles.photoUploadControls}>
                    <button type="button" onClick={() => document.getElementById('idPhotoInput').click()} style={styles.photoUploadLabel}>
                      <FaCamera /> Choose ID Photo *
                    </button>
                    <input type="file" id="idPhotoInput" accept="image/jpeg,image/jpg,image/png" onChange={handlePhotoChange} required={showIdPhoto} style={{ display: 'none' }} />
                    <small style={styles.smallText}>Max size: 2MB. Allowed: JPG, PNG</small>
                    {showIdPhoto && !idPhoto && <div style={styles.warningText}>ID Photo is required for verification</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Phone & Address */}
            <div style={styles.formRow2}>
              {renderInput('phone', 'Phone', <FaPhone size={isMobile ? 14 : 16} />, 'tel', false)}
              {renderInput('address', 'Address', <FaMapMarkerAlt size={isMobile ? 14 : 16} />, 'text', false)}
            </div>

            <button type="submit" style={styles.registerBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>
          </form>

          <div style={styles.registerFooter}>
            <p>Already have an account? <Link to="/auth/student-login" style={styles.link}>Login here</Link></p>
          </div>

          <div style={styles.infoNotice}>
            <FaCheckCircle size={isMobile ? 18 : 20} />
            <span>
              {selectedSchoolType === 'dropdown' && formData.schoolId
                ? "Grade 12 students from registered schools are automatically approved if your information matches school records!"
                : selectedSchoolType === 'other'
                  ? "Registration requires ID photo. Admin will review and approve within 24-48 hours."
                  : "Select your school to begin registration"}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input:focus, select:focus {
          outline: none;
        }
        select option:hover {
          background-color: ${greenColor}20;
        }
        @media (max-width: 480px) {
          input, select, button {
            font-size: 14px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentRegister;