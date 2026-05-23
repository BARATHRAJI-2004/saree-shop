import React, { useState } from 'react';
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend, FiCheck } from 'react-icons/fi';
import { saveQuery } from '../utils/storage';
import './Contact.css';

const contactInfo = [
  {
    icon: <FiMapPin />,
    title: 'Visit Our Store',
    lines: ['No. 45, Usman Road,', 'T. Nagar, Chennai - 600017,', 'Tamil Nadu'],
  },
  {
    icon: <FiPhone />,
    title: 'Call Us',
    lines: ['+91 98765 43210'],
    link: 'tel:+919876543210',
  },
  {
    icon: <FiMail />,
    title: 'Email Us',
    lines: ['info@srilakshmisilks.com'],
    link: 'mailto:info@srilakshmisilks.com',
  },
  {
    icon: <FiClock />,
    title: 'Business Hours',
    lines: ['Mon - Sat: 10:00 AM - 9:00 PM', 'Sun: 10:00 AM - 6:00 PM'],
  },
];

const subjects = [
  'General Inquiry',
  'Product Query',
  'Order Issue',
  'Feedback',
  'Other',
];

const initialForm = {
  name: '',
  email: '',
  phone: '',
  subject: 'General Inquiry',
  message: '',
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};

    if (!form.name.trim()) {
      errs.name = 'Name is required';
    } else if (form.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }

    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Please enter a valid email';
    }

    if (form.phone && !/^[+]?[\d\s-]{10,15}$/.test(form.phone.replace(/\s/g, ''))) {
      errs.phone = 'Please enter a valid phone number';
    }

    if (!form.message.trim()) {
      errs.message = 'Message is required';
    } else if (form.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    // Simulate slight delay for UX
    setTimeout(() => {
      saveQuery({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject,
        message: form.message.trim(),
      });

      setForm(initialForm);
      setErrors({});
      setIsSubmitting(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    }, 600);
  };

  return (
    <div className="contact-page">
      {/* Header */}
      <div className="contact-header">
        <div className="contact-header__content">
          <span className="contact-header__tag">Get in Touch</span>
          <h1 className="contact-header__title">Contact Us</h1>
          <p className="contact-header__desc">
            We'd love to hear from you. Visit our store or reach out to us through any of the channels below.
          </p>
        </div>
      </div>

      {/* Info Cards */}
      <div className="contact-info-grid">
        {contactInfo.map((info, idx) => (
          <div
            key={info.title}
            className="contact-info-card"
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            <div className="contact-info-card__icon">{info.icon}</div>
            <h3 className="contact-info-card__title">{info.title}</h3>
            {info.lines.map((line, i) =>
              info.link ? (
                <a key={i} href={info.link} className="contact-info-card__line contact-info-card__link">
                  {line}
                </a>
              ) : (
                <p key={i} className="contact-info-card__line">{line}</p>
              )
            )}
          </div>
        ))}
      </div>

      {/* Map + Form */}
      <div className="contact-body">
        {/* Map */}
        <div className="contact-map-section">
          <h2 className="contact-map-title">Find Us</h2>
          <div className="contact-map-wrap">
            <iframe
              title="Sri Lakshmi Silks Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.9979621068775!2d80.22774731482!3d13.040508990816!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5267a1b2b2b2b3%3A0x1234567890abcdef!2sT.%20Nagar%2C%20Chennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="400"
              style={{ border: 0, borderRadius: '12px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Form */}
        <div className="contact-form-section">
          <h2 className="contact-form-title">Send us a Message</h2>
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            {/* Name */}
            <div className={`contact-field ${errors.name ? 'contact-field--error' : ''}`}>
              <label htmlFor="contact-name">Full Name *</label>
              <input
                id="contact-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
              {errors.name && <span className="contact-field__error">{errors.name}</span>}
            </div>

            {/* Email */}
            <div className={`contact-field ${errors.email ? 'contact-field--error' : ''}`}>
              <label htmlFor="contact-email">Email Address *</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email address"
              />
              {errors.email && <span className="contact-field__error">{errors.email}</span>}
            </div>

            {/* Phone */}
            <div className={`contact-field ${errors.phone ? 'contact-field--error' : ''}`}>
              <label htmlFor="contact-phone">Phone Number</label>
              <input
                id="contact-phone"
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
              />
              {errors.phone && <span className="contact-field__error">{errors.phone}</span>}
            </div>

            {/* Subject */}
            <div className="contact-field">
              <label htmlFor="contact-subject">Subject</label>
              <select
                id="contact-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
              >
                {subjects.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Message */}
            <div className={`contact-field contact-field--full ${errors.message ? 'contact-field--error' : ''}`}>
              <label htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us how we can help you..."
                rows={5}
              />
              {errors.message && <span className="contact-field__error">{errors.message}</span>}
            </div>

            {/* Submit */}
            <div className="contact-field contact-field--full">
              <button
                type="submit"
                className="contact-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="contact-submit-spinner" />
                ) : (
                  <>
                    <FiSend />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Toast */}
      <div className={`contact-toast ${showToast ? 'contact-toast--visible' : ''}`}>
        <div className="contact-toast__icon"><FiCheck /></div>
        <div>
          <strong>Message Sent Successfully!</strong>
          <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
        </div>
      </div>
    </div>
  );
}
