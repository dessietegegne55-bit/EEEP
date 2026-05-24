// eeep-frontend/src/pages/admin/components/SubAdminTabs/SchoolsTab.js
// COMPLETE FIXED - Working horizontal scrollbar

import React, { useState } from 'react';
import { FaPlus, FaTrash, FaSchool, FaEnvelope, FaPhone, FaMapMarkerAlt, FaSearch, FaFilter, FaUser, FaCheckCircle, FaClock } from 'react-icons/fa';

const SchoolsTab = ({ schools, isSuperAdmin, onCreateSchool, onDeleteSchool, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredSchools = schools.filter(school => {
    const matchesSearch =
      school.schoolName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      school.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      school.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      school.phone?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || school.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleDeleteSchool = async (schoolId) => {
    if (window.confirm('⚠️ Delete this school? This will also delete the school admin account. This action cannot be undone!')) {
      if (onDeleteSchool) {
        await onDeleteSchool(schoolId);
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved': return <span className="badge success"><FaCheckCircle /> Approved</span>;
      case 'pending': return <span className="badge warning"><FaClock /> Pending</span>;
      case 'rejected': return <span className="badge error">Rejected</span>;
      default: return <span className="badge info">{status}</span>;
    }
  };

  const stats = {
    total: schools.length,
    approved: schools.filter(s => s.status === 'approved').length,
    pending: schools.filter(s => s.status === 'pending').length
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ margin: 0 }}>🏫 School Management</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e3f2fd', color: '#1976d2' }}>📊 Total: {stats.total}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#e8f5e9', color: '#388e3c' }}>✅ Approved: {stats.approved}</span>
          <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '13px', background: '#fff3cd', color: '#f57c00' }}>⏳ Pending: {stats.pending}</span>
          {(isSuperAdmin || true) && (
            <button onClick={onCreateSchool} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <FaPlus /> Add School
            </button>
          )}
          <button onClick={onRefresh} style={{ background: '#3498db', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>🔄 Refresh</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '10px', top: '12px', color: '#999' }} />
          <input
            type="text"
            placeholder="Search by school name, email, address or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #ddd', borderRadius: '6px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <FaFilter style={{ color: '#999' }} />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="all">📋 All Status</option>
            <option value="approved">✅ Approved</option>
            <option value="pending">⏳ Pending</option>
            <option value="rejected">❌ Rejected</option>
          </select>
        </div>
      </div>

      {/* TABLE WITH HORIZONTAL SCROLLBAR */}
      {filteredSchools.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px' }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>🏫</div>
          <h4>No schools found</h4>
          <p>Click "Add School" to create your first school.</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', width: '100%', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1100px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>#</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>School Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Phone</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Address</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Admin</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Created</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchools.map((school, index) => {
                const adminName = school.adminName || school.admin?.name || '-';
                const adminFatherName = school.adminFatherName || school.admin?.fatherName || '';
                const adminGrandfatherName = school.adminGrandfatherName || school.admin?.grandfatherName || '';
                const fullAdminName = adminName !== '-'
                  ? `${adminName} ${adminFatherName} ${adminGrandfatherName}`.trim().replace(/\s+/g, ' ')
                  : '-';

                return (
                  <tr key={school.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{index + 1}</td>
                    <td style={{ padding: '12px', fontWeight: '500' }}>
                      <FaSchool style={{ marginRight: '8px', color: '#7f8c8d' }} /> {school.schoolName}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <FaEnvelope style={{ marginRight: '8px', color: '#7f8c8d' }} /> {school.email || '-'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <FaPhone style={{ marginRight: '8px', color: '#7f8c8d' }} /> {school.phone || '-'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <FaMapMarkerAlt style={{ marginRight: '8px', color: '#7f8c8d' }} /> {school.address || '-'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <FaUser style={{ marginRight: '8px', color: '#7f8c8d' }} /> {fullAdminName}
                    </td>
                    <td style={{ padding: '12px' }}>{getStatusBadge(school.status)}</td>
                    <td style={{ padding: '12px' }}>{new Date(school.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px', whiteSpace: 'nowrap' }}>
                      <button
                        onClick={() => handleDeleteSchool(school.id)}
                        style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        title="Delete School"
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

export default SchoolsTab;