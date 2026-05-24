// eeep-frontend/src/pages/public-pages/About.js
// COMPLETE FIXED - Removed "What's Your Role", supports both local and Vercel

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FiTarget, FiAward, FiUsers, FiBookOpen, FiTrendingUp,
  FiGlobe, FiStar, FiHeart, FiZap, FiCheckCircle
} from 'react-icons/fi';
import { FaSpinner } from 'react-icons/fa';
import background from '../../assets/images/background.png';
import { API_URL } from '../../config/api.config';

const About = () => {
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

  const values = [
    { icon: <FiTarget size={28} />, title: 'Excellence', description: 'We strive for excellence in education and provide the highest quality learning resources.' },
    { icon: <FiAward size={28} />, title: 'Integrity', description: 'We maintain the highest standards of academic integrity and ethical conduct.' },
    { icon: <FiUsers size={28} />, title: 'Community', description: 'We build a supportive community of learners, educators, and parents.' },
    { icon: <FiBookOpen size={28} />, title: 'Innovation', description: 'We embrace innovative teaching methods and cutting-edge technology.' },
  ];

  const regions = [
    'Addis Ababa', 'Oromia', 'Amhara', 'Tigray', 'SNNPR',
    'Somali', 'Afar', 'Benishangul-Gumuz', 'Gambela', 'Harari', 'Dire Dawa'
  ];

  const greenColor = '#27ae60';
  const lightGreenBg = '#d1fae5';

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url(${background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '40vh',
          display: 'flex',
          alignItems: 'center',
          padding: '60px 0'
        }}
      >
        <Container>
          <Row>
            <Col xs={12} lg={8}>
              <h1 className="fw-bold mb-4 responsive-h1" style={{ color: '#ffffff' }}>
                About EEEP
              </h1>
              <p className="lead mb-4 responsive-lead" style={{ color: '#ffffff', fontWeight: '500' }}>
                Ethiopia's premier exam preparation platform, helping students achieve their university dreams.
              </p>
              <p className="responsive-text" style={{ color: '#ffffff', opacity: 0.9 }}>
                EEEP brings together past national exams, model exams from top schools,
                teacher-created materials, and progress tracking - all in one place.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* What We Offer Section */}
      <section style={{ padding: '80px 0', background: '#ffffff' }}>
        <Container>
          <Row className="text-center mb-5">
            <Col xs={12} lg={8} className="mx-auto">
              <h2 className="fw-bold mb-3 section-title" style={{ color: greenColor }}>What We Offer</h2>
              <p className="lead section-subtitle" style={{ color: '#555555' }}>Everything Ethiopian students need to prepare for their university entrance exam</p>
            </Col>
          </Row>
          <Row className="g-4">
            {[
              { icon: <FiBookOpen size={28} />, title: 'Past National Exams', desc: 'Complete collection of Ethiopian National Entrance Exams with answer keys and explanations' },
              { icon: <FiStar size={28} />, title: 'Model Exams', desc: 'Curated model exams from top-performing schools across Ethiopia' },
              { icon: <FiUsers size={28} />, title: 'Teacher Mock Exams', desc: 'Expert-crafted mock exams by experienced Ethiopian teachers' },
              { icon: <FiZap size={28} />, title: 'Chapter Quizzes', desc: 'Targeted quizzes for each chapter to test your knowledge' },
              { icon: <FiTrendingUp size={28} />, title: 'Progress Tracking', desc: 'Personalized analytics to track your improvement over time' },
              { icon: <FiHeart size={28} />, title: 'Free Access', desc: 'Quality exam preparation accessible to every Ethiopian student' }
            ].map((item, idx) => (
              <Col xs={12} sm={6} lg={4} key={idx}>
                <Card className="border-0 shadow-sm h-100 text-center" style={{ borderRadius: '16px', transition: 'transform 0.3s ease' }}>
                  <Card.Body className="p-4">
                    <div className="p-3 rounded-circle d-inline-block mb-3" style={{ background: lightGreenBg }}>
                      <div style={{ color: greenColor }}>{item.icon}</div>
                    </div>
                    <h5 className="fw-bold mb-3 card-title" style={{ color: '#2c3e50' }}>{item.title}</h5>
                    <p className="card-text" style={{ color: '#666666' }}>{item.desc}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Our Vision Section */}
      <section style={{ padding: '80px 0', background: greenColor }}>
        <Container>
          <Row className="align-items-center">
            <Col xs={12} lg={6} className="mb-4 mb-lg-0">
              <h2 className="fw-bold mb-4 vision-title" style={{ color: '#ffffff' }}>Our Vision</h2>
              <p className="lead mb-3 vision-year" style={{ fontWeight: 'bold', color: '#ffffff' }}>
                2025 E.C.
              </p>
              <p className="lead mb-4 vision-text" style={{ color: '#ffffff' }}>
                To become Ethiopia's nationwide premier exam preparation platform.
              </p>
              <p className="vision-description" style={{ color: '#ffffff', opacity: 0.9 }}>
                We are working toward a future where every Ethiopian student - regardless of location or background -
                has access to quality exam preparation materials.
              </p>
              <div className="mt-4">
                <h6 className="fw-bold mb-3 regions-title" style={{ color: '#ffffff' }}>Serving students in every region:</h6>
                <div className="row">
                  {regions.map((region, index) => (
                    <div key={index} className="col-12 col-sm-6 mb-2">
                      <FiCheckCircle style={{ color: '#ffffff' }} className="me-2" size={14} />
                      <span className="region-text" style={{ color: '#ffffff' }}>{region}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Col>
            <Col xs={12} lg={6}>
              <div className="bg-white p-4 rounded-4 shadow-lg text-center commitment-card">
                <FiGlobe size={60} style={{ color: greenColor }} className="mb-3" />
                <h3 className="fw-bold mb-3 commitment-title" style={{ color: greenColor }}>Our Commitment</h3>
                <p className="commitment-text" style={{ color: '#555555' }}>
                  No student left behind. Every Ethiopian student deserves the opportunity to succeed.
                </p>
                <hr />
                <p className="mb-0 fst-italic commitment-quote" style={{ color: greenColor }}>
                  "Building Ethiopia's future, one student at a time."
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Our Core Values Section */}
      <section style={{ padding: '80px 0', background: '#ffffff' }}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3 section-title" style={{ color: greenColor }}>Our Core Values</h2>
            <p className="lead section-subtitle" style={{ color: '#555555' }}>The principles that guide everything we do</p>
          </div>
          <Row className="g-4">
            {values.map((value, index) => (
              <Col xs={12} sm={6} lg={3} key={index}>
                <Card className="border-0 shadow-sm h-100 text-center" style={{ borderRadius: '16px', transition: 'transform 0.3s ease' }}>
                  <Card.Body className="p-4">
                    <div style={{ color: greenColor }} className="mb-3">
                      {value.icon}
                    </div>
                    <h5 className="fw-bold mb-3 card-title" style={{ color: '#2c3e50' }}>{value.title}</h5>
                    <p className="card-text" style={{ color: '#666666' }}>{value.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Our Impact Section */}
      <section style={{ padding: '80px 0', background: greenColor }}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3 impact-title" style={{ color: '#ffffff' }}>Our Impact</h2>
            <p className="lead impact-subtitle" style={{ color: '#ffffff', opacity: 0.9 }}>Real numbers from our platform</p>
          </div>

          {stats.loading ? (
            <div className="text-center py-5">
              <FaSpinner className="spinning" size={40} style={{ color: '#ffffff' }} />
              <p className="mt-3" style={{ color: '#ffffff' }}>Loading statistics...</p>
            </div>
          ) : (
            <Row className="g-4 text-center">
              <Col xs={6} sm={6} md={3}>
                <div className="p-3 p-md-4">
                  <h3 className="fw-bold mb-2 impact-number" style={{ color: '#ffffff' }}>{formatNumber(stats.totalStudents)}</h3>
                  <p className="mb-0 impact-label" style={{ color: '#ffffff', fontWeight: '500' }}>Students Helped</p>
                </div>
              </Col>
              <Col xs={6} sm={6} md={3}>
                <div className="p-3 p-md-4">
                  <h3 className="fw-bold mb-2 impact-number" style={{ color: '#ffffff' }}>{formatNumber(stats.totalExams)}</h3>
                  <p className="mb-0 impact-label" style={{ color: '#ffffff', fontWeight: '500' }}>Practice Exams</p>
                </div>
              </Col>
              <Col xs={6} sm={6} md={3}>
                <div className="p-3 p-md-4">
                  <h3 className="fw-bold mb-2 impact-number" style={{ color: '#ffffff' }}>{formatNumber(stats.totalMaterials)}</h3>
                  <p className="mb-0 impact-label" style={{ color: '#ffffff', fontWeight: '500' }}>Study Materials</p>
                </div>
              </Col>
              <Col xs={6} sm={6} md={3}>
                <div className="p-3 p-md-4">
                  <h3 className="fw-bold mb-2 impact-number" style={{ color: '#ffffff' }}>{formatNumber(stats.totalSchools)}</h3>
                  <p className="mb-0 impact-label" style={{ color: '#ffffff', fontWeight: '500' }}>Partner Schools</p>
                </div>
              </Col>
            </Row>
          )}
        </Container>
      </section>

      {/* Call to Action Section */}
      <section style={{ padding: '80px 0', background: lightGreenBg }}>
        <Container>
          <div className="text-center p-4 p-md-5 rounded-4">
            <h2 className="fw-bold mb-3 cta-title" style={{ color: '#1e8449' }}>Ready to start your journey?</h2>
            <p className="lead mb-4 cta-text" style={{ color: '#2c3e50' }}>
              Join thousands of Ethiopian students preparing for their university entrance exam.
            </p>
            <div className="d-flex gap-3 justify-content-center flex-wrap">
              <Button as={Link} to="/auth/register/student" size="lg" className="px-4 px-md-5 py-2 py-md-3 fw-bold cta-button" style={{ background: greenColor, borderColor: greenColor, color: '#ffffff', borderRadius: '50px' }}>
                Get Started Free
              </Button>
              <Button as={Link} to="/contact" size="lg" variant="outline-primary" className="px-4 px-md-5 py-2 py-md-3 fw-bold cta-button-outline" style={{ borderColor: greenColor, color: greenColor, borderRadius: '50px', background: 'transparent' }}>
                Contact Us
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <style>{`
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .card {
          transition: transform 0.3s ease;
        }
        .card:hover {
          transform: translateY(-5px);
        }
        
        /* Responsive Styles */
        .responsive-h1 {
          font-size: clamp(2rem, 6vw, 3.5rem);
        }
        .responsive-lead {
          font-size: clamp(1rem, 4vw, 1.3rem);
        }
        .responsive-text {
          font-size: clamp(0.9rem, 3.5vw, 1rem);
        }
        .section-title {
          font-size: clamp(1.5rem, 5vw, 2.5rem);
        }
        .section-subtitle {
          font-size: clamp(0.9rem, 4vw, 1.1rem);
        }
        .card-title {
          font-size: clamp(1rem, 4vw, 1.2rem);
        }
        .card-text {
          font-size: clamp(0.8rem, 3.5vw, 0.95rem);
        }
        .vision-title {
          font-size: clamp(1.5rem, 5vw, 2.5rem);
        }
        .vision-year {
          font-size: clamp(1.2rem, 5vw, 1.8rem);
        }
        .vision-text {
          font-size: clamp(1rem, 4vw, 1.3rem);
        }
        .vision-description {
          font-size: clamp(0.9rem, 3.5vw, 1rem);
        }
        .regions-title {
          font-size: clamp(0.9rem, 4vw, 1rem);
        }
        .region-text {
          font-size: clamp(0.8rem, 3vw, 0.9rem);
        }
        .commitment-card {
          margin: 0;
        }
        .commitment-title {
          font-size: clamp(1.2rem, 5vw, 1.5rem);
        }
        .commitment-text {
          font-size: clamp(0.85rem, 3.5vw, 0.95rem);
        }
        .commitment-quote {
          font-size: clamp(0.9rem, 3.5vw, 1rem);
        }
        .impact-title {
          font-size: clamp(1.5rem, 5vw, 2.5rem);
        }
        .impact-subtitle {
          font-size: clamp(0.9rem, 4vw, 1.1rem);
        }
        .impact-number {
          font-size: clamp(1.5rem, 6vw, 2.5rem);
        }
        .impact-label {
          font-size: clamp(0.8rem, 3.5vw, 1rem);
        }
        .cta-title {
          font-size: clamp(1.3rem, 5vw, 2rem);
        }
        .cta-text {
          font-size: clamp(0.9rem, 4vw, 1.1rem);
        }
        .cta-button, .cta-button-outline {
          font-size: clamp(0.9rem, 4vw, 1rem);
        }
        
        @media (max-width: 768px) {
          section {
            padding: 40px 0 !important;
          }
          .card-body {
            padding: 1.5rem !important;
          }
          .commitment-card {
            margin: 20px 15px 0 15px;
          }
        }
        
        @media (max-width: 576px) {
          .container {
            padding-left: 16px;
            padding-right: 16px;
          }
          .btn {
            width: 100%;
          }
          .cta-button, .cta-button-outline {
            width: 100%;
          }
          .commitment-card {
            margin: 20px 0 0 0;
          }
        }
      `}</style>
    </div>
  );
};

export default About;