import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import { getSarees } from '../utils/storage';
import SareeCard from '../components/SareeCard';
import './Collections.css';

const CATEGORIES = ['All', 'Kanchipuram', 'Banarasi', 'Mysore Silk', 'Pattu', 'Soft Silk'];
const PRICE_RANGES = [
  { label: 'All', min: 0, max: Infinity },
  { label: 'Under ₹5,000', min: 0, max: 4999 },
  { label: '₹5,000 - ₹10,000', min: 5000, max: 10000 },
  { label: '₹10,000 - ₹20,000', min: 10000, max: 20000 },
  { label: 'Above ₹20,000', min: 20001, max: Infinity },
];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
];

export default function Collections() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allSarees, setAllSarees] = useState([]);
  const [category, setCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(0);
  const [color, setColor] = useState('All');
  const [sort, setSort] = useState('newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setAllSarees(getSarees());
  }, []);

  // Pre-filter from URL
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && CATEGORIES.includes(cat)) {
      setCategory(cat);
    }
  }, [searchParams]);

  // Unique colors
  const colors = useMemo(() => {
    const unique = [...new Set(allSarees.map(s => s.color))];
    return ['All', ...unique.sort()];
  }, [allSarees]);

  // Filtered & sorted
  const filteredSarees = useMemo(() => {
    let result = [...allSarees];

    // Category
    if (category !== 'All') {
      result = result.filter(s => s.category === category);
    }

    // Price
    const pr = PRICE_RANGES[priceRange];
    if (pr.label !== 'All') {
      result = result.filter(s => s.price >= pr.min && s.price <= pr.max);
    }

    // Color
    if (color !== 'All') {
      result = result.filter(s => s.color === color);
    }

    // Sort
    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        result.sort((a, b) => (b.new === a.new ? 0 : b.new ? 1 : -1));
        break;
    }

    return result;
  }, [allSarees, category, priceRange, color, sort]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const clearFilters = () => {
    setCategory('All');
    setPriceRange(0);
    setColor('All');
    setSort('newest');
    setSearchParams({});
  };

  const hasActiveFilters = category !== 'All' || priceRange !== 0 || color !== 'All';

  return (
    <div className="collections-page">
      {/* Page Header */}
      <div className="collections-header">
        <div className="collections-header__content">
          <span className="collections-header__tag">Our Collection</span>
          <h1 className="collections-header__title">Exquisite Sarees</h1>
          <p className="collections-header__desc">
            Browse our curated collection of handcrafted silk sarees from the finest weavers of India.
          </p>
        </div>
      </div>

      <div className="collections-body">
        {/* Mobile Filter Toggle */}
        <button
          className="collections-mobile-filter-btn"
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
        >
          <FiFilter />
          <span>Filters</span>
          {hasActiveFilters && <span className="collections-filter-badge" />}
        </button>

        {/* Filter Sidebar */}
        <aside className={`collections-sidebar ${mobileFilterOpen ? 'collections-sidebar--open' : ''}`}>
          <div className="collections-sidebar__header">
            <h3>Filters</h3>
            <button
              className="collections-sidebar__close"
              onClick={() => setMobileFilterOpen(false)}
            >
              <FiX />
            </button>
          </div>

          {hasActiveFilters && (
            <button className="collections-clear-filters" onClick={clearFilters}>
              Clear All Filters
            </button>
          )}

          {/* Category */}
          <div className="collections-filter-group">
            <h4 className="collections-filter-title">Category</h4>
            <div className="collections-filter-options">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`collections-filter-chip ${category === cat ? 'collections-filter-chip--active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="collections-filter-group">
            <h4 className="collections-filter-title">Price Range</h4>
            <div className="collections-filter-options">
              {PRICE_RANGES.map((pr, idx) => (
                <button
                  key={pr.label}
                  className={`collections-filter-chip ${priceRange === idx ? 'collections-filter-chip--active' : ''}`}
                  onClick={() => setPriceRange(idx)}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="collections-filter-group">
            <h4 className="collections-filter-title">Color</h4>
            <div className="collections-select-wrap">
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="collections-select"
              >
                {colors.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <FiChevronDown className="collections-select-icon" />
            </div>
          </div>

          {/* Sort */}
          <div className="collections-filter-group">
            <h4 className="collections-filter-title">Sort By</h4>
            <div className="collections-select-wrap">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="collections-select"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <FiChevronDown className="collections-select-icon" />
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileFilterOpen && (
          <div
            className="collections-overlay"
            onClick={() => setMobileFilterOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="collections-main">
          <div className="collections-results-bar">
            <span className="collections-results-count">
              Showing <strong>{filteredSarees.length}</strong> saree{filteredSarees.length !== 1 ? 's' : ''}
              {category !== 'All' && <> in <em>{category}</em></>}
            </span>
          </div>

          {filteredSarees.length === 0 ? (
            <div className="collections-empty">
              <div className="collections-empty__icon">🎭</div>
              <h3>No sarees found</h3>
              <p>Try adjusting your filters to discover more beautiful sarees.</p>
              <button className="collections-empty__btn" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="collections-grid">
              {filteredSarees.map((saree, idx) => (
                <div
                  key={saree.id}
                  className="collections-grid-item"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <SareeCard saree={saree} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
