// eeep-frontend/src/pages/admin/components/SubAdminTabs/ReceivedFilesTab.js
// COMPLETE FIXED - All syntax errors resolved

import React, { useState, useEffect, useRef } from 'react';
import { FaFileAlt, FaDownload, FaCheckCircle, FaTimesCircle, FaClock, FaSpinner, FaFileExcel, FaFilePdf, FaUserPlus, FaEye, FaSearch, FaFilter, FaSave } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const ReceivedFilesTab = ({ onRefresh }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState({});
  const [showManualModal, setShowManualModal] = useState(false);
  const [showColumnMappingModal, setShowColumnMappingModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [columnMapping, setColumnMapping] = useState({});
  const [manualStudents, setManualStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [savedMapping, setSavedMapping] = useState(null);
  const [newStudent, setNewStudent] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    idNumber: '',
    gradeLevel: '12',
    department: 'Natural Science',
    sex: ''
  });

  const [showLocalUploadModal, setShowLocalUploadModal] = useState(false);
  const [localUploadFile, setLocalUploadFile] = useState(null);
  const [localUploadSchoolId, setLocalUploadSchoolId] = useState('');
  const [localUploadSchoolName, setLocalUploadSchoolName] = useState('');
  const [localUploadManualSchoolName, setLocalUploadManualSchoolName] = useState('');
  const [localUploadLoading, setLocalUploadLoading] = useState(false);
  const [schools, setSchools] = useState([]);

  // New state for individual student addition
  const [showAddSingleStudentModal, setShowAddSingleStudentModal] = useState(false);
  const [singleStudentData, setSingleStudentData] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    idNumber: '',
    gradeLevel: '12',
    department: 'Natural Science',
    sex: '',
    schoolId: '',
    schoolName: ''
  });
  const [addingSingleStudent, setAddingSingleStudent] = useState(false);

  const mappingModalRef = useRef(null);
  const manualModalRef = useRef(null);
  const localUploadModalRef = useRef(null);
  const singleStudentModalRef = useRef(null);

  useEffect(() => {
    fetchFiles();
    fetchSchools();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (showColumnMappingModal) setShowColumnMappingModal(false);
        if (showManualModal) setShowManualModal(false);
        if (showLocalUploadModal) setShowLocalUploadModal(false);
        if (showAddSingleStudentModal) setShowAddSingleStudentModal(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showColumnMappingModal, showManualModal, showLocalUploadModal, showAddSingleStudentModal]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/received-files`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setFiles(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const fetchSchools = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/schools`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSchools(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const handleLocalFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
        setLocalUploadFile(file);
      } else {
        toast.error('Please select an Excel file (.xlsx, .xls) or CSV file');
        e.target.value = '';
      }
    }
  };

  const resetLocalUploadForm = () => {
    setLocalUploadFile(null);
    setLocalUploadSchoolId('');
    setLocalUploadSchoolName('');
    setLocalUploadManualSchoolName('');
  };

  const handleLocalUpload = async () => {
    if (!localUploadFile) {
      toast.error('Please select a file to upload');
      return;
    }

    // Validate school selection
    if (!localUploadSchoolId) {
      toast.error('Please select a school');
      return;
    }

    if (localUploadSchoolId === 'manual' && !localUploadManualSchoolName.trim()) {
      toast.error('Please enter a school name');
      return;
    }

    setLocalUploadLoading(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', localUploadFile);
      formData.append('schoolId', localUploadSchoolId);

      // Add manual school name if provided
      if (localUploadSchoolId === 'manual' && localUploadManualSchoolName.trim()) {
        formData.append('manualSchoolName', localUploadManualSchoolName.trim());
      }

      const response = await fetch(`${API_URL}/admin/upload-local-file`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        toast.success('File uploaded successfully!');
        setShowLocalUploadModal(false);
        resetLocalUploadForm();
        await fetchFiles();
        await fetchSchools(); // Refresh schools list in case a new school was created
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Local upload error:', error);
      toast.error('Error uploading file: ' + error.message);
    } finally {
      setLocalUploadLoading(false);
    }
  };

  const fetchSavedMapping = async (schoolId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/school-mapping/${schoolId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && data.data) {
        setSavedMapping(data.data);
        return data.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching saved mapping:', error);
      return null;
    }
  };

  const handlePreviewAndProcess = async (fileId, fileName, schoolId, schoolName) => {
    setProcessing(prev => ({ ...prev, [fileId]: true }));

    try {
      const token = localStorage.getItem('token');

      const mapping = await fetchSavedMapping(schoolId);

      if (mapping && mapping.nameColumn) {
        console.log('Saved mapping found, processing directly...');
        const success = await processWithSavedMapping(fileId, mapping);
        setProcessing(prev => ({ ...prev, [fileId]: false }));
        if (success) return;
      }

      const previewResponse = await fetch(`${API_URL}/admin/preview-file/${fileId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const previewResult = await previewResponse.json();

      if (previewResult.success) {
        if (previewResult.needsManual) {
          setSelectedFile({ fileId, fileName, schoolId, schoolName });
          setShowManualModal(true);
        } else {
          setPreviewData(previewResult.data);
          setSelectedFile({
            fileId,
            fileName,
            schoolId: previewResult.data.schoolId,
            schoolName: previewResult.data.schoolName
          });

          const detectedMapping = {};
          const headers = previewResult.data.headers || [];

          for (const header of headers) {
            const lowerHeader = header.toLowerCase();

            if (lowerHeader === 'name' || lowerHeader === 'student name') {
              detectedMapping.name = header;
            }
            else if (lowerHeader.includes('father')) {
              detectedMapping.fatherName = header;
            }
            else if (lowerHeader.includes('grandfather') || lowerHeader.includes('gfather')) {
              detectedMapping.grandfatherName = header;
            }
            else if (lowerHeader.includes('id') || lowerHeader.includes('number')) {
              detectedMapping.idNumber = header;
            }
            else if (lowerHeader.includes('grade') || lowerHeader.includes('class')) {
              detectedMapping.grade = header;
            }
            else if (lowerHeader.includes('dept') || lowerHeader.includes('department')) {
              detectedMapping.department = header;
            }
            else if (lowerHeader.includes('sex') || lowerHeader.includes('gender')) {
              detectedMapping.sex = header;
            }
          }

          setColumnMapping(detectedMapping);
          setShowColumnMappingModal(true);
        }
      } else {
        toast.error(previewResult.error?.message || 'Failed to preview file');
      }
    } catch (error) {
      console.error('Preview error:', error);
      toast.error('Error previewing file: ' + error.message);
    } finally {
      setProcessing(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const processWithSavedMapping = async (fileId, savedMapping) => {
    try {
      const token = localStorage.getItem('token');

      const columnMappingData = {
        name: savedMapping.nameColumn,
        fatherName: savedMapping.fatherNameColumn,
        grandfatherName: savedMapping.grandfatherNameColumn,
        idNumber: savedMapping.idNumberColumn,
        grade: savedMapping.gradeColumn,
        department: savedMapping.departmentColumn,
        sex: savedMapping.sexColumn
      };

      const response = await fetch(`${API_URL}/admin/process-file-with-mapping/${fileId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ columnMapping: columnMappingData })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Successfully processed ${data.data?.addedCount || 0} students!`);
        await fetchFiles();
        if (onRefresh) onRefresh();
        return true;
      } else {
        toast.error(data.error?.message || 'Processing failed');
        return false;
      }
    } catch (error) {
      console.error('Process with saved mapping error:', error);
      toast.error('Error processing file');
      return false;
    }
  };

  const handleProcessWithMapping = async () => {
    if (!selectedFile || !selectedFile.fileId) {
      toast.error('No file selected');
      return;
    }

    if (!columnMapping.name || !columnMapping.idNumber) {
      toast.error('Please select Name and ID Number columns');
      return;
    }

    setProcessing(prev => ({ ...prev, [selectedFile.fileId]: true }));

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_URL}/admin/process-file-with-mapping/${selectedFile.fileId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ columnMapping })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Successfully processed ${data.data?.addedCount || 0} students!`);

        if (previewData?.schoolId) {
          try {
            await fetch(`${API_URL}/admin/school-mapping`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                schoolId: previewData.schoolId,
                nameColumn: columnMapping.name,
                fatherNameColumn: columnMapping.fatherName || null,
                grandfatherNameColumn: columnMapping.grandfatherName || null,
                idNumberColumn: columnMapping.idNumber,
                gradeColumn: columnMapping.grade || null,
                departmentColumn: columnMapping.department || null,
                sexColumn: columnMapping.sex || null
              })
            });
            toast.info('Column mapping saved for future uploads from this school!');
          } catch (saveError) {
            console.warn('Could not save mapping:', saveError);
          }
        }

        setShowColumnMappingModal(false);
        setPreviewData(null);
        setColumnMapping({});

        await fetchFiles();
        if (onRefresh) onRefresh();

      } else {
        toast.error(data.error?.message || 'Processing failed');
      }
    } catch (error) {
      console.error('Process error:', error);
      toast.error('Error processing file: ' + error.message);
    } finally {
      setProcessing(prev => ({ ...prev, [selectedFile.fileId]: false }));
    }
  };

  const handleRejectFile = async (fileId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/reject-file/${fileId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ reason })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('File rejected');
        await fetchFiles();
      } else {
        toast.error(data.error?.message || 'Rejection failed');
      }
    } catch (error) {
      toast.error('Error rejecting file');
    }
  };

  const handleAddManualStudent = () => {
    if (!newStudent.name || !newStudent.fatherName || !newStudent.grandfatherName || !newStudent.idNumber) {
      toast.error('Please fill Name, Father Name, Grandfather Name, and ID Number');
      return;
    }

    setManualStudents([...manualStudents, { ...newStudent, id: Date.now() }]);
    setNewStudent({
      name: '',
      fatherName: '',
      grandfatherName: '',
      idNumber: '',
      gradeLevel: '12',
      department: 'Natural Science',
      sex: ''
    });
    toast.success('Student added to list');
  };

  const handleRemoveManualStudent = (id) => {
    setManualStudents(manualStudents.filter(s => s.id !== id));
  };

  const handleSubmitManualStudents = async () => {
    if (manualStudents.length === 0) {
      toast.error('No students added');
      return;
    }

    setProcessing(prev => ({ ...prev, [selectedFile?.fileId]: true }));
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/manual-add-students/${selectedFile?.fileId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ students: manualStudents })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Successfully added ${data.count || manualStudents.length} students manually!`);
        setShowManualModal(false);
        setManualStudents([]);
        await fetchFiles();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Failed to add students');
      }
    } catch (error) {
      console.error('Manual add error:', error);
      toast.error('Error adding students');
    } finally {
      setProcessing(prev => ({ ...prev, [selectedFile?.fileId]: false }));
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'processed': return <span className="badge success"><FaCheckCircle /> Processed</span>;
      case 'rejected': return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'pending': return <span className="badge warning"><FaClock /> Pending Review</span>;
      case 'needsManual': return <span className="badge warning"><FaUserPlus /> Needs Manual Entry</span>;
      default: return <span className="badge info">{status}</span>;
    }
  };

  const getFileIcon = (fileName) => {
    const ext = fileName?.toLowerCase().split('.').pop();
    if (ext === 'pdf') return <FaFilePdf style={{ color: '#e74c3c', fontSize: '30px' }} />;
    if (ext === 'xlsx' || ext === 'xls') return <FaFileExcel style={{ color: '#27ae60', fontSize: '30px' }} />;
    return <FaFileAlt style={{ fontSize: '30px' }} />;
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = searchTerm === '' ||
      (file.fileName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (file.schoolName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || file.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleMappingModalClose = () => {
    setShowColumnMappingModal(false);
  };

  const handleManualModalClose = () => {
    setShowManualModal(false);
  };

  const handleAddSingleStudent = async () => {
    // Validate required fields
    if (!singleStudentData.name || !singleStudentData.fatherName || !singleStudentData.grandfatherName || !singleStudentData.idNumber) {
      toast.error('Please fill Name, Father Name, Grandfather Name, and ID Number');
      return;
    }

    if (!singleStudentData.schoolId) {
      toast.error('Please select a school');
      return;
    }

    // Validate manual school name if creating new school
    if (singleStudentData.schoolId === 'manual' && !singleStudentData.schoolName.trim()) {
      toast.error('Please enter the new school name');
      return;
    }

    setAddingSingleStudent(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/add-single-student`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(singleStudentData)
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Student added successfully!');
        setShowAddSingleStudentModal(false);
        // Reset form
        setSingleStudentData({
          name: '',
          fatherName: '',
          grandfatherName: '',
          idNumber: '',
          gradeLevel: '12',
          department: 'Natural Science',
          sex: '',
          schoolId: '',
          schoolName: ''
        });
        // Refresh schools list in case a new school was created
        await fetchSchools();
        if (onRefresh) onRefresh();
      } else {
        toast.error(data.error?.message || 'Failed to add student');
      }
    } catch (error) {
      console.error('Add single student error:', error);
      toast.error('Error adding student: ' + error.message);
    } finally {
      setAddingSingleStudent(false);
    }
  };

  if (loading) {
    return <div className="loadingState">Loading files...</div>;
  }

  return (
    <div className="receivedFilesTab">
      <div className="tabHeader">
        <h2>Received Files from Schools</h2>
        <p>Schools upload student lists. Review and process them to add students to the system.</p>
      </div>

      <div className="filtersBar">
        <div className="searchBox">
          <FaSearch className="searchIcon" />
          <input
            type="text"
            placeholder="Search by file name or school name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filterGroup">
          <FaFilter className="filterIcon" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processed">Processed</option>
            <option value="rejected">Rejected</option>
            <option value="needsManual">Needs Manual</option>
          </select>
        </div>
        <button className="btnRefresh" onClick={fetchFiles}>Refresh</button>
        <button className="btnLocalUpload" onClick={() => setShowLocalUploadModal(true)}>
          Upload Local File
        </button>
        <button className="btnAddSingleStudent" onClick={() => setShowAddSingleStudentModal(true)}>
          <FaUserPlus /> Add Single Student
        </button>
      </div>

      {filteredFiles.length === 0 ? (
        <div className="emptyState">
          <FaFileAlt className="emptyIcon" />
          <h4>No files received</h4>
          <p>When schools upload student lists, they will appear here.</p>
        </div>
      ) : (
        <div className="filesList">
          {filteredFiles.map((file) => (
            <div key={file.id} className="fileCard">
              <div className="fileIcon">{getFileIcon(file.fileName)}</div>
              <div className="fileInfo">
                <h4>{file.fileName}</h4>
                <p><strong>School:</strong> {file.schoolName}</p>
                <p><strong>Uploaded:</strong> {new Date(file.createdAt).toLocaleString()}</p>
                <p><strong>Students:</strong> {file.studentCount || 0} processed</p>
                {getStatusBadge(file.status)}
                {file.rejectionReason && <p className="rejectionReason"><strong>Rejection Reason:</strong> {file.rejectionReason}</p>}
              </div>
              <div className="fileActions">
                <a href={`${API_URL.replace('/api', '')}/api/admin/download-file/${file.id}`} className="btnDownload" target="_blank" rel="noopener noreferrer">
                  <FaDownload /> Download
                </a>
                {file.status === 'pending' && (
                  <>
                    <button
                      className="btnProcess"
                      onClick={() => handlePreviewAndProcess(file.id, file.fileName, file.schoolId, file.schoolName)}
                      disabled={processing[file.id]}
                    >
                      {processing[file.id] ? <FaSpinner className="spinner" /> : <FaEye />}
                      {processing[file.id] ? ' Loading...' : ' Preview & Process'}
                    </button>
                    <button className="btnReject" onClick={() => handleRejectFile(file.id)}>
                      <FaTimesCircle /> Reject
                    </button>
                  </>
                )}
                {file.status === 'needsManual' && (
                  <button
                    className="btnManual"
                    onClick={() => {
                      setSelectedFile({ fileId: file.id, fileName: file.fileName, schoolId: file.schoolId, schoolName: file.schoolName });
                      setShowManualModal(true);
                    }}
                  >
                    <FaUserPlus /> Manual Entry
                  </button>
                )}
                {file.status === 'processed' && (
                  <span className="processedBadge"> Already Processed</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Column Mapping Modal */}
      {showColumnMappingModal && previewData && (
        <>
          <div className="modalOverlay" onClick={handleMappingModalClose} />
          <div className="mappingModal" ref={mappingModalRef}>
            <div className="modalHeader">
              <h3>Map Columns for {previewData.schoolName || selectedFile?.schoolName || 'School'}</h3>
              <button className="closeBtn" onClick={handleMappingModalClose}>×</button>
            </div>
            <div className="modalBody">
              <div className="infoBox">
                <strong>File: {selectedFile?.fileName}</strong>
                <p>Please match the columns from your Excel file to the required fields below.</p>
                <p style={{ fontSize: '12px', marginTop: '5px' }}>Available columns: <strong>{previewData.headers?.join(', ') || 'No columns detected'}</strong></p>
              </div>

              <div className="mappingForm">
                <h4>Select the correct columns:</h4>

                <div className="mappingRow">
                  <span className="labelText">Name <span className="required">*</span></span>
                  <select
                    value={columnMapping.name || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, name: e.target.value })}
                  >
                    <option value="">-- Select Column --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">Father Name</span>
                  <select
                    value={columnMapping.fatherName || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, fatherName: e.target.value })}
                  >
                    <option value="">-- Select Column (Optional) --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">Grandfather Name</span>
                  <select
                    value={columnMapping.grandfatherName || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, grandfatherName: e.target.value })}
                  >
                    <option value="">-- Select Column (Optional) --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">ID Number <span className="required">*</span></span>
                  <select
                    value={columnMapping.idNumber || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, idNumber: e.target.value })}
                  >
                    <option value="">-- Select Column --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">Grade Level</span>
                  <select
                    value={columnMapping.grade || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, grade: e.target.value })}
                  >
                    <option value="">-- Select Column (Optional) --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">Department</span>
                  <select
                    value={columnMapping.department || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, department: e.target.value })}
                  >
                    <option value="">-- Select Column (Optional) --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                <div className="mappingRow">
                  <span className="labelText">Gender/Sex</span>
                  <select
                    value={columnMapping.sex || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, sex: e.target.value })}
                  >
                    <option value="">-- Select Column (Optional) --</option>
                    {previewData.headers?.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>

                {savedMapping && (
                  <div className="savedMappingInfo">
                    <FaSave /> Previously saved mapping for this school is available. You can override it by selecting new columns above.
                  </div>
                )}
              </div>

              <div className="previewSection">
                <h4>Preview (First {previewData.previewRows?.length || 0} rows):</h4>
                <div className="tableContainer">
                  <table className="previewTable">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Father Name</th>
                        <th>Grandfather Name</th>
                        <th>ID Number</th>
                        <th>Grade</th>
                        <th>Department</th>
                        <th>Gender/Sex</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.previewRows && previewData.previewRows.map((row, idx) => (
                        <tr key={idx}>
                          <td>{columnMapping.name ? row[columnMapping.name] || '-' : '-'}</td>
                          <td>{columnMapping.fatherName ? row[columnMapping.fatherName] || '-' : '-'}</td>
                          <td>{columnMapping.grandfatherName ? row[columnMapping.grandfatherName] || '-' : '-'}</td>
                          <td>{columnMapping.idNumber ? row[columnMapping.idNumber] || '-' : '-'}</td>
                          <td>{columnMapping.grade ? row[columnMapping.grade] || '-' : '-'}</td>
                          <td>{columnMapping.department ? row[columnMapping.department] || '-' : '-'}</td>
                          <td>{columnMapping.sex ? row[columnMapping.sex] || '-' : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnCancel" onClick={handleMappingModalClose}>Cancel</button>
              <button
                className="btnSubmit"
                onClick={handleProcessWithMapping}
                disabled={!columnMapping.name || !columnMapping.idNumber || processing[selectedFile?.fileId]}
              >
                {processing[selectedFile?.fileId] ? <FaSpinner className="spinner" /> : <FaCheckCircle />}
                {processing[selectedFile?.fileId] ? ' Processing...' : ' Process Students'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Manual Entry Modal */}
      {showManualModal && (
        <>
          <div className="modalOverlay" onClick={handleManualModalClose} />
          <div className="manualModal" ref={manualModalRef}>
            <div className="modalHeader">
              <h3>Manual Student Entry</h3>
              <button className="closeBtn" onClick={handleManualModalClose}>×</button>
            </div>
            <div className="modalBody">
              <div className="infoBox">
                <strong>Manual entry for: {selectedFile?.fileName}</strong>
                <p>Please manually add students using the form below.</p>
              </div>

              <div className="addStudentForm">
                <h4>Add Student</h4>
                <div className="formRow">
                  <input
                    type="text"
                    placeholder="Name *"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  />
                </div>
                <div className="formRow">
                  <input
                    type="text"
                    placeholder="Father Name *"
                    value={newStudent.fatherName}
                    onChange={(e) => setNewStudent({ ...newStudent, fatherName: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Grandfather Name *"
                    value={newStudent.grandfatherName}
                    onChange={(e) => setNewStudent({ ...newStudent, grandfatherName: e.target.value })}
                  />
                </div>
                <div className="formRow">
                  <input
                    type="text"
                    placeholder="ID Number *"
                    value={newStudent.idNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, idNumber: e.target.value })}
                  />
                  <select
                    value={newStudent.gradeLevel}
                    onChange={(e) => setNewStudent({ ...newStudent, gradeLevel: e.target.value })}
                  >
                    <option value="9">Grade 9</option>
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                    <option value="12">Grade 12</option>
                  </select>
                </div>
                <div className="formRow">
                  <select
                    value={newStudent.department}
                    onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                  >
                    <option value="Natural Science">Natural Science</option>
                    <option value="Social Science">Social Science</option>
                  </select>
                  <select
                    value={newStudent.sex}
                    onChange={(e) => setNewStudent({ ...newStudent, sex: e.target.value })}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <button className="btnAdd" onClick={handleAddManualStudent}>
                  <FaUserPlus /> Add Student
                </button>
              </div>

              {manualStudents.length > 0 && (
                <div className="studentsList">
                  <h4>Added Students ({manualStudents.length})</h4>
                  <div className="tableContainer">
                    <table className="manualTable">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Father Name</th>
                          <th>Grandfather Name</th>
                          <th>ID Number</th>
                          <th>Grade</th>
                          <th>Department</th>
                          <th>Gender</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {manualStudents.map((student) => (
                          <tr key={student.id}>
                            <td>{student.name}</td>
                            <td>{student.fatherName}</td>
                            <td>{student.grandfatherName}</td>
                            <td>{student.idNumber}</td>
                            <td>{student.gradeLevel}</td>
                            <td>{student.department === 'Natural Science' ? 'NS' : 'SS'}</td>
                            <td>{student.sex || '-'}</td>
                            <td>
                              <button className="btnRemove" onClick={() => handleRemoveManualStudent(student.id)}>
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
            <div className="modalFooter">
              <button className="btnCancel" onClick={handleManualModalClose}>Cancel</button>
              <button className="btnSubmit" onClick={handleSubmitManualStudents} disabled={manualStudents.length === 0 || processing[selectedFile?.fileId]}>
                {processing[selectedFile?.fileId] ? <FaSpinner className="spinner" /> : <FaCheckCircle />}
                {processing[selectedFile?.fileId] ? ' Submitting...' : ` Submit ${manualStudents.length} Student(s)`}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Local Upload Modal */}
      {showLocalUploadModal && (
        <>
          <div className="modalOverlay" onClick={() => {
            setShowLocalUploadModal(false);
            resetLocalUploadForm();
          }} />
          <div className="localUploadModal" ref={localUploadModalRef}>
            <div className="modalHeader">
              <h3>Upload Local Student List</h3>
              <button className="closeBtn" onClick={() => setShowLocalUploadModal(false)}>×</button>
            </div>
            <div className="modalBody">
              <div className="infoBox">
                <strong>Upload Excel/CSV file from your computer</strong>
                <p>Select a school and upload an Excel or CSV file containing student data.</p>
              </div>

              <div className="uploadForm">
                <div className="formRow">
                  <label>Select School *</label>
                  <select
                    value={localUploadSchoolId}
                    onChange={(e) => {
                      const schoolId = e.target.value;
                      setLocalUploadSchoolId(schoolId);
                      const selectedSchool = schools.find(s => s.id == schoolId);
                      setLocalUploadSchoolName(selectedSchool?.schoolName || '');
                      // Clear manual school name when selecting from dropdown
                      if (schoolId !== 'manual') {
                        setLocalUploadManualSchoolName('');
                      }
                    }}
                  >
                    <option value="">-- Select School --</option>
                    {schools.map(school => (
                      <option key={school.id} value={school.id}>
                        {school.schoolName}
                      </option>
                    ))}
                    <option value="manual">-- Other (Enter Manually) --</option>
                  </select>
                </div>

                {localUploadSchoolId === 'manual' && (
                  <div className="formRow">
                    <label>Enter School Name *</label>
                    <input
                      type="text"
                      placeholder="Enter school name"
                      value={localUploadManualSchoolName}
                      onChange={(e) => setLocalUploadManualSchoolName(e.target.value)}
                      className="manualSchoolInput"
                    />
                  </div>
                )}

                <div className="formRow">
                  <label>Select File * (Excel or CSV)</label>
                  <div className="fileInputContainer">
                    <input
                      type="file"
                      id="localFileInput"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleLocalFileSelect}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="localFileInput" className="fileInputLabel">
                      {localUploadFile ? localUploadFile.name : 'Choose File...'}
                    </label>
                    {localUploadFile && (
                      <button className="btnRemoveFile" onClick={() => setLocalUploadFile(null)}>
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="fileInfo">
                    Supported formats: .xlsx, .xls, .csv<br />
                    File should contain columns like: Name, Father Name, ID Number, etc.
                  </p>
                </div>

                {(localUploadSchoolName || localUploadManualSchoolName) && (
                  <div className="selectedSchoolInfo">
                    <strong>Selected School:</strong> {localUploadSchoolName || localUploadManualSchoolName}
                  </div>
                )}
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnCancel" onClick={() => {
                setShowLocalUploadModal(false);
                resetLocalUploadForm();
              }}>Cancel</button>
              <button
                className="btnSubmit"
                onClick={handleLocalUpload}
                disabled={
                  !localUploadFile ||
                  !localUploadSchoolId ||
                  (localUploadSchoolId === 'manual' && !localUploadManualSchoolName.trim()) ||
                  localUploadLoading
                }
              >
                {localUploadLoading ? <FaSpinner className="spinner" /> : 'Upload & Process'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add Single Student Modal */}
      {showAddSingleStudentModal && (
        <>
          <div className="modalOverlay" onClick={() => setShowAddSingleStudentModal(false)} />
          <div className="singleStudentModal" ref={singleStudentModalRef}>
            <div className="modalHeader">
              <h3><FaUserPlus /> Add Individual Student</h3>
              <button className="closeBtn" onClick={() => setShowAddSingleStudentModal(false)}>×</button>
            </div>
            <div className="modalBody">
              <div className="infoBox">
                <strong>Manually add a single student</strong>
                <p>Fill in the form below to add one student to the system.</p>
              </div>

              <div className="singleStudentForm">
                <div className="formRow">
                  <label>Select School *</label>
                  <select
                    value={singleStudentData.schoolId}
                    onChange={(e) => {
                      const schoolId = e.target.value;
                      if (schoolId === 'manual') {
                        setSingleStudentData({
                          ...singleStudentData,
                          schoolId: schoolId,
                          schoolName: ''
                        });
                      } else {
                        const selectedSchool = schools.find(s => s.id == schoolId);
                        setSingleStudentData({
                          ...singleStudentData,
                          schoolId: schoolId,
                          schoolName: selectedSchool?.schoolName || ''
                        });
                      }
                    }}
                  >
                    <option value="">-- Select School --</option>
                    {schools.map(school => (
                      <option key={school.id} value={school.id}>
                        {school.schoolName}
                      </option>
                    ))}
                    <option value="manual">-- Create New School --</option>
                  </select>
                </div>

                {singleStudentData.schoolId === 'manual' && (
                  <div className="formRow">
                    <div className="formField">
                      <label>New School Name *</label>
                      <input
                        type="text"
                        placeholder="Enter new school name"
                        value={singleStudentData.schoolName}
                        onChange={(e) => setSingleStudentData({ ...singleStudentData, schoolName: e.target.value })}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                )}

                <div className="formRow">
                  <div className="formField">
                    <label>Name *</label>
                    <input
                      type="text"
                      placeholder="Student's first name"
                      value={singleStudentData.name}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="formRow">
                  <div className="formField">
                    <label>Father Name *</label>
                    <input
                      type="text"
                      placeholder="Father's name"
                      value={singleStudentData.fatherName}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, fatherName: e.target.value })}
                    />
                  </div>
                  <div className="formField">
                    <label>Grandfather Name *</label>
                    <input
                      type="text"
                      placeholder="Grandfather's name"
                      value={singleStudentData.grandfatherName}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, grandfatherName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="formRow">
                  <div className="formField">
                    <label>ID Number *</label>
                    <input
                      type="text"
                      placeholder="Student ID number"
                      value={singleStudentData.idNumber}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, idNumber: e.target.value })}
                    />
                  </div>
                  <div className="formField">
                    <label>Grade Level</label>
                    <select
                      value={singleStudentData.gradeLevel}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, gradeLevel: e.target.value })}
                    >
                      <option value="9">Grade 9</option>
                      <option value="10">Grade 10</option>
                      <option value="11">Grade 11</option>
                      <option value="12">Grade 12</option>
                    </select>
                  </div>
                </div>

                <div className="formRow">
                  <div className="formField">
                    <label>Department</label>
                    <select
                      value={singleStudentData.department}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, department: e.target.value })}
                    >
                      <option value="Natural Science">Natural Science</option>
                      <option value="Social Science">Social Science</option>
                    </select>
                  </div>
                  <div className="formField">
                    <label>Gender</label>
                    <select
                      value={singleStudentData.sex}
                      onChange={(e) => setSingleStudentData({ ...singleStudentData, sex: e.target.value })}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnCancel" onClick={() => setShowAddSingleStudentModal(false)}>Cancel</button>
              <button
                className="btnSubmit"
                onClick={handleAddSingleStudent}
                disabled={
                  !singleStudentData.name ||
                  !singleStudentData.fatherName ||
                  !singleStudentData.grandfatherName ||
                  !singleStudentData.idNumber ||
                  !singleStudentData.schoolId ||
                  (singleStudentData.schoolId === 'manual' && !singleStudentData.schoolName.trim()) ||
                  addingSingleStudent
                }
              >
                {addingSingleStudent ? <FaSpinner className="spinner" /> : <FaCheckCircle />}
                {addingSingleStudent ? ' Adding...' : ' Add Student'}
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        .receivedFilesTab { padding: 20px; }
        .tabHeader { margin-bottom: 20px; }
        .filtersBar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
        .searchBox { flex: 1; position: relative; }
        .searchBox input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 6px; }
        .searchIcon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filterGroup { display: flex; gap: 10px; align-items: center; }
        .filterGroup select { padding: 10px; border: 1px solid #ddd; border-radius: 6px; }
        .btnRefresh, .btnLocalUpload { background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
        .btnLocalUpload { background: #9b59b6; margin-left: auto; }
        .btnAddSingleStudent { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .filesList { display: flex; flex-direction: column; gap: 15px; }
        .fileCard { display: flex; align-items: center; gap: 20px; padding: 20px; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); flex-wrap: wrap; }
        .fileIcon { font-size: 40px; }
        .fileInfo { flex: 1; min-width: 200px; }
        .fileInfo h4 { margin: 0 0 8px 0; }
        .fileInfo p { margin: 5px 0; font-size: 13px; color: #666; }
        .fileActions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
        .btnDownload, .btnProcess, .btnReject, .btnManual { padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
        .btnDownload { background: #3498db; color: white; text-decoration: none; }
        .btnProcess { background: #27ae60; color: white; }
        .btnReject { background: #e74c3c; color: white; }
        .btnManual { background: #f39c12; color: white; }
        .processedBadge { background: #27ae60; color: white; padding: 6px 12px; border-radius: 6px; font-size: 12px; }
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; width: fit-content; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        .rejectionReason { margin-top: 8px; font-size: 12px; color: #e74c3c; }
        .emptyState { text-align: center; padding: 60px; background: white; border-radius: 12px; }
        .emptyIcon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
        .loadingState { text-align: center; padding: 60px; }
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .modalOverlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 999; }
        .mappingModal, .manualModal, .localUploadModal, .singleStudentModal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; width: 90%; max-width: 900px; max-height: 90vh; overflow: auto; z-index: 1000; }
        .singleStudentModal { max-width: 700px; }
        .modalHeader { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; border-bottom: 1px solid #e0e0e0; background: #f8f9fa; }
        .modalBody { padding: 20px; }
        .modalFooter { padding: 15px 20px; border-top: 1px solid #e0e0e0; display: flex; justify-content: flex-end; gap: 10px; background: #f8f9fa; }
        .closeBtn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
        .infoBox { background: #e8f4fd; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #3498db; }
        .savedMappingInfo { background: #e8f5e9; padding: 10px; border-radius: 6px; margin-top: 15px; font-size: 13px; color: #2e7d32; display: flex; align-items: center; gap: 8px; }
        .mappingForm { margin-bottom: 20px; }
        .mappingRow { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; flex-wrap: wrap; }
        .labelText { width: 130px; font-weight: 500; }
        .labelText .required { color: #e74c3c; }
        .mappingRow select { flex: 1; min-width: 200px; padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; }
        .previewSection { margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px; }
        .tableContainer { overflow-x: auto; max-height: 300px; overflow-y: auto; }
        .previewTable, .manualTable { width: 100%; border-collapse: collapse; font-size: 13px; }
        .previewTable th, .previewTable td, .manualTable th, .manualTable td { padding: 10px; text-align: left; border: 1px solid #ddd; }
        .previewTable th, .manualTable th { background: #f8f9fa; font-weight: 600; position: sticky; top: 0; }
        .addStudentForm { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .formRow { display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
        .formRow input, .formRow select { flex: 1; min-width: 150px; padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; }
        .formRow label { display: block; margin-bottom: 8px; font-weight: 500; width: 100%; }
        .manualSchoolInput { flex: 1; min-width: 150px; padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; margin-top: 5px; }
        .btnAdd { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .btnCancel { background: #6c757d; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }
        .btnSubmit { background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .btnRemove { background: #e74c3c; color: white; border: none; padding: 4px 10px; border-radius: 4px; cursor: pointer; }
        .btnSubmit:disabled, .btnProcess:disabled { opacity: 0.6; cursor: not-allowed; }
        .studentsList { margin-top: 20px; }
        .studentsList h4 { margin-bottom: 10px; }
        .uploadForm { margin-top: 20px; }
        .fileInputContainer { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .fileInputLabel { background: #f8f9fa; border: 2px dashed #ddd; padding: 12px; border-radius: 8px; cursor: pointer; flex: 1; text-align: center; }
        .fileInputLabel:hover { background: #e9ecef; }
        .btnRemoveFile { background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; }
        .fileInfo { font-size: 12px; color: #666; margin-top: 5px; }
        .selectedSchoolInfo { background: #e8f5e9; padding: 10px; border-radius: 6px; margin-top: 15px; }
        .singleStudentForm { margin-top: 20px; }
        .singleStudentForm .formField { flex: 1; min-width: 200px; }
        .singleStudentForm .formField label { display: block; margin-bottom: 6px; font-weight: 500; font-size: 13px; }
        .singleStudentForm .formField input, .singleStudentForm .formField select { width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; }
      `}</style>
    </div>
  );
};

export default ReceivedFilesTab;