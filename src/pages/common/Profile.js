// eeep-frontend/src/pages/common/Profile.js
// COMPLETE FIXED - Connects to backend API, supports both local and Vercel

import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaUserEdit } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_URL } from '../../config/api.config';

const Profile = () => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    grandfatherName: '',
    email: '',
    phone: '',
    address: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const greenColor = '#27ae60';
  const greenLight = '#d1fae5';
  const redColor = '#e74c3c';

  // Fetch user profile
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        const user = data.data;
        setFormData({
          name: user.name || '',
          fatherName: user.fatherName || '',
          grandfatherName: user.grandfatherName || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || ''
        });
      } else {
        setError('Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          fatherName: formData.fatherName,
          grandfatherName: formData.grandfatherName,
          phone: formData.phone,
          address: formData.address
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Profile updated successfully!');
        toast.success('Profile updated successfully!');

        // Update local storage user data
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        storedUser.name = formData.name;
        storedUser.fatherName = formData.fatherName;
        storedUser.grandfatherName = formData.grandfatherName;
        localStorage.setItem('user', JSON.stringify(storedUser));
      } else {
        setError(data.error?.message || 'Failed to update profile');
        toast.error(data.error?.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Network error. Please try again.');
      toast.error('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="p-4 text-center">
              <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid #f3f3f3', borderTop: `3px solid ${greenColor}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '20px auto' }}></div>
              <p>Loading profile...</p>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="p-4" style={{ borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <div className="text-center mb-4">
              <h2 style={{ color: greenColor }}><FaUserEdit /> My Profile</h2>
              <p className="text-muted">Manage your personal information</p>
            </div>

            {error && <Alert variant="danger" style={{ background: '#fee2e2', borderColor: redColor, color: '#721c24' }}>{error}</Alert>}
            {success && <Alert variant="success" style={{ background: greenLight, borderColor: greenColor, color: '#1e8449' }}>{success}</Alert>}

            <form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                  style={{ borderRadius: '10px' }}
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Father Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="fatherName"
                      value={formData.fatherName}
                      onChange={handleChange}
                      placeholder="Enter father name"
                      style={{ borderRadius: '10px' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Grandfather Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="grandfatherName"
                      value={formData.grandfatherName}
                      onChange={handleChange}
                      placeholder="Enter grandfather name"
                      style={{ borderRadius: '10px' }}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  style={{ background: '#f8f9fa', borderRadius: '10px' }}
                />
                <small className="text-muted">Email cannot be changed</small>
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      style={{ borderRadius: '10px' }}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter address"
                      style={{ borderRadius: '10px' }}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Button
                type="submit"
                style={{ background: greenColor, borderColor: greenColor, width: '100%', borderRadius: '10px' }}
                disabled={saving}
                onMouseEnter={(e) => e.target.style.background = '#1e8449'}
                onMouseLeave={(e) => e.target.style.background = greenColor}
              >
                {saving ? 'Updating Profile...' : 'Update Profile'}
              </Button>
            </form>
          </Card>
        </Col>
      </Row>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Container>
  );
};

export default Profile;