import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronRight, FiCamera, FiTag, FiBox, FiLayers, FiDroplet } from 'react-icons/fi';
import { getSareeById, getSarees } from '../utils/storage';
import SareeCard from '../components/SareeCard';
import './SareeDetail.css';

export default function SareeDetail() {
  const { id } = useParams();
  const [saree, setSaree] = useState(null);
  const [relatedSarees, setRelatedSarees] = useState([]);
  const [zoomStyle, setZoomStyle] = useState({});
  const [isZoomed, setIsZoomed] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const s = getSareeById(id);
    setSaree(s);

    if (s) {
      const all = getSarees();
      const related = all
        .filter(item => item.category === s.category && item.id !== s.id)
        .slice(0, 4);
      setRelatedSarees(related);
    }
  }, [id]);

  const handleMouseMove = (e) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2)',
    });
  };

  const handleMouseEnter = () => setIsZoomed(true);
  const handleMouseLeave = () => {
    setIsZoomed(false);
    setZoomStyle({});
  };

  if (!saree) {
    return (
      <div className="saree-detail-loading">
        <div className="saree-detail-loading__spinner" />
        <p>Loading saree details...</p>
      </div>
    );
  }

  const formattedPrice = saree.price.toLocaleString('en-IN');

  const specs = [
    { icon: <FiTag />, label: 'Category', value: saree.category },
    { icon: <FiBox />, label: 'Material', value: saree.material },
    { icon: <FiLayers />, label: 'Weave', value: saree.weave },
    { icon: <FiDroplet />, label: 'Color', value: saree.color },
  ];

  return (
    <div className="saree-detail-page">
      {/* Breadcrumb */}
      <nav className="saree-detail-breadcrumb">
        <Link to="/">Home</Link>
        <FiChevronRight />
        <Link to="/collections">Collections</Link>
        <FiChevronRight />
        <Link to={`/collections?category=${encodeURIComponent(saree.category)}`}>
          {saree.category}
        </Link>
        <FiChevronRight />
        <span>{saree.name}</span>
      </nav>

      {/* Main Content */}
      <div className="saree-detail-content">
        {/* Image Section */}
        <div className="saree-detail-image-section">
          <div
            className={`saree-detail-image-wrap ${isZoomed ? 'saree-detail-image-wrap--zoomed' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            ref={imgRef}
          >
            <img
              src={saree.image}
              alt={saree.name}
              className="saree-detail-image"
              style={isZoomed ? zoomStyle : {}}
            />
            {saree.new && <span className="saree-detail-badge">New Arrival</span>}
            <div className="saree-detail-zoom-hint">
              <FiCamera /> Hover to zoom
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="saree-detail-info">
          <div className="saree-detail-info__header">
            <span className="saree-detail-category-tag">{saree.category}</span>
            <h1 className="saree-detail-name">{saree.name}</h1>
            <div className="saree-detail-price">
              <span className="saree-detail-price__symbol">₹</span>
              <span className="saree-detail-price__amount">{formattedPrice}</span>
            </div>
            <p className="saree-detail-price-note">Inclusive of all taxes</p>
          </div>

          <div className="saree-detail-divider" />

          {/* Specifications */}
          <div className="saree-detail-specs">
            <h3 className="saree-detail-specs__title">Specifications</h3>
            <div className="saree-detail-specs__grid">
              {specs.map(spec => (
                <div key={spec.label} className="saree-detail-spec">
                  <span className="saree-detail-spec__icon">{spec.icon}</span>
                  <div>
                    <span className="saree-detail-spec__label">{spec.label}</span>
                    <span className="saree-detail-spec__value">{spec.value}</span>
                  </div>
                </div>
              ))}
              {saree.weight && (
                <div className="saree-detail-spec">
                  <span className="saree-detail-spec__icon"><FiBox /></span>
                  <div>
                    <span className="saree-detail-spec__label">Weight</span>
                    <span className="saree-detail-spec__value">{saree.weight}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="saree-detail-divider" />

          {/* Description */}
          <div className="saree-detail-description">
            <h3>Description</h3>
            <p>{saree.description}</p>
          </div>

          <div className="saree-detail-divider" />

          {/* Actions */}
          <div className="saree-detail-actions">
            <Link
              to={`/try-on?saree=${saree.id}`}
              className="saree-detail-tryon-btn"
            >
              <FiCamera />
              <span>Virtual Try On</span>
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="saree-detail-trust">
            <div className="saree-detail-trust__item">
              <span>✓</span> Authentic Product
            </div>
            <div className="saree-detail-trust__item">
              <span>✓</span> Free Shipping
            </div>
            <div className="saree-detail-trust__item">
              <span>✓</span> Easy Returns
            </div>
          </div>
        </div>
      </div>

      {/* Related Sarees */}
      {relatedSarees.length > 0 && (
        <section className="saree-detail-related">
          <div className="saree-detail-related__header">
            <span className="saree-detail-related__tag">You May Also Like</span>
            <h2 className="saree-detail-related__title">Related Sarees</h2>
            <div className="saree-detail-related__divider">
              <span /><span>❖</span><span />
            </div>
          </div>
          <div className="saree-detail-related__grid">
            {relatedSarees.map(s => (
              <SareeCard key={s.id} saree={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
