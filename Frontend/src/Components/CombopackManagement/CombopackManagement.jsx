import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import "./CombopackManagement.css";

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
const FilterIcon = (p) => (
  <Icon {...p}>
    <path d="M3 4h18l-7 8.5V19l-4 2v-8.5Z" />
  </Icon>
);
const ImageIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-5-5L5 21" />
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

/* ---------------------------------- Data ---------------------------------- */
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=220&h=220&q=70`;
const IMG = {
  pizza: photo("photo-1513104890138-7c749659a591"),
  burger: photo("photo-1568901346375-23c9450c58cd"),
  fries: photo("photo-1573080496219-bb080dd4f877"),
  drink: photo("photo-1544145945-f90425340c7e"),
  coffee: photo("photo-1509042239860-f550ce710b93"),
  cake: photo("photo-1578985545062-69928b1d9587"),
  icecream: photo("photo-1563805042-7684c019e1cb"),
  pasta: photo("photo-1621996346565-e3dbc646d9a9"),
  sandwich: photo("photo-1528735602780-2552fd46c7af"),
  salad: photo("photo-1512621776951-a57141f2eefd"),
  breakfast: photo("photo-1525351484163-7529414344d8"),
  combo: photo("photo-1551782450-a2132b4ba21d"),
};

// [name, description, original, offer, images, status, featured]
const SEED = [
  ["Pizza Combo", "Pizza + Coke + Garlic Bread", 499, 349, ["pizza"], "Active", true],
  ["Burger Combo", "Burger + Fries + Coke", 299, 199, ["burger", "fries"], "Active", false],
  ["Snacks Combo", "Fries + Cold Coffee", 149, 99, ["fries", "coffee"], "Active", true],
  ["Desserts Combo", "Cake + Ice Cream", 249, 179, ["cake", "icecream"], "Inactive", false],
  ["Pasta Combo", "Pasta + Garlic Bread", 399, 299, ["pasta"], "Active", true],
  ["Cool Combo", "Burger + Drink", 199, 129, ["drink", "burger"], "Active", false],
  ["Family Feast Combo", "2 Pizzas + Fries + 4 Drinks", 799, 549, ["pizza", "drink"], "Active", false],
  ["Wrap & Roll Combo", "2 Veg Wraps + Cold Drink", 349, 249, ["sandwich", "drink"], "Active", true],
  ["Sandwich Combo", "Grilled Sandwich + Iced Tea", 279, 199, ["sandwich", "coffee"], "Active", false],
  ["Party Pack Combo", "3 Pizzas + Wings + 6 Drinks", 1299, 899, ["pizza", "fries"], "Inactive", false],
  ["Student Saver Combo", "Burger + Fries", 199, 149, ["burger", "fries"], "Active", false],
  ["Date Night Combo", "Pasta + Pizza + 2 Mocktails", 699, 499, ["pasta", "drink"], "Active", true],
  ["Breakfast Combo", "Sandwich + Coffee", 249, 169, ["breakfast", "coffee"], "Active", false],
  ["Mini Meal Combo", "Mini Burger + Fries", 179, 129, ["burger", "fries"], "Active", true],
  ["Veggie Delight Combo", "Veg Burger + Salad + Juice", 329, 239, ["salad", "burger"], "Active", false],
  ["Chicken Lover Combo", "Chicken Burger + Wings + Coke", 449, 319, ["burger", "drink"], "Inactive", false],
  ["Sweet Treat Combo", "Brownie + Milkshake", 229, 159, ["cake", "drink"], "Active", false],
  ["Fries & Shake Combo", "Loaded Fries + Shake", 259, 189, ["fries", "drink"], "Active", true],
  ["Double Burger Combo", "2 Burgers + Fries", 399, 279, ["burger", "fries"], "Active", false],
  ["Pizza Duo Combo", "2 Medium Pizzas", 899, 649, ["pizza"], "Active", false],
  ["Healthy Bowl Combo", "Salad Bowl + Fresh Juice", 299, 219, ["salad", "drink"], "Inactive", false],
  ["Movie Night Combo", "Nachos + Popcorn Chicken + Coke", 599, 429, ["fries", "drink"], "Active", false],
  ["Kids Meal Combo", "Mini Pizza + Fries + Juice", 219, 159, ["pizza", "fries"], "Active", true],
  ["Office Lunch Combo", "Sandwich + Salad + Cold Coffee", 379, 269, ["sandwich", "coffee"], "Active", false],
];

const buildCombos = () =>
  SEED.map(([name, description, original, offer, imgs, status, featured], i) => ({
    id: i + 1,
    name,
    description,
    original,
    offer,
    images: imgs.map((k) => IMG[k]),
    status,
    featured,
  }));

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
const STATUS_FORM = STATUS_FILTER.slice(1);
const EMPTY_FORM = { name: "", description: "", original: "", offer: "", images: [], status: "Active", featured: false };
const EMPTY_FILTERS = { search: "", status: "all", offer: "all" };

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const discountOf = (original, offer) => {
  const o = Number(original);
  const f = Number(offer);
  if (!(o > 0) || !(f >= 0) || f >= o) return 0;
  return Math.round(((o - f) / o) * 100);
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
        <span>{current.label}</span>
        <ChevronIcon size={16} className="CombopackManagement-select-chevron" />
      </button>
      {open && (
        <ul className={`CombopackManagement-select-menu align-${align}`} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`CombopackManagement-select-option ${o.value === value ? "is-selected" : ""} ${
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

/* ------------------------------- Thumbnail -------------------------------- */
const CombopackManagementImg = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return failed ? (
    <span className="CombopackManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
  ) : (
    <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
};

const CombopackManagementThumb = ({ images, name, large = false }) => {
  const list = (images || []).slice(0, 2);
  return (
    <div className={`CombopackManagement-thumb ${large ? "is-large" : ""} count-${list.length}`} aria-label={name}>
      {list.length === 0 ? (
        <span className="CombopackManagement-thumb-fallback">{(name || "?").charAt(0).toUpperCase()}</span>
      ) : (
        list.map((src, i) => <CombopackManagementImg key={i} src={src} name={name} />)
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
  const [combos, setCombos] = useState(buildCombos);
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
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
      if (q && !c.name.toLowerCase().includes(q)) return false;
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

  /* ---- helpers ---- */
  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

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

  /* ---- form actions ---- */
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };
  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      description: c.description,
      original: String(c.original),
      offer: String(c.offer),
      images: c.images,
      status: c.status,
      featured: c.featured,
    });
    setErrors({});
    setModalOpen(true);
  };
  const updateField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErrors((er) => ({ ...er, images: "Please choose an image file." }));
    if (file.size > 2 * 1024 * 1024) return setErrors((er) => ({ ...er, images: "Image must be smaller than 2 MB." }));
    const reader = new FileReader();
    reader.onload = () => updateField("images", [reader.result]);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const formDiscount = discountOf(form.original, form.offer);

  const validate = () => {
    const er = {};
    const name = form.name.trim();
    if (!name) er.name = "Combo pack name is required.";
    else if (name.length < 2) er.name = "Name must be at least 2 characters.";
    else if (combos.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== editingId))
      er.name = "A combo pack with this name already exists.";
    if (!form.description.trim()) er.description = "List what is included, e.g. Burger + Fries + Coke.";
    const o = Number(form.original);
    const f = Number(form.offer);
    if (form.original === "") er.original = "Enter the original price.";
    else if (!(o > 0)) er.original = "Price must be more than 0.";
    if (form.offer === "") er.offer = "Enter the offer price.";
    else if (!(f > 0)) er.offer = "Price must be more than 0.";
    else if (!er.original && f >= o) er.offer = "Offer price must be lower than the original price.";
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
      original: Number(form.original),
      offer: Number(form.offer),
      images: form.images.length ? form.images : [IMG.combo],
      status: form.status,
      featured: form.featured,
    };

    if (editingId) {
      setCombos((list) => list.map((c) => (c.id === editingId ? { ...c, ...payload } : c)));
      showToast(`"${payload.name}" updated successfully`);
    } else {
      const nextId = combos.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      setCombos((list) => [...list, { id: nextId, ...payload }]);
      showToast(`"${payload.name}" added successfully`);
      setDraft(EMPTY_FILTERS);
      setApplied(EMPTY_FILTERS);
      setPage(Math.ceil((combos.length + 1) / PAGE_SIZE));
    }
    setModalOpen(false);
  };

  const toggleFeatured = (id) => setCombos((list) => list.map((c) => (c.id === id ? { ...c, featured: !c.featured } : c)));

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCombos((list) => list.filter((c) => c.id !== deleteTarget.id));
    showToast(`"${deleteTarget.name}" deleted`, "danger");
    setDeleteTarget(null);
  };

  const statCards = [
    { key: "total", label: "Total Combo Packs", value: stats.total, icon: <BoxIcon size={30} />, tone: "orange" },
    { key: "active", label: "Active Combo Packs", value: stats.active, icon: <CheckIcon size={26} strokeWidth={3} />, tone: "green" },
    { key: "inactive", label: "Inactive Combo Packs", value: stats.inactive, icon: <PauseIcon size={26} />, tone: "red" },
    { key: "featured", label: "Featured Combo Packs", value: stats.featured, icon: <StarIcon size={26} />, tone: "purple" },
  ];

  /* --------------------------------- Render -------------------------------- */
  return (
    <div className="CombopackManagement">
      {/* Header */}
      <header className="CombopackManagement-header">
        <div className="CombopackManagement-title-wrap">
          <span className="CombopackManagement-logo">
            <BoxIcon size={30} />
          </span>
          <div>
            <h1 className="CombopackManagement-title">Combo Pack Management</h1>
            <p className="CombopackManagement-subtitle">Manage your special combo packs and offers</p>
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
            placeholder="Search combo packs by name..."
            onChange={(e) => setDraft((d) => ({ ...d, search: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            aria-label="Search combo packs by name"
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
            label="Filter by offer"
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
                <th className="col-desc">Description</th>
                <th className="col-original">Original Price</th>
                <th className="col-offer">Offer Price</th>
                <th className="col-discount">Discount</th>
                <th className="col-status">Status</th>
                <th className="col-featured">Featured</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((c, i) => (
                <tr key={c.id} className="CombopackManagement-row">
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
                    <span className={`CombopackManagement-badge ${c.status === "Active" ? "is-active" : "is-inactive"}`}>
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
                      className={`CombopackManagement-switch ${c.featured ? "is-on" : ""}`}
                      onClick={() => toggleFeatured(c.id)}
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

          {pageItems.length === 0 && (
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

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="CombopackManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <form
            className="CombopackManagement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="CombopackManagement-modal-title"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="CombopackManagement-modal-head">
              <div>
                <h3 id="CombopackManagement-modal-title" className="CombopackManagement-modal-title">
                  {editingId ? "Edit Combo Pack" : "Add New Combo Pack"}
                </h3>
                <p className="CombopackManagement-modal-sub">
                  {editingId ? "Update the details of this combo pack." : "Bundle dishes together at a special price."}
                </p>
              </div>
              <button type="button" className="CombopackManagement-modal-close" onClick={() => setModalOpen(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="CombopackManagement-modal-body">
              <div className="CombopackManagement-field">
                <label htmlFor="CombopackManagement-name">
                  Combo pack name <em>*</em>
                </label>
                <input
                  id="CombopackManagement-name"
                  ref={nameRef}
                  type="text"
                  value={form.name}
                  maxLength={40}
                  placeholder="e.g. Pizza Combo"
                  className={errors.name ? "has-error" : ""}
                  onChange={(e) => updateField("name", e.target.value)}
                />
                {errors.name && <small className="CombopackManagement-error">{errors.name}</small>}
              </div>

              <div className="CombopackManagement-field">
                <label htmlFor="CombopackManagement-description">
                  What's included <em>*</em>
                </label>
                <input
                  id="CombopackManagement-description"
                  type="text"
                  value={form.description}
                  maxLength={80}
                  placeholder="e.g. Pizza + Coke + Garlic Bread"
                  className={errors.description ? "has-error" : ""}
                  onChange={(e) => updateField("description", e.target.value)}
                />
                {errors.description && <small className="CombopackManagement-error">{errors.description}</small>}
              </div>

              <div className="CombopackManagement-grid-2">
                <div className="CombopackManagement-field">
                  <label htmlFor="CombopackManagement-original">
                    Original price (₹) <em>*</em>
                  </label>
                  <input
                    id="CombopackManagement-original"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={form.original}
                    placeholder="499"
                    className={errors.original ? "has-error" : ""}
                    onChange={(e) => updateField("original", e.target.value)}
                  />
                  {errors.original && <small className="CombopackManagement-error">{errors.original}</small>}
                </div>
                <div className="CombopackManagement-field">
                  <label htmlFor="CombopackManagement-offer">
                    Offer price (₹) <em>*</em>
                  </label>
                  <input
                    id="CombopackManagement-offer"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={form.offer}
                    placeholder="349"
                    className={errors.offer ? "has-error" : ""}
                    onChange={(e) => updateField("offer", e.target.value)}
                  />
                  {errors.offer && <small className="CombopackManagement-error">{errors.offer}</small>}
                </div>
              </div>

              <div className={`CombopackManagement-discount-box ${formDiscount > 0 ? "has-value" : ""}`}>
                <span>Customer discount</span>
                <strong>{formDiscount > 0 ? `${formDiscount}% OFF` : "Set both prices to see it"}</strong>
              </div>

              <div className="CombopackManagement-field">
                <label>Combo image</label>
                <div className="CombopackManagement-image-row">
                  <div className="CombopackManagement-preview">
                    {form.images.length ? (
                      <CombopackManagementThumb images={form.images} name={form.name || "?"} large />
                    ) : (
                      <span className="CombopackManagement-preview-empty">
                        <ImageIcon size={26} />
                      </span>
                    )}
                  </div>
                  <div className="CombopackManagement-image-controls">
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
                    <button type="button" className="CombopackManagement-btn is-ghost" onClick={() => fileRef.current.click()}>
                      <UploadIcon size={16} />
                      Upload image
                    </button>
                    <input
                      type="url"
                      value={form.images.length === 1 && !form.images[0].startsWith("data:") ? form.images[0] : ""}
                      placeholder="or paste an image URL"
                      onChange={(e) => updateField("images", e.target.value.trim() ? [e.target.value.trim()] : [])}
                      aria-label="Image URL"
                    />
                  </div>
                </div>
                {errors.images && <small className="CombopackManagement-error">{errors.images}</small>}
              </div>

              <div className="CombopackManagement-grid-2">
                <div className="CombopackManagement-field">
                  <label>Status</label>
                  <CombopackManagementSelect
                    value={form.status}
                    options={STATUS_FORM}
                    label="Status"
                    onChange={(v) => updateField("status", v)}
                  />
                </div>
                <div className="CombopackManagement-field">
                  <label>Featured</label>
                  <div className="CombopackManagement-featured-box">
                    <span>{form.featured ? "Featured" : "Not featured"}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.featured}
                      aria-label="Featured"
                      className={`CombopackManagement-switch ${form.featured ? "is-on" : ""}`}
                      onClick={() => updateField("featured", !form.featured)}
                    >
                      <span />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="CombopackManagement-modal-foot">
              <button type="button" className="CombopackManagement-btn is-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="CombopackManagement-btn is-primary">
                {editingId ? "Save changes" : "Add combo pack"}
              </button>
            </div>
          </form>
        </div>
      )}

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