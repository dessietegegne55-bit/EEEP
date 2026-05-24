// eeep-frontend/src/pages/admin/components/SubAdminTabs/StudentsTab.js
// COMPLETE FIXED - With horizontal scrollbar (like teacher table)

import React, { useState, useEffect, useCallback } from 'react';
import { FaEye, FaCheckCircle, FaTimesCircle, FaClock, FaBan, FaTrash, FaPlay, FaSearch, FaFilter, FaGraduationCap, FaEnvelope, FaSync } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../../config/api.config';

const StudentsTab = ({
  students: propStudents = [],
  pendingStudents: propPendingStudents = [],
  searchTerm: propSearchTerm = '',
  setSearchTerm: propSetSearchTerm = () => { },
  filterDepartment: propFilterDepartment = 'all',
  setFilterDepartment: propSetFilterDepartment = () => { },
  filterStatus: propFilterStatus = 'all',
  setFilterStatus: propSetFilterStatus = () => { },
  onApproveStudent: propOnApproveStudent,
  onRejectStudent: propOnRejectStudent,
  onSuspendStudent: propOnSuspendStudent,
  onActivateStudent: propOnActivateStudent,
  onBanStudent: propOnBanStudent,
  onDeleteStudent: propOnDeleteStudent,
  onViewStudent: propOnViewStudent,
  onRefresh: propOnRefresh
}) => {

  const [localStudents, setLocalStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [localFilterDepartment, setLocalFilterDepartment] = useState('all');
  const [localFilterStatus, setLocalFilterStatus] = useState('all');

  const fetchAllStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      const data = await response.json();
      if (data.success) {
        setLocalStudents(data.data || []);
      } else {
        throw new Error(data.error?.message || 'Failed to fetch students');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setError(error.message);
      toast.error('Failed to load students: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAllStudents(); }, [fetchAllStudents]);

  const displayStudents = localStudents.length > 0 ? localStudents : propStudents;

  const filteredStudents = displayStudents.filter(student => {
    const searchValue = (localSearchTerm || propSearchTerm || '').toLowerCase();
    const name = student.name || student['user.name'] || '';
    const fatherName = student.fatherName || student['user.fatherName'] || '';
    const grandfatherName = student.grandfatherName || student['user.grandfatherName'] || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.toLowerCase();
    const email = (student.email || student['user.email'] || '').toLowerCase();
    const idNumber = (student.idNumber || '').toLowerCase();
    const matchesSearchTerm = fullName.includes(searchValue) || email.includes(searchValue) || idNumber.includes(searchValue);
    const department = student.department || '';
    const currentDepartment = localFilterDepartment || propFilterDepartment;
    const matchesDepartment = currentDepartment === 'all' || department === currentDepartment;
    const studentStatus = student.status || '';
    const currentStatus = localFilterStatus || propFilterStatus;
    const matchesStatus = currentStatus === 'all' || studentStatus === currentStatus;
    return matchesSearchTerm && matchesDepartment && matchesStatus;
  });

  const getStudentId = (student) => {
    if (student.source === 'pre_verified' || student.status === 'pre_verified' || student.status === 'preVerified') {
      return student.idNumber || student.studentIdNumber || student.id;
    }
    return student.userId || student.id || student.user_id || student.userID;
  };

  const getFullName = (student) => {
    const name = student.name || student['user.name'] || '';
    const fatherName = student.fatherName || student['user.fatherName'] || '';
    const grandfatherName = student.grandfatherName || student['user.grandfatherName'] || '';
    return `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  const handleAction = async (student, action, apiEndpoint) => {
    const studentId = getStudentId(student);
    if (!studentId) { toast.error('Cannot perform action: Invalid student ID'); return false; }
    try {
      const token = localStorage.getItem('token');
      let url = `${API_URL}/admin/students/${studentId}/${apiEndpoint}`;
      let body = null;
      if (action === 'reject' || action === 'suspend' || action === 'ban') {
        const reason = window.prompt(`Please enter reason for ${action}ing this student:`);
        if (!reason) return false;
        body = JSON.stringify({ reason });
      }
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        ...(body && { body })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`Student ${action}ed successfully!`);
        await fetchAllStudents();
        if (propOnRefresh) propOnRefresh();
        return true;
      } else {
        toast.error(data.error?.message || `${action} failed`);
        return false;
      }
    } catch (error) {
      console.error(`${action} error:`, error);
      toast.error(`Error: ${error.message}`);
      return false;
    }
  };

  const handleDelete = async (student) => {
    const studentId = getStudentId(student);
    const fullName = getFullName(student);
    if (!studentId) { toast.error('Cannot delete: Invalid student ID'); return; }
    if (window.confirm(`⚠️ PERMANENTLY delete ${fullName}? This action CANNOT be undone!`)) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/students/${studentId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          toast.success('Student deleted permanently');
          await fetchAllStudents();
          if (propOnRefresh) propOnRefresh();
        } else {
          toast.error(data.error?.message || 'Delete failed');
        }
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Error: ' + error.message);
      }
    }
  };

  const handleApprove = (student) => handleAction(student, 'approve', 'approve');
  const handleReject = (student) => handleAction(student, 'reject', 'reject');
  const handleSuspend = (student) => handleAction(student, 'suspend', 'suspend');
  const handleActivate = (student) => handleAction(student, 'activate', 'activate');
  const handleBan = (student) => handleAction(student, 'ban', 'ban');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved': case 'active': return <span className="badge success"><FaCheckCircle /> Approved</span>;
      case 'rejected': return <span className="badge error"><FaTimesCircle /> Rejected</span>;
      case 'pending': return <span className="badge warning"><FaClock /> Pending</span>;
      case 'suspended': return <span className="badge warning">Suspended</span>;
      case 'banned': return <span className="badge error">Banned</span>;
      case 'preVerified': case 'pre_verified': return <span className="badge success"><FaCheckCircle /> Pre-verified</span>;
      default: return <span className="badge info">{status}</span>;
    }
  };

  const getGenderDisplay = (sex) => {
    if (sex === 'Male' || sex === 'male') return <span style={{ color: '#3498db' }}>👨 Male</span>;
    if (sex === 'Female' || sex === 'female') return <span style={{ color: '#e91e63' }}>👩 Female</span>;
    return <span style={{ color: '#999' }}>—</span>;
  };

  const pendingCount = displayStudents.filter(s => s.status === 'pending').length;
  const approvedCount = displayStudents.filter(s => s.status === 'approved' || s.status === 'active' || s.status === 'pre_verified' || s.status === 'preVerified').length;
  const rejectedCount = displayStudents.filter(s => s.status === 'rejected').length;

  const handleRefresh = async () => { await fetchAllStudents(); if (propOnRefresh) propOnRefresh(); toast.info('Refreshing student list...'); };
  const handleKeyPress = (e, callback) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); callback(); } };

  if (loading && displayStudents.length === 0) {
    return (<div style={{ textAlign: 'center', padding: '60px' }}><div style={{ border: '3px solid #f3f3f3', borderTop: '3px solid #3498db', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }}></div><p>Loading students...</p><style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style></div>);
  }
  if (error && displayStudents.length === 0) {
    return (<div style={{ textAlign: 'center', padding: '60px' }}><h3>Error Loading Students</h3><p>{error}</p><button onClick={handleRefresh} style={{ background: '#3498db', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Try Again</button></div>);
  }

  return (
    <div style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ margin: 0 }}>👨‍🎓 Student Management</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e3f2fd', color: '#1976d2' }}>📊 Total: {displayStudents.length}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#fff3cd', color: '#f57c00' }}>⏳ Pending: {pendingCount}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e8f5e9', color: '#388e3c' }}>✅ Approved: {approvedCount}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#ffebee', color: '#d32f2f' }}>❌ Rejected: {rejectedCount}</span>
          <button onClick={handleRefresh} style={{ background: '#3498db', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer' }}><FaSync /> Refresh</button>
        </div>
      </div>

      {pendingCount > 0 && (
        <div style={{ background: '#fff5e8', padding: '12px', borderRadius: '8px', marginBottom: '15px', borderLeft: '4px solid #f39c12' }}>
          <strong>📋 Pending Students:</strong> {pendingCount} student(s) waiting for approval. Click "View" to see ID photo.
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '10px', top: '12px', color: '#999' }} />
          <input type="text" placeholder="Search by name, email or ID..." value={localSearchTerm || propSearchTerm} onChange={(e) => { setLocalSearchTerm(e.target.value); if (propSetSearchTerm) propSetSearchTerm(e.target.value); }} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #ddd', borderRadius: '6px' }} />
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <FaFilter style={{ color: '#999' }} />
          <select value={localFilterDepartment || propFilterDepartment} onChange={(e) => { setLocalFilterDepartment(e.target.value); if (propSetFilterDepartment) propSetFilterDepartment(e.target.value); }} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="all">🏫 All Departments</option>
            <option value="Natural Science">🔬 Natural Science</option>
            <option value="Social Science">📚 Social Science</option>
          </select>
          <select value={localFilterStatus || propFilterStatus} onChange={(e) => { setLocalFilterStatus(e.target.value); if (propSetFilterStatus) propSetFilterStatus(e.target.value); }} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="all">📋 All Status</option>
            <option value="pending">⏳ Pending</option>
            <option value="approved">✅ Approved</option>
            <option value="preVerified">🏷️ Pre-verified</option>
            <option value="rejected">❌ Rejected</option>
            <option value="suspended">⏸️ Suspended</option>
            <option value="banned">🚫 Banned</option>
          </select>
        </div>
      </div>

      {/* TABLE WITH HORIZONTAL SCROLLBAR */}
      {displayStudents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px' }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>📭</div>
          <h4>No students found</h4>
          <p>Students will appear here when they register.</p>
          <button onClick={handleRefresh} style={{ background: '#3498db', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', width: '100%', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1400px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Photo</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>ID Number</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Father Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Grandfather Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Gender</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Department</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Grade</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>School</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr><td colSpan="12" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No matching students found</td></tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const studentId = getStudentId(student);
                  const name = student.name || student['user.name'] || '';
                  const fatherName = student.fatherName || student['user.fatherName'] || '';
                  const grandfatherName = student.grandfatherName || student['user.grandfatherName'] || '';
                  const idNumber = student.idNumber || '-';
                  const email = student.email || student['user.email'] || '-';
                  const department = student.department || '-';
                  const grade = student.grade || student.gradeLevel || 12;
                  const school = student.schoolName || student['school.schoolName'] || 'Other School';
                  const sex = student.sex || student['user.sex'] || '';
                  const status = student.status || 'pending';
                  const idPhoto = student.idPhoto || null;
                  return (
                    <tr key={studentId || index} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px' }}>
                        {idPhoto ? (
                          <button onClick={() => propOnViewStudent && propOnViewStudent(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <img src={`${API_URL.replace('/api', '')}${idPhoto}`} alt="Student ID" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                          </button>
                        ) : (
                          <button onClick={() => propOnViewStudent && propOnViewStudent(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <div style={{ width: '40px', height: '40px', background: '#f0f0f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📷</div>
                          </button>
                        )}
                      </td>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{idNumber}</td>
                      <td style={{ padding: '12px' }}>{name || '-'}</td>
                      <td style={{ padding: '12px' }}>{fatherName || '-'}</td>
                      <td style={{ padding: '12px' }}>{grandfatherName || '-'}</td>
                      <td style={{ padding: '12px' }}>{getGenderDisplay(sex)}</td>
                      <td style={{ padding: '12px' }}><FaEnvelope style={{ marginRight: '5px', color: '#7f8c8d' }} /> {email}</td>
                      <td style={{ padding: '12px' }}><FaGraduationCap style={{ marginRight: '5px', color: '#7f8c8d' }} /> {department}</td>
                      <td style={{ padding: '12px' }}>Grade {grade}</td>
                      <td style={{ padding: '12px' }}>{school}</td>
                      <td style={{ padding: '12px' }}>{getStatusBadge(status)}</td>
                      <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                        <button onClick={() => propOnViewStudent && propOnViewStudent(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#3498db' }} title="View"><FaEye /></button>
                        {(status === 'pending' || status === 'preVerified' || status === 'pre_verified') && (
                          <>
                            <button onClick={() => handleApprove(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#27ae60' }} title="Approve"><FaCheckCircle /></button>
                            <button onClick={() => handleReject(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#e74c3c' }} title="Reject"><FaTimesCircle /></button>
                          </>
                        )}
                        {(status === 'approved' || status === 'active') && (
                          <button onClick={() => handleSuspend(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#f39c12' }} title="Suspend"><FaClock /></button>
                        )}
                        {status === 'suspended' && (
                          <button onClick={() => handleActivate(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#2ecc71' }} title="Activate"><FaPlay /></button>
                        )}
                        <button onClick={() => handleBan(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#e74c3c' }} title="Ban"><FaBan /></button>
                        <button onClick={() => handleDelete(student)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#c0392b' }} title="Delete"><FaTrash /></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentsTab;