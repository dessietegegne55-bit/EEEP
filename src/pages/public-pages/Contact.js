// eeep-frontend/src/pages/public-pages/Contact.js
// GREEN & WHITE THEME - Supports both local and Vercel - Removed "Student" role text

import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FiMail, FiPhone, FiSend,
  FiCheckCircle, FiArrowRight
} from 'react-icons/fi';
import { FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import background from '../../assets/images/background.png';
import { API_URL } from '../../config/api.config';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/public/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Message sent successfully! We\'ll get back to you soon.');
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setSubmitted(false), 5000);
      } else {
        toast.error(data.error?.message || 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: <FiMail size={28} />,
      title: 'Email Us',
      details: ['systemseeep@gmail.com'],
      color: '#27ae60'
    },
    {
      icon: <FiPhone size={28} />,
      title: 'Call Us',
      details: ['+251 75 778 420', '+251 91 866 6918'],
      color: '#27ae60'
    }
  ];

  // REMOVED "Student" from the answer
  const faqs = [
    {
      question: 'How do I register for EEEP?',
      answer: 'Simply click on the Register button, fill in your details and submit the registration form to get started.'
    },
    {
      question: 'What subjects do you cover?',
      answer: 'We cover all major subjects for Ethiopian university entrance exams including Mathematics, Physics, Chemistry, Biology, English, and Social Sciences.'
    },
    {
      question: 'Is EEEP free?',
      answer: 'Yes! EEEP is currently completely FREE. All features including unlimited exams, study materials, and personalized guidance are available at no cost to help Ethiopian students succeed.'
    },
    {
      question: 'Can I access EEEP on mobile?',
      answer: 'Yes! EEEP is fully responsive and works on all devices including smartphones, tablets, and desktop computers.'
    },
  ];

  const greenColor = '#27ae60';
  const lightGreenBg = '#d1fae5';

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url(${background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          minHeight: '40vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative'
        }}
      >
        <Container style={{ position: 'relative', zIndex: 2 }}>
          <Row className="align-items-center">
            <Col lg={8} xs={12}>
              <h1 className="display-4 fw-bold mb-4" style={{ color: '#ffffff', fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
                Contact Us
              </h1>
              <p className="lead mb-4" style={{ fontSize: 'clamp(1rem, 4vw, 1.3rem)', color: '#ffffff' }}>
                We're here to help you succeed in your educational journey. Get in touch with us for any questions, support, or feedback.
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact Info Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: '#ffffff' }}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3" style={{ color: greenColor, fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>Get in Touch</h2>
            <p className="lead" style={{ color: '#555555', fontSize: 'clamp(0.9rem, 4vw, 1.1rem)' }}>We're available through multiple channels</p>
          </div>
          <Row className="g-4">
            {contactInfo.map((info, index) => (
              <Col lg={6} md={6} xs={12} key={index}>
                <Card className="border-0 shadow-sm text-center h-100" style={{ transition: 'transform 0.3s ease', borderRadius: '16px' }}>
                  <Card.Body className="p-4">
                    <div style={{ background: lightGreenBg, padding: '16px', borderRadius: '50%', display: 'inline-block', marginBottom: '16px' }}>
                      <div style={{ color: greenColor }}>{info.icon}</div>
                    </div>
                    <h5 className="fw-bold mb-3" style={{ color: '#2c3e50' }}>{info.title}</h5>
                    {info.details.map((detail, idx) => (
                      <p key={idx} style={{ color: '#666666', marginBottom: '4px', fontSize: 'clamp(0.8rem, 3.5vw, 0.95rem)' }}>{detail}</p>
                    ))}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Contact Form Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: '#f8f9fa' }}>
        <Container>
          <Row>
            <Col lg={8} md={10} xs={12} className="mx-auto">
              <Card className="border-0 shadow-sm" style={{ borderRadius: '16px' }}>
                <Card.Body className="p-4 p-md-5">
                  <h3 className="fw-bold mb-4 text-center" style={{ color: greenColor, fontSize: 'clamp(1.3rem, 5vw, 1.8rem)' }}>Send Us a Message</h3>

                  {submitted ? (
                    <Alert variant="success" className="text-center" style={{ background: lightGreenBg, borderColor: greenColor, color: '#1e8449' }}>
                      <FiCheckCircle size={48} style={{ color: greenColor }} className="mb-3" />
                      <h5 className="fw-bold">Message Sent Successfully!</h5>
                      <p className="mb-0">Thank you for contacting us. We'll get back to you within 24 hours.</p>
                    </Alert>
                  ) : (
                    <Form onSubmit={handleSubmit}>
                      <Row className="g-3">
                        <Col md={6} xs={12}>
                          <Form.Label style={{ color: '#2c3e50', fontWeight: '500' }}>Your Name</Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your full name"
                            style={{ borderColor: '#e0e0e0', borderRadius: '8px', padding: '12px' }}
                          />
                        </Col>
                        <Col md={6} xs={12}>
                          <Form.Label style={{ color: '#2c3e50', fontWeight: '500' }}>Email Address</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your email"
                            style={{ borderColor: '#e0e0e0', borderRadius: '8px', padding: '12px' }}
                          />
                        </Col>
                      </Row>
                      <Form.Group className="mb-3 mt-3">
                        <Form.Label style={{ color: '#2c3e50', fontWeight: '500' }}>Subject</Form.Label>
                        <Form.Control
                          type="text"
                          name="subject"
                          value={formData.subject}
                          onChange={handleInputChange}
                          required
                          placeholder="What is your message about?"
                          style={{ borderColor: '#e0e0e0', borderRadius: '8px', padding: '12px' }}
                        />
                      </Form.Group>
                      <Form.Group className="mb-4">
                        <Form.Label style={{ color: '#2c3e50', fontWeight: '500' }}>Message</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={5}
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          required
                          placeholder="Tell us more about your inquiry..."
                          style={{ borderColor: '#e0e0e0', borderRadius: '8px', padding: '12px' }}
                        />
                      </Form.Group>
                      <Button
                        type="submit"
                        size="lg"
                        className="w-100 fw-bold"
                        disabled={isSubmitting}
                        style={{ background: greenColor, borderColor: greenColor, color: '#ffffff', padding: '12px', borderRadius: '8px' }}
                      >
                        {isSubmitting ? (
                          <><FaSpinner style={{ animation: 'spin 1s linear infinite', marginRight: '8px' }} /> Sending...</>
                        ) : (
                          <><FiSend style={{ marginRight: '8px' }} /> Send Message</>
                        )}
                      </Button>
                    </Form>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* FAQ Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: '#ffffff' }}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3" style={{ color: greenColor, fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>Frequently Asked Questions</h2>
            <p className="lead" style={{ color: '#555555', fontSize: 'clamp(0.9rem, 4vw, 1.1rem)' }}>Quick answers to common questions</p>
          </div>
          <Row>
            <Col lg={8} md={10} xs={12} className="mx-auto">
              {faqs.map((faq, index) => (
                <Card key={index} className="mb-3 border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <Card.Body className="p-3 p-md-4">
                    <h5 className="fw-bold mb-3" style={{ color: '#2c3e50', fontSize: 'clamp(1rem, 4vw, 1.1rem)' }}>
                      <span style={{ color: greenColor, marginRight: '12px' }}>•</span>
                      {faq.question}
                    </h5>
                    <p className="mb-0" style={{ color: '#666666', paddingLeft: '24px', fontSize: 'clamp(0.85rem, 3.5vw, 0.95rem)' }}>{faq.answer}</p>
                  </Card.Body>
                </Card>
              ))}
            </Col>
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section style={{ padding: 'clamp(40px, 8vw, 80px) 0', background: lightGreenBg }}>
        <Container className="text-center">
          <h2 className="display-6 fw-bold mb-3" style={{ color: '#1e8449', fontSize: 'clamp(1.5rem, 6vw, 2rem)' }}>Still have questions?</h2>
          <p className="lead mb-4" style={{ color: '#2c3e50', fontSize: 'clamp(0.9rem, 4vw, 1.1rem)' }}>
            We're here to help you succeed. Reach out to us anytime!
          </p>
          <Button
            as={Link}
            to="/auth/register/student"
            size="lg"
            className="px-4 px-md-5 py-2 py-md-3 fw-bold"
            style={{ background: greenColor, borderColor: greenColor, color: '#ffffff', borderRadius: '50px' }}
          >
            Get Started Free <FiArrowRight style={{ marginLeft: '8px' }} />
          </Button>
        </Container>
      </section>

      <style>{`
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
        
        .form-control:focus {
          border-color: #27ae60;
          box-shadow: 0 0 0 0.2rem rgba(39, 174, 96, 0.25);
        }
        
        @media (max-width: 768px) {
          section {
            padding: 40px 0;
          }
          
          .display-4 {
            font-size: 2rem;
          }
          
          .lead {
            font-size: 0.95rem;
          }
          
          .card-body {
            padding: 1.5rem;
          }
        }
        
        @media (max-width: 576px) {
          .container {
            padding-left: 16px;
            padding-right: 16px;
          }
          
          .btn {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Contact;