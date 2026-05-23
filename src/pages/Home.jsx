import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiGrid, FiTruck, FiRefreshCw } from 'react-icons/fi';
import { getSarees } from '../utils/storage';
import SareeCard from '../components/SareeCard';
import './Home.css';

const categories = [
  { name: 'Kanchipuram', image: '/images/saree_kanchipuram_red.png', description: 'The queen of all silks' },
  { name: 'Banarasi', image: '/images/saree_banarasi_purple.png', description: 'Royal brocade heritage' },
  { name: 'Mysore Silk', image: '/images/saree_mysore_green.png', description: 'Regal & lightweight' },
  { name: 'Pattu', image: '/images/saree_pattu_blue.png', description: 'South Indian splendor' },
  { name: 'Soft Silk', image: '/images/saree_softsilk_pink.png', description: 'Everyday elegance' },
];

const features = [
  { icon: <FiAward />, title: 'Authentic Handloom', desc: 'Every saree is handpicked from master weavers across India, ensuring authenticity and quality.' },
  { icon: <FiGrid />, title: '500+ Designs', desc: 'Explore our vast collection of designs spanning traditional to contemporary, curated for every occasion.' },
  { icon: <FiTruck />, title: 'Free Shipping', desc: 'Complimentary insured shipping on all orders across India. International shipping available.' },
  { icon: <FiRefreshCw />, title: 'Easy Returns', desc: '15-day hassle-free return policy. We want you to love every purchase you make with us.' },
];

export default function Home() {
  const [featuredSarees, setFeaturedSarees] = useState([]);
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const categoryRef = useRef(null);
  const whyRef = useRef(null);

  useEffect(() => {
    const sarees = getSarees();
    setFeaturedSarees(sarees.filter(s => s.featured));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('home-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const sections = [featuredRef.current, categoryRef.current, whyRef.current];
    sections.forEach(el => { if (el) observer.observe(el); });

    // Animate children
    document.querySelectorAll('.home-animate-child').forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [featuredSarees]);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="home-hero" ref={heroRef}>
        <div className="home-hero__bg">
          <img src="/images/hero_banner.png" alt="Sri Lakshmi Silks" />
          <div className="home-hero__overlay" />
        </div>
        <div className="home-hero__content">
          <div className="home-hero__badge">✦ Since 1985 ✦</div>
          <h1 className="home-hero__title">
            <span className="home-hero__title-line">Sri Lakshmi</span>
            <span className="home-hero__title-line home-hero__title-line--accent">Silks</span>
          </h1>
          <p className="home-hero__subtitle">Timeless Elegance in Every Thread</p>
          <div className="home-hero__divider">
            <span className="home-hero__divider-line" />
            <span className="home-hero__divider-diamond">◆</span>
            <span className="home-hero__divider-line" />
          </div>
          <Link to="/collections" className="home-hero__cta">
            Explore Collection
            <span className="home-hero__cta-arrow">→</span>
          </Link>
        </div>
        <div className="home-hero__scroll-indicator">
          <div className="home-hero__scroll-mouse">
            <div className="home-hero__scroll-wheel" />
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* Featured Sarees */}
      <section className="home-featured home-animate-section" ref={featuredRef}>
        <div className="home-section-header">
          <span className="home-section-tag">Handpicked for You</span>
          <h2 className="home-section-title">Featured Collection</h2>
          <div className="home-section-divider">
            <span /><span className="home-section-divider-icon">❖</span><span />
          </div>
          <p className="home-section-desc">
            Discover our most exquisite sarees, each a masterpiece of traditional Indian craftsmanship.
          </p>
        </div>
        <div className="home-featured__grid">
          {featuredSarees.map((saree, idx) => (
            <div key={saree.id} className="home-animate-child" style={{ transitionDelay: `${idx * 0.1}s` }}>
              <SareeCard saree={saree} />
            </div>
          ))}
        </div>
        <Link to="/collections" className="home-featured__view-all">
          View All Sarees <span>→</span>
        </Link>
      </section>

      {/* Category Showcase */}
      <section className="home-categories home-animate-section" ref={categoryRef}>
        <div className="home-section-header">
          <span className="home-section-tag">Browse by Type</span>
          <h2 className="home-section-title">Our Categories</h2>
          <div className="home-section-divider">
            <span /><span className="home-section-divider-icon">❖</span><span />
          </div>
        </div>
        <div className="home-categories__grid">
          {categories.map((cat, idx) => (
            <Link
              key={cat.name}
              to={`/collections?category=${encodeURIComponent(cat.name)}`}
              className="home-category-card home-animate-child"
              style={{ transitionDelay: `${idx * 0.12}s` }}
            >
              <div className="home-category-card__img-wrap">
                <img src={cat.image} alt={cat.name} />
                <div className="home-category-card__overlay" />
              </div>
              <div className="home-category-card__info">
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <span className="home-category-card__link">Shop Now →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="home-why home-animate-section" ref={whyRef}>
        <div className="home-section-header">
          <span className="home-section-tag">The Sri Lakshmi Promise</span>
          <h2 className="home-section-title">Why Choose Us</h2>
          <div className="home-section-divider">
            <span /><span className="home-section-divider-icon">❖</span><span />
          </div>
        </div>
        <div className="home-why__grid">
          {features.map((feat, idx) => (
            <div
              key={feat.title}
              className="home-why-card home-animate-child"
              style={{ transitionDelay: `${idx * 0.12}s` }}
            >
              <div className="home-why-card__icon">{feat.icon}</div>
              <h3 className="home-why-card__title">{feat.title}</h3>
              <p className="home-why-card__desc">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
