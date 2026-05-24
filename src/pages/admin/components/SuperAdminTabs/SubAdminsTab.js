// eeep-frontend/src/pages/admin/components/SuperAdminTabs/SubAdminsTab.js
// FIXED - Uses name, fatherName, grandfatherName

import React, { useState } from 'react';
import { FaPlus, FaTrash, FaKey, FaUserShield, FaEnvelope, FaUser, FaSearch, FaFilter } from 'react-icons/fa';
import { toast } from 'react-toastify';

const SubAdminsTab = ({ subAdmins, onCreateSubAdmin, onDeleteSubAdmin, onResetPassword, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Get full name from name, fatherName, grandfatherName
  const getFullName = (admin) => {
    const name = admin.name || '';
    const fatherName = admin.fatherName || '';
    const grandfatherName = admin.grandfatherName || '';
    return `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  };

  const filteredSubAdmins = subAdmins.filter(admin => {
    const fullName = getFullName(admin).toLowerCase();
    const email = (admin.email || '').toLowerCase();
    const username = (admin.username || '').toLowerCase();
    const searchValue = searchTerm.toLowerCase();

    const matchesSearch =
      fullName.includes(searchValue) ||
      email.includes(searchValue) ||
      username.includes(searchValue);

    const matchesStatus = filterStatus === 'all' || admin.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active': return <span className="badge success">✅ Active</span>;
      case 'suspended': return <span className="badge warning">⏸️ Suspended</span>;
      case 'banned': return <span className="badge error">🚫 Banned</span>;
      default: return <span className="badge info">{status}</span>;
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete ${name}? This action cannot be undone.`)) {
      await onDeleteSubAdmin(id);
    }
  };

  const handleResetPassword = async (id, name) => {
    const newPassword = prompt(`Enter new temporary password for ${name}:`);
    if (newPassword && newPassword.length >= 6) {
      await onResetPassword(id, newPassword);
    } else if (newPassword) {
      toast.error('Password must be at least 6 characters');
    }
  };

  return (
    <div className="subadmins-tab">
      <div className="tab-header">
        <h2><FaUserShield /> Sub Admin Management</h2>
        <button className="btn-primary" onClick={onCreateSubAdmin}>
          <FaPlus /> Create Sub Admin
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, email or username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>
        <button className="btn-refresh" onClick={onRefresh}>
          🔄 Refresh
        </button>
      </div>

      <div className="subadmins-table-container">
        {filteredSubAdmins.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h4>No sub admins found</h4>
            <p>Click "Create Sub Admin" to add your first sub admin.</p>
          </div>
        ) : (
          <table className="subadmins-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Father Name</th>
                <th>Grandfather Name</th>
                <th>Email</th>
                <th>Username</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubAdmins.map((admin, index) => (
                <tr key={admin.id}>
                  <td className="index">{index + 1}</td>
                  <td className="name-cell">
                    <FaUser className="cell-icon" /> {admin.name || '-'}
                  </td>
                  <td className="father-name-cell">{admin.fatherName || '-'}</td>
                  <td className="grandfather-name-cell">{admin.grandfatherName || '-'}</td>
                  <td className="email-cell">
                    <FaEnvelope className="cell-icon" /> {admin.email}
                  </td>
                  <td className="username-cell">{admin.username}</td>
                  <td className="status-cell">{getStatusBadge(admin.status)}</td>
                  <td className="created-cell">{new Date(admin.createdAt).toLocaleDateString()}</td>
                  <td className="actions-cell">
                    <button
                      className="action-btn reset"
                      onClick={() => handleResetPassword(admin.id, getFullName(admin))}
                      title="Reset Password"
                    >
                      <FaKey /> Reset
                    </button>
                    <button
                      className="action-btn delete"
                      onClick={() => handleDelete(admin.id, getFullName(admin))}
                      title="Delete"
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .subadmins-tab { padding: 20px; }
        .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 15px; }
        .btn-primary { background: #27ae60; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-weight: 500; }
        .btn-primary:hover { background: #1e8449; transform: translateY(-1px); }
        .filters-bar { display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap; }
        .search-box { flex: 1; position: relative; }
        .search-box input { width: 100%; padding: 10px 10px 10px 35px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .search-icon { position: absolute; left: 10px; top: 12px; color: #999; }
        .filter-group select { padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
        .btn-refresh { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
        .subadmins-table-container { overflow-x: auto; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .subadmins-table { width: 100%; border-collapse: collapse; min-width: 1000px; }
        .subadmins-table th, .subadmins-table td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #eee; }
        .subadmins-table th { background: #f8f9fa; font-weight: 600; color: #2c3e50; }
        .subadmins-table tr:hover { background: #f8f9fa; }
        .index { color: #999; width: 50px; }
        .name-cell, .father-name-cell, .grandfather-name-cell { font-weight: 500; }
        .cell-icon { margin-right: 8px; color: #7f8c8d; }
        .actions-cell { display: flex; gap: 8px; flex-wrap: wrap; }
        .action-btn { padding: 6px 12px; border: none; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; transition: all 0.3s; }
        .action-btn.reset { background: #f39c12; color: white; }
        .action-btn.reset:hover { background: #e67e22; }
        .action-btn.delete { background: #e74c3c; color: white; }
        .action-btn.delete:hover { background: #c0392b; }
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; }
        .badge.success { background: #d4edda; color: #155724; }
        .badge.error { background: #f8d7da; color: #721c24; }
        .badge.warning { background: #fff3cd; color: #856404; }
        .badge.info { background: #d1ecf1; color: #0c5460; }
        .empty-state { text-align: center; padding: 60px; background: white; border-radius: 12px; }
        .empty-icon { font-size: 60px; color: #ccc; margin-bottom: 15px; }
      `}</style>
    </div>
  );
};

export default SubAdminsTab;