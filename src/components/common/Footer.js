import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube, FaEnvelope, FaPhone } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-dark text-white py-5 mt-auto">
      <Container>
        <Row>
          <Col lg={4} md={6} className="mb-4">
            <h5 className="text-white mb-3">About EEEP</h5>
            <p className="text-white-50">
              Ethio Entrance Exam Preparation (EEEP) is dedicated to helping Ethiopian students succeed in their university entrance exams through quality resources and practice materials.
            </p>
          </Col>

          <Col lg={2} md={6} className="mb-4">
            <h5 className="text-white mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-white-50 text-decoration-none hover-text-light">Home</Link>
              </li>
              <li className="mb-2">
                <Link to="/about" className="text-white-50 text-decoration-none hover-text-light">About</Link>
              </li>
              <li className="mb-2">
                <Link to="/contact" className="text-white-50 text-decoration-none hover-text-light">Contact</Link>
              </li>
              <li className="mb-2">
                <Link to="/auth/register/student" className="text-white-50 text-decoration-none hover-text-light">Register</Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6} className="mb-4">
            <h5 className="text-white mb-3">Contact Info</h5>
            <ul className="list-unstyled">
              <li className="mb-2 text-white-50">
                <FaEnvelope className="me-2" />
                systemseeep@gmail.com
              </li>
              <li className="mb-2 text-white-50">
                <FaPhone className="me-2" />
                +251 75 778 420
              </li>
              <li className="mb-2 text-white-50">
                <FaPhone className="me-2" />
                +251 91 866 6918
              </li>
              <li className="mb-2 text-white-50">
                Addis Ababa, Ethiopia
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6} className="mb-4">
            <h5 className="text-white mb-3">Follow Us</h5>
            <div className="d-flex gap-3">
              <a href="#" className="text-white-50 fs-4 hover-text-light">
                <FaFacebook />
              </a>
              <a href="#" className="text-white-50 fs-4 hover-text-light">
                <FaTwitter />
              </a>
              <a href="#" className="text-white-50 fs-4 hover-text-light">
                <FaLinkedin />
              </a>
              <a href="#" className="text-white-50 fs-4 hover-text-light">
                <FaYoutube />
              </a>
            </div>
          </Col>
        </Row>

        <hr className="bg-secondary" />

        <Row>
          <Col className="text-center">
            <p className="mb-0 text-white-50">
              &copy; {new Date().getFullYear()} Ethio Entrance Exam Preparation. All rights reserved.
            </p>
          </Col>
        </Row>
      </Container>

      <style>{`
        .hover-text-light:hover {
          color: white !important;
          transition: color 0.3s ease;
        }
        
        .text-white-50 {
          color: rgba(255, 255, 255, 0.7) !important;
        }
        
        footer a {
          transition: all 0.3s ease;
        }
        
        footer a:hover {
          color: #27ae60 !important;
          transform: translateX(3px);
        }
        
        .social-icons a:hover {
          transform: translateY(-3px);
        }
      `}</style>
    </footer>
  );
};

export default Footer;