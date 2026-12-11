import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./FoodManagement.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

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
const AlertIcon = (p) => (
  <Icon {...p}>
    <path d="M12 9v4M12 17h.01" />
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </Icon>
);
const FilterIcon = (p) => (
  <Icon {...p}>
    <path d="M3 4h18l-7 8.5V19l-4 2v-8.5Z" />
  </Icon>
);
const UtensilsIcon = (p) => (
  <Icon {...p}>
    <path d="M6 3v7a2 2 0 0 0 2 2v9" />
    <path d="M4 3v5M8 3v5" />
    <path d="M17 3c-2 1.5-3 4-3 7h3v11" />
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

const PAGE_SIZE = 6;
const STATUS_FILTER = [
  { value: "all", label: "All Status" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
const FEATURED_FILTER = [
  { value: "all", label: "All Featured" },
  { value: "yes", label: "Featured" },
  { value: "no", label: "Not Featured" },
];
const EMPTY_FILTERS = { search: "", category: "all", restaurant: "all", status: "all", featured: "all" };

const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

/* ------------------------------ Custom Select ----------------------------- */
const FoodManagementSelect = ({ value, options, onChange, label, className = "", align = "left" }) => {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const ref = useRef(null);
  const current = options.find((o) => o.value === value) || options[0] || { label: "" };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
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
      if (open) e.stopPropagation();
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
    <div className={`FoodManagement-select ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className={`FoodManagement-select-trigger ${open ? "is-open" : ""}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
      >
        <span className="FoodManagement-select-value">{current.label}</span>
        <ChevronIcon size={16} className="FoodManagement-select-chevron" />
      </button>
      {open && (
        <ul className={`FoodManagement-select-menu align-${align}`} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`FoodManagement-select-option ${o.value === value ? "is-selected" : ""} ${i === highlight ? "is-highlight" : ""}`}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
            >
              <span className="FoodManagement-select-value">{o.label}</span>
              {o.value === value && <CheckIcon size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ------------------------------- Thumbnail -------------------------------- */
const FoodManagementThumb = ({ src, name, large = false }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);
  useEffect(() => setFailed(false), [resolved]);
  return (
    <div className={`FoodManagement-thumb ${large ? "is-large" : ""}`}>
      {resolved && !failed ? (
        <img src={resolved} alt={name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="FoodManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
};

/* ------------------------------ Sparkline --------------------------------- */
const SPARKS = {
  orange: "M0 44 L18 36 L30 40 L48 24 L62 30 L80 12 L100 6",
  green: "M0 46 L16 38 L30 42 L46 28 L62 32 L80 14 L100 8",
  red: "M0 44 L18 40 L32 34 L46 38 L62 22 L80 18 L100 8",
  purple: "M0 46 L16 40 L30 42 L46 30 L60 34 L78 16 L100 6",
};
const FoodManagementSpark = ({ tone }) => (
  <svg className="FoodManagement-spark" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`FoodManagement-grad-${tone}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`${SPARKS[tone]} L100 50 L0 50 Z`} fill={`url(#FoodManagement-grad-${tone})`} />
    <path d={SPARKS[tone]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </svg>
);

/* ------------------------------ Main component ---------------------------- */
const FoodManagement = () => {
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [isRestaurantUser, setIsRestaurantUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      let restaurantParam = "";
      try {
        const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed?.restaurant) {
          setIsRestaurantUser(true);
          restaurantParam = `?restaurant=${encodeURIComponent(parsed.restaurant)}`;
        } else {
          setIsRestaurantUser(false);
        }
      } catch {
        /* ignore */
      }
      const [foodRes, catRes, restRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/foods${restaurantParam}`, { credentials: "include" }),
        fetch(`${import.meta.env.VITE_API_URL}/food-categories`, { credentials: "include" }),
        fetch(`${import.meta.env.VITE_API_URL}/restaurants`, { credentials: "include" }),
      ]);
      const foodJson = await foodRes.json().catch(() => ({}));
      const catJson = await catRes.json().catch(() => ({}));
      const restJson = await restRes.json().catch(() => ({}));

      if (foodRes.ok && Array.isArray(foodJson.data)) {
        setFoods(foodJson.data);
      }
      if (catRes.ok && Array.isArray(catJson.data)) {
        setCategories(catJson.data.filter((c) => c.status === "Active"));
      }
      if (restRes.ok && Array.isArray(restJson.data)) {
        setRestaurants(restJson.data.filter((r) => r.status === "Approved"));
      }
    } catch {
      showToast("Failed to load foods", "danger");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categoryFilterOptions = useMemo(
    () => [
      { value: "all", label: "All Categories" },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [categories]
  );

  const restaurantFilterOptions = useMemo(
    () => [
      { value: "all", label: "All Restaurants" },
      ...restaurants.map((r) => ({ value: r._id, label: r.restaurantName })),
    ],
    [restaurants]
  );

  /* ---- derived ---- */
  const stats = useMemo(
    () => ({
      total: foods.length,
      active: foods.filter((f) => f.status === "Active").length,
      inactive: foods.filter((f) => f.status === "Inactive").length,
      featured: foods.filter((f) => f.featured).length,
    }),
    [foods]
  );

  const filtered = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return foods.filter((f) => {
      if (q && !(f.name || "").toLowerCase().includes(q)) return false;
      if (applied.category !== "all" && f.category !== applied.category) return false;
      if (applied.restaurant !== "all") {
        const restId = typeof f.restaurant === "object" ? f.restaurant?._id : f.restaurant;
        if (restId !== applied.restaurant) return false;
      }
      if (applied.status !== "all" && f.status !== applied.status) return false;
      if (applied.featured === "yes" && !f.featured) return false;
      if (applied.featured === "no" && f.featured) return false;
      return true;
    });
  }, [foods, applied]);

  const filtersActive = JSON.stringify(applied) !== JSON.stringify(EMPTY_FILTERS);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filtered.length);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 6) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (safePage <= 3) return [1, 2, 3, "gap-r", totalPages];
    if (safePage >= totalPages - 2) return [1, "gap-l", totalPages - 2, totalPages - 1, totalPages];
    return [1, "gap-l", safePage - 1, safePage, safePage + 1, "gap-r", totalPages];
  }, [totalPages, safePage]);

  useEffect(() => {
    if (!deleteTarget) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [deleteTarget]);

  /* ---- filter actions ---- */
  const applyFilters = () => {
    setApplied(draft);
    setPage(1);
  };
  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  /* ---- navigation & API actions ---- */
  const openAdd = () => navigate("/food-add");
  const openEdit = (f) => navigate("/food-add", { state: { food: f } });

  const toggleStatus = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/foods/${id}/status`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update status");
      setFoods((list) => list.map((f) => (f._id === id ? json.data : f)));
      showToast(`"${json.data.name}" is now ${json.data.status}`);
    } catch (err) {
      showToast(err.message || "Could not update status", "danger");
    }
  };

  const toggleFeatured = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/foods/${id}/featured`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update featured status");
      setFoods((list) => list.map((f) => (f._id === id ? json.data : f)));
    } catch (err) {
      showToast(err.message || "Could not update featured status", "danger");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/foods/${deleteTarget._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not delete food");
      setFoods((list) => list.filter((f) => f._id !== deleteTarget._id));
      showToast(`"${deleteTarget.name}" deleted`, "danger");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Could not delete food", "danger");
    }
  };

  const statCards = [
    { key: "total", label: "Total Foods", value: stats.total, icon: <Cloche size={30} />, tone: "orange" },
    { key: "active", label: "Active Foods", value: stats.active, icon: <CheckIcon size={26} strokeWidth={3} />, tone: "green" },
    { key: "inactive", label: "Inactive Foods", value: stats.inactive, icon: <PauseIcon size={26} />, tone: "red" },
    { key: "featured", label: "Featured Foods", value: stats.featured, icon: <StarIcon size={26} />, tone: "purple" },
  ];

  /* --------------------------------- Render -------------------------------- */
  return (
    <div className="FoodManagement">
      {/* Header */}
      <header className="FoodManagement-header">
        <div className="FoodManagement-title-wrap">
          <span className="FoodManagement-logo">
            <UtensilsIcon size={26} />
          </span>
          <div>
            <h1 className="FoodManagement-title">Food Management</h1>
            <p className="FoodManagement-subtitle">Manage your food items, add new dishes and update details.</p>
          </div>
        </div>
        <button type="button" className="FoodManagement-add-btn" onClick={openAdd}>
          <PlusIcon size={18} />
          <span>Add New Food</span>
        </button>
      </header>

      {/* Stats */}
      <section className="FoodManagement-stats" aria-label="Food statistics">
        {statCards.map((s) => (
          <article key={s.key} className={`FoodManagement-stat tone-${s.tone}`}>
            <FoodManagementSpark tone={s.tone} />
            <div className="FoodManagement-stat-icon">{s.icon}</div>
            <div className="FoodManagement-stat-text">
              <strong className="FoodManagement-stat-value">{s.value}</strong>
              <span className="FoodManagement-stat-label">{s.label}</span>
            </div>
          </article>
        ))}
      </section>

      {/* Filters */}
      <section className="FoodManagement-filterbar" aria-label="Filters">
        <label className="FoodManagement-search">
          <SearchIcon size={18} />
          <input
            type="text"
            value={draft.search}
            placeholder="Search food by name..."
            onChange={(e) => setDraft((d) => ({ ...d, search: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            aria-label="Search food by name"
          />
          {draft.search && (
            <button
              type="button"
              className="FoodManagement-search-clear"
              onClick={() => setDraft((d) => ({ ...d, search: "" }))}
              aria-label="Clear search"
            >
              <CloseIcon size={14} />
            </button>
          )}
        </label>

        <div className="FoodManagement-filter-group">
          {!isRestaurantUser && (
            <FoodManagementSelect
              value={draft.restaurant}
              options={restaurantFilterOptions}
              label="Filter by restaurant"
              onChange={(v) => setDraft((d) => ({ ...d, restaurant: v }))}
            />
          )}
          <FoodManagementSelect
            value={draft.category}
            options={categoryFilterOptions}
            label="Filter by category"
            onChange={(v) => setDraft((d) => ({ ...d, category: v }))}
          />
          <FoodManagementSelect
            value={draft.status}
            options={STATUS_FILTER}
            label="Filter by status"
            onChange={(v) => setDraft((d) => ({ ...d, status: v }))}
          />
          <FoodManagementSelect
            value={draft.featured}
            options={FEATURED_FILTER}
            label="Filter by featured"
            align="right"
            onChange={(v) => setDraft((d) => ({ ...d, featured: v }))}
          />
          <button type="button" className="FoodManagement-filter-btn" onClick={applyFilters}>
            <FilterIcon size={16} />
            Filter
          </button>
        </div>
      </section>

      {filtersActive && (
        <div className="FoodManagement-active-filters">
          <span>
            {filtered.length} result{filtered.length === 1 ? "" : "s"} found
          </span>
          <button type="button" onClick={resetFilters}>
            <CloseIcon size={13} /> Clear filters
          </button>
        </div>
      )}

      {/* Table card */}
      <section className="FoodManagement-card">
        <div className="FoodManagement-table-wrap">
          <table className="FoodManagement-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                <th className="col-image">Image</th>
                <th className="col-name">Food Name</th>
                <th className="col-category">Category</th>
                <th className="col-price">Price</th>
                <th className="col-price">Discount</th>
                <th className="col-status">Status</th>
                <th className="col-featured">Featured</th>
                <th className="col-stock">Stock</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                pageItems.map((f, i) => {
                  const thumb = (Array.isArray(f.images) && f.images[0]) || f.image;
                  return (
                    <tr key={f._id} className="FoodManagement-row">
                      <td className="col-index">{startIndex + i + 1}</td>
                      <td className="col-image">
                        <FoodManagementThumb src={thumb} name={f.name} />
                      </td>
                      <td className="col-name">
                        <div className="FoodManagement-name-wrap">
                          <span className="FoodManagement-name">{f.name}</span>
                          {f.restaurant?.restaurantName && (
                            <span className="FoodManagement-rest-tag">{f.restaurant.restaurantName}</span>
                          )}
                        </div>
                      </td>
                      <td className="col-category">
                        <span className="FoodManagement-category">
                          <span className="FoodManagement-category-label">{f.category}</span>
                        </span>
                      </td>
                      <td className="col-price" data-label="Price">
                        {f.discount > 0 ? (
                          <div className="FoodManagement-price-wrap">
                            <span className="FoodManagement-price">
                              {inr(Math.round(f.price * (1 - f.discount / 100)))}
                            </span>
                            <s className="FoodManagement-price-original">{inr(f.price)}</s>
                          </div>
                        ) : (
                          <span className="FoodManagement-price">{inr(f.price)}</span>
                        )}
                      </td>
                      <td className="col-price" data-label="Discount">
                        {f.discount > 0 ? (
                          <span className="FoodManagement-discount-pill">{f.discount}% OFF</span>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                      <td className="col-status" data-label="Status">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={f.status === "Active"}
                          aria-label={`Toggle status for ${f.name}`}
                          className={`FoodManagement-switch ${f.status === "Active" ? "is-on" : ""}`}
                          onClick={() => toggleStatus(f._id)}
                          title={f.status}
                        >
                          <span />
                        </button>
                      </td>
                      <td className="col-featured" data-label="Featured">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(f.featured)}
                          aria-label={`Toggle featured for ${f.name}`}
                          className={`FoodManagement-switch ${f.featured ? "is-on" : ""}`}
                          onClick={() => toggleFeatured(f._id)}
                        >
                          <span />
                        </button>
                      </td>
                      <td className="col-stock" data-label="Stock">
                        <span className={`FoodManagement-count ${(f.stock ?? 0) <= 20 ? "is-low" : ""}`}>
                          {f.stock ?? 0}
                        </span>
                      </td>
                      <td className="col-actions">
                        <div className="FoodManagement-actions">
                          <button
                            type="button"
                            className="FoodManagement-action is-edit"
                            onClick={() => openEdit(f)}
                            aria-label={`Edit ${f.name}`}
                            title="Edit"
                          >
                            <EditIcon size={15} />
                          </button>
                          <button
                            type="button"
                            className="FoodManagement-action is-delete"
                            onClick={() => setDeleteTarget(f)}
                            aria-label={`Delete ${f.name}`}
                            title="Delete"
                          >
                            <TrashIcon size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading && (
            <div className="FoodManagement-empty">
              <h3>Loading foods...</h3>
            </div>
          )}

          {!loading && pageItems.length === 0 && (
            <div className="FoodManagement-empty">
              <span className="FoodManagement-empty-icon">
                <SearchIcon size={26} />
              </span>
              <h3>No foods found</h3>
              <p>Try a different name or loosen the filters, or add a new dish.</p>
              <div className="FoodManagement-empty-actions">
                {filtersActive && (
                  <button type="button" className="FoodManagement-btn is-ghost" onClick={resetFilters}>
                    Clear filters
                  </button>
                )}
                <button type="button" className="FoodManagement-btn is-primary" onClick={openAdd}>
                  <PlusIcon size={16} />
                  Add New Food
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="FoodManagement-footer">
          <p className="FoodManagement-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} foods
          </p>
          <nav className="FoodManagement-pagination" aria-label="Pagination">
            <button
              type="button"
              className="FoodManagement-page is-nav"
              disabled={safePage === 1}
              onClick={() => setPage(safePage - 1)}
              aria-label="Previous page"
            >
              «
            </button>
            {pageNumbers.map((n) =>
              typeof n === "string" ? (
                <span key={n} className="FoodManagement-page-gap">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`FoodManagement-page ${n === safePage ? "is-current" : ""}`}
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? "page" : undefined}
                >
                  {n}
                </button>
              )
            )}
            <button
              type="button"
              className="FoodManagement-page is-nav"
              disabled={safePage === totalPages}
              onClick={() => setPage(safePage + 1)}
              aria-label="Next page"
            >
              »
            </button>
          </nav>
        </footer>
      </section>

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="FoodManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="FoodManagement-modal is-confirm" role="alertdialog" aria-modal="true" aria-labelledby="FoodManagement-del-title">
            <span className="FoodManagement-confirm-icon">
              <AlertIcon size={28} />
            </span>
            <h3 id="FoodManagement-del-title" className="FoodManagement-modal-title">
              Delete "{deleteTarget.name}"?
            </h3>
            <p className="FoodManagement-modal-sub">This dish will be removed from your menu. This can't be undone.</p>
            <div className="FoodManagement-modal-foot is-center">
              <button type="button" className="FoodManagement-btn is-ghost" onClick={() => setDeleteTarget(null)}>
                Keep food
              </button>
              <button type="button" className="FoodManagement-btn is-danger" onClick={confirmDelete}>
                Delete food
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`FoodManagement-toast is-${toast.type}`} role="status" aria-live="polite">
          <span className="FoodManagement-toast-icon">
            {toast.type === "danger" ? <TrashIcon size={15} /> : <CheckIcon size={15} strokeWidth={3} />}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default FoodManagement;
