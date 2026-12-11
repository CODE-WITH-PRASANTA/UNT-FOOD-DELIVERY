import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./AllOrders.css";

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
const CalendarIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="4.5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 2.5v4M16 2.5v4" />
  </Icon>
);
const EyeIcon = (p) => (
  <Icon {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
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
const DownloadIcon = (p) => (
  <Icon {...p}>
    <path d="M12 4v12M7 11l5 5 5-5" />
    <path d="M4 18v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1" />
  </Icon>
);
const BagIcon = (p) => (
  <Icon {...p}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Icon>
);
const CartIcon = (p) => (
  <Icon {...p}>
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
  </Icon>
);
const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </Icon>
);
const ChefIcon = (p) => (
  <Icon {...p}>
    <path d="M7 14.5A4 4 0 1 1 9.3 7a4 4 0 0 1 5.4 0A4 4 0 1 1 17 14.5V19H7Z" />
    <path d="M7 16.5h10" />
  </Icon>
);
const ScooterIcon = (p) => (
  <Icon {...p}>
    <circle cx="6" cy="17" r="3" />
    <circle cx="18" cy="17" r="3" />
    <path d="M9 17h4l3-8h3M11 6h3M14 9l-1 8" />
  </Icon>
);
const ArrowUpIcon = (p) => (
  <Icon {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);
const PhoneIcon = (p) => (
  <Icon {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </Icon>
);
const PinIcon = (p) => (
  <Icon {...p}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Icon>
);
const StoreIcon = (p) => (
  <Icon {...p}>
    <path d="M4 9 5.5 4h13L20 9" />
    <path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" />
    <path d="M5 12v8h14v-8" />
  </Icon>
);
const MinusIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
  </Icon>
);
const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

/* --------------------------- Payment method badges ------------------------- */
const MethodIcon = ({ method }) => {
  if (method === "UPI")
    return (
      <span className="AllOrders-method-icon is-upi">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13 2 4 14h6l-2 8 10-13h-6l1-7Z" />
        </svg>
      </span>
    );
  if (method === "Cash on Delivery")
    return (
      <span className="AllOrders-method-icon is-cod">
        <Icon size={15} strokeWidth={2.2}>
          <rect x="2" y="6" width="20" height="12" rx="2.5" />
          <circle cx="12" cy="12" r="2.5" />
        </Icon>
      </span>
    );
  if (method === "Razorpay")
    return (
      <span className="AllOrders-method-icon is-razorpay">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8 2h7l-3 7h6L6 22l2.5-9H3L8 2Z" />
        </svg>
      </span>
    );
  return (
    <span className="AllOrders-method-icon is-card">
      <Icon size={15} strokeWidth={2.2}>
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
        <path d="M2.5 10h19" />
      </Icon>
    </span>
  );
};

/* ---------------------------------- Data ---------------------------------- */
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=160&h=160&q=70`;

const MENU = [
  { name: "Pizza", price: 249, emoji: "🍕", image: photo("photo-1513104890138-7c749659a591") },
  { name: "Burger", price: 100, emoji: "🍔", image: photo("photo-1568901346375-23c9450c58cd") },
  { name: "Fries", price: 99, emoji: "🍟", image: photo("photo-1573080496219-bb080dd4f877") },
  { name: "Coke", price: 100, emoji: "🥤", image: photo("photo-1544145945-f90425340c7e") },
  { name: "Pasta", price: 249, emoji: "🍝", image: photo("photo-1621996346565-e3dbc646d9a9") },
  { name: "Garlic Bread", price: 150, emoji: "🥖", image: photo("photo-1528735602780-2552fd46c7af") },
  { name: "Cold Coffee", price: 149, emoji: "☕", image: photo("photo-1509042239860-f550ce710b93") },
  { name: "Snacks", price: 83, emoji: "🥨", image: photo("photo-1573080496219-bb080dd4f877") },
  { name: "Ice Cream", price: 99, emoji: "🍦", image: photo("photo-1563805042-7684c019e1cb") },
  { name: "Brownie", price: 129, emoji: "🍫", image: photo("photo-1578985545062-69928b1d9587") },
];
const MENU_MAP = Object.fromEntries(MENU.map((m) => [m.name, m]));

const CUSTOMERS = [
  ["Rahul Sharma", 12],
  ["Priya Das", 47],
  ["Amit Kumar", 33],
  ["Sneha Patel", 5],
  ["Deepak Roy", 15],
  ["Ananya Singh", 44],
  ["Vikram Mehta", 52],
  ["Neha Gupta", 25],
  ["Rohit Verma", 59],
  ["Pooja Nair", 9],
  ["Arjun Reddy", 68],
  ["Kavya Iyer", 20],
  ["Manish Jain", 14],
  ["Ritika Sen", 32],
];

const ADDRESSES = [
  "Block A, Green Valley Apartments",
  "24, Lake View Road",
  "House 7, Sunrise Colony",
  "Flat 302, Orchid Heights",
  "58, Market Street",
  "Plot 14, Riverside Layout",
];

const COMBOS = [
  [["Pizza", 1], ["Coke", 1]],
  [["Burger", 2], ["Fries", 1]],
  [["Pasta", 1], ["Garlic Bread", 1]],
  [["Snacks", 3]],
  [["Burger", 1], ["Cold Coffee", 1]],
  [["Pizza", 2], ["Coke", 2]],
  [["Fries", 2], ["Cold Coffee", 1]],
  [["Ice Cream", 2], ["Brownie", 1]],
  [["Burger", 1], ["Fries", 1], ["Coke", 1]],
  [["Pasta", 2]],
  [["Pizza", 1], ["Garlic Bread", 1]],
  [["Snacks", 2], ["Coke", 1]],
  [["Brownie", 2]],
  [["Cold Coffee", 2], ["Fries", 1]],
];

const METHODS = ["UPI", "Cash on Delivery", "Razorpay", "Card"];
const RESTAURANTS = ["Pizza Palace", "Burger Hub", "Spice Garden", "Sweet Treats"];
const STATUSES = ["Pending", "Preparing", "On The Way", "Delivered", "Cancelled"];
const PAY_STATUSES = ["Paid", "Pending", "Failed", "Refunded"];
const FLOW = ["Pending", "Preparing", "On The Way", "Delivered"];

const slug = (s) => s.toLowerCase().replace(/\s+/g, "");
const orderTotal = (items) => items.reduce((sum, i) => sum + (MENU_MAP[i.name]?.price || 0) * i.qty, 0);
const itemsText = (items) => items.map((i) => `${i.name} × ${i.qty}`).join(", ");
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const fmtDate = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtTime = (t) => new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const fmtPhone = (p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;
const initials = (n) =>
  n
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const paymentFor = (status, method) => {
  if (method === "Cash on Delivery") {
    if (status === "Delivered") return "Paid";
    if (status === "Cancelled") return "Failed";
    return "Pending";
  }
  return status === "Cancelled" ? "Refunded" : "Paid";
};

// Orders cover Dec 9 – Dec 15, 2026 (same range as the design)
const buildOrders = () => {
  const total = 124;
  // 119 later orders: 35 pending, 19 preparing, 11 on the way, 46 delivered, 8 cancelled
  const pool = [
    ...Array(35).fill("Pending"),
    ...Array(19).fill("Preparing"),
    ...Array(11).fill("On The Way"),
    ...Array(46).fill("Delivered"),
    ...Array(8).fill("Cancelled"),
  ];
  let seed = 7;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const firstTimes = [
    new Date(2026, 11, 15, 11, 45),
    new Date(2026, 11, 15, 11, 32),
    new Date(2026, 11, 15, 11, 20),
    new Date(2026, 11, 15, 10, 58),
    new Date(2026, 11, 15, 10, 35),
  ].map((d) => d.getTime());
  const firstStatus = ["Pending", "Preparing", "On The Way", "Delivered", "Delivered"];
  const firstMethod = ["UPI", "Cash on Delivery", "UPI", "Razorpay", "UPI"];
  const firstRestaurant = ["Pizza Palace", "Burger Hub", "Spice Garden", "Pizza Palace", "Burger Hub"];

  const orders = [];
  let t = firstTimes[4];
  for (let i = 0; i < total; i++) {
    let customer, combo, method, status, time, restaurant;
    if (i < 5) {
      [customer, combo] = [CUSTOMERS[i], COMBOS[i]];
      method = firstMethod[i];
      status = firstStatus[i];
      time = firstTimes[i];
      restaurant = firstRestaurant[i];
    } else {
      customer = CUSTOMERS[(i * 5 + 3) % CUSTOMERS.length];
      combo = COMBOS[(i * 7 + 2) % COMBOS.length];
      method = METHODS[(i * 3 + 1) % METHODS.length];
      status = pool[i - 5];
      t -= (30 + ((i * 37) % 81)) * 60000;
      time = t;
      restaurant = RESTAURANTS[i % RESTAURANTS.length];
    }
    orders.push({
      id: 1258 - i,
      customer: customer[0],
      avatar: customer[1],
      phone: `98${String(10000000 + ((i + 3) * 7919317) % 89999999).slice(0, 8)}`,
      address: ADDRESSES[i % ADDRESSES.length],
      restaurant,
      items: combo.map(([name, qty]) => ({ name, qty })),
      method,
      status,
      payStatus: paymentFor(status, method),
      time,
    });
  }
  return orders;
};

/* Date range presets */
const nowTs = () => Date.now();
const DATE_RANGES = [
  { value: "all", label: "All Time", hint: "All", display: "All Time", from: 0, to: Number.MAX_SAFE_INTEGER },
  { value: "today", label: "Today", hint: "24h", display: "Last 24 Hours", get from() { return nowTs() - 86400000; }, get to() { return nowTs() + 86400000; } },
  { value: "last7", label: "Last 7 days", hint: "7d", display: "Last 7 Days", get from() { return nowTs() - 7 * 86400000; }, get to() { return nowTs() + 86400000; } },
  { value: "last30", label: "Last 30 days", hint: "30d", display: "Last 30 Days", get from() { return nowTs() - 30 * 86400000; }, get to() { return nowTs() + 86400000; } },
];

const DB_STATUS_TO_UI = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "On The Way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const UI_STATUS_TO_DB = {
  Pending: "pending",
  Confirmed: "confirmed",
  Preparing: "preparing",
  "On The Way": "out_for_delivery",
  Delivered: "delivered",
  Cancelled: "cancelled",
  Refunded: "refunded",
};

const DB_PAY_TO_UI = {
  paid: "Paid",
  pending: "Pending",
  refunded: "Refunded",
};

const PAGE_SIZE = 5;
const STATUS_FILTER = [{ value: "all", label: "All Status" }, ...STATUSES.map((s) => ({ value: s, label: s }))];
const PAYMENT_FILTER = [{ value: "all", label: "All Payment" }, ...PAY_STATUSES.map((s) => ({ value: s, label: s }))];
const RESTAURANT_FILTER = [{ value: "all", label: "All Restaurants" }, ...RESTAURANTS.map((s) => ({ value: s, label: s }))];
const METHOD_OPTIONS = METHODS.map((m) => ({ value: m, label: m }));
const STATUS_OPTIONS = STATUSES.map((s) => ({ value: s, label: s }));
const PAY_OPTIONS = PAY_STATUSES.map((s) => ({ value: s, label: s }));
const RESTAURANT_OPTIONS = RESTAURANTS.map((s) => ({ value: s, label: s }));

/* ------------------------------ Custom Select ----------------------------- */
const AllOrdersSelect = ({ value, options, onChange, label, className = "", align = "left", icon = null, display }) => {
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
    <div className={`AllOrders-select ${className}`} ref={ref} onKeyDown={onKeyDown}>
      <button
        type="button"
        className={`AllOrders-select-trigger ${open ? "is-open" : ""}`}
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
      >
        <span className="AllOrders-select-value">
          {icon}
          {display || current.label}
        </span>
        <ChevronIcon size={16} className="AllOrders-select-chevron" />
      </button>
      {open && (
        <ul className={`AllOrders-select-menu align-${align}`} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`AllOrders-select-option ${o.value === value ? "is-selected" : ""} ${i === highlight ? "is-highlight" : ""}`}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
            >
              <span>{o.label}</span>
              {o.hint ? <small>{o.hint}</small> : o.value === value && <CheckIcon size={15} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* -------------------------------- Small bits ------------------------------ */
const AllOrdersAvatar = ({ order, large = false }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [order.avatar]);
  return (
    <span className={`AllOrders-avatar ${large ? "is-large" : ""}`}>
      {failed ? (
        initials(order.customer)
      ) : (
        <img src={`https://i.pravatar.cc/96?img=${order.avatar}`} alt="" loading="lazy" onError={() => setFailed(true)} />
      )}
    </span>
  );
};

const AllOrdersFood = ({ name, size = "md" }) => {
  const [failed, setFailed] = useState(false);
  const item = MENU_MAP[name];
  return (
    <span className={`AllOrders-food is-${size}`}>
      {item && !failed ? <img src={item.image} alt={name} loading="lazy" onError={() => setFailed(true)} /> : <i>{item ? item.emoji : "🍽️"}</i>}
    </span>
  );
};

const SPARKS = {
  orange: "M0 44 L18 36 L30 40 L48 24 L62 30 L80 12 L100 6",
  green: "M0 46 L16 38 L30 42 L46 28 L62 32 L80 14 L100 8",
  blue: "M0 44 L18 40 L32 34 L46 38 L62 22 L80 18 L100 8",
  purple: "M0 46 L16 40 L30 42 L46 30 L60 34 L78 16 L100 6",
};
const AllOrdersSpark = ({ tone, uid }) => (
  <svg className="AllOrders-spark" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`AllOrders-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={`${SPARKS[tone]} L100 50 L0 50 Z`} fill={`url(#AllOrders-grad-${uid})`} />
    <path d={SPARKS[tone]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </svg>
);

const AllOrdersStatus = ({ status }) => <span className={`AllOrders-pill is-${slug(status)}`}>{status}</span>;
const AllOrdersPay = ({ status }) => <span className={`AllOrders-pay is-${slug(status)}`}>{status}</span>;

/* ------------------------------ Main component ---------------------------- */
const AllOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [range, setRange] = useState("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [restaurant, setRestaurant] = useState("all");
  const [page, setPage] = useState(1);

  const [viewId, setViewId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    let active = true;
    let restId = "";
    try {
      const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      const userObj = raw ? JSON.parse(raw) : null;
      if (userObj?.role === "restaurant" && userObj?.restaurant) {
        restId = typeof userObj.restaurant === "object" ? userObj.restaurant._id : userObj.restaurant;
      }
    } catch {
      restId = "";
    }

    const url = restId
      ? `${import.meta.env.VITE_API_URL}/orders?restaurant=${encodeURIComponent(restId)}`
      : `${import.meta.env.VITE_API_URL}/orders`;

    fetch(url, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (!active || !json?.success) return;
        const list = (Array.isArray(json.data) ? json.data : []).map((o) => ({
          id: o.orderNumber || o._id.slice(-6).toUpperCase(),
          dbId: o._id,
          customer: o.customerName || "Customer",
          avatar: null,
          phone: o.customerPhone || "0000000000",
          address: o.deliveryAddress || "—",
          restaurant: o.restaurant?.restaurantName || "Partner Kitchen",
          items: Array.isArray(o.items) ? o.items : [],
          totalAmount: Number(o.totalAmount || 0),
          commissionPercent: Number(o.commissionPercent || 0),
          commissionAmount: Number(o.commissionAmount || 0),
          restaurantEarning: Number(o.restaurantEarning || 0),
          razorpayPaymentId: o.razorpayPaymentId || "",
          method: o.paymentMethod || "RAZORPAY",
          status: DB_STATUS_TO_UI[o.status] || "Pending",
          payStatus: DB_PAY_TO_UI[o.paymentStatus] || "Pending",
          time: new Date(o.createdAt).getTime(),
        }));
        setOrders(list);
      })
      .catch(() => {
        if (active) setOrders([]);
      });

    return () => {
      active = false;
    };
  }, []);

  /* ---- derived ---- */
  const activeRange = DATE_RANGES.find((r) => r.value === range) || DATE_RANGES[0];
  const inRange = useMemo(
    () => orders.filter((o) => o.time >= activeRange.from && o.time <= activeRange.to),
    [orders, activeRange]
  );

  const counts = useMemo(() => {
    const c = { all: inRange.length };
    STATUSES.forEach((s) => (c[s] = inRange.filter((o) => o.status === s).length));
    return c;
  }, [inRange]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, "");
    return inRange
      .filter((o) => {
        if (status !== "all" && o.status !== status) return false;
        if (payment !== "all" && o.payStatus !== payment) return false;
        if (restaurant !== "all" && o.restaurant !== restaurant) return false;
        if (q && !(`ord-${o.id}`.includes(q) || String(o.id).includes(q) || o.customer.toLowerCase().includes(q))) return false;
        return true;
      })
      .sort((a, b) => b.time - a.time);
  }, [inRange, status, payment, restaurant, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filtered.length);
  const filtersActive = search || status !== "all" || payment !== "all" || restaurant !== "all";

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 6) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (safePage <= 3) return [1, 2, 3, "gap-r", totalPages];
    if (safePage >= totalPages - 2) return [1, "gap-l", totalPages - 2, totalPages - 1, totalPages];
    return [1, "gap-l", safePage - 1, safePage, safePage + 1, "gap-r", totalPages];
  }, [totalPages, safePage]);

  const viewOrder = orders.find((o) => o.id === viewId) || null;

  const statCards = [
    { key: "all", label: "Total Orders", value: counts.all, trend: "+12.5%", icon: <CartIcon size={28} />, tone: "orange" },
    { key: "Pending", label: "Pending", value: counts.Pending, trend: "+5.2%", icon: <ClockIcon size={26} strokeWidth={2.4} />, tone: "green", solid: true },
    { key: "Preparing", label: "Preparing", value: counts.Preparing, trend: "+8.1%", icon: <ChefIcon size={28} />, tone: "blue" },
    { key: "On The Way", label: "On The Way", value: counts["On The Way"], trend: "+6.3%", icon: <ScooterIcon size={28} />, tone: "purple" },
    { key: "Delivered", label: "Delivered", value: counts.Delivered, trend: "+10.1%", icon: <CheckIcon size={24} strokeWidth={3} />, tone: "green", solid: true },
  ];

  const tabs = [
    { value: "all", label: "All Orders" },
    ...STATUSES.map((s) => ({ value: s, label: s })),
  ];

  /* ---- helpers ---- */
  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const anyModal = !!viewId || !!editId || !!deleteTarget;
  useEffect(() => {
    if (!anyModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") {
        setViewId(null);
        setEditId(null);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [anyModal]);

  const setFilter = (setter) => (v) => {
    setter(v);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setPayment("all");
    setRestaurant("all");
    setPage(1);
  };

  /* ---- edit form ---- */
  const openEdit = (o) => {
    const qty = {};
    o.items.forEach((i) => (qty[i.name] = i.qty));
    setForm({
      customer: o.customer,
      phone: o.phone,
      restaurant: o.restaurant,
      method: o.method,
      status: o.status,
      payStatus: o.payStatus,
      qty,
    });
    setErrors({});
    setViewId(null);
    setEditId(o.id);
  };

  const setField = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const setQty = (name, delta) => {
    setForm((f) => {
      const next = Math.max(0, Math.min(20, (f.qty[name] || 0) + delta));
      return { ...f, qty: { ...f.qty, [name]: next } };
    });
    if (errors.items) setErrors((e) => ({ ...e, items: undefined }));
  };

  const formItems = form ? MENU.filter((m) => form.qty[m.name] > 0).map((m) => ({ name: m.name, qty: form.qty[m.name] })) : [];
  const formTotal = orderTotal(formItems);

  const handleSave = (e) => {
    e.preventDefault();
    const er = {};
    if (form.customer.trim().length < 2) er.customer = "Enter the customer's name.";
    if (!/^\d{10}$/.test(form.phone.replace(/\s+/g, ""))) er.phone = "Enter a 10-digit phone number.";
    if (formItems.length === 0) er.items = "Add at least one item to the order.";
    setErrors(er);
    if (Object.keys(er).length) return;

    setOrders((list) =>
      list.map((o) =>
        o.id === editId
          ? {
              ...o,
              customer: form.customer.trim(),
              phone: form.phone.replace(/\s+/g, ""),
              restaurant: form.restaurant,
              method: form.method,
              status: form.status,
              payStatus: form.payStatus,
              items: formItems,
            }
          : o
      )
    );
    showToast(`Order #ORD-${editId} updated successfully`);
    setEditId(null);
  };

  /* ---- quick status advance ---- */
  const advanceStatus = async (o) => {
    const idx = FLOW.indexOf(o.status);
    if (idx < 0 || idx >= FLOW.length - 1) return;
    const next = FLOW[idx + 1];
    const dbStatus = UI_STATUS_TO_DB[next] || "confirmed";
    try {
      if (o.dbId) {
        await fetch(`${import.meta.env.VITE_API_URL}/orders/${o.dbId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: dbStatus }),
        });
      }
    } catch {
      // ignore network error, update UI state
    }
    setOrders((list) =>
      list.map((x) =>
        x.id === o.id
          ? { ...x, status: next, payStatus: next === "Delivered" && x.method === "Cash on Delivery" ? "Paid" : x.payStatus }
          : x
      )
    );
    showToast(`Order #${o.id} moved to ${next}`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setOrders((list) => list.filter((o) => o.id !== deleteTarget.id));
    showToast(`Order #ORD-${deleteTarget.id} deleted`, "danger");
    setDeleteTarget(null);
  };

  /* ---- export ---- */
  const exportCsv = () => {
    if (!filtered.length) return showToast("There are no orders to export", "danger");
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const head = ["Order ID", "Customer", "Phone", "Restaurant", "Items", "Total Amount", "Payment Method", "Order Status", "Payment Status", "Order Time"];
    const rows = filtered.map((o) =>
      [`#${o.id}`, o.customer, o.phone, o.restaurant, itemsText(o.items), o.totalAmount ?? orderTotal(o.items), o.method, o.status, o.payStatus, `${fmtDate(o.time)} ${fmtTime(o.time)}`]
        .map(esc)
        .join(",")
    );
    const blob = new Blob(["\ufeff" + [head.map(esc).join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders-export.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} order${filtered.length === 1 ? "" : "s"}`);
  };

  /* --------------------------------- Render -------------------------------- */
  return (
    <div className="AllOrders">
      {/* Header */}
      <header className="AllOrders-header">
        <div className="AllOrders-title-wrap">
          <span className="AllOrders-logo">
            <BagIcon size={22} />
          </span>
          <div>
            <h1 className="AllOrders-title">All Orders</h1>
            <p className="AllOrders-subtitle">Manage and track all food orders from customers</p>
          </div>
        </div>
        <AllOrdersSelect
          value={range}
          options={DATE_RANGES}
          label="Date range"
          align="right"
          icon={<CalendarIcon size={16} />}
          display={activeRange.display}
          className="AllOrders-range"
          onChange={setFilter(setRange)}
        />
      </header>

      {/* Stats */}
      <section className="AllOrders-stats" aria-label="Order statistics">
        {statCards.map((s) => (
          <article key={s.key} className={`AllOrders-stat tone-${s.tone}`}>
            <AllOrdersSpark tone={s.tone} uid={s.key.replace(/\s/g, "")} />
            <div className={`AllOrders-stat-icon ${s.solid ? "is-solid" : ""}`}>{s.icon}</div>
            <div className="AllOrders-stat-text">
              <strong className="AllOrders-stat-value">{s.value}</strong>
              <span className="AllOrders-stat-label">{s.label}</span>
              <em className="AllOrders-stat-trend">
                <ArrowUpIcon size={12} strokeWidth={3} /> {s.trend}
              </em>
            </div>
          </article>
        ))}
      </section>

      {/* Main card */}
      <section className="AllOrders-card">
        {/* Tabs */}
        <div className="AllOrders-tabs" role="tablist" aria-label="Order status">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={status === t.value}
              className={`AllOrders-tab ${status === t.value ? "is-active" : ""}`}
              onClick={() => setFilter(setStatus)(t.value)}
            >
              {t.label} ({counts[t.value]})
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="AllOrders-toolbar">
          <label className="AllOrders-search">
            <SearchIcon size={18} />
            <input
              type="text"
              value={search}
              placeholder="Search by Order ID, Customer Name..."
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search orders"
            />
            {search && (
              <button type="button" className="AllOrders-search-clear" onClick={() => setSearch("")} aria-label="Clear search">
                <CloseIcon size={14} />
              </button>
            )}
          </label>
        </div>

        {/* Table */}
        <div className="AllOrders-table-wrap">
          <table className="AllOrders-table">
            <thead>
              <tr>
                <th className="col-index">#</th>
                <th className="col-order">Order ID</th>
                <th className="col-customer">Customer</th>
                <th className="col-items">Items</th>
                <th className="col-total">Total Amount</th>
                <th className="col-split">Partnership Split</th>
                <th className="col-method">Payment Method</th>
                <th className="col-status">Order Status</th>
                <th className="col-pay">Payment Status</th>
                <th className="col-time">Order Time</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((o, i) => (
                <tr
                  key={o.id}
                  className="AllOrders-row"
                  onClick={() => o.dbId && navigate(`/all-orders/${o.dbId}`)}
                  style={{ cursor: o.dbId ? "pointer" : "default" }}
                >
                  <td className="col-index">{startIndex + i + 1}</td>
                  <td className="col-order">
                    <span className="AllOrders-orderid">#ORD-{o.id}</span>
                  </td>
                  <td className="col-customer">
                    <span className="AllOrders-customer">
                      <span>{o.customer}</span>
                    </span>
                  </td>
                  <td className="col-items">
                    <span className="AllOrders-items">
                      <span>{itemsText(o.items)}</span>
                    </span>
                  </td>
                  <td className="col-total" data-label="Total">
                    <span className="AllOrders-amount">{inr(o.totalAmount ?? orderTotal(o.items))}</span>
                  </td>
                  <td className="col-split" data-label="Partnership Split">
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", fontSize: "12px", fontWeight: 600 }}>
                      <span style={{ color: "#15803d" }}>
                        You: {inr(o.restaurantEarning ?? 0)}
                      </span>
                      <span style={{ color: "#ea580c" }}>
                        UNT ({o.commissionPercent ?? 0}%): {inr(o.commissionAmount ?? 0)}
                      </span>
                    </div>
                  </td>
                  <td className="col-method" data-label="Payment method">
                    <span className="AllOrders-method">
                      <MethodIcon method={o.method} />
                      {o.method}
                    </span>
                  </td>
                  <td className="col-status" data-label="Order status">
                    <AllOrdersStatus status={o.status} />
                  </td>
                  <td className="col-pay" data-label="Payment">
                    <AllOrdersPay status={o.payStatus} />
                  </td>
                  <td className="col-time">
                    <span className="AllOrders-time">
                      <strong>{fmtDate(o.time)}</strong>
                      <small>{fmtTime(o.time)}</small>
                    </span>
                  </td>
                  <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                    <div className="AllOrders-actions">
                      <button type="button" className="AllOrders-action is-edit" onClick={() => openEdit(o)} aria-label={`Edit order ${o.id}`} title="Edit">
                        <EditIcon size={15} />
                      </button>
                      <button type="button" className="AllOrders-action is-delete" onClick={() => setDeleteTarget(o)} aria-label={`Delete order ${o.id}`} title="Delete">
                        <TrashIcon size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pageItems.length === 0 && (
            <div className="AllOrders-empty">
              <span className="AllOrders-empty-icon">
                <SearchIcon size={26} />
              </span>
              <h3>No orders found</h3>
              <p>Nothing matches these filters for the selected dates. Try another search, status or date range.</p>
              {filtersActive && (
                <button type="button" className="AllOrders-btn is-primary" onClick={resetFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="AllOrders-footer">
          <p className="AllOrders-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} orders
          </p>
          <nav className="AllOrders-pagination" aria-label="Pagination">
            <button type="button" className="AllOrders-page is-nav" disabled={safePage === 1} onClick={() => setPage(1)} aria-label="First page">
              «
            </button>
            <button type="button" className="AllOrders-page is-nav" disabled={safePage === 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
              ‹
            </button>
            {pageNumbers.map((n) =>
              typeof n === "string" ? (
                <span key={n} className="AllOrders-page-gap">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`AllOrders-page ${n === safePage ? "is-current" : ""}`}
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? "page" : undefined}
                >
                  {n}
                </button>
              )
            )}
            <button type="button" className="AllOrders-page is-nav" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
              ›
            </button>
            <button type="button" className="AllOrders-page is-nav" disabled={safePage === totalPages} onClick={() => setPage(totalPages)} aria-label="Last page">
              »
            </button>
          </nav>
        </footer>
      </section>

      {/* ------------------------------ View modal ----------------------------- */}
      {viewOrder && (
        <div className="AllOrders-overlay" onMouseDown={(e) => e.target === e.currentTarget && setViewId(null)}>
          <div className="AllOrders-modal" role="dialog" aria-modal="true" aria-labelledby="AllOrders-view-title">
            <div className="AllOrders-modal-head">
              <div>
                <h3 id="AllOrders-view-title" className="AllOrders-modal-title">
                  Order #ORD-{viewOrder.id}
                </h3>
                <p className="AllOrders-modal-sub">
                  Placed on {fmtDate(viewOrder.time)} at {fmtTime(viewOrder.time)}
                </p>
              </div>
              <div className="AllOrders-modal-head-right">
                <AllOrdersStatus status={viewOrder.status} />
                <button type="button" className="AllOrders-modal-close" onClick={() => setViewId(null)} aria-label="Close">
                  <CloseIcon size={18} />
                </button>
              </div>
            </div>

            <div className="AllOrders-modal-body">
              {viewOrder.status === "Cancelled" ? (
                <div className="AllOrders-cancelled-note">
                  <AlertIcon size={18} />
                  This order was cancelled{viewOrder.payStatus === "Refunded" ? " and the payment was refunded." : "."}
                </div>
              ) : (
                <ol className="AllOrders-steps" aria-label="Order progress">
                  {FLOW.map((s, i) => {
                    const cur = FLOW.indexOf(viewOrder.status);
                    return (
                      <li key={s} className={`AllOrders-step ${i < cur ? "is-done" : ""} ${i === cur ? "is-current" : ""}`}>
                        <span className="AllOrders-step-dot">{i <= cur ? <CheckIcon size={13} strokeWidth={3.2} /> : i + 1}</span>
                        <span className="AllOrders-step-label">{s}</span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="AllOrders-info-grid">
                <div className="AllOrders-info-card">
                  <h4>Customer</h4>
                  <div className="AllOrders-info-customer">
                    <AllOrdersAvatar order={viewOrder} large />
                    <div>
                      <strong>{viewOrder.customer}</strong>
                      <span>
                        <PhoneIcon size={13} /> {fmtPhone(viewOrder.phone)}
                      </span>
                    </div>
                  </div>
                  <p className="AllOrders-info-line">
                    <PinIcon size={14} /> {viewOrder.address}
                  </p>
                </div>
                <div className="AllOrders-info-card">
                  <h4>Restaurant &amp; payment</h4>
                  <p className="AllOrders-info-line">
                    <StoreIcon size={14} /> {viewOrder.restaurant}
                  </p>
                  <p className="AllOrders-info-line">
                    <MethodIcon method={viewOrder.method} /> {viewOrder.method}
                  </p>
                  <p className="AllOrders-info-line">
                    <AllOrdersPay status={viewOrder.payStatus} />
                  </p>
                </div>
              </div>

              <div className="AllOrders-bill">
                <h4>Items ordered</h4>
                <ul>
                  {viewOrder.items.map((it) => (
                    <li key={it.name}>
                      <AllOrdersFood name={it.name} size="sm" />
                      <span className="AllOrders-bill-name">
                        {it.name}
                        <small>
                          {it.qty} × {inr(it.price ?? MENU_MAP[it.name]?.price ?? 0)}
                        </small>
                      </span>
                      <strong>{inr((it.price ?? MENU_MAP[it.name]?.price ?? 0) * it.qty)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="AllOrders-bill-total">
                  <span>UNT Commission ({viewOrder.commissionPercent ?? 0}%)</span>
                  <strong style={{ color: "#ea580c" }}>- {inr(viewOrder.commissionAmount ?? 0)}</strong>
                </div>
                <div className="AllOrders-bill-total">
                  <span>Your Restaurant Earning</span>
                  <strong style={{ color: "#15803d" }}>{inr(viewOrder.restaurantEarning ?? 0)}</strong>
                </div>
                <div className="AllOrders-bill-total">
                  <span>Total amount</span>
                  <strong>{inr(viewOrder.totalAmount ?? orderTotal(viewOrder.items))}</strong>
                </div>
              </div>
            </div>

            <div className="AllOrders-modal-foot">
              {FLOW.indexOf(viewOrder.status) > -1 && FLOW.indexOf(viewOrder.status) < FLOW.length - 1 && (
                <button type="button" className="AllOrders-btn is-soft" onClick={() => advanceStatus(viewOrder)}>
                  Move to {FLOW[FLOW.indexOf(viewOrder.status) + 1]}
                </button>
              )}
              <button type="button" className="AllOrders-btn is-ghost" onClick={() => setViewId(null)}>
                Close
              </button>
              <button type="button" className="AllOrders-btn is-primary" onClick={() => openEdit(viewOrder)}>
                <EditIcon size={15} />
                Edit order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------ Edit modal ----------------------------- */}
      {editId && form && (
        <div className="AllOrders-overlay" onMouseDown={(e) => e.target === e.currentTarget && setEditId(null)}>
          <form className="AllOrders-modal is-wide" role="dialog" aria-modal="true" aria-labelledby="AllOrders-edit-title" onSubmit={handleSave} noValidate>
            <div className="AllOrders-modal-head">
              <div>
                <h3 id="AllOrders-edit-title" className="AllOrders-modal-title">
                  Edit Order #ORD-{editId}
                </h3>
                <p className="AllOrders-modal-sub">Update customer details, items and status.</p>
              </div>
              <button type="button" className="AllOrders-modal-close" onClick={() => setEditId(null)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="AllOrders-modal-body">
              <div className="AllOrders-grid-2">
                <div className="AllOrders-field">
                  <label htmlFor="AllOrders-f-customer">
                    Customer name <em>*</em>
                  </label>
                  <input
                    id="AllOrders-f-customer"
                    type="text"
                    value={form.customer}
                    maxLength={40}
                    className={errors.customer ? "has-error" : ""}
                    onChange={(e) => setField("customer", e.target.value)}
                  />
                  {errors.customer && <small className="AllOrders-error">{errors.customer}</small>}
                </div>
                <div className="AllOrders-field">
                  <label htmlFor="AllOrders-f-phone">
                    Phone number <em>*</em>
                  </label>
                  <input
                    id="AllOrders-f-phone"
                    type="text"
                    inputMode="numeric"
                    value={form.phone}
                    maxLength={10}
                    className={errors.phone ? "has-error" : ""}
                    onChange={(e) => setField("phone", e.target.value.replace(/\D/g, ""))}
                  />
                  {errors.phone && <small className="AllOrders-error">{errors.phone}</small>}
                </div>
              </div>

              <div className="AllOrders-grid-2">
                <div className="AllOrders-field">
                  <label>Restaurant</label>
                  <AllOrdersSelect value={form.restaurant} options={RESTAURANT_OPTIONS} label="Restaurant" onChange={(v) => setField("restaurant", v)} />
                </div>
                <div className="AllOrders-field">
                  <label>Payment method</label>
                  <AllOrdersSelect value={form.method} options={METHOD_OPTIONS} label="Payment method" onChange={(v) => setField("method", v)} />
                </div>
              </div>

              <div className="AllOrders-grid-2">
                <div className="AllOrders-field">
                  <label>Order status</label>
                  <AllOrdersSelect value={form.status} options={STATUS_OPTIONS} label="Order status" onChange={(v) => setField("status", v)} />
                </div>
                <div className="AllOrders-field">
                  <label>Payment status</label>
                  <AllOrdersSelect value={form.payStatus} options={PAY_OPTIONS} label="Payment status" onChange={(v) => setField("payStatus", v)} />
                </div>
              </div>

              <div className="AllOrders-field">
                <label>
                  Items <em>*</em>
                </label>
                <div className={`AllOrders-menu-grid ${errors.items ? "has-error" : ""}`}>
                  {MENU.map((m) => {
                    const q = form.qty[m.name] || 0;
                    return (
                      <div key={m.name} className={`AllOrders-menu-item ${q > 0 ? "is-selected" : ""}`}>
                        <AllOrdersFood name={m.name} size="sm" />
                        <span className="AllOrders-menu-name">
                          {m.name}
                          <small>{inr(m.price)}</small>
                        </span>
                        <span className="AllOrders-stepper">
                          <button type="button" onClick={() => setQty(m.name, -1)} disabled={q === 0} aria-label={`Remove one ${m.name}`}>
                            <MinusIcon size={13} strokeWidth={3} />
                          </button>
                          <b>{q}</b>
                          <button type="button" onClick={() => setQty(m.name, 1)} aria-label={`Add one ${m.name}`}>
                            <PlusIcon size={13} strokeWidth={3} />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
                {errors.items && <small className="AllOrders-error">{errors.items}</small>}
              </div>

              <div className="AllOrders-total-box">
                <span>Order total</span>
                <strong>{inr(formTotal)}</strong>
              </div>
            </div>

            <div className="AllOrders-modal-foot">
              <button type="button" className="AllOrders-btn is-ghost" onClick={() => setEditId(null)}>
                Cancel
              </button>
              <button type="submit" className="AllOrders-btn is-primary">
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ----------------------------- Delete modal ---------------------------- */}
      {deleteTarget && (
        <div className="AllOrders-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="AllOrders-modal is-confirm" role="alertdialog" aria-modal="true" aria-labelledby="AllOrders-del-title">
            <span className="AllOrders-confirm-icon">
              <AlertIcon size={28} />
            </span>
            <h3 id="AllOrders-del-title" className="AllOrders-modal-title">
              Delete order #ORD-{deleteTarget.id}?
            </h3>
            <p className="AllOrders-modal-sub">
              The order from {deleteTarget.customer} ({inr(deleteTarget.totalAmount ?? orderTotal(deleteTarget.items))}) will be removed permanently. This can't be undone.
            </p>
            <div className="AllOrders-modal-foot is-center">
              <button type="button" className="AllOrders-btn is-ghost" onClick={() => setDeleteTarget(null)}>
                Keep order
              </button>
              <button type="button" className="AllOrders-btn is-danger" onClick={confirmDelete}>
                Delete order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`AllOrders-toast is-${toast.type}`} role="status" aria-live="polite">
          <span className="AllOrders-toast-icon">{toast.type === "danger" ? <TrashIcon size={15} /> : <CheckIcon size={15} strokeWidth={3} />}</span>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default AllOrders;