import React, { useState, useEffect } from 'react';
import {
  getSarees,
  addSaree,
  updateSaree,
  deleteSaree,
} from '../../utils/storage';
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiX,
  FiImage,
} from 'react-icons/fi';
import './AdminProducts.css';

const CATEGORIES = [
  'Kanchipuram',
  'Banarasi',
  'Mysore Silk',
  'Pattu',
  'Soft Silk',
];

const EMPTY_FORM = {
  name: '',
  price: '',
  category: CATEGORIES[0],
  color: '',
  material: '',
  weave: '',
  weight: '',
  description: '',
  image: '',
};

export default function AdminProducts() {
  const [sarees, setSarees] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setSarees(getSarees());
  }, []);

  const refresh = () => setSarees(getSarees());

  // Filter
  const filtered = sarees.filter((s) =>
    s.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Modal
  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (saree) => {
    setForm({
      name: saree.name || '',
      price: saree.price || '',
      category: saree.category || CATEGORIES[0],
      color: saree.color || '',
      material: saree.material || '',
      weave: saree.weave || '',
      weight: saree.weight || '',
      description: saree.description || '',
      image: saree.image || '',
    });
    setEditingId(saree.id);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...form,
      price: parseFloat(form.price) || 0,
    };

    if (editingId) {
      updateSaree(editingId, data);
    } else {
      addSaree(data);
    }

    refresh();
    closeModal();
  };

  // Delete
  const confirmDelete = (id) => setDeleteConfirm(id);
  const cancelDelete = () => setDeleteConfirm(null);
  const doDelete = () => {
    if (deleteConfirm) {
      deleteSaree(deleteConfirm);
      refresh();
      setDeleteConfirm(null);
    }
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return '—';
    return '₹' + Number(price).toLocaleString('en-IN');
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage your saree collection</p>
        </div>
        <button className="btn-add" onClick={openAdd}>
          <FiPlus />
          Add New Saree
        </button>
      </div>

      {/* Search */}
      <div className="products-toolbar">
        <div className="search-wrap">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search sarees by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="product-count">{filtered.length} sarees</span>
      </div>

      {/* Table */}
      <div className="products-table-wrap">
        <table className="products-table">
          <thead>
            <tr>
              <th>Saree</th>
              <th>Category</th>
              <th>Price</th>
              <th>Color</th>
              <th className="actions-th">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-results">
                  No sarees found.
                </td>
              </tr>
            ) : (
              filtered.map((saree) => (
                <tr key={saree.id}>
                  <td>
                    <div className="saree-cell">
                      <div className="saree-thumb">
                        {saree.image ? (
                          <img src={saree.image} alt={saree.name} />
                        ) : (
                          <FiImage />
                        )}
                      </div>
                      <span className="saree-name">{saree.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="cat-badge">{saree.category}</span>
                  </td>
                  <td className="price-cell">{formatPrice(saree.price)}</td>
                  <td className="color-cell">{saree.color || '—'}</td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="act-btn act-edit"
                        title="Edit"
                        onClick={() => openEdit(saree)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        className="act-btn act-delete"
                        title="Delete"
                        onClick={() => confirmDelete(saree.id)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{editingId ? 'Edit Saree' : 'Add New Saree'}</h2>
              <button className="modal-close" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Saree name"
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    name="price"
                    type="number"
                    value={form.price}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="e.g. 15000"
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Color</label>
                  <input
                    name="color"
                    value={form.color}
                    onChange={handleChange}
                    placeholder="e.g. Red & Gold"
                  />
                </div>

                <div className="form-group">
                  <label>Material</label>
                  <input
                    name="material"
                    value={form.material}
                    onChange={handleChange}
                    placeholder="e.g. Pure Silk"
                  />
                </div>

                <div className="form-group">
                  <label>Weave</label>
                  <input
                    name="weave"
                    value={form.weave}
                    onChange={handleChange}
                    placeholder="e.g. Handloom"
                  />
                </div>

                <div className="form-group">
                  <label>Weight</label>
                  <input
                    name="weight"
                    value={form.weight}
                    onChange={handleChange}
                    placeholder="e.g. 650g"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Image URL</label>
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe this saree..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  {editingId ? 'Update Saree' : 'Add Saree'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div
            className="delete-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-icon-wrap">
              <FiTrash2 />
            </div>
            <h3>Delete Saree</h3>
            <p>
              Are you sure you want to delete this saree? This action cannot be
              undone.
            </p>
            <div className="delete-actions">
              <button className="btn-cancel" onClick={cancelDelete}>
                Cancel
              </button>
              <button className="btn-delete-confirm" onClick={doDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
