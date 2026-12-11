import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./CombopackManagement.css";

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
const BoxIcon = (p) => (
  <Icon {...p}>
    <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
    <path d="m3 8 9 5 9-5M12 13v8" />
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
const OFFER_FILTER = [
  { value: "all", label: "All Offers" },
  { value: "low", label: "Up to 25% OFF" },
  { value: "mid", label: "26% – 30% OFF" },
  { value: "high", label: "Above 30% OFF" },
];
const EMPTY_FILTERS = { search: "", status: "all", offer: "all" };

const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const discountOf = (original, offer) => {
  const o = Number(original);
  const f = Number(offer);
  return o > 0 && f > 0 && f < o ? Math.round(((o - f) / o) * 100) : 0;
};

/* ------------------------------ Custom Select ----------------------------- */
const CombopackManagementSelect = ({ value, options, onChange, label, className = "", align = "left" }) => {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const ref = useRef(null);
  const current = options.find((o) => o.value === value) || options[0];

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
    <div className={`CombopackManagement-select ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className={`CombopackManagement-select-trigger ${open ? "is-open" : ""}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
      >
        <span className="CombopackManagement-select-value">{current.label}</span>
        <ChevronIcon size={16} className="CombopackManagement-select-chevron" />
      </button>
      {open && (
        <ul className={`CombopackManagement-select-menu align-${align}`} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`CombopackManagement-select-option ${o.value === value ? "is-selected" : ""} ${i === highlight ? "is-highlight" : ""}`}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
            >
              <span className="CombopackManagement-select-value">{o.label}</span>
              {o.value === value && <CheckIcon size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* --------------------------- Combo Thumbnail ------------------------------ */
const CombopackManagementThumb = ({ images = [], name, large = false }) => {
  const list = images.map(resolveImageUrl).filter(Boolean);
  const [failed, setFailed] = useState({});
  const key = list.join("|");
  useEffect(() => setFailed({}), [key]);

  const valid = list.filter((_, i) => !failed[i]);

  return (
    <div className={`CombopackManagement-thumb ${valid.length > 1 ? "is-split" : ""} ${large ? "is-large" : ""}`}>
      {valid.length >= 1 ? (
        valid.slice(0, 2).map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={i === 0 ? name : ""}
            loading="lazy"
            onError={() => setFailed((f) => ({ ...f, [i]: true }))}
          />
        ))
      ) : (
        <span className="CombopackManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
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
const CombopackManagementSpark = ({ tone }) => (
  <svg className="CombopackManagement-spark" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`CombopackManagement-grad-${tone}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`${SPARKS[tone]} L100 50 L0 50 Z`} fill={`url(#CombopackManagement-grad-${tone})`} />
    <path d={SPARKS[tone]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </svg>
);

/* ------------------------------ Main component ---------------------------- */
const CombopackManagement = () => {
  const navigate = useNavigate();
  const [combos, setCombos] = useState([]);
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

  const fetchCombos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/combopacks`, {
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(json.data)) {
        setCombos(json.data);
      }
    } catch {
      showToast("Failed to load combo packs", "danger");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCombos();
  }, [fetchCombos]);

  /* ---- derived ---- */
  const stats = useMemo(
    () => ({
      total: combos.length,
      active: combos.filter((c) => c.status === "Active").length,
      inactive: combos.filter((c) => c.status === "Inactive").length,
      featured: combos.filter((c) => c.featured).length,
    }),
    [combos]
  );

  const filtered = useMemo(() => {
    const q = applied.search.trim().toLowerCase();
    return combos.filter((c) => {
      if (q && !(c.name || "").toLowerCase().includes(q)) return false;
      if (applied.status !== "all" && c.status !== applied.status) return false;
      const d = discountOf(c.original, c.offer);
      if (applied.offer === "low" && d > 25) return false;
      if (applied.offer === "mid" && (d < 26 || d > 30)) return false;
      if (applied.offer === "high" && d <= 30) return false;
      return true;
    });
  }, [combos, applied]);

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
  const openAdd = () => navigate("/combopack-add");
  const openEdit = (c) => navigate("/combopack-add", { state: { combo: c } });

  const toggleStatus = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/combopacks/${id}/status`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update status");
      setCombos((list) => list.map((c) => (c._id === id ? json.data : c)));
      showToast(`"${json.data.name}" is now ${json.data.status}`);
    } catch (err) {
      showToast(err.message || "Could not update status", "danger");
    }
  };

  const toggleFeatured = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/combopacks/${id}/featured`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update featured status");
      setCombos((list) => list.map((c) => (c._id === id ? json.data : c)));
    } catch (err) {
      showToast(err.message || "Could not update featured status", "danger");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/combopacks/${deleteTarget._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not delete combo pack");
      setCombos((list) => list.filter((c) => c._id !== deleteTarget._id));
      showToast(`"${deleteTarget.name}" deleted`, "danger");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Could not delete combo pack", "danger");
    }
  };

  const statCards = [
    { key: "total", label: "Total Combo Packs", value: stats.total, icon: <BoxIcon size={28} />, tone: "orange" },
    { key: "active", label: "Active Combos", value: stats.active, icon: <CheckIcon size={26} strokeWidth={3} />, tone: "green" },
    { key: "inactive", label: "Inactive Combos", value: stats.inactive, icon: <PauseIcon size={26} />, tone: "red" },
    { key: "featured", label: "Featured Combos", value: stats.featured, icon: <StarIcon size={26} />, tone: "purple" },
  ];

  /* --------------------------------- Render -------------------------------- */
  return (
    <div className="CombopackManagement">
      {/* Header */}
      <header className="CombopackManagement-header">
        <div className="CombopackManagement-title-wrap">
          <span className="CombopackManagement-logo">
            <BoxIcon size={26} />
          </span>
          <div>
            <h1 className="CombopackManagement-title">Combo Pack Management</h1>
            <p className="CombopackManagement-subtitle">Create combo deals, manage bundle offers and track savings.</p>
          </div>
        </div>
        <button type="button" className="CombopackManagement-add-btn" onClick={openAdd}>
          <PlusIcon size={18} />
          <span>Add New Combo Pack</span>
        </button>
      </header>

      {/* Stats */}
      <section className="CombopackManagement-stats" aria-label="Combo pack statistics">
        {statCards.map((s) => (
          <article key={s.key} className={`CombopackManagement-stat tone-${s.tone}`}>
            <CombopackManagementSpark tone={s.tone} />
            <div className="CombopackManagement-stat-icon">{s.icon}</div>
            <div className="CombopackManagement-stat-text">
              <strong className="CombopackManagement-stat-value">{s.value}</strong>
              <span className="CombopackManagement-stat-label">{s.label}</span>
            </div>
          </article>
        ))}
      </section>

      {/* Filters */}
      <section className="CombopackManagement-filterbar" aria-label="Filters">
        <label className="CombopackManagement-search">
          <SearchIcon size={18} />
          <input
            type="text"
            value={draft.search}
            placeholder="Search combo pack by name..."
            onChange={(e) => setDraft((d) => ({ ...d, search: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            aria-label="Search combo pack by name"
          />
          {draft.search && (
            <button
              type="button"
              className="CombopackManagement-search-clear"
              onClick={() => setDraft((d) => ({ ...d, search: "" }))}
              aria-label="Clear search"
            >
              <CloseIcon size={14} />
            </button>
          )}
        </label>

        <div className="CombopackManagement-filter-group">
          <CombopackManagementSelect
            value={draft.status}
            options={STATUS_FILTER}
            label="Filter by status"
            onChange={(v) => setDraft((d) => ({ ...d, status: v }))}
          />
          <CombopackManagementSelect
            value={draft.offer}
            options={OFFER_FILTER}
            label="Filter by offer discount"
            align="right"
            onChange={(v) => setDraft((d) => ({ ...d, offer: v }))}
          />
          <button type="button" className="CombopackManagement-filter-btn" onClick={applyFilters}>
            <FilterIcon size={16} />
            Filter
          </button>
        </div>
      </section>

      {filtersActive && (
        <div className="CombopackManagement-active-filters">
          <span>
            {filtered.length} result{filtered.length === 1 ? "" : "s"} found
          </span>
          <button type="button" onClick={resetFilters}>
            <CloseIcon size={13} /> Clear filters
          </button>
        </div>
      )}

      {/* Table card */}
      <section className="CombopackManagement-card">
        <div className="CombopackManagement-table-wrap">
          <table className="CombopackManagement-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                <th className="col-image">Image</th>
                <th className="col-name">Combo Pack Name</th>
                <th className="col-desc">What's Included</th>
                <th className="col-original">Original Price</th>
                <th className="col-offer">Offer Price</th>
                <th className="col-discount">Discount</th>
                <th className="col-status">Status</th>
                <th className="col-featured">Featured</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                pageItems.map((c, i) => (
                  <tr key={c._id} className="CombopackManagement-row">
                    <td className="col-index">{startIndex + i + 1}</td>
                    <td className="col-image">
                      <CombopackManagementThumb images={c.images} name={c.name} />
                    </td>
                    <td className="col-name">
                      <span className="CombopackManagement-name">{c.name}</span>
                    </td>
                    <td className="col-desc">
                      <span className="CombopackManagement-desc">{c.description}</span>
                    </td>
                    <td className="col-original" data-label="Original">
                      <span className="CombopackManagement-price">{inr(c.original)}</span>
                    </td>
                    <td className="col-offer" data-label="Offer">
                      <span className="CombopackManagement-price">{inr(c.offer)}</span>
                    </td>
                    <td className="col-discount" data-label="Discount">
                      <span className="CombopackManagement-off">{discountOf(c.original, c.offer)}% OFF</span>
                    </td>
                    <td className="col-status" data-label="Status">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={c.status === "Active"}
                        aria-label={`Toggle status for ${c.name}`}
                        className={`CombopackManagement-switch ${c.status === "Active" ? "is-on" : ""}`}
                        onClick={() => toggleStatus(c._id)}
                        title={c.status}
                      >
                        <span />
                      </button>
                    </td>
                    <td className="col-featured" data-label="Featured">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(c.featured)}
                        aria-label={`Toggle featured for ${c.name}`}
                        className={`CombopackManagement-switch ${c.featured ? "is-on" : ""}`}
                        onClick={() => toggleFeatured(c._id)}
                      >
                        <span />
                      </button>
                    </td>
                    <td className="col-actions">
                      <div className="CombopackManagement-actions">
                        <button
                          type="button"
                          className="CombopackManagement-action is-edit"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          title="Edit"
                        >
                          <EditIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="CombopackManagement-action is-delete"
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

          {loading && (
            <div className="CombopackManagement-empty">
              <h3>Loading combo packs...</h3>
            </div>
          )}

          {!loading && pageItems.length === 0 && (
            <div className="CombopackManagement-empty">
              <span className="CombopackManagement-empty-icon">
                <SearchIcon size={26} />
              </span>
              <h3>No combo packs found</h3>
              <p>Try a different name or loosen the filters, or create a new combo pack.</p>
              <div className="CombopackManagement-empty-actions">
                {filtersActive && (
                  <button type="button" className="CombopackManagement-btn is-ghost" onClick={resetFilters}>
                    Clear filters
                  </button>
                )}
                <button type="button" className="CombopackManagement-btn is-primary" onClick={openAdd}>
                  <PlusIcon size={16} />
                  Add New Combo Pack
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="CombopackManagement-footer">
          <p className="CombopackManagement-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} combo packs
          </p>
          <nav className="CombopackManagement-pagination" aria-label="Pagination">
            <button
              type="button"
              className="CombopackManagement-page is-nav"
              disabled={safePage === 1}
              onClick={() => setPage(safePage - 1)}
              aria-label="Previous page"
            >
              «
            </button>
            {pageNumbers.map((n) =>
              typeof n === "string" ? (
                <span key={n} className="CombopackManagement-page-gap">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`CombopackManagement-page ${n === safePage ? "is-current" : ""}`}
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? "page" : undefined}
                >
                  {n}
                </button>
              )
            )}
            <button
              type="button"
              className="CombopackManagement-page is-nav"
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
        <div className="CombopackManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="CombopackManagement-modal is-confirm" role="alertdialog" aria-modal="true" aria-labelledby="CombopackManagement-del-title">
            <span className="CombopackManagement-confirm-icon">
              <AlertIcon size={28} />
            </span>
            <h3 id="CombopackManagement-del-title" className="CombopackManagement-modal-title">
              Delete "{deleteTarget.name}"?
            </h3>
            <p className="CombopackManagement-modal-sub">This combo pack will be removed from your offers. This can't be undone.</p>
            <div className="CombopackManagement-modal-foot is-center">
              <button type="button" className="CombopackManagement-btn is-ghost" onClick={() => setDeleteTarget(null)}>
                Keep combo pack
              </button>
              <button type="button" className="CombopackManagement-btn is-danger" onClick={confirmDelete}>
                Delete combo pack
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`CombopackManagement-toast is-${toast.type}`} role="status" aria-live="polite">
          <span className="CombopackManagement-toast-icon">
            {toast.type === "danger" ? <TrashIcon size={15} /> : <CheckIcon size={15} strokeWidth={3} />}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default CombopackManagement;
