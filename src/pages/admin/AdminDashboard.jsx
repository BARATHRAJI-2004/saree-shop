import React, { useEffect, useState, useRef } from 'react';
import { getSarees, getQueries } from '../../utils/storage';
import {
  FiPackage,
  FiMessageSquare,
  FiAlertCircle,
  FiGrid,
  FiClock,
  FiMail,
} from 'react-icons/fi';
import './AdminDashboard.css';

/* Animated counter hook */
function useAnimatedCount(target, duration = 1200) {
  const [count, setCount] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (target === 0) {
      setCount(0);
      return;
    }

    let start = 0;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        raf.current = requestAnimationFrame(step);
      }
    };

    raf.current = requestAnimationFrame(step);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return count;
}

function StatCard({ icon, label, value, color, delay }) {
  const animated = useAnimatedCount(value);
  return (
    <div className="stat-card" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-icon" style={{ background: color }}>
        {icon}
      </div>
      <div className="stat-info">
        <span className="stat-value">{animated}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [sarees, setSarees] = useState([]);
  const [queries, setQueries] = useState([]);

  useEffect(() => {
    setSarees(getSarees());
    setQueries(getQueries());
  }, []);

  const newQueries = queries.filter((q) => q.status === 'New');
  const categories = [...new Set(sarees.map((s) => s.category))];
  const recentQueries = queries.slice(0, 5);

  const stats = [
    {
      icon: <FiPackage />,
      label: 'Total Sarees',
      value: sarees.length,
      color: 'rgba(212, 175, 55, 0.15)',
    },
    {
      icon: <FiMessageSquare />,
      label: 'Total Queries',
      value: queries.length,
      color: 'rgba(59, 130, 246, 0.15)',
    },
    {
      icon: <FiAlertCircle />,
      label: 'New Queries',
      value: newQueries.length,
      color: 'rgba(245, 215, 110, 0.15)',
    },
    {
      icon: <FiGrid />,
      label: 'Categories',
      value: categories.length,
      color: 'rgba(139, 26, 74, 0.2)',
    },
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'New':
        return 'badge-new';
      case 'Read':
        return 'badge-read';
      case 'Replied':
        return 'badge-replied';
      default:
        return '';
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's an overview of your store.</p>
      </div>

      {/* Stats Row */}
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} delay={i * 100} />
        ))}
      </div>

      {/* Recent Queries */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>
            <FiClock className="section-icon" />
            Recent Queries
          </h2>
        </div>

        {recentQueries.length === 0 ? (
          <div className="empty-state">
            <FiMail className="empty-icon" />
            <p>No queries yet. They will appear here when customers reach out.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentQueries.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <div className="query-name">
                        <span className="query-avatar">
                          {q.name?.charAt(0).toUpperCase() || '?'}
                        </span>
                        <div>
                          <span className="name-text">{q.name}</span>
                          <span className="email-text">{q.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="subject-cell">{q.subject || '—'}</td>
                    <td className="date-cell">{formatDate(q.date)}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(q.status)}`}>
                        {q.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
