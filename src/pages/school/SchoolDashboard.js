// eeep-frontend/src/pages/school/SchoolDashboard.js
// UPDATED - Changed ExamAssignmentsTab to ModelExamsTab

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';
import usePageTitle from '../../hooks/usePageTitle';
import { API_URL } from '../../config/api.config';

// Import Icons
import { FaBell, FaChevronLeft, FaChevronRight, FaBars, FaTimes } from 'react-icons/fa';

// Import Components
import SchoolSidebar from './components/SchoolSidebar';
import OverviewTab from './components/OverviewTab';
import UploadStudentListTab from './components/UploadStudentListTab';
import ModelExamsTab from './components/ModelExamsTab';  // ← CHANGED
import MessagesTab from './components/MessagesTab';
import ProfileSettingsTab from './components/ProfileSettingsTab';

const SchoolDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeMenu, setActiveMenu] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showSendExamModal, setShowSendExamModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const sidebarRef = useRef(null);

  const [schoolData, setSchoolData] = useState(null);
  const [uploadedExams, setUploadedExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState({
    studentList: 0,
    examAssignments: 0,
    pendingReviews: 0
  });

  const schoolName = schoolData?.schoolName || 'School';
  usePageTitle('School Dashboard', schoolName);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        const savedState = localStorage.getItem('schoolSidebarCollapsed');
        if (savedState !== null) {
          setSidebarCollapsed(savedState === 'true');
        }
        setSidebarOpen(false);
      } else {
        setSidebarCollapsed(false);
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, sidebarOpen]);

  const toggleSidebarDesktop = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('schoolSidebarCollapsed', newState);
  };

  const toggleSidebarMobile = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const fetchSchoolData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      // Fetch school profile
      const profileRes = await fetch(`${API_URL}/school/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const profileData = await profileRes.json();
      if (profileData.success) {
        setSchoolData(profileData.data);
      }

      // Fetch subjects
      const subjectsRes = await fetch(`${API_URL}/school/subjects`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const subjectsData = await subjectsRes.json();
      if (subjectsData.success) {
        setSubjects(subjectsData.data || []);
      }

      // Fetch teachers
      const teachersRes = await fetch(`${API_URL}/school/teachers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const teachersData = await teachersRes.json();
      if (teachersData.success) {
        setTeachers(teachersData.data || []);
      }

      // Fetch model exams assignments
      const examsRes = await fetch(`${API_URL}/school/sent-exams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const examsData = await examsRes.json();
      if (examsData.success) {
        setUploadedExams(examsData.data || []);
        const pendingCount = (examsData.data || []).filter(e => e.status === 'pending').length;
        setStats(prev => ({
          ...prev,
          examAssignments: (examsData.data || []).length,
          pendingReviews: pendingCount
        }));
      }

      // Fetch notifications (for notification bell - excludes sent messages)
      const notificationsRes = await fetch(`${API_URL}/school/notifications?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (notificationsRes.ok) {
        const notificationsData = await notificationsRes.json();
        if (notificationsData.success) {
          setUnreadCount(notificationsData.data.unread || 0);
        }
      }

      // Fetch messages (for Messages tab - includes both inbox and sent)
      const messagesRes = await fetch(`${API_URL}/school/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (messagesRes.ok) {
        const messagesData = await messagesRes.json();
        if (messagesData.success) {
          setMessages(messagesData.data || []);
        }
      } else {
        // Fallback: if messages endpoint fails, use notifications
        if (notificationsRes.ok) {
          const notificationsData = await notificationsRes.json();
          if (notificationsData.success) {
            setMessages(notificationsData.data.notifications || []);
          }
        }
      }

      // Fetch student list stats
      const filesRes = await fetch(`${API_URL}/school/upload-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const filesData = await filesRes.json();
      if (filesData.success) {
        setStats(prev => ({
          ...prev,
          studentList: (filesData.data || []).length
        }));
      }

    } catch (error) {
      console.error('Error fetching school data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      fetchSchoolData();
    }
  }, [fetchSchoolData, authLoading, user]);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    dispatch(logout());
    navigate('/auth/school-login');
  };

  const handleNotificationClick = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');

      // Mark as read
      await fetch(`${API_URL}/school/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // Immediately update local state to mark this notification as read
      setMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === notificationId ? { ...msg, isRead: true } : msg
        )
      );

      // Decrease unread count immediately
      setUnreadCount(prev => Math.max(0, prev - 1));

      // Refetch notifications to ensure sync with server
      const notificationsRes = await fetch(`${API_URL}/school/notifications?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (notificationsRes.ok) {
        const notificationsData = await notificationsRes.json();
        if (notificationsData.success) {
          setMessages(notificationsData.data.notifications || []);
          setUnreadCount(notificationsData.data.unread || 0);
        }
      }

      // Close the notification dropdown
      setShowNotifications(false);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Handle sending messages from school
  const handleSendMessage = async (messageData) => {
    try {
      const token = localStorage.getItem('token');

      console.log('📤 Sending message:', messageData);

      const response = await fetch(`${API_URL}/school/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(messageData)
      });

      const data = await response.json();
      console.log('📥 Response:', data);

      if (data.success) {
        toast.success(data.message || 'Message sent successfully');
        fetchSchoolData(); // Refresh messages
        return data;
      } else {
        const errorMsg = data.error?.message || data.error || 'Failed to send message';
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error('❌ Send message error:', error);
      toast.error('Error sending message: ' + error.message);
      throw error;
    }
  };

  const dashboardStats = [
    { title: 'Student List Records', value: stats.studentList || 0, icon: '📋', color: '#27ae60', bgColor: '#e8f8f5', description: 'Students uploaded for verification' },
    { title: 'Exam Files Sent', value: stats.examAssignments || 0, icon: '📚', color: '#2ecc71', bgColor: '#e8f8f5', description: 'Files sent to teachers' },
    { title: 'Pending Reviews', value: stats.pendingReviews || 0, icon: '⏳', color: '#f39c12', bgColor: '#fef9e7', description: 'Waiting for teacher response' }
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case 'overview':
        return <OverviewTab stats={dashboardStats} schoolData={schoolData} />;
      case 'student-list':
        return <UploadStudentListTab onRefresh={fetchSchoolData} />;
      case 'exam-assignments':
        return (
          <ModelExamsTab
            exams={uploadedExams}
            onRefresh={fetchSchoolData}
            schoolData={schoolData}
            subjects={subjects}
            teachers={teachers}
          />
        );
      case 'messages':
        return (
          <MessagesTab
            messages={messages}
            onRefresh={fetchSchoolData}
            userRole="school"
            onSendMessage={handleSendMessage}
          />
        );
      case 'settings':
        return <ProfileSettingsTab user={user} schoolData={schoolData} onRefresh={fetchSchoolData} />;
      default:
        return <OverviewTab stats={dashboardStats} schoolData={schoolData} />;
    }
  };

  if (authLoading) {
    // Try to get school name from localStorage for loading message
    let schoolName = 'School';
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      schoolName = storedUser?.schoolName || storedUser?.school?.schoolName || 'School';
    } catch (e) {
      // Use default
    }

    return (
      <div className="loading-container" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>Loading {schoolName} Dashboard...</p>
      </div>
    );
  }

  return (
    <div className={`school-dashboard ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button className="mobile-menu-btn" onClick={toggleSidebarMobile}>
          <FaBars />
        </button>
      )}

      {/* Desktop Sidebar Toggle Button */}
      {!isMobile && (
        <button className="desktop-toggle-btn" onClick={toggleSidebarDesktop}>
          {sidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isMobile && sidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebarMobile} />
      )}

      {/* Sidebar */}
      <div ref={sidebarRef} className={`sidebar-wrapper ${isMobile ? (sidebarOpen ? 'mobile-open' : 'mobile-closed') : ''}`}>
        <SchoolSidebar
          sidebarCollapsed={sidebarCollapsed}
          toggleSidebar={toggleSidebarDesktop}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          user={user}
          schoolData={schoolData}
          handleLogout={handleLogout}
          stats={stats}
          setShowProfileModal={setShowProfileModal}
        />
      </div>

      {/* Main Content */}
      <main className="school-main-content">
        <header className="school-header">
          <h1>
            {activeMenu === 'overview' && '📊 Dashboard Overview'}
            {activeMenu === 'student-list' && '📋 Upload Student List'}
            {activeMenu === 'exam-assignments' && '📋 Model Exams'}
            {activeMenu === 'messages' && '💬 Messages'}
            {activeMenu === 'settings' && '⚙️ Settings'}
          </h1>
          <div className="header-actions">
            <div className="notification-dropdown">
              <button onClick={() => setShowNotifications(!showNotifications)}>
                <FaBell />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
              </button>
              {showNotifications && (
                <div className="notification-menu">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    <button onClick={() => setShowNotifications(false)}>×</button>
                  </div>
                  <div className="notification-list">
                    {messages.length > 0 ? (
                      messages.map(notif => (
                        <div
                          key={notif.id}
                          className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                          onClick={() => handleNotificationClick(notif.id)}
                        >
                          <strong>{notif.title}</strong>
                          <p>{notif.message}</p>
                          <small>{new Date(notif.createdAt).toLocaleDateString()}</small>
                        </div>
                      ))
                    ) : (
                      <div className="notification-item">No notifications</div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="school-badge">
              🏫 {schoolData?.schoolName || 'School'}
            </div>
          </div>
        </header>

        <div className="school-content">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <>
          <div className="modal-overlay" onClick={() => setShowProfileModal(false)} />
          <div className="profile-modal">
            <div className="modal-header">
              <h2>School Profile</h2>
              <button className="close-btn" onClick={() => setShowProfileModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="profile-avatar-large">
                <div className="avatar-circle" style={{ background: '#27ae60' }}>
                  {schoolData?.schoolName?.charAt(0) || 'S'}
                </div>
              </div>
              <div className="profile-fields">
                <div className="field-group"><label>School Name</label><p>{schoolData?.schoolName || 'Not provided'}</p></div>
                <div className="field-group"><label>Address</label><p>{schoolData?.address || 'Not provided'}</p></div>
                <div className="field-group"><label>Phone</label><p>{schoolData?.phone || 'Not provided'}</p></div>
                <div className="field-group"><label>Status</label><p style={{ color: schoolData?.status === 'approved' ? '#27ae60' : '#f39c12' }}>{schoolData?.status === 'approved' ? '✅ Approved' : '⏳ Pending Verification'}</p></div>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        .school-dashboard {
          display: flex;
          min-height: 100vh;
          background: #f5f7fa;
          position: relative;
        }

        .sidebar-wrapper {
          transition: all 0.3s ease;
        }

        .sidebar-wrapper.mobile-closed {
          transform: translateX(-100%);
          position: fixed;
          z-index: 1001;
        }

        .sidebar-wrapper.mobile-open {
          transform: translateX(0);
          position: fixed;
          z-index: 1001;
        }

        .sidebar-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 1000;
        }

        .desktop-toggle-btn {
          position: fixed;
          left: 280px;
          top: 50%;
          transform: translateY(-50%);
          width: 28px;
          height: 60px;
          background: #27ae60;
          color: white;
          border: none;
          border-radius: 0 12px 12px 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1002;
          transition: left 0.3s ease;
          box-shadow: 2px 0 8px rgba(0,0,0,0.1);
        }
        
        .desktop-toggle-btn:hover { background: #1e8449; }
        .sidebar-collapsed .desktop-toggle-btn { left: 80px; }

        .mobile-menu-btn {
          position: fixed;
          top: 15px;
          left: 15px;
          z-index: 1001;
          background: #27ae60;
          color: white;
          border: none;
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: none;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .school-main-content {
          flex: 1;
          transition: margin-left 0.3s ease;
          min-width: 0;
          margin-left: 280px;
          width: calc(100% - 280px);
        }
        
        .sidebar-collapsed .school-main-content {
          margin-left: 80px;
          width: calc(100% - 80px);
        }
        
        @media (max-width: 768px) {
          .school-main-content {
            margin-left: 0 !important;
            width: 100% !important;
            padding-top: 70px;
          }
          .mobile-menu-btn {
            display: flex;
          }
          .desktop-toggle-btn {
            display: none;
          }
        }

        .school-header {
          background: white;
          padding: 15px 25px;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          position: sticky;
          top: 0;
          z-index: 99;
        }
        
        .school-header h1 {
          margin: 0;
          font-size: 1.5rem;
          color: #2c3e50;
        }
        
        .header-actions {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .school-badge {
          background: #27ae60;
          color: white;
          padding: 8px 15px;
          border-radius: 20px;
          font-size: 14px;
        }
        
        .notification-dropdown {
          position: relative;
        }
        
        .notification-dropdown > button {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          position: relative;
          color: #555;
          padding: 8px;
        }
        
        .notification-badge {
          position: absolute;
          top: 0;
          right: 0;
          background: #e74c3c;
          color: white;
          padding: 2px 5px;
          border-radius: 10px;
          font-size: 10px;
        }
        
        .notification-menu {
          position: absolute;
          top: 100%;
          right: 0;
          width: 320px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          z-index: 1000;
          margin-top: 8px;
        }
        
        .notification-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid #eee;
        }
        
        .notification-list {
          max-height: 350px;
          overflow-y: auto;
        }
        
        .notification-item {
          padding: 12px 16px;
          border-bottom: 1px solid #eee;
          cursor: pointer;
        }
        
        .notification-item.unread {
          background: #e8f8f5;
        }
        
        .notification-item:hover {
          background: #f8f9fa;
        }
        
        .school-content {
          padding: 20px;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
        }
        
        .spinner {
          border: 3px solid #f3f3f3;
          border-top: 3px solid #27ae60;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 1999;
        }
        
        .profile-modal {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 500px;
          max-height: 90vh;
          overflow: auto;
          z-index: 2000;
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #e0e0e0;
        }
        
        .modal-header h2 {
          margin: 0;
          font-size: 1.3rem;
        }
        
        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
        }
        
        .modal-body {
          padding: 20px;
        }
        
        .profile-avatar-large {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .avatar-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: white;
          margin: 0 auto;
        }
        
        .profile-fields {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .field-group label {
          display: block;
          font-size: 11px;
          color: #999;
          margin-bottom: 2px;
        }
        
        .field-group p {
          margin: 0;
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SchoolDashboard;