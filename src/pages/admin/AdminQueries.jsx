import React, { useState, useEffect } from 'react';
import {
  getQueries,
  updateQueryStatus,
  deleteQuery,
} from '../../utils/storage';
import {
  FiMail,
  FiEye,
  FiCheck,
  FiTrash2,
  FiX,
  FiUser,
  FiCalendar,
  FiMessageCircle,
} from 'react-icons/fi';
import './AdminQueries.css';

export default function AdminQueries() {
  const [queries, setQueries] = useState([]);
  const [viewQuery, setViewQuery] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setQueries(getQueries());
  }, []);

  const refresh = () => setQueries(getQueries());

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleMarkAs = (id, status) => {
    updateQueryStatus(id, status);
    refresh();
    // Update the view modal if open
    if (viewQuery && viewQuery.id === id) {
      setViewQuery((prev) => ({ ...prev, status }));
    }
  };

  const confirmDelete = (id) => setDeleteConfirm(id);
  const cancelDelete = () => setDeleteConfirm(null);
  const doDelete = () => {
    if (deleteConfirm) {
      deleteQuery(deleteConfirm);
      refresh();
      setDeleteConfirm(null);
      if (viewQuery && viewQuery.id === deleteConfirm) {
        setViewQuery(null);
      }
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'New':
        return 'qbadge-new';
      case 'Read':
        return 'qbadge-read';
      case 'Replied':
        return 'qbadge-replied';
      default:
        return '';
    }
  };

  return (
    <div className="queries-page">
      <div className="queries-header">
        <div>
          <h1>Customer Queries</h1>
          <p>View and manage customer inquiries</p>
        </div>
        <div className="queries-stats">
          <span className="qs-item qs-total">
            <FiMail /> {queries.length} Total
          </span>
          <span className="qs-item qs-new">
            {queries.filter((q) => q.status === 'New').length} New
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="queries-table-wrap">
        {queries.length === 0 ? (
          <div className="queries-empty">
            <FiMail className="empty-icon" />
            <p>No customer queries yet.</p>
          </div>
        ) : (
          <table className="queries-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Status</th>
                <th className="q-actions-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queries.map((q) => (
                <tr key={q.id}>
                  <td>
                    <div className="q-customer">
                      <span className="q-avatar">
                        {q.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                      <div>
                        <span className="q-name">{q.name}</span>
                        <span className="q-email">{q.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="q-subject">{q.subject || '—'}</td>
                  <td className="q-date">{formatDate(q.date)}</td>
                  <td>
                    <span
                      className={`q-status-badge ${getStatusClass(q.status)}`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td>
                    <div className="q-action-btns">
                      <button
                        className="qact-btn qact-view"
                        title="View"
                        onClick={() => setViewQuery(q)}
                      >
                        <FiEye />
                      </button>
                      {q.status === 'New' && (
                        <button
                          className="qact-btn qact-read"
                          title="Mark as Read"
                          onClick={() => handleMarkAs(q.id, 'Read')}
                        >
                          <FiCheck />
                        </button>
                      )}
                      {(q.status === 'New' || q.status === 'Read') && (
                        <button
                          className="qact-btn qact-reply"
                          title="Mark as Replied"
                          onClick={() => handleMarkAs(q.id, 'Replied')}
                        >
                          <FiMessageCircle />
                        </button>
                      )}
                      <button
                        className="qact-btn qact-delete"
                        title="Delete"
                        onClick={() => confirmDelete(q.id)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Query Modal */}
      {viewQuery && (
        <div className="modal-overlay" onClick={() => setViewQuery(null)}>
          <div
            className="query-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="qm-header">
              <h2>Query Details</h2>
              <button
                className="qm-close"
                onClick={() => setViewQuery(null)}
              >
                <FiX />
              </button>
            </div>

            <div className="qm-body">
              <div className="qm-meta">
                <div className="qm-meta-item">
                  <FiUser className="qm-meta-icon" />
                  <div>
                    <span className="qm-meta-label">Customer</span>
                    <span className="qm-meta-value">{viewQuery.name}</span>
                  </div>
                </div>
                <div className="qm-meta-item">
                  <FiMail className="qm-meta-icon" />
                  <div>
                    <span className="qm-meta-label">Email</span>
                    <span className="qm-meta-value">{viewQuery.email}</span>
                  </div>
                </div>
                <div className="qm-meta-item">
                  <FiCalendar className="qm-meta-icon" />
                  <div>
                    <span className="qm-meta-label">Date</span>
                    <span className="qm-meta-value">
                      {formatDate(viewQuery.date)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="qm-status-row">
                <span>Status:</span>
                <span
                  className={`q-status-badge ${getStatusClass(
                    viewQuery.status
                  )}`}
                >
                  {viewQuery.status}
                </span>
              </div>

              <div className="qm-subject">
                <span className="qm-field-label">Subject</span>
                <p>{viewQuery.subject || '(No subject)'}</p>
              </div>

              <div className="qm-message">
                <span className="qm-field-label">Message</span>
                <p>{viewQuery.message || '(No message content)'}</p>
              </div>
            </div>

            <div className="qm-footer">
              {viewQuery.status === 'New' && (
                <button
                  className="qm-btn qm-btn-read"
                  onClick={() => handleMarkAs(viewQuery.id, 'Read')}
                >
                  <FiCheck /> Mark as Read
                </button>
              )}
              {(viewQuery.status === 'New' || viewQuery.status === 'Read') && (
                <button
                  className="qm-btn qm-btn-replied"
                  onClick={() => handleMarkAs(viewQuery.id, 'Replied')}
                >
                  <FiMessageCircle /> Mark as Replied
                </button>
              )}
              <button
                className="qm-btn qm-btn-delete"
                onClick={() => {
                  setViewQuery(null);
                  confirmDelete(viewQuery.id);
                }}
              >
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div
            className="q-delete-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="q-del-icon-wrap">
              <FiTrash2 />
            </div>
            <h3>Delete Query</h3>
            <p>
              Are you sure you want to delete this query? This action cannot be
              undone.
            </p>
            <div className="q-del-actions">
              <button className="btn-cancel" onClick={cancelDelete}>
                Cancel
              </button>
              <button className="btn-del-confirm" onClick={doDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
