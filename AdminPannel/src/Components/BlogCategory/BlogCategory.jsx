import React, { useEffect, useState } from "react";
import { FiTag, FiPlus, FiEdit2, FiTrash2, FiCheck, FiX, FiSearch } from "react-icons/fi";
import "./BlogCategory.css";

const BlogCategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", description: "", status: "active" });
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${import.meta.env.VITE_API_URL}/blog-categories`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Failed to load blog categories");
        setCategories(Array.isArray(data.data) ? data.data : []);
      } catch (err) {
        showToast(err.message || "Failed to load blog categories", "danger");
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", status: "active" });
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const name = form.name.trim();
    if (!name || name.length < 2) {
      setError("Category name must be at least 2 characters.");
      return;
    }
    setError("");

    try {
      setSubmitting(true);
      const url = editingId
        ? `${import.meta.env.VITE_API_URL}/blog-categories/${editingId}`
        : `${import.meta.env.VITE_API_URL}/blog-categories`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: form.description.trim(),
          status: form.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to save blog category");

      if (editingId) {
        setCategories((prev) => prev.map((c) => (c._id === editingId ? data.data : c)));
        showToast("Blog category updated");
      } else {
        setCategories((prev) => [data.data, ...prev]);
        showToast("Blog category added");
      }
      resetForm();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      status: cat.status || "active",
    });
    setError("");
  };

  const handleToggleStatus = async (cat) => {
    const nextStatus = cat.status === "active" ? "inactive" : "active";
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/blog-categories/${cat._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to update status");
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? data.data : c))
      );
      showToast(`Category marked ${nextStatus}`);
    } catch (err) {
      showToast(err.message || "Could not update status", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this blog category?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/blog-categories/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to delete blog category");
      setCategories((prev) => prev.filter((c) => c._id !== id));
      if (editingId === id) resetForm();
      showToast("Blog category deleted", "danger");
    } catch (err) {
      showToast(err.message || "Could not delete category", "danger");
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(search.trim().toLowerCase()))
  );

  return (
    <div className="BlogCategory">
      {toast && (
        <div className={`BlogCategory__toast BlogCategory__toast--${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="BlogCategory__header">
        <div className="BlogCategory__headerLeft">
          <div className="BlogCategory__icon">
            <FiTag />
          </div>
          <div>
            <h1 className="BlogCategory__title">Blog Categories</h1>
            <p className="BlogCategory__subtitle">
              Create and manage categories for your blog posts
            </p>
          </div>
        </div>
      </header>

      <div className="BlogCategory__grid">
        <form className="BlogCategory__card" onSubmit={handleSubmit}>
          <h2 className="BlogCategory__cardTitle">
            {editingId ? "Edit Blog Category" : "Add Blog Category"}
          </h2>

          <div className="BlogCategory__field">
            <label htmlFor="blog-cat-name">
              Category Name <span>*</span>
            </label>
            <input
              id="blog-cat-name"
              type="text"
              placeholder="e.g. Food & Recipes"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="BlogCategory__field">
            <label htmlFor="blog-cat-desc">Description</label>
            <textarea
              id="blog-cat-desc"
              rows={3}
              placeholder="Short description..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="BlogCategory__field">
            <label htmlFor="blog-cat-status">Status</label>
            <select
              id="blog-cat-status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {error && <p className="BlogCategory__error">{error}</p>}

          <div className="BlogCategory__actions">
            {editingId && (
              <button
                type="button"
                className="BlogCategory__btn BlogCategory__btn--secondary"
                onClick={resetForm}
              >
                <FiX /> Cancel
              </button>
            )}
            <button
              type="submit"
              className="BlogCategory__btn BlogCategory__btn--primary"
              disabled={submitting}
            >
              {editingId ? <FiCheck /> : <FiPlus />}
              {submitting ? "Saving..." : editingId ? "Update Category" : "Add Category"}
            </button>
          </div>
        </form>

        <div className="BlogCategory__card">
          <div className="BlogCategory__listHeader">
            <h2 className="BlogCategory__cardTitle">
              All Blog Categories ({filtered.length})
            </h2>
            <div className="BlogCategory__search">
              <FiSearch />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="BlogCategory__empty">Loading categories...</p>
          ) : filtered.length === 0 ? (
            <p className="BlogCategory__empty">No blog categories found.</p>
          ) : (
            <div className="BlogCategory__tableWrap">
              <table className="BlogCategory__table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cat, idx) => (
                    <tr key={cat._id}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{cat.name}</strong>
                        {cat.description && (
                          <div className="BlogCategory__desc">{cat.description}</div>
                        )}
                      </td>
                      <td>
                        <code>{cat.slug}</code>
                      </td>
                      <td>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={cat.status === "active"}
                          className={`BlogCategory__toggle ${
                            cat.status === "active" ? "BlogCategory__toggle--on" : ""
                          }`}
                          onClick={() => handleToggleStatus(cat)}
                          title={`Click to mark ${cat.status === "active" ? "inactive" : "active"}`}
                        >
                          <span className="BlogCategory__toggleThumb" />
                          <span className="BlogCategory__toggleText">{cat.status}</span>
                        </button>
                      </td>
                      <td>
                        <div className="BlogCategory__rowActions">
                          <button
                            type="button"
                            className="BlogCategory__iconBtn BlogCategory__iconBtn--edit"
                            onClick={() => handleEdit(cat)}
                            title="Edit"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            className="BlogCategory__iconBtn BlogCategory__iconBtn--delete"
                            onClick={() => handleDelete(cat._id)}
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogCategory;
