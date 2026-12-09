import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import "./FoodManagement.css";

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

/* ---------------------------------- Data ---------------------------------- */
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=200&h=200&q=70`;

const CATEGORIES = [
  { value: "Pizza", label: "Pizza", emoji: "🍕", image: photo("photo-1513104890138-7c749659a591") },
  { value: "Burger", label: "Burger", emoji: "🍔", image: photo("photo-1568901346375-23c9450c58cd") },
  { value: "Snacks", label: "Snacks", emoji: "🍟", image: photo("photo-1573080496219-bb080dd4f877") },
  { value: "Beverages", label: "Beverages", emoji: "🥤", image: photo("photo-1509042239860-f550ce710b93") },
  { value: "Desserts", label: "Desserts", emoji: "🍰", image: photo("photo-1578985545062-69928b1d9587") },
  { value: "Ice Cream", label: "Ice Cream", emoji: "🍦", image: photo("photo-1563805042-7684c019e1cb") },
];
const CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c]));

// 21 names per category -> 126 names, 124 are used (matches the 124 total in the design)
const NAMES = {
  Pizza: ["Margherita Pizza", "Farmhouse Pizza", "Paneer Tikka Pizza", "Veggie Supreme", "Peri Peri Chicken Pizza", "Cheese Burst Pizza", "Mexican Green Wave", "Corn & Cheese Pizza", "Mushroom Delight", "BBQ Chicken Pizza", "Tandoori Paneer Pizza", "Double Cheese Pizza", "Pepperoni Classic", "Golden Corn Pizza", "Spicy Veg Pizza", "Garden Fresh Pizza", "Chicken Sausage Pizza", "Four Cheese Pizza", "Olive & Jalapeno Pizza", "Margherita Mini", "Hawaiian Pizza"],
  Burger: ["Classic Burger", "Cheese Burger", "Crispy Chicken Burger", "Aloo Tikki Burger", "Paneer Zinger Burger", "Double Patty Burger", "Spicy Veg Burger", "BBQ Chicken Burger", "Mushroom Swiss Burger", "Peri Peri Burger", "Smokey Grill Burger", "Veggie Supreme Burger", "Maharaja Burger", "Mini Slider Trio", "Corn Cheese Burger", "Egg & Cheese Burger", "Fish Fillet Burger", "Tandoori Burger", "Jumbo Burger", "Hot & Crunchy Burger", "Mac Cheese Burger"],
  Snacks: ["French Fries", "Peri Peri Fries", "Cheese Nachos", "Onion Rings", "Veg Spring Rolls", "Paneer Pakoda", "Chicken Nuggets", "Garlic Bread", "Cheesy Garlic Bread", "Masala Fries", "Veg Momos", "Crispy Corn", "Chilli Paneer", "Hot Wings", "Samosa Chaat", "Potato Wedges", "Cheese Balls", "Veg Cutlet", "Loaded Fries", "Stuffed Garlic Bread", "Honey Chilli Potato"],
  Beverages: ["Cold Coffee", "Mango Shake", "Fresh Lime Soda", "Iced Tea", "Chocolate Shake", "Masala Chai", "Strawberry Shake", "Virgin Mojito", "Blue Lagoon", "Oreo Shake", "Hot Coffee", "Mint Cooler", "Watermelon Juice", "Banana Smoothie", "Green Apple Fizz", "Cappuccino", "Lassi Sweet", "Peach Iced Tea", "Cold Chocolate", "Butterscotch Shake", "Orange Juice"],
  Desserts: ["Chocolate Cake", "Brownie with Sauce", "Red Velvet Pastry", "Gulab Jamun", "Choco Lava Cake", "Cheesecake Slice", "Tiramisu Cup", "Rasmalai", "Walnut Brownie", "Black Forest Pastry", "Fruit Custard", "Donut Classic", "Blueberry Muffin", "Pineapple Pastry", "Rabri Jalebi", "Panna Cotta", "Chocolate Mousse", "Apple Pie", "Kheer Bowl", "Churros", "Waffle Delight"],
  "Ice Cream": ["Vanilla Ice Cream", "Chocolate Scoop", "Strawberry Scoop", "Butterscotch Crunch", "Mango Kulfi", "Black Currant", "Pista Delight", "Choco Chip Cone", "Cookies & Cream", "Sundae Supreme", "Banana Split", "Kesar Pista Kulfi", "Tutti Frutti", "Hot Fudge Sundae", "Rainbow Cone", "Coffee Crunch", "Caramel Swirl", "Rose Falooda", "Fruit Salad Ice Cream", "Brownie Sundae", "Matka Kulfi"],
};
const PRICE_BASE = { Pizza: 249, Burger: 149, Snacks: 99, Beverages: 129, Desserts: 199, "Ice Cream": 99 };
const FIRST_SIX = { prices: [249, 149, 99, 129, 199, 99], stock: [50, 75, 100, 60, 20, 80] };

const buildFoods = () => {
  const total = 124;
  const foods = [];
  for (let i = 0; i < total; i++) {
    const cat = CATEGORIES[i % 6].value;
    const name = NAMES[cat][Math.floor(i / 6)];
    let price, stock, status, featured;
    if (i < 6) {
      price = FIRST_SIX.prices[i];
      stock = FIRST_SIX.stock[i];
      status = i === 4 ? "Inactive" : "Active";
      featured = [0, 2, 4, 5].includes(i);
    } else {
      price = PRICE_BASE[cat] + ((i * 37) % 9) * 10;
      stock = 10 + ((i * 53) % 19) * 5;
      status = i % 10 === 0 && i <= 110 ? "Inactive" : "Active"; // 11 inactive here + 1 above = 12
      const k = i - 6;
      featured = Math.floor(((k + 1) * 44) / 118) > Math.floor((k * 44) / 118); // 44 here + 4 above = 48
    }
    foods.push({ id: i + 1, name, category: cat, price, stock, status, featured, image: CAT_MAP[cat].image, description: "" });
  }
  return foods;
};

const PAGE_SIZE = 6;
const CATEGORY_FILTER = [{ value: "all", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c.value, label: c.label, emoji: c.emoji }))];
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
const STATUS_FORM = STATUS_FILTER.slice(1);
const CATEGORY_FORM = CATEGORY_FILTER.slice(1);
const EMPTY_FORM = { name: "", category: "Pizza", price: "", stock: "", image: "", status: "Active", featured: false };
const EMPTY_FILTERS = { search: "", category: "all", status: "all", featured: "all" };

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

/* ------------------------------ Custom Select ----------------------------- */
const FoodManagementSelect = ({ value, options, onChange, label, className = "", align = "left" }) => {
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
    <div className={`FoodManagement-select ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className={`FoodManagement-select-trigger ${open ? "is-open" : ""}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
      >
        <span className="FoodManagement-select-value">
          {current.emoji && <span className="FoodManagement-select-emoji">{current.emoji}</span>}
          {current.label}
        </span>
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
              <span className="FoodManagement-select-value">
                {o.emoji && <span className="FoodManagement-select-emoji">{o.emoji}</span>}
                {o.label}
              </span>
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
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`FoodManagement-thumb ${large ? "is-large" : ""}`}>
      {src && !failed ? (
        <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} />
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
  const [foods, setFoods] = useState(buildFoods);
  const [draft, setDraft] = useState(EMPTY_FILTERS); // values in the filter bar
  const [applied, setApplied] = useState(EMPTY_FILTERS); // values actually used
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
      if (q && !f.name.toLowerCase().includes(q)) return false;
      if (applied.category !== "all" && f.category !== applied.category) return false;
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
  const openEdit = (f) => {
    setEditingId(f.id);
    setForm({
      name: f.name,
      category: f.category,
      price: String(f.price),
      stock: String(f.stock),
      image: f.image,
      status: f.status,
      featured: f.featured,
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
    if (!file.type.startsWith("image/")) return setErrors((er) => ({ ...er, image: "Please choose an image file." }));
    if (file.size > 2 * 1024 * 1024) return setErrors((er) => ({ ...er, image: "Image must be smaller than 2 MB." }));
    const reader = new FileReader();
    reader.onload = () => updateField("image", reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const validate = () => {
    const er = {};
    const name = form.name.trim();
    if (!name) er.name = "Food name is required.";
    else if (name.length < 2) er.name = "Name must be at least 2 characters.";
    else if (foods.some((f) => f.name.toLowerCase() === name.toLowerCase() && f.id !== editingId))
      er.name = "A food with this name already exists.";
    const price = Number(form.price);
    if (form.price === "") er.price = "Enter a price.";
    else if (!(price > 0)) er.price = "Price must be more than 0.";
    else if (price > 100000) er.price = "Price looks too high.";
    const stock = Number(form.stock);
    if (form.stock === "") er.stock = "Enter the stock count.";
    else if (!Number.isInteger(stock) || stock < 0) er.stock = "Stock must be a whole number.";
    return er;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim() || CAT_MAP[form.category].image,
      status: form.status,
      featured: form.featured,
    };

    if (editingId) {
      setFoods((list) => list.map((f) => (f.id === editingId ? { ...f, ...payload } : f)));
      showToast(`"${payload.name}" updated successfully`);
    } else {
      const nextId = foods.reduce((m, f) => Math.max(m, f.id), 0) + 1;
      setFoods((list) => [...list, { id: nextId, description: "", ...payload }]);
      showToast(`"${payload.name}" added successfully`);
      setDraft(EMPTY_FILTERS);
      setApplied(EMPTY_FILTERS);
      setPage(Math.ceil((foods.length + 1) / PAGE_SIZE));
    }
    setModalOpen(false);
  };

  const toggleFeatured = (id) => setFoods((list) => list.map((f) => (f.id === id ? { ...f, featured: !f.featured } : f)));

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setFoods((list) => list.filter((f) => f.id !== deleteTarget.id));
    showToast(`"${deleteTarget.name}" deleted`, "danger");
    setDeleteTarget(null);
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
          <FoodManagementSelect
            value={draft.category}
            options={CATEGORY_FILTER}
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
                <th className="col-status">Status</th>
                <th className="col-featured">Featured</th>
                <th className="col-stock">Stock</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((f, i) => (
                <tr key={f.id} className="FoodManagement-row">
                  <td className="col-index">{startIndex + i + 1}</td>
                  <td className="col-image">
                    <FoodManagementThumb src={f.image} name={f.name} />
                  </td>
                  <td className="col-name">
                    <span className="FoodManagement-name">{f.name}</span>
                  </td>
                  <td className="col-category">
                    <span className="FoodManagement-category">
                      <span className="FoodManagement-category-emoji">{CAT_MAP[f.category]?.emoji}</span>
                      <span className="FoodManagement-category-label">{f.category}</span>
                    </span>
                  </td>
                  <td className="col-price" data-label="Price">
                    <span className="FoodManagement-price">{inr(f.price)}</span>
                  </td>
                  <td className="col-status" data-label="Status">
                    <span className={`FoodManagement-badge ${f.status === "Active" ? "is-active" : "is-inactive"}`}>
                      <i />
                      {f.status}
                    </span>
                  </td>
                  <td className="col-featured" data-label="Featured">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={f.featured}
                      aria-label={`Toggle featured for ${f.name}`}
                      className={`FoodManagement-switch ${f.featured ? "is-on" : ""}`}
                      onClick={() => toggleFeatured(f.id)}
                    >
                      <span />
                    </button>
                  </td>
                  <td className="col-stock" data-label="Stock">
                    <span className={`FoodManagement-count ${f.stock <= 20 ? "is-low" : ""}`}>{f.stock}</span>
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
              ))}
            </tbody>
          </table>

          {pageItems.length === 0 && (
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

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="FoodManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <form
            className="FoodManagement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="FoodManagement-modal-title"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="FoodManagement-modal-head">
              <div>
                <h3 id="FoodManagement-modal-title" className="FoodManagement-modal-title">
                  {editingId ? "Edit Food" : "Add New Food"}
                </h3>
                <p className="FoodManagement-modal-sub">
                  {editingId ? "Update the details of this dish." : "Add a new dish to your menu."}
                </p>
              </div>
              <button type="button" className="FoodManagement-modal-close" onClick={() => setModalOpen(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="FoodManagement-modal-body">
              <div className="FoodManagement-field">
                <label htmlFor="FoodManagement-name">
                  Food name <em>*</em>
                </label>
                <input
                  id="FoodManagement-name"
                  ref={nameRef}
                  type="text"
                  value={form.name}
                  maxLength={50}
                  placeholder="e.g. Margherita Pizza"
                  className={errors.name ? "has-error" : ""}
                  onChange={(e) => updateField("name", e.target.value)}
                />
                {errors.name && <small className="FoodManagement-error">{errors.name}</small>}
              </div>

              <div className="FoodManagement-grid-2">
                <div className="FoodManagement-field">
                  <label>Category</label>
                  <FoodManagementSelect
                    value={form.category}
                    options={CATEGORY_FORM}
                    label="Category"
                    onChange={(v) => updateField("category", v)}
                  />
                </div>
                <div className="FoodManagement-field">
                  <label>Status</label>
                  <FoodManagementSelect
                    value={form.status}
                    options={STATUS_FORM}
                    label="Status"
                    onChange={(v) => updateField("status", v)}
                  />
                </div>
              </div>

              <div className="FoodManagement-grid-2">
                <div className="FoodManagement-field">
                  <label htmlFor="FoodManagement-price">
                    Price (₹) <em>*</em>
                  </label>
                  <input
                    id="FoodManagement-price"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={form.price}
                    placeholder="249"
                    className={errors.price ? "has-error" : ""}
                    onChange={(e) => updateField("price", e.target.value)}
                  />
                  {errors.price && <small className="FoodManagement-error">{errors.price}</small>}
                </div>
                <div className="FoodManagement-field">
                  <label htmlFor="FoodManagement-stock">
                    Stock <em>*</em>
                  </label>
                  <input
                    id="FoodManagement-stock"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={form.stock}
                    placeholder="50"
                    className={errors.stock ? "has-error" : ""}
                    onChange={(e) => updateField("stock", e.target.value)}
                  />
                  {errors.stock && <small className="FoodManagement-error">{errors.stock}</small>}
                </div>
              </div>

              <div className="FoodManagement-field">
                <label>Food image</label>
                <div className="FoodManagement-image-row">
                  <div className="FoodManagement-preview">
                    {form.image ? (
                      <FoodManagementThumb src={form.image} name={form.name || "?"} large />
                    ) : (
                      <span className="FoodManagement-preview-empty">
                        <ImageIcon size={26} />
                      </span>
                    )}
                  </div>
                  <div className="FoodManagement-image-controls">
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
                    <button type="button" className="FoodManagement-btn is-ghost" onClick={() => fileRef.current.click()}>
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
                {errors.image && <small className="FoodManagement-error">{errors.image}</small>}
              </div>

              <div className="FoodManagement-featured-box">
                <div>
                  <strong>Featured dish</strong>
                  <span>{form.featured ? "Highlighted on the menu" : "Not highlighted on the menu"}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.featured}
                  aria-label="Featured"
                  className={`FoodManagement-switch ${form.featured ? "is-on" : ""}`}
                  onClick={() => updateField("featured", !form.featured)}
                >
                  <span />
                </button>
              </div>
            </div>

            <div className="FoodManagement-modal-foot">
              <button type="button" className="FoodManagement-btn is-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="FoodManagement-btn is-primary">
                {editingId ? "Save changes" : "Add food"}
              </button>
            </div>
          </form>
        </div>
      )}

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