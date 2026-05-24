// eeep-frontend/src/pages/common/ChangePassword.js
// COMPLETE FIXED - Connects to backend API, supports both local and Vercel

import React, { useState } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../config/api.config';

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const greenColor = '#27ae60';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  const getStrengthInfo = () => {
    if (passwordStrength === 5) return { text: 'Very Strong', color: '#27ae60' };
    if (passwordStrength === 4) return { text: 'Strong', color: '#2ecc71' };
    if (passwordStrength === 3) return { text: 'Good', color: '#f39c12' };
    if (passwordStrength === 2) return { text: 'Weak', color: '#e67e22' };
    return { text: 'Very Weak', color: '#e74c3c' };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'newPassword') checkPasswordStrength(value);
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.currentPassword) {
      setError('Current password is required');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (formData.newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (!/[A-Z]/.test(formData.newPassword)) {
      setError('Password must contain at least one uppercase letter');
      return;
    }

    if (!/[a-z]/.test(formData.newPassword)) {
      setError('Password must contain at least one lowercase letter');
      return;
    }

    if (!/[0-9]/.test(formData.newPassword)) {
      setError('Password must contain at least one number');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Password changed successfully!');
        toast.success('Password changed successfully!');
        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setPasswordStrength(0);
      } else {
        setError(data.error || data.message || 'Failed to change password');
        toast.error(data.error || 'Failed to change password');
      }
    } catch (err) {
      console.error('Error changing password:', err);
      setError('Network error. Please try again.');
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const strengthInfo = getStrengthInfo();

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="p-4" style={{ borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <div className="text-center mb-4">
              <h2 style={{ color: greenColor }}>Change Password</h2>
              <p className="text-muted">Update your account password</p>
            </div>

            {error && <Alert variant="danger" style={{ background: '#fee2e2', borderColor: redColor, color: '#721c24' }}>{error}</Alert>}
            {success && <Alert variant="success" style={{ background: greenLight, borderColor: greenColor, color: '#1e8449' }}>{success}</Alert>}

            <form onSubmit={handleSubmit}>
              {/* Current Password */}
              <Form.Group className="mb-3">
                <Form.Label>Current Password</Form.Label>
                <div style={{ position: 'relative' }}>
                  <Form.Control
                    type={showCurrent ? 'text' : 'password'}
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter current password"
                    required
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#999'
                    }}
                  >
                    {showCurrent ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </Form.Group>

              {/* New Password */}
              <Form.Group className="mb-3">
                <Form.Label>New Password</Form.Label>
                <div style={{ position: 'relative' }}>
                  <Form.Control
                    type={showNew ? 'text' : 'password'}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    required
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#999'
                    }}
                  >
                    {showNew ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {formData.newPassword && (
                  <>
                    <div style={{ height: '4px', background: '#e0e0e0', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(passwordStrength / 5) * 100}%`, background: strengthInfo.color, transition: 'width 0.3s' }} />
                    </div>
                    <small style={{ color: strengthInfo.color }}>{strengthInfo.text}</small>
                  </>
                )}
              </Form.Group>

              {/* Confirm Password */}
              <Form.Group className="mb-3">
                <Form.Label>Confirm New Password</Form.Label>
                <div style={{ position: 'relative' }}>
                  <Form.Control
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm new password"
                    required
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#999'
                    }}
                  >
                    {showConfirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                  <small style={{ color: redColor }}>Passwords do not match</small>
                )}
              </Form.Group>

              {/* Password Requirements */}
              <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
                <small style={{ fontWeight: 'bold' }}>Password Requirements:</small>
                <div style={{ fontSize: '11px', marginTop: '5px' }}>
                  <div style={{ color: formData.newPassword.length >= 8 ? greenColor : '#666' }}>
                    {formData.newPassword.length >= 8 ? '✓' : '○'} At least 8 characters
                  </div>
                  <div style={{ color: /[A-Z]/.test(formData.newPassword) ? greenColor : '#666' }}>
                    {/[A-Z]/.test(formData.newPassword) ? '✓' : '○'} At least one uppercase letter
                  </div>
                  <div style={{ color: /[a-z]/.test(formData.newPassword) ? greenColor : '#666' }}>
                    {/[a-z]/.test(formData.newPassword) ? '✓' : '○'} At least one lowercase letter
                  </div>
                  <div style={{ color: /[0-9]/.test(formData.newPassword) ? greenColor : '#666' }}>
                    {/[0-9]/.test(formData.newPassword) ? '✓' : '○'} At least one number
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                style={{ background: greenColor, borderColor: greenColor, width: '100%' }}
                disabled={loading}
                onMouseEnter={(e) => e.target.style.background = '#1e8449'}
                onMouseLeave={(e) => e.target.style.background = greenColor}
              >
                {loading ? 'Changing Password...' : 'Change Password'}
              </Button>
            </form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ChangePassword;