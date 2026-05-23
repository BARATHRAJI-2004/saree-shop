import { Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,40 C360,100 720,0 1080,50 C1260,75 1380,30 1440,40 L1440,100 L0,100 Z" fill="rgba(26,10,18,0.5)" />
        </svg>
      </div>

      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/images/shop_logo.png" alt="Sri Lakshmi Silks" className="footer-logo-img" />
              <div>
                <h3 className="footer-brand-name">Sri Lakshmi Silks</h3>
                <p className="footer-tagline">Timeless Elegance in Every Thread</p>
              </div>
            </div>
            <p className="footer-desc">
              Experience the finest collection of handwoven silk sarees from Kanchipuram, 
              Banaras, Mysore and more. Each piece is a masterwork of tradition and artistry.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Instagram"><FiInstagram /></a>
              <a href="#" className="social-link" aria-label="Facebook"><FiFacebook /></a>
              <a href="#" className="social-link" aria-label="Twitter"><FiTwitter /></a>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/collections">Collections</Link></li>
              <li><Link to="/try-on">Virtual Try-On</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/collections?category=Kanchipuram">Kanchipuram Silk</Link></li>
              <li><Link to="/collections?category=Banarasi">Banarasi Silk</Link></li>
              <li><Link to="/collections?category=Mysore Silk">Mysore Silk</Link></li>
              <li><Link to="/collections?category=Pattu">Pattu Silk</Link></li>
              <li><Link to="/collections?category=Soft Silk">Soft Silk</Link></li>
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Contact Info</h4>
            <ul className="footer-contact">
              <li><FiMapPin className="footer-icon" /> T. Nagar, Chennai</li>
              <li><FiPhone className="footer-icon" /> +91 98765 43210</li>
              <li><FiMail className="footer-icon" /> info@srilakshmisilks.com</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Sri Lakshmi Silks. All rights reserved.</p>
          <p className="footer-made">Crafted with Cybertech warriors</p>
        </div>
      </div>
    </footer>
  );
}
