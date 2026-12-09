import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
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

/* ------------------------------ Initial data ------------------------------ */
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=160&h=160&q=70`;

const INITIAL_CATEGORIES = [
  { id: 1, name: "Pizza", description: "Delicious pizzas with fresh ingredients", image: img("photo-1513104890138-7c749659a591"), status: "Active", featured: true, products: 12 },
  { id: 2, name: "Burger", description: "Juicy burgers for everyone", image: img("photo-1568901346375-23c9450c58cd"), status: "Active", featured: true, products: 10 },
  { id: 3, name: "Beverages", description: "Refreshing drinks & shakes", image: img("photo-1544145945-f90425340c7e"), status: "Active", featured: false, products: 8 },
  { id: 4, name: "Snacks", description: "Tasty snacks & starters", image: img("photo-1573080496219-bb080dd4f877"), status: "Active", featured: true, products: 15 },
  { id: 5, name: "Desserts", description: "Sweet treats and cakes", image: img("photo-1578985545062-69928b1d9587"), status: "Inactive", featured: false, products: 6 },
  { id: 6, name: "Ice Cream", description: "Cool and creamy ice creams", image: img("photo-1563805042-7684c019e1cb"), status: "Active", featured: true, products: 9 },
  { id: 7, name: "Pasta", description: "Italian pasta tossed in rich sauces", image: img("photo-1621996346565-e3dbc646d9a9"), status: "Active", featured: true, products: 7 },
  { id: 8, name: "Sandwiches", description: "Fresh, toasted and grilled sandwiches", image: img("photo-1528735602780-2552fd46c7af"), status: "Active", featured: true, products: 11 },
  { id: 9, name: "Salads", description: "Healthy bowls with crisp greens", image: img("photo-1512621776951-a57141f2eefd"), status: "Active", featured: false, products: 5 },
  { id: 10, name: "Coffee", description: "Hot and cold brews from fresh beans", image: img("photo-1509042239860-f550ce710b93"), status: "Active", featured: true, products: 9 },
  { id: 11, name: "Breakfast", description: "Start your morning the right way", image: img("photo-1525351484163-7529414344d8"), status: "Inactive", featured: false, products: 4 },
  { id: 12, name: "Combos", description: "Value meals made for sharing", image: img("photo-1551782450-a2132b4ba21d"), status: "Active", featured: true, products: 6 },
];

const PAGE_SIZE = 6;
const STATUS_FILTERS = [
  { value: "all", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
const STATUS_FORM = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
const EMPTY_FORM = { name: "", description: "", image: "", status: "Active", featured: false };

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
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`CatagoryManagement-thumb ${large ? "is-large" : ""}`}>
      {src && !failed ? (
        <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="CatagoryManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
};

/* ------------------------------ Main component ---------------------------- */
const CatagoryManagement = () => {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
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
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      status: cat.status,
      featured: cat.featured,
    });
    setErrors({});
    setModalOpen(true);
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
    const reader = new FileReader();
    reader.onload = () => updateField("image", reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const validate = () => {
    const er = {};
    const name = form.name.trim();
    if (!name) er.name = "Category name is required.";
    else if (name.length < 2) er.name = "Name must be at least 2 characters.";
    else if (
      categories.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editingId)
    )
      er.name = "A category with this name already exists.";
    if (!form.description.trim()) er.description = "Please add a short description.";
    else if (form.description.trim().length > 120) er.description = "Keep it under 120 characters.";
    return er;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      status: form.status,
      featured: form.featured,
    };

    if (editingId) {
      setCategories((list) => list.map((c) => (c.id === editingId ? { ...c, ...payload } : c)));
      showToast(`"${payload.name}" updated successfully`);
    } else {
      const nextId = categories.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      setCategories((list) => [...list, { id: nextId, products: 0, ...payload }]);
      showToast(`"${payload.name}" added successfully`);
      setSearch("");
      setStatusFilter("all");
      setPage(Math.ceil((categories.length + 1) / PAGE_SIZE));
    }
    setModalOpen(false);
  };

  const toggleFeatured = (id) => {
    setCategories((list) => list.map((c) => (c.id === id ? { ...c, featured: !c.featured } : c)));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCategories((list) => list.filter((c) => c.id !== deleteTarget.id));
    showToast(`"${deleteTarget.name}" deleted`, "danger");
    setDeleteTarget(null);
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
                <tr key={c.id} className="CatagoryManagement-row">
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
                    <span
                      className={`CatagoryManagement-badge ${
                        c.status === "Active" ? "is-active" : "is-inactive"
                      }`}
                    >
                      <i />
                      {c.status}
                    </span>
                  </td>
                  <td className="col-featured" data-label="Featured">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.featured}
                      aria-label={`Toggle featured for ${c.name}`}
                      className={`CatagoryManagement-switch ${c.featured ? "is-on" : ""}`}
                      onClick={() => toggleFeatured(c.id)}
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

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="CatagoryManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
          <form
            className="CatagoryManagement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="CatagoryManagement-modal-title"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="CatagoryManagement-modal-head">
              <div>
                <h3 id="CatagoryManagement-modal-title" className="CatagoryManagement-modal-title">
                  {editingId ? "Edit Category" : "Add New Category"}
                </h3>
                <p className="CatagoryManagement-modal-sub">
                  {editingId ? "Update the details of this category." : "Create a new category for your menu."}
                </p>
              </div>
              <button type="button" className="CatagoryManagement-modal-close" onClick={closeModal} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="CatagoryManagement-modal-body">
              <div className="CatagoryManagement-field">
                <label htmlFor="CatagoryManagement-name">
                  Category name <em>*</em>
                </label>
                <input
                  id="CatagoryManagement-name"
                  ref={nameRef}
                  type="text"
                  value={form.name}
                  maxLength={40}
                  placeholder="e.g. Pizza"
                  className={errors.name ? "has-error" : ""}
                  onChange={(e) => updateField("name", e.target.value)}
                />
                {errors.name && <small className="CatagoryManagement-error">{errors.name}</small>}
              </div>

              <div className="CatagoryManagement-field">
                <label htmlFor="CatagoryManagement-description">
                  Description <em>*</em>
                </label>
                <textarea
                  id="CatagoryManagement-description"
                  rows={3}
                  value={form.description}
                  maxLength={120}
                  placeholder="Describe what customers will find here"
                  className={errors.description ? "has-error" : ""}
                  onChange={(e) => updateField("description", e.target.value)}
                />
                <div className="CatagoryManagement-field-foot">
                  {errors.description ? (
                    <small className="CatagoryManagement-error">{errors.description}</small>
                  ) : (
                    <span />
                  )}
                  <small className="CatagoryManagement-counter">{form.description.length}/120</small>
                </div>
              </div>

              <div className="CatagoryManagement-field">
                <label>Category image</label>
                <div className="CatagoryManagement-image-row">
                  <div className="CatagoryManagement-preview">
                    {form.image ? (
                      <CatagoryManagementThumb src={form.image} name={form.name || "?"} large />
                    ) : (
                      <span className="CatagoryManagement-preview-empty">
                        <ImageIcon size={26} />
                      </span>
                    )}
                  </div>
                  <div className="CatagoryManagement-image-controls">
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
                    <button type="button" className="CatagoryManagement-btn is-ghost" onClick={() => fileRef.current.click()}>
                      <UploadIcon size={16} />
                      Upload image
                    </button>
                    <input
                      type="url"
                      value={form.image.startsWith("data:") ? "" : form.image}
                      placeholder="or paste an image URL"
                      onChange={(e) => updateField("image", e.target.value)}
                      aria-label="Image URL"
                    />
                  </div>
                </div>
                {errors.image && <small className="CatagoryManagement-error">{errors.image}</small>}
              </div>

              <div className="CatagoryManagement-grid-2">
                <div className="CatagoryManagement-field">
                  <label>Status</label>
                  <CatagoryManagementSelect
                    value={form.status}
                    options={STATUS_FORM}
                    label="Status"
                    onChange={(v) => updateField("status", v)}
                  />
                </div>
                <div className="CatagoryManagement-field">
                  <label>Featured</label>
                  <div className="CatagoryManagement-featured-box">
                    <span>{form.featured ? "Shown as featured" : "Not featured"}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.featured}
                      aria-label="Featured"
                      className={`CatagoryManagement-switch ${form.featured ? "is-on" : ""}`}
                      onClick={() => updateField("featured", !form.featured)}
                    >
                      <span />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="CatagoryManagement-modal-foot">
              <button type="button" className="CatagoryManagement-btn is-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="CatagoryManagement-btn is-primary">
                {editingId ? "Save changes" : "Add category"}
              </button>
            </div>
          </form>
        </div>
      )}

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