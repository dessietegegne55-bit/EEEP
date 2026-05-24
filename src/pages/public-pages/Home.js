// eeep-frontend/src/pages/public-pages/Home.js
// FIXED - Removed "choose your role" text, supports both local and Vercel

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaBook, FaChalkboardTeacher, FaGraduationCap, FaChartLine,
  FaUsers, FaSchool, FaArrowRight, FaStar, FaAward, FaRocket,
  FaSpinner
} from 'react-icons/fa';
import background from '../../assets/images/background.png';
import { API_URL } from '../../config/api.config';

const Home = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalExams: 0,
    totalMaterials: 0,
    totalSchools: 0,
    successRate: 0,
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // ✅ FIXED: Use API_URL from config
        const response = await fetch(`${API_URL}/public/stats`);
        const data = await response.json();

        if (data.success) {
          setStats({
            totalStudents: data.data.totalStudents || 0,
            totalExams: data.data.totalExams || 0,
            totalMaterials: data.data.totalMaterials || 0,
            totalSchools: data.data.totalSchools || 0,
            successRate: data.data.successRate || 0,
            loading: false,
            error: null
          });
        } else {
          throw new Error(data.error?.message || 'Failed to fetch stats');
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStats(prev => ({
          ...prev,
          loading: false,
          error: error.message
        }));
      }
    };

    fetchStats();
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000) {
      return Math.floor(num / 1000) + 'K+';
    }
    return num + '+';
  };

  const features = [
    { icon: <FaBook size={28} />, title: 'Past Exams', desc: 'Access real entrance exams with complete answer keys' },
    { icon: <FaGraduationCap size={28} />, title: 'Model Exams', desc: 'Practice with school-provided model exams' },
    { icon: <FaChalkboardTeacher size={28} />, title: 'Teacher Mock Exams', desc: 'Expert-crafted mock exams by experienced teachers' },
    { icon: <FaChartLine size={28} />, title: 'Chapter Quizzes', desc: 'Test your knowledge chapter by chapter' }
  ];

  const greenColor = '#27ae60';

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url(${background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '80vh',
          display: 'flex',
          alignItems: 'center',
          padding: '60px 0'
        }}
      >
        <Container>
          <Row>
            <Col xs={12} lg={8}>
              <h1 className="fw-bold mb-4" style={{ color: '#ffffff', fontSize: 'clamp(1.8rem, 6vw, 3rem)' }}>
                Prepare Smarter for Your Ethiopian University Entrance Exam
              </h1>
              <p className="lead mb-4" style={{ fontSize: 'clamp(1rem, 4vw, 1.3rem)', color: '#ffffff' }}>
                Join over <span className="fw-bold" style={{ color: '#ffc107' }}>{stats.loading ? '...' : formatNumber(stats.totalStudents)}</span> Ethiopian students preparing for success.
              </p>

              {/* REMOVED "choose your role" - Only Student Registration */}
              <div className="d-flex flex-column flex-sm-row gap-3 mb-5">
                <Button as={Link} to="/auth/register/student" size="lg" className="px-4 py-2 py-md-3 fw-bold" style={{ background: greenColor, borderColor: greenColor, color: '#ffffff', borderRadius: '50px' }}>
                  <FaRocket style={{ marginRight: '8px' }} />
                  Start Learning Free
                </Button>
                <Button as={Link} to="/about" size="lg" variant="outline-light" className="px-4 py-2 py-md-3 fw-bold" style={{ color: '#ffffff', borderColor: '#ffffff', background: 'transparent', borderRadius: '50px' }}>
                  Learn More <FaArrowRight style={{ marginLeft: '8px' }} />
                </Button>
              </div>

              <Row className="g-3 g-md-4">
                <Col xs={6} sm={6} md={3}>
                  <div className="d-flex align-items-center">
                    <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '50%', marginRight: '12px' }}>
                      <FaUsers style={{ color: greenColor }} size={20} />
                    </div>
                    <div>
                      <h3 className="mb-0 fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.2rem, 5vw, 1.5rem)' }}>
                        {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: greenColor }} /> : formatNumber(stats.totalStudents)}
                      </h3>
                      <small style={{ color: '#ffffff', opacity: 0.8, fontSize: 'clamp(0.7rem, 3vw, 0.8rem)' }}>Active Students</small>
                    </div>
                  </div>
                </Col>
                <Col xs={6} sm={6} md={3}>
                  <div className="d-flex align-items-center">
                    <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '50%', marginRight: '12px' }}>
                      <FaBook style={{ color: greenColor }} size={20} />
                    </div>
                    <div>
                      <h3 className="mb-0 fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.2rem, 5vw, 1.5rem)' }}>
                        {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: greenColor }} /> : formatNumber(stats.totalExams)}
                      </h3>
                      <small style={{ color: '#ffffff', opacity: 0.8, fontSize: 'clamp(0.7rem, 3vw, 0.8rem)' }}>Practice Exams</small>
                    </div>
                  </div>
                </Col>
                <Col xs={6} sm={6} md={3}>
                  <div className="d-flex align-items-center">
                    <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '50%', marginRight: '12px' }}>
                      <FaSchool style={{ color: greenColor }} size={20} />
                    </div>
                    <div>
                      <h3 className="mb-0 fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.2rem, 5vw, 1.5rem)' }}>
                        {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: greenColor }} /> : formatNumber(stats.totalSchools)}
                      </h3>
                      <small style={{ color: '#ffffff', opacity: 0.8, fontSize: 'clamp(0.7rem, 3vw, 0.8rem)' }}>Partner Schools</small>
                    </div>
                  </div>
                </Col>
                <Col xs={6} sm={6} md={3}>
                  <div className="d-flex align-items-center">
                    <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '50%', marginRight: '12px' }}>
                      <FaAward style={{ color: greenColor }} size={20} />
                    </div>
                    <div>
                      <h3 className="mb-0 fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.2rem, 5vw, 1.5rem)' }}>
                        {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: greenColor }} /> : `${stats.successRate}%`}
                      </h3>
                      <small style={{ color: '#ffffff', opacity: 0.8, fontSize: 'clamp(0.7rem, 3vw, 0.8rem)' }}>Success Rate</small>
                    </div>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: '#ffffff' }}>
        <Container>
          <Row className="text-center mb-5">
            <Col xs={12} lg={8} className="mx-auto">
              <h2 className="fw-bold mb-3" style={{ color: greenColor, fontSize: 'clamp(1.5rem, 5vw, 2.5rem)' }}>Complete Exam Preparation Platform</h2>
              <p className="lead" style={{ color: '#555555', fontSize: 'clamp(0.9rem, 4vw, 1.1rem)' }}>Everything you need to ace your Ethiopian University Entrance Examination</p>
            </Col>
          </Row>

          <Row className="g-4">
            {features.map((feature, idx) => (
              <Col xs={12} sm={6} lg={3} key={idx}>
                <Card className="h-100 border-0 shadow-sm text-center" style={{ borderRadius: '16px', transition: 'transform 0.3s ease', borderTop: `4px solid ${greenColor}` }}>
                  <Card.Body className="p-3 p-md-4">
                    <div style={{ background: '#d1fae5', padding: '12px', borderRadius: '50%', display: 'inline-block', marginBottom: '16px' }}>
                      <div style={{ color: greenColor }}>{feature.icon}</div>
                    </div>
                    <h5 className="fw-bold mb-3" style={{ color: '#2c3e50', fontSize: 'clamp(1rem, 4vw, 1.1rem)' }}>{feature.title}</h5>
                    <p style={{ color: '#666666', fontSize: 'clamp(0.8rem, 3.5vw, 0.9rem)' }}>{feature.desc}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Stats Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 60px) 0', background: greenColor }}>
        <Container>
          <Row className="text-center g-4">
            <Col xs={6} sm={6} md={3}>
              <h3 className="fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.5rem, 6vw, 2.5rem)' }}>
                {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: '#ffffff' }} /> : formatNumber(stats.totalStudents)}
              </h3>
              <p style={{ color: '#ffffff', fontWeight: '500', fontSize: 'clamp(0.8rem, 3.5vw, 1rem)' }}>Active Students</p>
            </Col>
            <Col xs={6} sm={6} md={3}>
              <h3 className="fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.5rem, 6vw, 2.5rem)' }}>
                {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: '#ffffff' }} /> : formatNumber(stats.totalExams)}
              </h3>
              <p style={{ color: '#ffffff', fontWeight: '500', fontSize: 'clamp(0.8rem, 3.5vw, 1rem)' }}>Practice Exams</p>
            </Col>
            <Col xs={6} sm={6} md={3}>
              <h3 className="fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.5rem, 6vw, 2.5rem)' }}>
                {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: '#ffffff' }} /> : formatNumber(stats.totalMaterials)}
              </h3>
              <p style={{ color: '#ffffff', fontWeight: '500', fontSize: 'clamp(0.8rem, 3.5vw, 1rem)' }}>Study Materials</p>
            </Col>
            <Col xs={6} sm={6} md={3}>
              <h3 className="fw-bold" style={{ color: '#ffffff', fontSize: 'clamp(1.5rem, 6vw, 2.5rem)' }}>
                {stats.loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite', color: '#ffffff' }} /> : formatNumber(stats.totalSchools)}
              </h3>
              <p style={{ color: '#ffffff', fontWeight: '500', fontSize: 'clamp(0.8rem, 3.5vw, 1rem)' }}>Partner Schools</p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: '#d1fae5' }}>
        <Container>
          <Row className="align-items-center text-center text-lg-start">
            <Col xs={12} lg={8} className="mb-3 mb-lg-0">
              <h3 className="fw-bold mb-3" style={{ color: '#1e8449', fontSize: 'clamp(1.3rem, 5vw, 2rem)' }}>Ready to prepare smarter?</h3>
              <p className="lead mb-0" style={{ color: '#2c3e50', fontSize: 'clamp(0.9rem, 4vw, 1.1rem)' }}>Join thousands of successful Ethiopian students today. It's completely free!</p>
            </Col>
            <Col xs={12} lg={4} className="text-lg-end">
              <Button as={Link} to="/auth/register/student" size="lg" className="px-4 px-md-5 py-2 py-md-3 fw-bold w-100 w-lg-auto" style={{ background: greenColor, borderColor: greenColor, color: '#ffffff', borderRadius: '50px' }}>
                Get Started Now <FaArrowRight style={{ marginLeft: '8px' }} />
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .card:hover {
          transform: translateY(-5px);
        }
        @media (max-width: 576px) {
          .container {
            padding-left: 16px;
            padding-right: 16px;
          }
          .btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;