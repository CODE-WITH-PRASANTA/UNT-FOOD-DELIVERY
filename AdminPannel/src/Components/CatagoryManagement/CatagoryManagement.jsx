import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./CatagoryManagement.css";

/* ---------------------------------- Icons --------------------------------- */
const Icon = ({ children, size = 18, className = "", ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
const ChevronIcon = (p) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);
const EditIcon = (p) => (
  <Icon {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Icon>
);
const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Icon>
);
const CloseIcon = (p) => (
  <Icon {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="m5 12 5 5L20 7" />
  </Icon>
);
const UploadIcon = (p) => (
  <Icon {...p}>
    <path d="M12 16V4M7 9l5-5 5 5" />
    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </Icon>
);
const AlertIcon = (p) => (
  <Icon {...p}>
    <path d="M12 9v4M12 17h.01" />
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </Icon>
);
const GridIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Icon>
);
const Cloche = (p) => (
  <Icon {...p}>
    <path d="M3 18h18" />
    <path d="M5 18a7 7 0 0 1 14 0" />
    <path d="M12 7V5" />
    <circle cx="12" cy="4" r="1" />
  </Icon>
);
const PauseIcon = (p) => (
  <Icon {...p}>
    <path d="M10 8v8M14 8v8" />
  </Icon>
);
const StarIcon = ({ size = 18, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9Z" />
  </svg>
);
const ImageIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </Icon>
);

const PAGE_SIZE = 6;
const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const STATUS_FILTERS = [
  { value: "all", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
const STATUS_FORM = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
const EMPTY_FORM = { name: "", description: "", image: "", imageFile: null, removeImage: false, status: "Active", featured: false };

/* ------------------------------ Custom Select ----------------------------- */
const CatagoryManagementSelect = ({ value, options, onChange, label, className = "", align = "left" }) => {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const ref = useRef(null);

  const current = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, [open]);

  const toggle = () => {
    setHighlight(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen((o) => !o);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) return toggle();
      setHighlight((h) => (h + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return toggle();
      setHighlight((h) => (h - 1 + options.length) % options.length);
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      onChange(options[highlight].value);
      setOpen(false);
    }
  };

  return (
    <div className={`CatagoryManagement-select ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className={`CatagoryManagement-select-trigger ${open ? "is-open" : ""}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
      >
        <span className="CatagoryManagement-select-value">{current.label}</span>
        <ChevronIcon size={16} className="CatagoryManagement-select-chevron" />
      </button>
      {open && (
        <ul className={`CatagoryManagement-select-menu align-${align}`} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`CatagoryManagement-select-option ${o.value === value ? "is-selected" : ""} ${
                i === highlight ? "is-highlight" : ""
              }`}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
            >
              <span>{o.label}</span>
              {o.value === value && <CheckIcon size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ------------------------------ Thumbnail --------------------------------- */
const CatagoryManagementThumb = ({ src, name, large = false }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`CatagoryManagement-thumb ${large ? "is-large" : ""}`}>
      {resolved && !failed ? (
        <img src={resolved} alt={name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="CatagoryManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
};

/* ------------------------------ Main component ---------------------------- */
const CatagoryManagement = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const fileRef = useRef(null);
  const nameRef = useRef(null);

  /* ---- derived data ---- */
  const stats = useMemo(
    () => ({
      total: categories.length,
      active: categories.filter((c) => c.status === "Active").length,
      inactive: categories.filter((c) => c.status === "Inactive").length,
      featured: categories.filter((c) => c.featured).length,
    }),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      const matchS = statusFilter === "all" || c.status === statusFilter;
      return matchQ && matchS;
    });
  }, [categories, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  /* ---- helpers ---- */
  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/food-categories`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) setCategories(json.data);
      })
      .catch(() => setCategories([]));
  }, []);

  // lock scroll + Escape key while any modal is open
  const anyModal = modalOpen || !!deleteTarget;
  useEffect(() => {
    if (!anyModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") {
        setModalOpen(false);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [anyModal]);

  useEffect(() => {
    if (modalOpen) setTimeout(() => nameRef.current && nameRef.current.focus(), 60);
  }, [modalOpen]);

  /* ---- actions ---- */
  const openAdd = () => {
    navigate("/category-add");
  };

  const openEdit = (cat) => {
    navigate(`/category-add?id=${cat._id}`, { state: { category: cat } });
  };

  const closeModal = () => setModalOpen(false);

  const updateField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((er) => ({ ...er, image: "Please choose an image file." }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: "Image must be smaller than 2 MB." }));
      return;
    }
    setForm((f) => ({ ...f, image: URL.createObjectURL(file), imageFile: file, removeImage: false }));
    if (errors.image) setErrors((er) => ({ ...er, image: undefined }));
    e.target.value = "";
  };

  const validate = () => {
    const er = {};
    const name = form.name.trim();
    if (!name) er.name = "Category name is required.";
    else if (name.length < 2) er.name = "Name must be at least 2 characters.";
    else if (
      categories.some((c) => c.name.toLowerCase() === name.toLowerCase() && c._id !== editingId)
    )
      er.name = "A category with this name already exists.";
    if (!form.description.trim()) er.description = "Please add a short description.";
    else if (form.description.trim().length > 120) er.description = "Keep it under 120 characters.";
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("description", form.description.trim());
    fd.append("status", form.status);
    fd.append("featured", String(form.featured));
    if (form.imageFile) {
      fd.append("image", form.imageFile);
    } else if (editingId && form.removeImage) {
      fd.append("removeImage", "true");
    } else if (form.image && form.image.startsWith("http")) {
      fd.append("image", form.image.trim());
    }

    try {
      setSubmitting(true);
      const url = editingId
        ? `${import.meta.env.VITE_API_URL}/food-categories/${editingId}`
        : `${import.meta.env.VITE_API_URL}/food-categories`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not save category");

      if (editingId) {
        setCategories((list) => list.map((c) => (c._id === editingId ? json.data : c)));
        showToast(`"${json.data.name}" updated successfully`);
      } else {
        setCategories((list) => [json.data, ...list]);
        showToast(`"${json.data.name}" added successfully`);
        setSearch("");
        setStatusFilter("all");
        setPage(1);
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err.message || "Could not save category", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-categories/${id}/status`, {
        method: "PATCH",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setCategories((list) => list.map((c) => (c._id === id ? json.data : c)));
        showToast(`"${json.data.name}" marked ${json.data.status}`);
      }
    } catch {
      /* ignore */
    }
  };

  const toggleFeatured = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-categories/${id}/featured`, {
        method: "PATCH",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.data) {
        setCategories((list) => list.map((c) => (c._id === id ? json.data : c)));
      }
    } catch {
      /* ignore */
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-categories/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete category");
      setCategories((list) => list.filter((c) => c._id !== deleteTarget._id));
      showToast(`"${deleteTarget.name}" deleted`, "danger");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Could not delete category", "danger");
    }
  };

  /* ---- pagination numbers ---- */
  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const nums = new Set([1, totalPages, safePage, safePage - 1, safePage + 1]);
    const arr = [...nums].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
    const out = [];
    arr.forEach((n, i) => {
      if (i > 0 && n - arr[i - 1] > 1) out.push("…" + n);
      out.push(n);
    });
    return out;
  }, [totalPages, safePage]);

  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filtered.length);

  const statCards = [
    { key: "total", label: "Total Categories", value: stats.total, icon: <Cloche size={30} />, tone: "orange" },
    { key: "active", label: "Active Categories", value: stats.active, icon: <CheckIcon size={26} strokeWidth={3} />, tone: "green" },
    { key: "inactive", label: "Inactive Categories", value: stats.inactive, icon: <PauseIcon size={26} />, tone: "red" },
    { key: "featured", label: "Featured Categories", value: stats.featured, icon: <StarIcon size={26} />, tone: "purple" },
  ];

  /* --------------------------------- Render -------------------------------- */
  return (
    <div className="CatagoryManagement">
      {/* Header */}
      <header className="CatagoryManagement-header">
        <div className="CatagoryManagement-title-wrap">
          <span className="CatagoryManagement-logo">
            <GridIcon size={22} />
          </span>
          <div>
            <h1 className="CatagoryManagement-title">Category Management</h1>
            <p className="CatagoryManagement-subtitle">Manage food categories to organize your menu</p>
          </div>
        </div>
        <button type="button" className="CatagoryManagement-add-btn" onClick={openAdd}>
          <PlusIcon size={18} />
          <span>Add New Category</span>
        </button>
      </header>

      {/* Stats */}
      <section className="CatagoryManagement-stats" aria-label="Category statistics">
        {statCards.map((s) => (
          <article key={s.key} className={`CatagoryManagement-stat tone-${s.tone}`}>
            <div className="CatagoryManagement-stat-icon">{s.icon}</div>
            <div className="CatagoryManagement-stat-text">
              <strong className="CatagoryManagement-stat-value">{s.value}</strong>
              <span className="CatagoryManagement-stat-label">{s.label}</span>
            </div>
          </article>
        ))}
      </section>

      {/* Table card */}
      <section className="CatagoryManagement-card">
        <div className="CatagoryManagement-toolbar">
          <h2 className="CatagoryManagement-card-title">All Categories</h2>
          <div className="CatagoryManagement-filters">
            <label className="CatagoryManagement-search">
              <SearchIcon size={17} />
              <input
                type="text"
                value={search}
                placeholder="Search categories..."
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="Search categories"
              />
              {search && (
                <button
                  type="button"
                  className="CatagoryManagement-search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </label>
            <CatagoryManagementSelect
              value={statusFilter}
              options={STATUS_FILTERS}
              label="Filter by status"
              align="right"
              className="CatagoryManagement-filter-select"
              onChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="CatagoryManagement-table-wrap">
          <table className="CatagoryManagement-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                <th className="col-image">Image</th>
                <th className="col-name">Category Name</th>
                <th className="col-desc">Description</th>
                <th className="col-status">Status</th>
                <th className="col-featured">Featured</th>
                <th className="col-products">Products</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((c, i) => (
                <tr key={c._id} className="CatagoryManagement-row">
                  <td className="col-index" data-label="#">
                    {startIndex + i + 1}
                  </td>
                  <td className="col-image" data-label="Image">
                    <CatagoryManagementThumb src={c.image} name={c.name} />
                  </td>
                  <td className="col-name" data-label="Category">
                    <span className="CatagoryManagement-name">{c.name}</span>
                  </td>
                  <td className="col-desc" data-label="Description">
                    <span className="CatagoryManagement-desc">{c.description}</span>
                  </td>
                  <td className="col-status" data-label="Status">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.status === "Active"}
                      aria-label={`Toggle status for ${c.name}`}
                      className={`CatagoryManagement-switch ${c.status === "Active" ? "is-on" : ""}`}
                      onClick={() => toggleStatus(c._id)}
                      title={`Status: ${c.status}`}
                    >
                      <span />
                    </button>
                  </td>
                  <td className="col-featured" data-label="Featured">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.featured}
                      aria-label={`Toggle featured for ${c.name}`}
                      className={`CatagoryManagement-switch ${c.featured ? "is-on" : ""}`}
                      onClick={() => toggleFeatured(c._id)}
                    >
                      <span />
                    </button>
                  </td>
                  <td className="col-products" data-label="Products">
                    <span className="CatagoryManagement-count">{c.products}</span>
                  </td>
                  <td className="col-actions" data-label="Actions">
                    <div className="CatagoryManagement-actions">
                      <button
                        type="button"
                        className="CatagoryManagement-action is-edit"
                        onClick={() => openEdit(c)}
                        aria-label={`Edit ${c.name}`}
                        title="Edit"
                      >
                        <EditIcon size={15} />
                      </button>
                      <button
                        type="button"
                        className="CatagoryManagement-action is-delete"
                        onClick={() => setDeleteTarget(c)}
                        aria-label={`Delete ${c.name}`}
                        title="Delete"
                      >
                        <TrashIcon size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pageItems.length === 0 && (
            <div className="CatagoryManagement-empty">
              <span className="CatagoryManagement-empty-icon">
                <SearchIcon size={26} />
              </span>
              <h3>No categories found</h3>
              <p>Try a different search term or status filter, or add a new category.</p>
              <button type="button" className="CatagoryManagement-add-btn is-small" onClick={openAdd}>
                <PlusIcon size={16} />
                <span>Add New Category</span>
              </button>
            </div>
          )}
        </div>

        <footer className="CatagoryManagement-footer">
          <p className="CatagoryManagement-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} categories
          </p>
          <nav className="CatagoryManagement-pagination" aria-label="Pagination">
            <button
              type="button"
              className="CatagoryManagement-page is-nav"
              disabled={safePage === 1}
              onClick={() => setPage(safePage - 1)}
              aria-label="Previous page"
            >
              «
            </button>
            {pageNumbers.map((n) =>
              typeof n === "string" ? (
                <span key={n} className="CatagoryManagement-page-gap">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`CatagoryManagement-page ${n === safePage ? "is-current" : ""}`}
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? "page" : undefined}
                >
                  {n}
                </button>
              )
            )}
            <button
              type="button"
              className="CatagoryManagement-page is-nav"
              disabled={safePage === totalPages}
              onClick={() => setPage(safePage + 1)}
              aria-label="Next page"
            >
              »
            </button>
          </nav>
        </footer>
      </section>

      {/* Delete confirm modal */}
      {deleteTarget && (
        <div className="CatagoryManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="CatagoryManagement-modal is-confirm" role="alertdialog" aria-modal="true" aria-labelledby="CatagoryManagement-del-title">
            <span className="CatagoryManagement-confirm-icon">
              <AlertIcon size={28} />
            </span>
            <h3 id="CatagoryManagement-del-title" className="CatagoryManagement-modal-title">
              Delete "{deleteTarget.name}"?
            </h3>
            <p className="CatagoryManagement-modal-sub">
              This category and its {deleteTarget.products} products will be removed from your menu. This can't be undone.
            </p>
            <div className="CatagoryManagement-modal-foot is-center">
              <button type="button" className="CatagoryManagement-btn is-ghost" onClick={() => setDeleteTarget(null)}>
                Keep category
              </button>
              <button type="button" className="CatagoryManagement-btn is-danger" onClick={confirmDelete}>
                Delete category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`CatagoryManagement-toast is-${toast.type}`} role="status" aria-live="polite">
          <span className="CatagoryManagement-toast-icon">
            {toast.type === "danger" ? <TrashIcon size={15} /> : <CheckIcon size={15} strokeWidth={3} />}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default CatagoryManagement;