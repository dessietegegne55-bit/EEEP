// eeep-frontend/src/components/common/Header.js
// COMPLETE FIXED - Only Login/Register buttons, active link highlighting

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Container, Nav, Navbar, Button } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import logo from '../../assets/images/logo.png';

const Header = () => {
  const [logoError, setLogoError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { isAuthenticated: reduxAuth, user } = useSelector((state) => state.auth);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle window resize for responsive
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setExpanded(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check authentication status
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    let isAuth = false;

    if (reduxAuth) {
      isAuth = true;
    } else if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser && parsedUser.id) {
          isAuth = true;
        }
      } catch (e) {
        isAuth = false;
      }
    }

    setIsLoggedIn(isAuth);
  }, [reduxAuth, user]);

  // Check if link is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  const handleLoginClick = () => {
    setExpanded(false);
    navigate('/auth/student-login');
  };

  const handleRegisterClick = () => {
    setExpanded(false);
    navigate('/auth/register/student');
  };

  const handleNavClick = () => {
    setExpanded(false);
  };

  const greenColor = '#27ae60';
  const greenDark = '#1e8449';

  const styles = {
    navbar: {
      background: '#ffffff',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
      padding: isMobile ? '8px 0' : '12px 0',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    },
    brandText: {
      fontWeight: 'bold',
      color: greenColor,
      fontSize: isMobile ? '0.9rem' : '1.1rem'
    },
    brandSmall: {
      display: isMobile ? 'block' : 'none',
      fontWeight: 'bold',
      color: greenColor,
      fontSize: '0.8rem'
    },
    brandLarge: {
      display: isMobile ? 'none' : 'block',
      fontWeight: 'bold',
      color: greenColor,
      fontSize: '1.1rem'
    },
    navLink: (isActiveLink) => ({
      color: isActiveLink ? greenColor : '#2c3e50',
      fontWeight: isActiveLink ? '600' : '500',
      margin: isMobile ? '8px 0' : '0 8px',
      padding: '8px 0',
      transition: 'color 0.3s ease',
      cursor: 'pointer',
      textDecoration: 'none',
      borderBottom: isActiveLink ? `2px solid ${greenColor}` : '2px solid transparent',
      display: 'inline-block'
    }),
    buttonGroup: {
      display: 'flex',
      gap: '10px',
      flexDirection: isMobile ? 'column' : 'row',
      width: isMobile ? '100%' : 'auto',
      marginTop: isMobile ? '10px' : 0
    },
    loginButton: {
      background: greenColor,
      border: `1px solid ${greenColor}`,
      color: '#ffffff',
      padding: isMobile ? '10px 20px' : '8px 20px',
      borderRadius: '8px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      width: isMobile ? '100%' : 'auto'
    },
    registerButton: {
      background: greenColor,
      border: `1px solid ${greenColor}`,
      color: '#ffffff',
      padding: isMobile ? '10px 20px' : '8px 20px',
      borderRadius: '8px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      width: isMobile ? '100%' : 'auto'
    }
  };

  return (
    <Navbar
      style={styles.navbar}
      expand="lg"
      expanded={expanded}
      onToggle={() => setExpanded(!expanded)}
    >
      <Container fluid={isMobile}>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center" onClick={handleNavClick}>
          {!logoError ? (
            <img
              src={logo}
              alt="EEEP Logo"
              height="40"
              className="me-2"
              onError={() => setLogoError(true)}
              style={{ marginRight: '8px' }}
            />
          ) : (
            <div style={styles.logoFallback}>
              E
            </div>
          )}
          <span style={styles.brandLarge}>Ethio Entrance Exam Preparation</span>
          <span style={styles.brandSmall}>EEEP</span>
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          style={styles.toggleButton}
          onClick={() => setExpanded(!expanded)}
        >
          <span className="navbar-toggler-icon"></span>
        </Navbar.Toggle>

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mx-auto" style={{ width: isMobile ? '100%' : 'auto' }}>
            <Nav.Link
              as={Link}
              to="/"
              style={styles.navLink(isActive('/'))}
              onClick={handleNavClick}
              onMouseEnter={(e) => {
                if (!isActive('/')) e.target.style.color = greenColor;
              }}
              onMouseLeave={(e) => {
                if (!isActive('/')) e.target.style.color = '#2c3e50';
              }}
            >
              Home
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/about"
              style={styles.navLink(isActive('/about'))}
              onClick={handleNavClick}
              onMouseEnter={(e) => {
                if (!isActive('/about')) e.target.style.color = greenColor;
              }}
              onMouseLeave={(e) => {
                if (!isActive('/about')) e.target.style.color = '#2c3e50';
              }}
            >
              About
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/contact"
              style={styles.navLink(isActive('/contact'))}
              onClick={handleNavClick}
              onMouseEnter={(e) => {
                if (!isActive('/contact')) e.target.style.color = greenColor;
              }}
              onMouseLeave={(e) => {
                if (!isActive('/contact')) e.target.style.color = '#2c3e50';
              }}
            >
              Contact
            </Nav.Link>
          </Nav>

          <div style={styles.buttonGroup}>
            <Button
              style={styles.loginButton}
              onClick={handleLoginClick}
              onMouseEnter={(e) => {
                e.target.style.background = greenDark;
                e.target.style.borderColor = greenDark;
              }}
              onMouseLeave={(e) => {
                e.target.style.background = greenColor;
                e.target.style.borderColor = greenColor;
              }}
            >
              Login
            </Button>
            <Button
              style={styles.registerButton}
              onClick={handleRegisterClick}
              onMouseEnter={(e) => {
                e.target.style.background = greenDark;
                e.target.style.borderColor = greenDark;
              }}
              onMouseLeave={(e) => {
                e.target.style.background = greenColor;
                e.target.style.borderColor = greenColor;
              }}
            >
              Register
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>

      <style>{`
        .navbar-toggler-icon {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='%2327ae60' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
        }
        
        .navbar-toggler:focus {
          box-shadow: 0 0 0 2px rgba(39, 174, 96, 0.25);
          outline: none;
        }
        
        @media (max-width: 768px) {
          .navbar-collapse {
            background: white;
            padding: 15px;
            border-radius: 12px;
            margin-top: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }
          
          .navbar-nav {
            margin-bottom: 10px;
          }
          
          .nav-link {
            padding: 10px 0 !important;
            border-bottom: 1px solid #e2e8f0;
            display: inline-block !important;
          }
          
          .nav-link:last-child {
            border-bottom: none;
          }
        }
        
        @media (min-width: 769px) and (max-width: 1024px) {
          .navbar-brand span {
            font-size: 0.9rem;
          }
          
          .nav-link {
            margin: 0 4px !important;
            font-size: 0.9rem;
          }
          
          .btn {
            padding: 6px 14px !important;
            font-size: 0.85rem;
          }
        }
        
        @media (min-width: 1025px) {
          .container-fluid {
            padding-left: 40px;
            padding-right: 40px;
          }
        }
      `}</style>
    </Navbar>
  );
};

export default Header;