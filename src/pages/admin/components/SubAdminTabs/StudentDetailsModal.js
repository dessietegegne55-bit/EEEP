// eeep-frontend/src/pages/admin/components/SubAdminTabs/StudentDetailsModal.js
// UPDATED - Name, Father Name, Grandfather Name

import React from 'react';
import { FaTimes, FaUser, FaIdCard, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGraduationCap, FaSchool, FaCheckCircle, FaClock, FaTimesCircle, FaVenusMars, FaTransgender } from 'react-icons/fa';
import { API_URL } from '../../../../config/api.config';

const StudentDetailsModal = ({ student, onClose, onRefresh }) => {

  // Get student info with fallbacks
  const name = student.name || student['user.name'] || '';
  const fatherName = student.fatherName || student['user.fatherName'] || '';
  const grandfatherName = student.grandfatherName || student['user.grandfatherName'] || '';
  const fullName = `${name} ${fatherName} ${grandfatherName}`.trim().replace(/\s+/g, ' ');
  const idNumber = student.idNumber || '-';
  const email = student.email || student['user.email'] || 'Not provided';
  const phone = student.phone || 'Not provided';
  const address = student.address || 'Not provided';
  const grade = student.grade || student.gradeLevel || 12;
  const department = student.department || 'Not assigned';
  const schoolName = student.schoolName || student['school.schoolName'] || 'Other School (Not in list)';
  const status = student.status || 'pending';
  const sex = student.sex || student['user.sex'] || '';
  const idPhoto = student.idPhoto || null;
  const createdAt = student.createdAt || student['user.createdAt'] || new Date();
  const rejectionReason = student.rejectionReason || null;

  const getStatusBadge = () => {
    switch (status) {
      case 'approved':
      case 'active':
        return <span className="statusBadge success"><FaCheckCircle /> Approved</span>;
      case 'rejected':
        return <span className="statusBadge error"><FaTimesCircle /> Rejected</span>;
      case 'pending':
        return <span className="statusBadge warning"><FaClock /> Pending</span>;
      case 'preVerified':
      case 'pre_verified':
        return <span className="statusBadge success"><FaCheckCircle /> Pre-verified</span>;
      case 'suspended':
        return <span className="statusBadge warning">Suspended</span>;
      case 'banned':
        return <span className="statusBadge error">Banned</span>;
      default:
        return <span className="statusBadge info">{status}</span>;
    }
  };

  const getGenderDisplay = () => {
    if (sex === 'Male') {
      return { icon: <FaVenusMars style={{ color: '#3498db' }} />, text: 'Male', color: '#3498db', emoji: '👨' };
    }
    if (sex === 'Female') {
      return { icon: <FaVenusMars style={{ color: '#e91e63' }} />, text: 'Female', color: '#e91e63', emoji: '👩' };
    }
    return { icon: <FaTransgender style={{ color: '#999' }} />, text: 'Not specified', color: '#999', emoji: '❓' };
  };

  const genderInfo = getGenderDisplay();

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalContent studentDetailModal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2>Student Details</h2>
          <button className="closeBtn" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="modalBody">
          <div className="studentProfileHeader">
            <div className="studentAvatar">
              {idPhoto ? (
                <img
                  src={`${API_URL.replace('/api', '')}${idPhoto}`}
                  alt="Student ID"
                  className="studentAvatarImg"
                />
              ) : (
                <div className="avatarPlaceholder">
                  {name?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div className="studentNameSection">
              <h3>{name || 'Unknown Student'}</h3>
              <p className="studentFatherName">Father Name: {fatherName || '—'}</p>
              <p className="studentGrandfatherName">Grandfather Name: {grandfatherName || '—'}</p>
              <p className="studentId"><FaIdCard /> ID: {idNumber}</p>
              <p className="studentGender" style={{ color: genderInfo.color }}>
                {genderInfo.emoji} {genderInfo.text}
              </p>
              {getStatusBadge()}
            </div>
          </div>

          {/* ID Photo Section - Highlight for pending students */}
          {(status === 'pending' || status === 'pre_verified' || status === 'preVerified') && idPhoto && (
            <div className="idPhotoSection">
              <h4>📷 ID Photo (Verify Identity)</h4>
              <img
                src={`${API_URL.replace('/api', '')}${idPhoto}`}
                alt="Student ID Photo"
                className="idPhotoImg"
              />
              <p className="idPhotoNote">
                Please verify this ID photo matches the student information before approving.
              </p>
            </div>
          )}

          <div className="detailsGrid">
            <div className="detailSection">
              <h4>Personal Information</h4>
              <div className="detailItem">
                <FaUser className="detailIcon" />
                <div>
                  <label>Name</label>
                  <p>{name || '—'}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaUser className="detailIcon" />
                <div>
                  <label>Father Name</label>
                  <p>{fatherName || '—'}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaUser className="detailIcon" />
                <div>
                  <label>Grandfather Name</label>
                  <p>{grandfatherName || '—'}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaVenusMars className="detailIcon" style={{ color: genderInfo.color }} />
                <div>
                  <label>Gender</label>
                  <p style={{ color: genderInfo.color, fontWeight: '500' }}>
                    {genderInfo.emoji} {genderInfo.text}
                  </p>
                </div>
              </div>
              <div className="detailItem">
                <FaEnvelope className="detailIcon" />
                <div>
                  <label>Email</label>
                  <p>{email}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaPhone className="detailIcon" />
                <div>
                  <label>Phone</label>
                  <p>{phone}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaMapMarkerAlt className="detailIcon" />
                <div>
                  <label>Address</label>
                  <p>{address}</p>
                </div>
              </div>
            </div>

            <div className="detailSection">
              <h4>Academic Information</h4>
              <div className="detailItem">
                <FaIdCard className="detailIcon" />
                <div>
                  <label>ID Number</label>
                  <p>{idNumber}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaGraduationCap className="detailIcon" />
                <div>
                  <label>Grade Level</label>
                  <p>Grade {grade}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaSchool className="detailIcon" />
                <div>
                  <label>Department</label>
                  <p>{department}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaSchool className="detailIcon" />
                <div>
                  <label>School</label>
                  <p>{schoolName}</p>
                </div>
              </div>
              <div className="detailItem">
                <FaIdCard className="detailIcon" />
                <div>
                  <label>Registration Date</label>
                  <p>{createdAt ? new Date(createdAt).toLocaleDateString() : 'Unknown'}</p>
                </div>
              </div>
            </div>
          </div>

          {rejectionReason && (
            <div className="rejectionNote">
              <h4>Rejection Reason</h4>
              <p>{rejectionReason}</p>
            </div>
          )}
        </div>

        <div className="modalFooter">
          <button className="btnClose" onClick={onClose}>Close</button>
        </div>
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
          max-width: 700px;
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
          background: #f8f9fa;
          border-radius: 0 0 12px 12px;
        }
        .studentProfileHeader {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee;
        }
        .studentAvatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          background: #e3f2fd;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .studentAvatarImg {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .avatarPlaceholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: #3498db;
          background: #e3f2fd;
        }
        .studentNameSection h3 {
          margin: 0 0 5px 0;
          font-size: 1.2rem;
        }
        .studentFatherName, .studentGrandfatherName {
          margin: 5px 0;
          font-size: 0.85rem;
          color: #666;
        }
        .studentId, .studentGender {
          margin: 5px 0;
          font-size: 0.85rem;
          color: #666;
        }
        .statusBadge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          margin-top: 8px;
        }
        .statusBadge.success { background: #d4edda; color: #155724; }
        .statusBadge.error { background: #f8d7da; color: #721c24; }
        .statusBadge.warning { background: #fff3cd; color: #856404; }
        .statusBadge.info { background: #d1ecf1; color: #0c5460; }
        .idPhotoSection {
          background: #fff5e8;
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 20px;
          border: 1px solid #f39c12;
        }
        .idPhotoSection h4 {
          margin: 0 0 10px 0;
          color: #f39c12;
        }
        .idPhotoImg {
          max-width: 100%;
          border-radius: 8px;
          border: 1px solid #ddd;
        }
        .idPhotoNote {
          font-size: 12px;
          color: #7f8c8d;
          margin-top: 10px;
        }
        .detailsGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .detailSection h4 {
          margin: 0 0 15px 0;
          color: #2c3e50;
          border-bottom: 2px solid #3498db;
          padding-bottom: 5px;
          display: inline-block;
        }
        .detailItem {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 15px;
        }
        .detailIcon {
          color: #3498db;
          margin-top: 3px;
          min-width: 18px;
        }
        .detailItem label {
          font-size: 11px;
          color: #7f8c8d;
          display: block;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .detailItem p {
          margin: 0;
          font-weight: 500;
          word-break: break-word;
        }
        .rejectionNote {
          margin-top: 20px;
          padding: 15px;
          background: #f8d7da;
          border-radius: 8px;
          border-left: 4px solid #e74c3c;
        }
        .rejectionNote h4 {
          margin: 0 0 5px 0;
          color: #721c24;
        }
        .rejectionNote p {
          margin: 0;
          color: #721c24;
        }
        .btnClose {
          background: #3498db;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btnClose:hover { background: #2980b9; }
        @media (max-width: 600px) {
          .detailsGrid { grid-template-columns: 1fr; }
          .studentProfileHeader { flex-direction: column; text-align: center; }
        }
      `}</style>
    </div>
  );
};

export default StudentDetailsModal;