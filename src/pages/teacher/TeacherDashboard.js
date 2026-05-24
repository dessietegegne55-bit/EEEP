// eeep-frontend/src/pages/teacher/TeacherDashboard.js
// COMPLETE FIXED - Added Student Feedback tab
// COMPLETE FIXED - Supports both local and production

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  FaChartBar, FaListOl, FaPlus, FaBook, FaCog,
  FaBell, FaUserCircle, FaSignOutAlt, FaEnvelope, FaGraduationCap,
  FaChalkboardTeacher, FaEdit, FaSave, FaInbox,
  FaSpinner, FaChartLine, FaVideo, FaUser, FaTimes,
  FaBars, FaHome, FaClipboardList, FaFileAlt, FaYoutube,
  FaQuestionCircle, FaChevronLeft, FaChevronRight, FaStar
} from 'react-icons/fa';
import { getTeacherDashboard } from '../../store/slices/dashboardSlice';
import { getTeacherExams } from '../../store/slices/examSlice';
import { logout } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';
import usePageTitle from '../../hooks/usePageTitle';
import { API_URL } from '../../config/api.config';

import OverviewTab from './components/OverviewTab';
import ExamsTab from './components/ExamsTab';
import CreateExamTab from './components/CreateExamTab';
import MaterialsTab from './components/MaterialsTab';
import ReceivedExamsTab from './components/ReceivedExamsTab';
import MessagesTab from './components/MessagesTab';
import SettingsTab from './components/SettingsTab';
import TeacherStatsTab from './components/TeacherStatsTab';
import TeacherLiveSessions from './components/TeacherLiveSessions';
import TeacherFeedbackTab from './components/TeacherFeedbackTab';
import MessageComposeModal from './components/MessageComposeModal';

const PRIMARY_COLOR = '#27ae60';

const getSubjectIcon = (subject) => {
  const icons = {
    'Biology': '🔬', 'Chemistry': '🧪', 'Physics': '⚡',
    'History': '📜', 'Geography': '🌍', 'Economics': '📈',
    'Mathematics': '📐', 'English': '📖', 'Citizenship Education': '⚖️',
    'Scholastic Aptitude': '🧠'
  };
  return icons[subject] || '📚';
};

const TeacherDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: editExamId } = useParams();
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const { dashboard, loading: dashboardLoading } = useSelector((state) => state.dashboard);
  const { exams, loading: examsLoading } = useSelector((state) => state.exams);

  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const sidebarRef = useRef(null);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeMenu, setActiveMenu] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [teacherMaterials, setTeacherMaterials] = useState([]);
  const [receivedExams, setReceivedExams] = useState([]);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingFeedbackCount, setPendingFeedbackCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [teacherExamsList, setTeacherExamsList] = useState([]);
  const [showComposeModal, setShowComposeModal] = useState(false);

  // Direct stats for overview
  const [directStats, setDirectStats] = useState({
    totalExams: 0,
    publishedExams: 0,
    studentsCount: 0,
    averageScore: 0,
    materialsCount: 0,
    examsPassed: 0,
    examsFailed: 0
  });

  // Safe fallbacks
  const teacherDepartment = user?.teacher?.department || user?.department || 'Natural Science';
  const teacherSubject = user?.teacher?.specialization || user?.specialization || 'General';

  // Get teacher full name from name, fatherName, grandfatherName
  const getUserFullName = () => {
    const name = user?.name || '';
    const fatherName = user?.fatherName || '';
    const grandfatherName = user?.grandfatherName || '';
    const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
    return fullName || 'Teacher';
  };

  const teacherName = getUserFullName();
  const teacherQualification = user?.teacher?.qualification || 'MSc';

  usePageTitle('Teacher Dashboard', teacherSubject);

  // Profile data using correct name fields
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    fatherName: user?.fatherName || '',
    grandfatherName: user?.grandfatherName || '',
    email: user?.email || '',
    qualification: user?.teacher?.qualification || '',
    specialization: user?.teacher?.specialization || '',
    department: user?.teacher?.department || teacherDepartment
  });

  // Handle window resize for mobile
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);

      if (!mobile) {
        const savedState = localStorage.getItem('sidebarCollapsed');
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
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobile, sidebarOpen]);

  const toggleSidebarDesktop = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', newState);
  };

  const toggleSidebarMobile = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleMenuClick = (menuKey) => {
    setActiveMenu(menuKey);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  // Fetch pending feedback count
  const fetchPendingFeedbackCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/feedback-stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setPendingFeedbackCount(data.data.pending || 0);
      }
    } catch (error) {
      console.error('Error fetching feedback stats:', error);
    }
  }, []);

  // Fetch direct stats
  const fetchDirectStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const statsData = data.data;
        setDirectStats({
          totalExams: statsData.exams?.total || 0,
          publishedExams: statsData.exams?.published || 0,
          studentsCount: statsData.students?.total || 0,
          averageScore: statsData.performance?.overallAverageScore || 0,
          materialsCount: statsData.materials?.total || 0,
          examsPassed: statsData.performance?.totalExamsPassed || 0,
          examsFailed: statsData.performance?.totalExamsFailed || 0
        });
      }
    } catch (error) {
      console.error('Error fetching direct stats:', error);
    }
  }, []);

  // Fetch teacher exams - gets ALL types (Mock, Model, Past, Quiz)
  const fetchTeacherExamsDirect = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('🔍 Fetching teacher exams for subject:', teacherSubject);

      const examTypes = ['past', 'model', 'mock', 'quiz'];
      let allExams = [];

      for (const type of examTypes) {
        try {
          const response = await fetch(`${API_URL}/teacher/exams/type/${type}?subject=${encodeURIComponent(teacherSubject)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await response.json();

          if (data.success && data.data?.exams) {
            console.log(`✅ Found ${data.data.exams.length} ${type} exams`);
            allExams = [...allExams, ...data.data.exams];
          } else {
            console.log(`⚠️ No ${type} exams found`);
          }
        } catch (err) {
          console.error(`Error fetching ${type} exams:`, err);
        }
      }

      console.log(`📊 Total exams fetched: ${allExams.length}`);
      setTeacherExamsList(allExams);
    } catch (error) {
      console.error('❌ Error fetching teacher exams:', error);
      setTeacherExamsList([]);
    }
  }, [teacherSubject]);

  const refreshMaterials = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/materials`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setTeacherMaterials(data.data.materials || []);
        setDirectStats(prev => ({ ...prev, materialsCount: data.data.materials?.length || 0 }));
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  }, []);

  const fetchReceivedExams = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/receivedExams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setReceivedExams(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching received exams:', error);
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/notifications?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMessages(data.data.notifications || []);
          setUnreadCount(data.data.unread || 0);
          return;
        }
      }

      const fallbackResponse = await fetch(`${API_URL}/teacher/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const fallbackData = await fallbackResponse.json();
      if (fallbackData.success) {
        setMessages(fallbackData.data || []);
        setUnreadCount((fallbackData.data || []).filter(m => !m.isRead).length);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, []);

  const markAllNotificationsAsRead = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/teacher/notifications/mark-all-read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUnreadCount(0);
          setMessages(prev => prev.map(msg => ({ ...msg, isRead: true })));
          toast.success('All notifications marked as read');
        }
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      toast.error('Failed to mark notifications as read');
    }
  }, []);

  const getNotificationIcon = useCallback((type) => {
    switch (type) {
      case 'feedback_received': return '💬';
      case 'exam_assignment': return '📚';
      case 'message': return '✉️';
      case 'info': return 'ℹ️';
      case 'warning': return '⚠️';
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '🔔';
    }
  }, []);

  const handleNotificationClick = useCallback((notification) => {
    const markAsRead = async () => {
      try {
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/teacher/notifications/${notification.id}/read`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        setMessages(prev => prev.map(msg =>
          msg.id === notification.id ? { ...msg, isRead: true } : msg
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    };

    markAsRead();

    if (notification.type === 'feedback_received') {
      setActiveMenu('feedback');
    } else if (notification.type === 'exam_assignment') {
      setActiveMenu('receivedExams');
    } else if (notification.type === 'message') {
      setActiveMenu('messages');
    }

    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  // Main useEffect for loading data
  useEffect(() => {
    if (!authLoading && user) {
      console.log('📋 Loading teacher dashboard data...');
      dispatch(getTeacherDashboard());
      fetchTeacherExamsDirect();
      fetchDirectStats();
      refreshMaterials();
      fetchReceivedExams();
      fetchMessages();
      fetchPendingFeedbackCount();
    }
  }, [dispatch, teacherDepartment, teacherSubject, refreshMaterials, fetchReceivedExams, fetchMessages, fetchDirectStats, fetchTeacherExamsDirect, fetchPendingFeedbackCount, authLoading, user]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/auth/teacher-login');
  };

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          name: profileData.name,
          fatherName: profileData.fatherName,
          grandfatherName: profileData.grandfatherName,
          email: profileData.email,
          qualification: profileData.qualification,
          specialization: profileData.specialization
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        storedUser.name = profileData.name;
        storedUser.fatherName = profileData.fatherName;
        storedUser.grandfatherName = profileData.grandfatherName;
        storedUser.email = profileData.email;
        localStorage.setItem('user', JSON.stringify(storedUser));
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(data.error?.message || 'Update failed');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (showProfileModal) setShowProfileModal(false);
        if (showNotifications) setShowNotifications(false);
        if (isMobile && sidebarOpen) setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showProfileModal, showNotifications, isMobile, sidebarOpen]);

  useEffect(() => {
    if (location.pathname.includes('/exam/edit/')) {
      setActiveMenu('createExam');
    } else if (location.pathname.includes('/create_exam')) {
      setActiveMenu('createExam');
    } else if (location.pathname.includes('/exams') || location.pathname.includes('/exam/view/')) {
      setActiveMenu('exams');
    } else if (location.state?.activeTab) {
      // Handle navigation from other pages with activeTab state
      setActiveMenu(location.state.activeTab);
    } else {
      setActiveMenu('overview');
    }
  }, [location.pathname, location.state]);

  const subjectIcon = getSubjectIcon(teacherSubject);
  const pendingReviews = receivedExams.filter(e => e.status === 'pending').length;

  const stats = [
    { title: 'My Exams', value: directStats.totalExams, icon: '📚', color: PRIMARY_COLOR },
    { title: 'Published', value: directStats.publishedExams, icon: '✅', color: PRIMARY_COLOR },
    { title: 'Students', value: directStats.studentsCount, icon: '👨‍🎓', color: PRIMARY_COLOR },
    { title: 'Materials', value: directStats.materialsCount, icon: '📄', color: PRIMARY_COLOR },
    { title: 'Pending Reviews', value: pendingReviews, icon: '📥', color: '#f39c12' },
    { title: 'Avg Score', value: `${Math.round(directStats.averageScore)}%`, icon: '📊', color: PRIMARY_COLOR }
  ];

  const menuItems = [
    { key: 'overview', label: 'Overview', icon: <FaHome /> },
    { key: 'stats', label: 'Statistics', icon: <FaChartLine /> },
    { key: 'exams', label: 'My Exams', icon: <FaListOl /> },
    { key: 'createExam', label: 'Create Exam', icon: <FaPlus /> },
    { key: 'receivedExams', label: 'Received Exams', icon: <FaInbox />, badge: pendingReviews },
    { key: 'materials', label: 'Materials', icon: <FaBook /> },
    { key: 'liveSessions', label: 'Live Sessions', icon: <FaVideo /> },
    { key: 'feedback', label: 'Student Feedback', icon: <FaStar />, badge: pendingFeedbackCount },
    { key: 'messages', label: 'Messages', icon: <FaEnvelope />, badge: unreadCount },
    { key: 'settings', label: 'Settings', icon: <FaCog /> }
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case 'overview':
        return <OverviewTab stats={stats} teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} setActiveMenu={setActiveMenu} primaryColor={PRIMARY_COLOR} />;
      case 'stats':
        return <TeacherStatsTab teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} primaryColor={PRIMARY_COLOR} />;
      case 'exams':
        return <ExamsTab exams={teacherExamsList} teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} onRefresh={fetchTeacherExamsDirect} primaryColor={PRIMARY_COLOR} />;
      case 'createExam':
        return <CreateExamTab teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} editExamId={editExamId} primaryColor={PRIMARY_COLOR} />;
      case 'receivedExams':
        return <ReceivedExamsTab onRefresh={fetchReceivedExams} teacherSubject={teacherSubject} primaryColor={PRIMARY_COLOR} />;
      case 'materials':
        return <MaterialsTab materials={teacherMaterials} teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} onRefresh={refreshMaterials} primaryColor={PRIMARY_COLOR} />;
      case 'feedback':
        return <TeacherFeedbackTab teacherId={user?.teacher?.id} teacherName={teacherName} primaryColor={PRIMARY_COLOR} />;
      case 'messages':
        return <MessagesTab messages={messages} onRefresh={fetchMessages} userRole="teacher" primaryColor={PRIMARY_COLOR} onCompose={() => setShowComposeModal(true)} />;
      case 'liveSessions':
        return <TeacherLiveSessions teacherDepartment={teacherDepartment} teacherSubject={teacherSubject} />;
      case 'settings':
        return <SettingsTab user={user} onRefresh={() => window.location.reload()} primaryColor={PRIMARY_COLOR} />;
      default:
        return <OverviewTab stats={stats} teacherSubject={teacherSubject} teacherDepartment={teacherDepartment} setActiveMenu={setActiveMenu} primaryColor={PRIMARY_COLOR} />;
    }
  };

  if (authLoading) {
    // Try to get subject from localStorage for loading message
    let subject = 'Teacher';
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      subject = storedUser?.teacher?.specialization || storedUser?.specialization || 'Teacher';
    } catch (e) {
      // Use default
    }

    return (
      <div className="loading-container" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>Loading {subject} Teacher Dashboard...</p>
      </div>
    );
  }

  if ((dashboardLoading || examsLoading) && !authLoading) {
    return (
      <div className="loading-container" style={{ background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' }}>
        <div className="spinner"></div>
        <p style={{ color: '#1b5e20', fontSize: '18px', fontWeight: '500' }}>Loading {teacherSubject} Teacher Dashboard...</p>
      </div>
    );
  }

  return (
    <div className={`teacher-dashboard ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {isMobile && (
        <button className="mobile-menu-btn" onClick={toggleSidebarMobile}>
          <FaBars />
        </button>
      )}

      {!isMobile && (
        <button className="desktop-toggle-btn" onClick={toggleSidebarDesktop}>
          {sidebarCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>
      )}

      {isMobile && sidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebarMobile} />
      )}

      <aside
        ref={sidebarRef}
        className={`teacher-sidebar ${isMobile ? (sidebarOpen ? 'mobile-open' : 'mobile-closed') : (sidebarCollapsed ? 'collapsed' : 'expanded')}`}
      >
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="logo-icon">👨‍🏫</span>
            {(!sidebarCollapsed || isMobile) && <span className="logo-text">Teacher Panel</span>}
          </div>
          {isMobile && sidebarOpen && (
            <button className="sidebar-close" onClick={toggleSidebarMobile}>
              <FaTimes />
            </button>
          )}
        </div>

        <div className="user-info-compact" onClick={() => setShowProfileModal(true)}>
          <FaUserCircle className="user-avatar" style={{ color: PRIMARY_COLOR }} />
          {(!sidebarCollapsed || isMobile) && (
            <div className="user-details">
              <span className="user-name">{teacherName.length > 20 ? teacherName.substring(0, 18) + '...' : teacherName}</span>
              <span className="user-role" style={{ color: PRIMARY_COLOR }}>{subjectIcon} {teacherSubject} Teacher</span>
              <div className="user-badges">
                <span className="department-badge" style={{ background: PRIMARY_COLOR }}>{teacherDepartment}</span>
                <span className="qualification-badge">{teacherQualification}</span>
              </div>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${activeMenu === item.key ? 'active' : ''}`}
              onClick={() => handleMenuClick(item.key)}
              title={sidebarCollapsed && !isMobile ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {(!sidebarCollapsed || isMobile) && <span className="nav-label">{item.label}</span>}
              {item.badge > 0 && (!sidebarCollapsed || isMobile) && (
                <span className="badge">{item.badge > 99 ? '99+' : item.badge}</span>
              )}
              {item.badge > 0 && sidebarCollapsed && !isMobile && (
                <span className="badge-collapsed">{item.badge > 99 ? '99+' : item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt /> {(!sidebarCollapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="teacher-main-content">
        <header className="teacher-header">
          <h1>
            <span style={{ color: PRIMARY_COLOR }}>{subjectIcon}</span>
            {activeMenu === 'overview' && ` ${teacherSubject} Teacher Dashboard`}
            {activeMenu === 'stats' && ` ${teacherSubject} Statistics`}
            {activeMenu === 'exams' && ` ${teacherSubject} Exams`}
            {activeMenu === 'createExam' && (editExamId ? ` Edit ${teacherSubject} Exam` : ` Create ${teacherSubject} Exam`)}
            {activeMenu === 'receivedExams' && ` Received Exams (${teacherSubject})`}
            {activeMenu === 'materials' && ` ${teacherSubject} Materials`}
            {activeMenu === 'liveSessions' && ` 🎥 Live Sessions`}
            {activeMenu === 'feedback' && ` 📝 Student Feedback`}
            {activeMenu === 'messages' && ' Messages'}
            {activeMenu === 'settings' && ' Settings'}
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
                    <h4>Notifications ({unreadCount} unread)</h4>
                    <div>
                      {unreadCount > 0 && (
                        <button
                          className="mark-all-read-btn"
                          onClick={() => {
                            markAllNotificationsAsRead();
                            setShowNotifications(false);
                          }}
                        >
                          ✓ Mark all read
                        </button>
                      )}
                      <button onClick={() => setShowNotifications(false)}>×</button>
                    </div>
                  </div>
                  <div className="notification-list">
                    {messages.length === 0 ? (
                      <div className="notification-item">No notifications</div>
                    ) : (
                      messages.slice(0, 10).map((notification) => (
                        <button
                          key={notification.id}
                          className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
                          onClick={() => {
                            handleNotificationClick(notification);
                            setShowNotifications(false);
                          }}
                        >
                          <div className="notification-icon">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="notification-content">
                            <div className="notification-title">{notification.title}</div>
                            <div className="notification-message">
                              {notification.message?.substring(0, 60)}
                              {notification.message?.length > 60 ? '...' : ''}
                            </div>
                            <div className="notification-time">
                              {new Date(notification.createdAt).toLocaleDateString()} {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          {!notification.isRead && <div className="unread-dot"></div>}
                        </button>
                      ))
                    )}
                    {messages.length > 10 && (
                      <button
                        className="notification-item view-all-btn"
                        onClick={() => {
                          setActiveMenu('messages');
                          setShowNotifications(false);
                          if (isMobile) setSidebarOpen(false);
                        }}
                      >
                        View all notifications ({messages.length})
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="teacher-badge" style={{ background: PRIMARY_COLOR }}>
              {subjectIcon} {teacherSubject}
            </div>
          </div>
        </header>

        <div className="teacher-content">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <>
          <div className="modal-overlay" onClick={() => { setShowProfileModal(false); setIsEditing(false); }} />
          <div className="profile-modal">
            <div className="modal-header">
              <h2>Teacher Profile</h2>
              <button className="close-btn" onClick={() => { setShowProfileModal(false); setIsEditing(false); }}>×</button>
            </div>
            <div className="modal-body">
              <div className="profile-avatar-large">
                <div className="avatar-circle" style={{ background: PRIMARY_COLOR }}>
                  {profileData.name?.charAt(0) || 'T'}
                </div>
                {!isEditing && (
                  <button className="edit-profile-btn" onClick={() => setIsEditing(true)} style={{ background: PRIMARY_COLOR }}>
                    <FaEdit /> Edit Profile
                  </button>
                )}
              </div>
              <div className="profile-fields">
                <div className="field-group">
                  <label><FaUser /> Name</label>
                  {isEditing ? <input type="text" name="name" value={profileData.name} onChange={handleProfileChange} /> : <p>{profileData.name || 'Not provided'}</p>}
                </div>
                <div className="field-group">
                  <label><FaUser /> Father Name</label>
                  {isEditing ? <input type="text" name="fatherName" value={profileData.fatherName} onChange={handleProfileChange} /> : <p>{profileData.fatherName || 'Not provided'}</p>}
                </div>
                <div className="field-group">
                  <label><FaUser /> Grandfather Name</label>
                  {isEditing ? <input type="text" name="grandfatherName" value={profileData.grandfatherName} onChange={handleProfileChange} /> : <p>{profileData.grandfatherName || 'Not provided'}</p>}
                </div>
                <div className="field-group">
                  <label><FaEnvelope /> Email</label>
                  {isEditing ? <input type="email" name="email" value={profileData.email} onChange={handleProfileChange} /> : <p>{profileData.email}</p>}
                </div>
                <div className="field-group">
                  <label><FaGraduationCap /> Qualification</label>
                  {isEditing ? (
                    <select name="qualification" value={profileData.qualification} onChange={handleProfileChange}>
                      <option value="BSc">BSc</option>
                      <option value="MSc">MSc</option>
                      <option value="PhD">PhD</option>
                      <option value="BA">BA</option>
                      <option value="MA">MA</option>
                    </select>
                  ) : (
                    <p>{profileData.qualification || 'Not provided'}</p>
                  )}
                </div>
                <div className="field-group">
                  <label><FaChalkboardTeacher /> Specialization</label>
                  {isEditing ? <input type="text" name="specialization" value={profileData.specialization} onChange={handleProfileChange} /> : <p>{profileData.specialization || 'Not provided'}</p>}
                </div>
                <div className="field-group">
                  <label>Department</label>
                  <p style={{ color: PRIMARY_COLOR, fontWeight: 'bold' }}>
                    {profileData.department === 'Natural Science' ? '🔬 Natural Science' :
                      profileData.department === 'Social Science' ? '📚 Social Science' : '📖 Both'}
                  </p>
                </div>
              </div>
            </div>
            {isEditing && (
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => {
                  setIsEditing(false);
                  setProfileData({
                    name: user?.name || '',
                    fatherName: user?.fatherName || '',
                    grandfatherName: user?.grandfatherName || '',
                    email: user?.email || '',
                    qualification: user?.teacher?.qualification || '',
                    specialization: user?.teacher?.specialization || '',
                    department: user?.teacher?.department || teacherDepartment
                  });
                }}>Cancel</button>
                <button className="btn-primary" onClick={handleSaveProfile} disabled={loading} style={{ background: PRIMARY_COLOR }}>
                  <FaSave /> Save Changes
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {showComposeModal && (
        <MessageComposeModal
          onClose={() => setShowComposeModal(false)}
          onSend={fetchMessages}
          userRole="teacher"
          teacherName={teacherName}
          primaryColor={PRIMARY_COLOR}
        />
      )}

      <style>{`
        .teacher-dashboard { display: flex; min-height: 100vh; background: #f8fafc; position: relative; }
        .desktop-toggle-btn { position: fixed; left: 280px; top: 50%; transform: translateY(-50%); width: 28px; height: 60px; background: ${PRIMARY_COLOR}; color: white; border: none; border-radius: 0 12px 12px 0; cursor: pointer; display: flex; align-items: center; justify-content: center; z-index: 1002; transition: left 0.3s ease; box-shadow: 2px 0 8px rgba(0,0,0,0.1); }
        .desktop-toggle-btn:hover { background: #1e8449; }
        .sidebar-collapsed .desktop-toggle-btn { left: 80px; }
        .mobile-menu-btn { position: fixed; top: 15px; left: 15px; z-index: 1001; background: ${PRIMARY_COLOR}; color: white; border: none; width: 45px; height: 45px; border-radius: 12px; display: none; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .teacher-sidebar { width: 280px; background: linear-gradient(180deg, #1a472a 0%, #0d2e1a 100%); color: white; display: flex; flex-direction: column; height: 100vh; position: fixed; top: 0; left: 0; transition: all 0.3s ease; z-index: 1000; flex-shrink: 0; overflow-y: auto; overflow-x: hidden; }
        .teacher-sidebar::-webkit-scrollbar { width: 4px; }
        .teacher-sidebar::-webkit-scrollbar-track { background: rgba(255,255,255,0.1); }
        .teacher-sidebar::-webkit-scrollbar-thumb { background: ${PRIMARY_COLOR}; border-radius: 4px; }
        .teacher-sidebar.collapsed { width: 80px; }
        .teacher-sidebar.collapsed .user-details, .teacher-sidebar.collapsed .nav-label, .teacher-sidebar.collapsed .sidebar-footer span { display: none; }
        .teacher-sidebar.collapsed .badge { display: none; }
        .teacher-sidebar.collapsed .badge-collapsed { display: inline-block; }
        .badge-collapsed { display: none; position: absolute; top: -4px; right: -4px; background: #e74c3c; color: white; padding: 1px 5px; border-radius: 20px; font-size: 9px; font-weight: 600; min-width: 16px; text-align: center; }
        .teacher-sidebar.mobile-closed { transform: translateX(-100%); position: fixed; width: 280px; }
        .teacher-sidebar.mobile-open { transform: translateX(0); position: fixed; width: 280px; }
        .sidebar-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 999; display: none; }
        .teacher-main-content { flex: 1; padding: 20px; transition: margin-left 0.3s ease; min-width: 0; margin-left: 280px; width: calc(100% - 280px); }
        .sidebar-collapsed .teacher-main-content { margin-left: 80px; width: calc(100% - 80px); }
        @media (max-width: 768px) { .teacher-main-content { margin-left: 0 !important; width: 100% !important; padding: 70px 15px 15px 15px; } .sidebar-overlay { display: block; } .desktop-toggle-btn { display: none; } .mobile-menu-btn { display: flex; } }
        .sidebar-header { padding: 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .sidebar-logo { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: bold; }
        .logo-icon { font-size: 28px; }
        .logo-text { background: linear-gradient(135deg, #fff, #27ae60); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .sidebar-close { background: none; border: none; color: white; cursor: pointer; font-size: 20px; }
        .user-info-compact { padding: 20px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); cursor: pointer; transition: background 0.3s; }
        .user-info-compact:hover { background: rgba(39,174,96,0.15); }
        .user-avatar { font-size: 48px; }
        .user-name { font-weight: 600; display: block; font-size: 14px; color: white; }
        .user-role { font-size: 11px; display: block; margin-top: 2px; }
        .user-badges { display: flex; gap: 5px; margin-top: 5px; flex-wrap: wrap; }
        .department-badge, .qualification-badge { font-size: 9px; padding: 2px 8px; border-radius: 10px; display: inline-block; }
        .qualification-badge { background: rgba(255,255,255,0.2); }
        .sidebar-nav { flex: 1; padding: 20px 12px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
        .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: none; border: none; color: #ccc; cursor: pointer; width: 100%; text-align: left; border-radius: 12px; transition: all 0.3s; position: relative; }
        .nav-item:hover, .nav-item.active { background: rgba(39,174,96,0.2); color: #27ae60; }
        .nav-icon { font-size: 18px; min-width: 24px; }
        .nav-label { font-size: 14px; font-weight: 500; }
        .badge { margin-left: auto; background: #e74c3c; color: white; padding: 2px 8px; border-radius: 12px; font-size: 10px; }
        .sidebar-footer { padding: 20px; border-top: 1px solid rgba(255,255,255,0.1); margin-top: auto; }
        .logout-btn { background: none; border: none; color: #ccc; cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 10px 16px; width: 100%; border-radius: 12px; transition: all 0.3s; font-size: 14px; }
        .logout-btn:hover { background: rgba(231,76,60,0.15); color: #e74c3c; }
        .teacher-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 15px; background: white; padding: 15px 20px; border-radius: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .teacher-header h1 { margin: 0; font-size: 1.3rem; color: #2c3e50; display: flex; align-items: center; gap: 8px; }
        .header-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .notification-dropdown { position: relative; }
        .notification-dropdown > button { background: #f1f5f9; border: none; width: 40px; height: 40px; border-radius: 10px; cursor: pointer; position: relative; display: flex; align-items: center; justify-content: center; }
        .notification-badge { position: absolute; top: -5px; right: -5px; background: #e74c3c; color: white; padding: 2px 6px; border-radius: 10px; font-size: 10px; }
        .notification-menu { position: absolute; top: 100%; right: 0; width: 280px; background: white; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); z-index: 1000; margin-top: 8px; }
        .notification-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid #eee; }
        .notification-list { max-height: 300px; overflow-y: auto; }
        .notification-item { padding: 12px 16px; border-bottom: 1px solid #f0f0f0; cursor: pointer; background: none; border: none; width: 100%; text-align: left; font-size: 13px; display: flex; align-items: flex-start; gap: 10px; position: relative; }
        .notification-item:hover { background: #f8f9fa; }
        .notification-item.unread { background: #f0f9ff; }
        .notification-item.read { opacity: 0.8; }
        .notification-icon { font-size: 18px; min-width: 24px; margin-top: 2px; }
        .notification-content { flex: 1; min-width: 0; }
        .notification-title { font-weight: 600; font-size: 13px; margin-bottom: 4px; color: #333; }
        .notification-message { font-size: 12px; color: #666; margin-bottom: 4px; line-height: 1.4; }
        .notification-time { font-size: 11px; color: #999; }
        .unread-dot { width: 8px; height: 8px; background: #27ae60; border-radius: 50%; margin-top: 8px; flex-shrink: 0; }
        .mark-all-read-btn { background: #27ae60; color: white; border: none; padding: 4px 10px; border-radius: 4px; font-size: 11px; cursor: pointer; margin-right: 10px; }
        .mark-all-read-btn:hover { background: #1e8449; }
        .view-all-btn { text-align: center; color: #27ae60; font-weight: 600; font-size: 12px; }
        .view-all-btn:hover { background: #f0f9ff; }
        .teacher-badge { background: #27ae60; color: white; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 500; }
        .teacher-content { min-height: calc(100vh - 140px); }
        .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; }
        .spinner { width: 50px; height: 50px; border: 3px solid #e2e8f0; border-top-color: ${PRIMARY_COLOR}; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 20px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1999; }
        .profile-modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 20px; width: 90%; max-width: 500px; max-height: 90vh; overflow: auto; z-index: 2000; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #e0e0e0; }
        .close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
        .modal-body { padding: 20px; }
        .modal-footer { padding: 15px 20px; border-top: 1px solid #e0e0e0; display: flex; justify-content: flex-end; gap: 10px; }
        .profile-avatar-large { text-align: center; margin-bottom: 20px; }
        .avatar-circle { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; color: white; margin: 0 auto 15px; }
        .edit-profile-btn { background: #27ae60; color: white; border: none; padding: 6px 15px; border-radius: 20px; cursor: pointer; font-size: 12px; }
        .profile-fields { display: flex; flex-direction: column; gap: 15px; }
        .field-group label { display: block; font-size: 12px; color: #999; margin-bottom: 3px; }
        .field-group p { margin: 0; font-size: 14px; }
        .field-group input, .field-group select { width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px; }
        .btn-secondary { background: #6c757d; color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; }
        .btn-primary { background: #27ae60; color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        @media (max-width: 768px) { .teacher-main-content { padding: 70px 15px 15px 15px; width: 100%; } .teacher-header { flex-direction: column; text-align: center; padding: 15px; } .teacher-header h1 { font-size: 1.1rem; text-align: center; justify-content: center; } .header-actions { justify-content: center; width: 100%; } .teacher-badge { font-size: 11px; padding: 4px 10px; } .profile-modal { width: 95%; } .profile-fields { gap: 12px; } .field-group p { font-size: 13px; } .notification-menu { width: 260px; right: -40px; } }
      `}</style>
    </div>
  );
};

export default TeacherDashboard;