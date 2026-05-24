// eeep-frontend/src/pages/admin/AdminDashboard.js
// COMPLETE FIXED - Supports both local and Vercel

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';
import usePageTitle from '../../hooks/usePageTitle';
import { API_URL } from '../../config/api.config';

// Import components
import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';
import AdminOverviewTab from './components/AdminOverviewTab';
import SubAdminsTab from './components/SuperAdminTabs/SubAdminsTab';
import SystemStatsTab from './components/SuperAdminTabs/SystemStatsTab';
import ContactMessagesTab from './components/SuperAdminTabs/ContactMessagesTab';
import StudentsTab from './components/SubAdminTabs/StudentsTab';
import TeachersTab from './components/SubAdminTabs/TeachersTab';
import SchoolsTab from './components/SubAdminTabs/SchoolsTab';
import ReceivedFilesTab from './components/SubAdminTabs/ReceivedFilesTab';
import MessagesTab from './components/shared/MessagesTab';
import ProfileSettingsTab from './components/shared/ProfileSettingsTab';
import CreateSubAdminModal from './components/SuperAdminTabs/CreateSubAdminModal';
import CreateTeacherModal from './components/SubAdminTabs/CreateTeacherModal';
import CreateSchoolModal from './components/SubAdminTabs/CreateSchoolModal';
import StudentDetailsModal from './components/SubAdminTabs/StudentDetailsModal';
import StudentRegistrationNotifications from './components/StudentRegistrationNotifications';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const isSuperAdmin = user?.role === 'superadmin';
  const isSubAdmin = user?.role === 'subadmin';

  // Get full name from name, fatherName, grandfatherName
  const getUserFullName = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || 'Admin';
  };

  const adminName = getUserFullName();
  const adminRole = isSuperAdmin ? 'Super Administrator' : 'Sub Administrator';

  usePageTitle('Admin Dashboard', isSuperAdmin ? 'Super Admin' : 'Sub Admin');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showCreateSubAdminModal, setShowCreateSubAdminModal] = useState(false);
  const [showCreateTeacherModal, setShowCreateTeacherModal] = useState(false);
  const [showCreateSchoolModal, setShowCreateSchoolModal] = useState(false);
  const [showStudentDetailsModal, setShowStudentDetailsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [subAdmins, setSubAdmins] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSchools: 0,
    pendingStudents: 0,
    approvedStudents: 0,
    totalSubAdmins: 0,
    activeSubAdmins: 0
  });
  const [messages, setMessages] = useState([]);
  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      // ✅ FIXED: Use API_URL from config
      // Fetch students
      const studentsRes = await fetch(`${API_URL}/admin/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (studentsRes.ok) {
        const data = await studentsRes.json();
        if (data.success) {
          const allStudents = data.data || [];
          setStudents(allStudents);
          setPendingStudents(allStudents.filter(s => s.status === 'pending'));
          setStats(prev => ({
            ...prev,
            totalStudents: allStudents.length,
            pendingStudents: allStudents.filter(s => s.status === 'pending').length,
            approvedStudents: allStudents.filter(s => s.status === 'approved' || s.status === 'active').length
          }));
        }
      }

      // Fetch teachers
      if (isSubAdmin || isSuperAdmin) {
        const teachersRes = await fetch(`${API_URL}/admin/teachers`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (teachersRes.ok) {
          const data = await teachersRes.json();
          if (data.success) {
            setTeachers(data.data || []);
            setStats(prev => ({ ...prev, totalTeachers: (data.data || []).length }));
          }
        }
      }

      // Fetch schools - BOTH Super Admin and Sub Admin can see schools
      const schoolsRes = await fetch(`${API_URL}/admin/schools`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (schoolsRes.ok) {
        const data = await schoolsRes.json();
        if (data.success) {
          setSchools(data.data || []);
          setStats(prev => ({ ...prev, totalSchools: (data.data || []).length }));
        }
      }

      // Fetch sub admins (Super Admin only)
      if (isSuperAdmin) {
        const subAdminsRes = await fetch(`${API_URL}/admin/subadmins`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (subAdminsRes.ok) {
          const data = await subAdminsRes.json();
          if (data.success) {
            setSubAdmins(data.data || []);
            setStats(prev => ({
              ...prev,
              totalSubAdmins: (data.data || []).length,
              activeSubAdmins: (data.data || []).filter(a => a.status === 'active').length
            }));
          }
        }
      }

      // Fetch messages
      const messagesRes = await fetch(`${API_URL}/admin/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (messagesRes.ok) {
        const data = await messagesRes.json();
        if (data.success) setMessages(data.data || []);
      }

      // Fetch activities
      const activitiesRes = await fetch(`${API_URL}/admin/activities`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (activitiesRes.ok) {
        const data = await activitiesRes.json();
        if (data.success) setActivities(data.data || []);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, isSubAdmin]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchAllData();
    }
  }, [fetchAllData, authLoading, user]);

  // Redirect to unified force password change if needed
  useEffect(() => {
    if (user?.forcePasswordChange) {
      navigate('/auth/force-password-change', {
        state: { role: user.role, returnUrl: '/dashboard/admin' }
      });
    }
  }, [user, navigate]);

  const handleCreateSubAdmin = async (subAdminData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/subadmins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(subAdminData)
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`Sub Admin created: ${data.data.username}`);
        fetchAllData();
        setShowCreateSubAdminModal(false);
      } else {
        toast.error(data.error?.message || 'Creation failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteSubAdmin = async (id) => {
    if (!window.confirm('Delete this sub admin? This action cannot be undone.')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/subadmins/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Sub Admin deleted');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleResetSubAdminPassword = async (id) => {
    const newPassword = prompt('Enter new temporary password (min 6 characters):');
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/subadmins/${id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ newPassword })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`Password reset. Temp password: ${data.data.tempPassword}`);
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Reset failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleApproveStudent = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student approved');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Approval failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleRejectStudent = async (id, reason) => {
    const rejectionReason = reason || prompt('Reason for rejection:');
    if (!rejectionReason) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ reason: rejectionReason })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student rejected');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Rejection failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleSuspendStudent = async (id) => {
    const reason = prompt('Reason for suspension:');
    if (!reason) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}/suspend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ reason })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student suspended');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Suspension failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleActivateStudent = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}/activate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student activated');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Activation failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleBanStudent = async (id) => {
    const reason = prompt('Reason for banning (permanent):');
    if (!reason) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}/ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ reason })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student banned');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Ban failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('⚠️ PERMANENTLY delete student? This cannot be undone!')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/students/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Student deleted');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleCreateTeacher = async (teacherData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/teachers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(teacherData)
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`Teacher created: ${data.data.username}`);
        fetchAllData();
        setShowCreateTeacherModal(false);
      } else {
        toast.error(data.error?.message || 'Creation failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleCreateSchool = async (schoolData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/schools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(schoolData)
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`School created: ${schoolData.schoolName}`);
        fetchAllData();
        setShowCreateSchoolModal(false);
        return { success: true, data: data.data };
      } else {
        throw new Error(data.error?.message || 'Creation failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
      throw error;
    }
  };

  const handleDeleteTeacher = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/teachers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Teacher deleted');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleDeleteSchool = async (id) => {
    if (!window.confirm('Delete this school? This will also delete the school admin account.')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/schools/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success('School deleted');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Delete failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleSendMessage = async (messageData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/send-message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(messageData)
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Message sent');
        fetchAllData();
      } else {
        toast.error(data.error?.message || 'Send failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    dispatch(logout());
    navigate('/auth/admin-login');
  };

  const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverviewTab stats={stats} activities={activities} isSuperAdmin={isSuperAdmin} />;

      // Super Admin ONLY tabs
      case 'subAdmins':
        return isSuperAdmin ? (
          <SubAdminsTab
            subAdmins={subAdmins}
            onCreateSubAdmin={() => setShowCreateSubAdminModal(true)}
            onDeleteSubAdmin={handleDeleteSubAdmin}
            onResetPassword={handleResetSubAdminPassword}
            onRefresh={fetchAllData}
          />
        ) : null;

      case 'systemStats':
        return isSuperAdmin ? <SystemStatsTab stats={stats} /> : null;

      // Both Super Admin and Sub Admin can access
      case 'students':
        return (isSubAdmin || isSuperAdmin) ? (
          <>
            <StudentRegistrationNotifications
              onViewStudent={(student) => {
                setSelectedStudent(student);
                setShowStudentDetailsModal(true);
              }}
              onApproveStudent={handleApproveStudent}
              onRejectStudent={handleRejectStudent}
            />
            <StudentsTab
              students={students}
              pendingStudents={pendingStudents}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterDepartment={filterDepartment}
              setFilterDepartment={setFilterDepartment}
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              onApproveStudent={handleApproveStudent}
              onRejectStudent={handleRejectStudent}
              onSuspendStudent={handleSuspendStudent}
              onActivateStudent={handleActivateStudent}
              onBanStudent={handleBanStudent}
              onDeleteStudent={handleDeleteStudent}
              onViewStudent={(student) => {
                setSelectedStudent(student);
                setShowStudentDetailsModal(true);
              }}
              onRefresh={fetchAllData}
            />
          </>
        ) : null;

      case 'teachers':
        return (isSubAdmin || isSuperAdmin) ? (
          <TeachersTab
            teachers={teachers}
            onCreateTeacher={() => setShowCreateTeacherModal(true)}
            onDeleteTeacher={handleDeleteTeacher}
            onRefresh={fetchAllData}
          />
        ) : null;

      case 'schools':
        return (isSubAdmin || isSuperAdmin) ? (
          <SchoolsTab
            schools={schools}
            isSuperAdmin={isSuperAdmin}
            onCreateSchool={() => setShowCreateSchoolModal(true)}
            onDeleteSchool={handleDeleteSchool}
            onRefresh={fetchAllData}
          />
        ) : null;

      case 'receivedFiles':
        return isSubAdmin ? <ReceivedFilesTab onRefresh={fetchAllData} /> : null;

      case 'messages':
        return (isSubAdmin || isSuperAdmin) ? (
          <MessagesTab
            messages={messages}
            onSendMessage={handleSendMessage}
            onRefresh={fetchAllData}
            userRole={user?.role}
          />
        ) : null;

      case 'contactMessages':
        return (isSubAdmin || isSuperAdmin) ? (
          <ContactMessagesTab />
        ) : null;

      case 'settings':
        return (isSubAdmin || isSuperAdmin) ? (
          <ProfileSettingsTab user={user} onRefresh={fetchAllData} />
        ) : null;

      default:
        return <AdminOverviewTab stats={stats} activities={activities} isSuperAdmin={isSuperAdmin} />;
    }
  };

  // ALL HOOKS ABOVE - CONDITIONAL RETURNS BELOW
  if (authLoading) {
    // Try to get user from localStorage for loading message
    let adminType = 'Admin';
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser?.role === 'superadmin') {
        adminType = 'Super Admin';
      } else if (storedUser?.role === 'subadmin') {
        adminType = 'Sub Admin';
      }
    } catch (e) {
      // Use default
    }

    return (
      <div className="loadingContainer" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>Loading {adminType} Dashboard...</p>
      </div>
    );
  }

  if (loading && !authLoading) {
    const adminType = isSuperAdmin ? 'Super Admin' : 'Sub Admin';
    return (
      <div className="loadingContainer" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>Loading {adminType} Dashboard...</p>
      </div>
    );
  }

  return (
    <div className={`adminDashboard ${sidebarCollapsed ? 'sidebarCollapsed' : ''}`}>
      <AdminSidebar
        sidebarCollapsed={sidebarCollapsed}
        toggleSidebar={toggleSidebar}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSuperAdmin={isSuperAdmin}
        isSubAdmin={isSubAdmin}
        stats={stats}
        adminName={adminName}
        adminRole={adminRole}
        handleLogout={handleLogout}
      />

      <div className="adminMainContent">
        <AdminHeader
          activeTab={activeTab}
          isSuperAdmin={isSuperAdmin}
          adminName={adminName}
          adminRole={adminRole}
        />

        <main className="adminContent">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      {showCreateSubAdminModal && (
        <CreateSubAdminModal
          onClose={() => setShowCreateSubAdminModal(false)}
          onCreate={handleCreateSubAdmin}
        />
      )}

      {showCreateTeacherModal && (
        <CreateTeacherModal
          onClose={() => setShowCreateTeacherModal(false)}
          onCreate={handleCreateTeacher}
        />
      )}

      {showCreateSchoolModal && (
        <CreateSchoolModal
          onClose={() => setShowCreateSchoolModal(false)}
          onCreate={handleCreateSchool}
          onRefresh={fetchAllData}
        />
      )}

      {showStudentDetailsModal && selectedStudent && (
        <StudentDetailsModal
          student={selectedStudent}
          onClose={() => {
            setShowStudentDetailsModal(false);
            setSelectedStudent(null);
          }}
          onRefresh={fetchAllData}
        />
      )}

      <style>{`
        .adminDashboard { 
          display: flex; 
          min-height: 100vh; 
          background: #f5f7fa; 
          overflow-x: hidden; 
          position: relative;
        }
        .sidebarCollapsed .adminSidebar { width: 70px; }
        .adminMainContent { 
          flex: 1; 
          margin-left: 260px; 
          transition: margin-left 0.3s ease; 
          width: calc(100vw - 260px);
          max-width: calc(100vw - 260px);
          overflow-x: hidden;
          display: flex;
          flex-direction: column;
        }
        .sidebarCollapsed .adminMainContent { 
          margin-left: 70px; 
          width: calc(100vw - 70px);
          max-width: calc(100vw - 70px);
        }
        .adminContent { 
          padding: 20px; 
          width: 100%;
          box-sizing: border-box;
          overflow-x: visible;
        }
        .loadingContainer { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; }
        .spinner { border: 3px solid #f3f3f3; border-top: 3px solid #27ae60; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin-bottom: 20px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @media (max-width: 768px) { 
          .adminMainContent { 
            margin-left: 0; 
            width: 100vw;
            max-width: 100vw;
          } 
          .sidebarCollapsed .adminMainContent { 
            margin-left: 0; 
            width: 100vw;
            max-width: 100vw;
          } 
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;