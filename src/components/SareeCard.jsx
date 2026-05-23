import { Link } from 'react-router-dom';
import { FiEye, FiCamera } from 'react-icons/fi';
import './SareeCard.css';

export default function SareeCard({ saree, index = 0 }) {
  return (
    <div className="saree-card glass-card" style={{ animationDelay: `${index * 0.1}s` }}>
      {saree.new && <span className="saree-badge badge-new">New</span>}
      {saree.featured && <span className="saree-badge badge-featured">Featured</span>}
      
      <div className="saree-card-image">
        <img src={saree.image} alt={saree.name} loading="lazy" />
        <div className="saree-card-overlay">
          <Link to={`/saree/${saree.id}`} className="overlay-btn" title="View Details">
            <FiEye />
          </Link>
          <Link to={`/try-on?saree=${saree.id}`} className="overlay-btn" title="Virtual Try-On">
            <FiCamera />
          </Link>
        </div>
      </div>

      <div className="saree-card-body">
        <span className="saree-category">{saree.category}</span>
        <Link to={`/saree/${saree.id}`} className="saree-name-link">
          <h3 className="saree-name">{saree.name}</h3>
        </Link>
        <div className="saree-card-footer">
          <span className="saree-price">₹{saree.price.toLocaleString('en-IN')}</span>
          <Link to={`/try-on?saree=${saree.id}`} className="btn btn-try-on">
            Try On
          </Link>
        </div>
      </div>
    </div>
  );
}
