// eeep-frontend/src/pages/admin/components/SubAdminTabs/CreateTeacherModal.js
// UPDATED - Labels: "Teacher Name", "Father Name", "Grandfather Name"

import React, { useState } from 'react';
import { FaTimes, FaChalkboardTeacher, FaGraduationCap, FaEnvelope, FaUser, FaInfoCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';

const CreateTeacherModal = ({ onClose, onCreate }) => {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    email: '',
    username: '',
    qualification: 'BSc',
    specialization: '',
    department: 'Natural Science',
    tempPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getQualificationOptions = () => {
    if (formData.department === 'Natural Science') {
      return [
        { value: 'BSc', label: 'BSc (Bachelor of Science)' },
        { value: 'MSc', label: 'MSc (Master of Science)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    } else if (formData.department === 'Social Science') {
      return [
        { value: 'BA', label: 'BA (Bachelor of Arts)' },
        { value: 'MA', label: 'MA (Master of Arts)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    } else { // Both departments
      return [
        { value: 'BSc', label: 'BSc (Bachelor of Science)' },
        { value: 'BA', label: 'BA (Bachelor of Arts)' },
        { value: 'MSc', label: 'MSc (Master of Science)' },
        { value: 'MA', label: 'MA (Master of Arts)' },
        { value: 'PhD', label: 'PhD (Doctor of Philosophy)' }
      ];
    }
  };

  const handleDepartmentChange = (e) => {
    const newDepartment = e.target.value;
    let defaultQualification = '';
    let defaultSpecialization = '';

    if (newDepartment === 'Natural Science') {
      defaultQualification = 'BSc';
      defaultSpecialization = 'Biology';
    } else if (newDepartment === 'Social Science') {
      defaultQualification = 'BA';
      defaultSpecialization = 'History';
    } else { // Both
      defaultQualification = 'MA';
      defaultSpecialization = 'English';
    }

    setFormData({
      ...formData,
      department: newDepartment,
      qualification: defaultQualification,
      specialization: defaultSpecialization
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate Name Fields - ALL REQUIRED
    if (!formData.name || !formData.name.trim()) {
      toast.error('Teacher Name is required');
      return;
    }
    if (!formData.fatherName || !formData.fatherName.trim()) {
      toast.error('Father Name is required');
      return;
    }
    if (!formData.grandfatherName || !formData.grandfatherName.trim()) {
      toast.error('Grandfather Name is required');
      return;
    }
    if (!formData.email) {
      toast.error('Email is required');
      return;
    }
    if (!formData.specialization) {
      toast.error('Please select a specialization (subject)');
      return;
    }
    if (!formData.tempPassword || formData.tempPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await onCreate(formData);
      toast.success(`Teacher "${formData.name}" created successfully!`);
      onClose();
    } catch (error) {
      console.error('Error creating teacher:', error);
      toast.error(error.message || 'Failed to create teacher');
    } finally {
      setLoading(false);
    }
  };

  // Get specialization options based on department
  const getSpecializationOptions = () => {
    if (formData.department === 'Natural Science') {
      return [
        { value: 'Biology', label: '🔬 Biology', description: 'Life sciences, cells, genetics' },
        { value: 'Chemistry', label: '🧪 Chemistry', description: 'Matter, reactions, periodic table' },
        { value: 'Physics', label: '⚡ Physics', description: 'Motion, forces, energy, electricity' },
        { value: 'Mathematics', label: '📐 Mathematics', description: 'Algebra, calculus, geometry' }
      ];
    } else if (formData.department === 'Social Science') {
      return [
        { value: 'History', label: '📜 History', description: 'Ethiopian and world history' },
        { value: 'Geography', label: '🌍 Geography', description: 'Physical and human geography' },
        { value: 'Economics', label: '📈 Economics', description: 'Micro and macro economics' },
        { value: 'Citizenship Education', label: '⚖️ Citizenship Education', description: 'Civics, government, ethics' },
        { value: 'English', label: '📖 English', description: 'Language and literature' }
      ];
    } else { // Both departments (Common Subjects)
      return [
        {
          value: 'English',
          label: '📖 English',
          description: 'Teaches: English Language + English part of Scholastic Aptitude',
          note: '✅ Handles both English and the English section of Scholastic Aptitude'
        },
        {
          value: 'Mathematics',
          label: '📐 Mathematics',
          description: 'Teaches: Mathematics + Mathematics part of Scholastic Aptitude',
          note: '✅ Handles both Mathematics and the Mathematics section of Scholastic Aptitude'
        },
        {
          value: 'Citizenship Education',
          label: '⚖️ Citizenship Education',
          description: 'Standalone subject - replaces Civics',
          note: '📚 Covers citizenship, government, ethics'
        }
      ];
    }
  };

  const getDepartmentDescription = () => {
    if (formData.department === 'Natural Science') {
      return 'Subjects: Biology, Chemistry, Physics, Mathematics';
    } else if (formData.department === 'Social Science') {
      return 'Subjects: History, Geography, Economics, Citizenship Education, English';
    } else {
      return '📌 English teacher: English Language + English part of Scholastic Aptitude\n📌 Mathematics teacher: Mathematics + Mathematics part of Scholastic Aptitude';
    }
  };

  const specializationOptions = getSpecializationOptions();
  const selectedSpecialization = specializationOptions.find(opt => opt.value === formData.specialization);

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent createTeacherModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2><FaChalkboardTeacher /> Create New Teacher</h2>
          <button className="closeBtn" onClick={onClose}><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modalBody">
            {/* Teacher Name Fields - ALL REQUIRED */}
            <div className="formGroup">
              <label><FaUser /> Teacher Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter teacher name" required />
            </div>

            <div className="formRow">
              <div className="formGroup">
                <label><FaUser /> Father Name *</label>
                <input type="text" name="fatherName" value={formData.fatherName} onChange={handleChange} placeholder="Enter father name" required />
              </div>
              <div className="formGroup">
                <label><FaUser /> Grandfather Name *</label>
                <input type="text" name="grandfatherName" value={formData.grandfatherName} onChange={handleChange} placeholder="Enter grandfather name" required />
              </div>
            </div>

            <div className="formGroup">
              <label><FaEnvelope /> Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
              <small>Login credentials will be sent to this email</small>
            </div>

            <div className="formGroup">
              <label>Username (Optional)</label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Auto-generated from email if empty" />
            </div>

            <div className="formRow">
              <div className="formGroup">
                <label><FaGraduationCap /> Department *</label>
                <select name="department" value={formData.department} onChange={handleDepartmentChange} required>
                  <option value="Natural Science">🔬 Natural Science</option>
                  <option value="Social Science">📚 Social Science</option>
                  <option value="Both">📖 Both (Common Subjects)</option>
                </select>
                <small className="department-note">{getDepartmentDescription()}</small>
              </div>

              <div className="formGroup">
                <label><FaGraduationCap /> Specialization (Subject) *</label>
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Subject</option>
                  {specializationOptions.map(subj => (
                    <option key={subj.value} value={subj.value}>{subj.label}</option>
                  ))}
                </select>
                {selectedSpecialization && (
                  <div className="specialization-note">
                    <FaInfoCircle className="info-icon" />
                    <span>{selectedSpecialization.description}</span>
                    {selectedSpecialization.note && (
                      <span className="note-text">{selectedSpecialization.note}</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="formRow">
              <div className="formGroup">
                <label><FaGraduationCap /> Qualification *</label>
                <select name="qualification" value={formData.qualification} onChange={handleChange} required>
                  {getQualificationOptions().map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="formGroup">
              <label>🔑 Temporary Password * (min 6 characters)</label>
              <input
                type="text"
                name="tempPassword"
                value={formData.tempPassword}
                onChange={handleChange}
                placeholder="e.g., Teacher@123"
                required
              />
              <small>The teacher will be required to change this on first login</small>
            </div>

            {/* Info Box for Both Department */}
            {formData.department === 'Both' && (
              <div className="infoBox">
                <strong>📘 Common Subjects Breakdown:</strong>
                <ul>
                  <li><strong>📖 English Teacher</strong> → English Language + English part of Scholastic Aptitude</li>
                  <li><strong>📐 Mathematics Teacher</strong> → Mathematics + Mathematics part of Scholastic Aptitude</li>
                  <li><strong>⚖️ Citizenship Education</strong> → Standalone subject (replaces Civics)</li>
                </ul>
                <p style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                  ⚠️ There is NO standalone "Scholastic Aptitude" subject. It is divided between English and Mathematics teachers.
                </p>
              </div>
            )}
          </div>

          <div className="modalFooter">
            <button type="button" className="btnCancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btnSubmit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Teacher'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .modalOverlay {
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
        }
        .modalContent {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow: auto;
        }
        .modalHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid #e0e0e0;
          background: #f8f9fa;
          border-radius: 12px 12px 0 0;
        }
        .modalHeader h2 {
          margin: 0;
          font-size: 1.3rem;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .closeBtn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #999;
        }
        .closeBtn:hover { color: #333; }
        .modalBody { padding: 20px; }
        .modalFooter {
          padding: 15px 20px;
          border-top: 1px solid #e0e0e0;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          background: #f8f9fa;
          border-radius: 0 0 12px 12px;
        }
        .formGroup {
          margin-bottom: 15px;
        }
        .formGroup label {
          display: block;
          font-weight: 500;
          margin-bottom: 5px;
          color: #333;
        }
        .formGroup input, .formGroup select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }
        .formGroup input:focus, .formGroup select:focus {
          outline: none;
          border-color: #27ae60;
        }
        .formGroup small {
          display: block;
          margin-top: 5px;
          font-size: 12px;
          color: #666;
        }
        .department-note {
          white-space: pre-line;
        }
        .specialization-note {
          display: flex;
          flex-direction: column;
          gap: 5px;
          margin-top: 8px;
          padding: 8px;
          background: #e8f8f5;
          border-radius: 6px;
          font-size: 12px;
          color: #1e8449;
        }
        .specialization-note .info-icon {
          margin-right: 5px;
        }
        .specialization-note .note-text {
          font-size: 11px;
          color: #27ae60;
          margin-top: 3px;
        }
        .formRow {
          display: flex;
          gap: 15px;
        }
        .formRow .formGroup {
          flex: 1;
        }
        .btnCancel {
          background: #6c757d;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btnSubmit {
          background: #27ae60;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btnSubmit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .infoBox {
          background: #e8f4fd;
          border-left: 4px solid #3498db;
          padding: 12px 15px;
          border-radius: 8px;
          margin-top: 15px;
          font-size: 13px;
        }
        .infoBox ul {
          margin: 8px 0 0 20px;
          padding: 0;
        }
        .infoBox li {
          margin: 5px 0;
        }
        @media (max-width: 600px) {
          .formRow { flex-direction: column; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default CreateTeacherModal;