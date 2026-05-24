// eeep-frontend/src/pages/admin/components/StudentRegistrationNotifications.js
// Component to show student registration notifications that don't disappear when clicked

import React, { useState, useEffect } from 'react';
import { FaBell, FaEye, FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../../config/api.config';

const StudentRegistrationNotifications = ({ onViewStudent, onApproveStudent, onRejectStudent }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState({});

    useEffect(() => {
        fetchStudentNotifications();

        // Refresh every 60 seconds
        const interval = setInterval(fetchStudentNotifications, 60000);
        return () => clearInterval(interval);
    }, []);

    const fetchStudentNotifications = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/notifications?type=student_registration&unreadOnly=true`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    setNotifications(data.data || []);
                }
            }
        } catch (error) {
            console.error('Error fetching student notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewStudent = async (notification) => {
        try {
            const metadata = typeof notification.metadata === 'string'
                ? JSON.parse(notification.metadata)
                : notification.metadata;

            if (onViewStudent && metadata.userId) {
                // Create a student object from the notification metadata
                const student = {
                    id: metadata.userId,
                    userId: metadata.userId,
                    name: metadata.studentName,
                    idNumber: metadata.idNumber,
                    schoolName: metadata.schoolName,
                    status: 'pending'
                };

                onViewStudent(student);
            }
        } catch (error) {
            console.error('Error viewing student:', error);
            toast.error('Error viewing student details');
        }
    };

    const handleApprove = async (notification) => {
        const metadata = typeof notification.metadata === 'string'
            ? JSON.parse(notification.metadata)
            : notification.metadata;

        if (!metadata.userId) return;

        setProcessing(prev => ({ ...prev, [notification.id]: 'approving' }));

        try {
            if (onApproveStudent) {
                await onApproveStudent(metadata.userId);
                // Remove this notification from the list
                setNotifications(prev => prev.filter(n => n.id !== notification.id));
                toast.success('Student approved successfully!');
            }
        } catch (error) {
            console.error('Error approving student:', error);
            toast.error('Error approving student');
        } finally {
            setProcessing(prev => ({ ...prev, [notification.id]: null }));
        }
    };

    const handleReject = async (notification) => {
        const metadata = typeof notification.metadata === 'string'
            ? JSON.parse(notification.metadata)
            : notification.metadata;

        if (!metadata.userId) return;

        const reason = prompt('Please enter reason for rejection:');
        if (!reason) return;

        setProcessing(prev => ({ ...prev, [notification.id]: 'rejecting' }));

        try {
            if (onRejectStudent) {
                await onRejectStudent(metadata.userId, reason);
                // Remove this notification from the list
                setNotifications(prev => prev.filter(n => n.id !== notification.id));
                toast.success('Student rejected');
            }
        } catch (error) {
            console.error('Error rejecting student:', error);
            toast.error('Error rejecting student');
        } finally {
            setProcessing(prev => ({ ...prev, [notification.id]: null }));
        }
    };

    if (loading && notifications.length === 0) {
        return (
            <div className="student-notifications loading">
                <FaSpinner className="spinner" />
                <span>Loading notifications...</span>
            </div>
        );
    }

    if (notifications.length === 0) {
        return null; // Don't show anything if no notifications
    }

    return (
        <div className="student-notifications">
            <div className="notifications-header">
                <FaBell className="bell-icon" />
                <h4>New Student Registrations ({notifications.length})</h4>
            </div>

            <div className="notifications-list">
                {notifications.map((notification) => {
                    const metadata = typeof notification.metadata === 'string'
                        ? JSON.parse(notification.metadata)
                        : notification.metadata;

                    return (
                        <div key={notification.id} className="notification-item">
                            <div className="notification-content">
                                <div className="notification-title">{notification.title}</div>
                                <div className="notification-message">{notification.message}</div>
                                <div className="notification-meta">
                                    <span>School: {metadata.schoolName || 'Other School'}</span>
                                    <span>Time: {new Date(notification.createdAt).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="notification-actions">
                                <button
                                    className="btn-view"
                                    onClick={() => handleViewStudent(notification)}
                                    title="View Student Details"
                                >
                                    <FaEye />
                                </button>

                                <button
                                    className="btn-approve"
                                    onClick={() => handleApprove(notification)}
                                    disabled={processing[notification.id]}
                                    title="Approve Student"
                                >
                                    {processing[notification.id] === 'approving' ? (
                                        <FaSpinner className="spinner" />
                                    ) : (
                                        <FaCheckCircle />
                                    )}
                                </button>

                                <button
                                    className="btn-reject"
                                    onClick={() => handleReject(notification)}
                                    disabled={processing[notification.id]}
                                    title="Reject Student"
                                >
                                    {processing[notification.id] === 'rejecting' ? (
                                        <FaSpinner className="spinner" />
                                    ) : (
                                        <FaTimesCircle />
                                    )}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <style>{`
        .student-notifications {
          background: #fff5e8;
          border: 1px solid #f39c12;
          border-radius: 12px;
          padding: 15px;
          margin-bottom: 20px;
        }

        .student-notifications.loading {
          display: flex;
          align-items: center;
          gap: 10px;
          justify-content: center;
          padding: 20px;
        }

        .notifications-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
          color: #f39c12;
        }

        .notifications-header h4 {
          margin: 0;
          font-size: 16px;
        }

        .bell-icon {
          font-size: 18px;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .notification-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 12px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
        }

        .notification-content {
          flex: 1;
        }

        .notification-title {
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 4px;
        }

        .notification-message {
          font-size: 14px;
          color: #555;
          margin-bottom: 6px;
        }

        .notification-meta {
          display: flex;
          gap: 15px;
          font-size: 12px;
          color: #999;
        }

        .notification-actions {
          display: flex;
          gap: 8px;
        }

        .btn-view, .btn-approve, .btn-reject {
          padding: 8px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          transition: all 0.3s;
        }

        .btn-view {
          background: #3498db;
          color: white;
        }

        .btn-view:hover {
          background: #2980b9;
        }

        .btn-approve {
          background: #27ae60;
          color: white;
        }

        .btn-approve:hover {
          background: #1e8449;
        }

        .btn-reject {
          background: #e74c3c;
          color: white;
        }

        .btn-reject:hover {
          background: #c0392b;
        }

        .btn-view:disabled, .btn-approve:disabled, .btn-reject:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default StudentRegistrationNotifications;