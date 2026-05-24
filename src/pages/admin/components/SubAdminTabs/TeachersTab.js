// eeep-frontend/src/pages/admin/components/SubAdminTabs/TeachersTab.js
// COMPLETE FIXED - All tags properly closed + Horizontal scrollbar

import React, { useState } from 'react';
import { FaPlus, FaTrash, FaChalkboardTeacher, FaEnvelope, FaGraduationCap, FaSearch, FaFilter, FaUser } from 'react-icons/fa';

const TeachersTab = ({ teachers, onCreateTeacher, onDeleteTeacher, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const getName = (teacher) => {
    return teacher.user?.name || teacher.name || '-';
  };

  const getFatherName = (teacher) => {
    return teacher.user?.fatherName || teacher.fatherName || '-';
  };

  const getGrandfatherName = (teacher) => {
    return teacher.user?.grandfatherName || teacher.grandfatherName || '-';
  };

  const getEmail = (teacher) => {
    return teacher.user?.email || teacher.email || '-';
  };

  const getSearchableName = (teacher) => {
    let name = teacher.user?.name || teacher.name || '';
    let fatherName = teacher.user?.fatherName || teacher.fatherName || '';
    let grandfatherName = teacher.user?.grandfatherName || teacher.grandfatherName || '';
    return `${name} ${fatherName} ${grandfatherName}`.toLowerCase();
  };

  const filteredTeachers = teachers.filter(teacher => {
    const fullName = getSearchableName(teacher);
    const email = getEmail(teacher).toLowerCase();
    const specialization = teacher.specialization || '';
    const searchValue = searchTerm.toLowerCase();
    const matchesSearch = fullName.includes(searchValue) || email.includes(searchValue) || specialization.toLowerCase().includes(searchValue);
    const matchesDepartment = filterDepartment === 'all' || teacher.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || teacher.status === filterStatus;
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const handleDeleteTeacher = async (teacherId) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      if (onDeleteTeacher) await onDeleteTeacher(teacherId);
    }
  };

  const stats = {
    total: teachers.length,
    naturalScience: teachers.filter(t => t.department === 'Natural Science').length,
    socialScience: teachers.filter(t => t.department === 'Social Science').length,
    both: teachers.filter(t => t.department === 'Both').length,
    active: teachers.filter(t => t.status === 'active').length
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ margin: 0 }}>👨‍🏫 Teacher Management</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e3f2fd', color: '#1976d2' }}>📊 Total: {stats.total}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e8f5e9', color: '#388e3c' }}>🔬 Natural: {stats.naturalScience}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#fce4ec', color: '#c2185b' }}>📚 Social: {stats.socialScience}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e8eaf6', color: '#3f51b5' }}>📖 Both: {stats.both}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e8f5e9', color: '#27ae60' }}>✅ Active: {stats.active}</span>
          <button onClick={onCreateTeacher} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}><FaPlus /> Add Teacher</button>
          <button onClick={onRefresh} style={{ background: '#3498db', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>🔄 Refresh</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '10px', top: '12px', color: '#999' }} />
          <input
            type="text"
            placeholder="Search by name, email or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #ddd', borderRadius: '6px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <FaFilter style={{ color: '#999' }} />
          <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="all">🏫 All Departments</option>
            <option value="Natural Science">🔬 Natural Science</option>
            <option value="Social Science">📚 Social Science</option>
            <option value="Both">📖 Both</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="all">📋 All Status</option>
            <option value="active">✅ Active</option>
            <option value="inactive">⏸️ Inactive</option>
            <option value="pending">⏳ Pending</option>
          </select>
        </div>
      </div>

      {/* TABLE WITH HORIZONTAL SCROLLBAR */}
      {filteredTeachers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px' }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>👨‍🏫</div>
          <h4>No teachers found</h4>
          <p>Click "Add Teacher" to create your first teacher account.</p>
        </div>
      ) : (
        <div style={{
          overflowX: 'auto',
          width: '100%',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          WebkitOverflowScrolling: 'touch'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1200px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>#</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Father Name</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Grandfather Name</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Subject</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Qualification</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Department</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left', whiteSpace: 'nowrap' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((teacher, index) => {
                return (
                  <tr key={teacher.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>{index + 1}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}><FaChalkboardTeacher style={{ marginRight: '8px', color: '#7f8c8d' }} /> {getName(teacher)}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}><FaUser style={{ marginRight: '8px', color: '#7f8c8d' }} /> {getFatherName(teacher)}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}><FaUser style={{ marginRight: '8px', color: '#7f8c8d' }} /> {getGrandfatherName(teacher)}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}><FaEnvelope style={{ marginRight: '8px', color: '#7f8c8d' }} /> {getEmail(teacher)}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}><FaGraduationCap style={{ marginRight: '8px', color: '#7f8c8d' }} /> {teacher.specialization || '-'}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>{teacher.qualification || '-'}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      {teacher.department === 'Natural Science' ? '🔬 Natural Science' : teacher.department === 'Social Science' ? '📚 Social Science' : '📖 Both'}
                    </td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        background: teacher.status === 'active' ? '#d4edda' : '#cce5ff',
                        color: teacher.status === 'active' ? '#155724' : '#004085'
                      }}>
                        {teacher.status === 'active' ? '✅ Active' : '⏳ Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      <button
                        onClick={() => handleDeleteTeacher(teacher.id)}
                        style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TeachersTab;