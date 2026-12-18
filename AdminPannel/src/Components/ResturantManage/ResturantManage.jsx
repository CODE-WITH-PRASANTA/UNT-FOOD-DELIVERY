import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ResturantManage.css";

/* =====================================================
   Storage – the HireResturant form saves every submission
   here, this page reads / edits / deletes from it.
   NOTE: passwords are kept in localStorage only for this
   front-end demo. In a real project the server stores a
   hash and never sends a password back to the browser.
   ===================================================== */
const STORAGE_KEY = "hireResturantList";
const EVENT_NAME = "hireResturant:updated";

const readList = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

const writeList = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT_NAME));
};

/* =====================================================
   Demo data (loaded once, so the table is never empty
   on first visit). Delete it freely – it will not come
   back unless you press "Load demo data".
   ===================================================== */
const SEED_FLAG = "hireResturantSeeded";

const DEMO_BASE = [
  { name: "Spice Garden", owner: "Rohit Kumar", phone: "9876543210", mail: "spicegarden.in", cat: "north-indian", addr: "12 MG Road, Sector 14", city: "Gurugram", pin: "122001", status: "Approved", date: "2026-12-06", desc: "Family restaurant serving authentic North Indian curries, tandoori platters and fresh breads." },
  { name: "Dosa Darbar", owner: "Priya Sharma", phone: "9123456780", mail: "dosadarbar.in", cat: "south-indian", addr: "45 Anna Salai, T Nagar", city: "Chennai", pin: "600017", status: "Pending", date: "2026-12-06", desc: "Crispy dosas, fluffy idlis and filter coffee made with traditional recipes every morning." },
  { name: "Dragon Wok", owner: "Amit Das", phone: "9988776655", mail: "dragonwok.in", cat: "chinese", addr: "88 Park Street, Near Metro", city: "Kolkata", pin: "700016", status: "Pending", date: "2026-12-05", desc: "Indo Chinese kitchen known for hakka noodles, manchurian and spicy schezwan rice bowls." },
  { name: "Burger Barn", owner: "Sneha Patel", phone: "9012345678", mail: "burgerbarn.in", cat: "fast-food", addr: "21 CG Road, Navrangpura", city: "Ahmedabad", pin: "380009", status: "Approved", date: "2026-12-05", desc: "Juicy handcrafted burgers, loaded fries and thick shakes served hot within minutes." },
  { name: "Pizza Piazza", owner: "Deepak Sahu", phone: "9871234560", mail: "pizzapiazza.in", cat: "pizza-italian", addr: "9 FC Road, Shivajinagar", city: "Pune", pin: "411004", status: "Rejected", date: "2026-12-04", desc: "Wood fired pizzas, creamy pastas and garlic bread baked fresh in a stone oven." },
  { name: "Royal Biryani House", owner: "Neha Gupta", phone: "9765432101", mail: "royalbiryani.in", cat: "biryani", addr: "17 Banjara Hills Road No. 3", city: "Hyderabad", pin: "500034", status: "Approved", date: "2026-12-03", desc: "Slow cooked dum biryani with tender kebabs and rich gravies, loved by families and offices." },
  { name: "Sweet Crumbs Bakery", owner: "Arjun Mehta", phone: "9898989898", mail: "sweetcrumbs.in", cat: "bakery-desserts", addr: "5 Linking Road, Bandra West", city: "Mumbai", pin: "400050", status: "Pending", date: "2026-12-02", desc: "Custom cakes, buttery pastries and warm cookies baked fresh every single day." },
  { name: "Brew & Bean Cafe", owner: "Kavya Nair", phone: "9447001122", mail: "brewbean.in", cat: "cafe-beverages", addr: "33 Church Street, MG Road", city: "Bengaluru", pin: "560001", status: "Pending", date: "2026-12-01", desc: "Cozy cafe with single origin coffee, cold brews, sandwiches and quick evening snacks." },
  { name: "Chaat Chowk", owner: "Vikram Singh", phone: "9810012345", mail: "chaatchowk.in", cat: "street-food", addr: "Shop 4, Chandni Chowk Market", city: "Delhi", pin: "110006", status: "Approved", date: "2026-11-30", desc: "Street style chaat, golgappe and aloo tikki made in the classic Old Delhi way." },
  { name: "Green Bowl", owner: "Ananya Rao", phone: "9845098450", mail: "greenbowl.in", cat: "healthy", addr: "78 Jubilee Hills Check Post", city: "Hyderabad", pin: "500033", status: "Rejected", date: "2026-11-29", desc: "Fresh salad bowls, cold pressed juices and protein rich meals for health conscious diners." },
];

const buildDemo = () =>
  DEMO_BASE.map((d, i) => {
    const n = i + 1;
    const pdf = (label, kb) => ({ name: `${label}.pdf`, size: kb * 1024, type: "application/pdf" });
    const slugName = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return {
      id: `RST-${100000 + n}`,
      restaurantName: d.name,
      ownerName: d.owner,
      countryCode: "+91",
      supportNumber: d.phone,
      email: `${d.owner.split(" ")[0].toLowerCase()}@${d.mail}`,
      category: d.cat,
      address: d.addr,
      city: d.city,
      pinCode: d.pin,
      description: `<p>${d.desc}</p>`,
      status: d.status,
      createdAt: `${d.date}T10:30:00.000Z`,
      fssaiNumber: String(10000000000000 + n * 1234567),
      gstNumber: `${10 + n}ABCDE${1000 + n}F1Z5`,
      panNumber: `ABCDE${1000 + n}F`,
      bankDetails: String(123456780000 + n * 111),
      accountHolder: d.owner,
      ifscCode: "HDFC0001234",
      loginId: d.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.+|\.+$/g, "")
        .slice(0, 20),
      password: "Welcome@123",
      docs: {
        fssaiDoc: pdf(`${slugName}-fssai`, 220 + n * 11),
        gstDoc: pdf(`${slugName}-gst`, 180 + n * 9),
        panDoc: pdf(`${slugName}-pan`, 95 + n * 5),
        bankDoc: pdf(`${slugName}-bank-statement`, 410 + n * 17),
      },
    };
  });

const initialList = () => {
  const list = readList();
  if (list.length) return list;
  try {
    if (!localStorage.getItem(SEED_FLAG)) {
      const demo = buildDemo();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      localStorage.setItem(SEED_FLAG, "1");
      return demo;
    }
  } catch (e) {
    /* ignore */
  }
  return list;
};

/* =====================================================
   Icons
   ===================================================== */
const ICONS = {
  store: (<><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M10 20v-5h4v5" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  phone: (<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  tag: (<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.2" /></>),
  pin: (<><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>),
  building: (<><path d="M4 21V5l8-3v19" /><path d="M12 9h8v12" /><path d="M8 8v.01M8 12v.01M8 16v.01M16 13v.01M16 17v.01" /></>),
  card: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>),
  doc: (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></>),
  bank: (<><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18" /></>),
  shield: (<><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m8.5 12 2.5 2.5L16 9.5" /></>),
  file: (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6" /></>),
  list: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 8h10M7 12h10M7 16h6" /></>),
  utensils: (<><path d="M5 3v8a2 2 0 0 0 2 2v8" /><path d="M9 3v8a2 2 0 0 1-2 2" /><path d="M7 3v6" /><path d="M17 21V3c-2.5 1.5-4 4.5-4 8h4" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  chevron: (<path d="m6 9 6 6 6-6" />),
  chevronLeft: (<path d="m15 18-6-6 6-6" />),
  chevronRight: (<path d="m9 18 6-6-6-6" />),
  check: (<path d="m5 12 5 5 9-10" />),
  checkCircle: (<><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  xCircle: (<><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>),
  close: (<path d="M18 6 6 18M6 6l12 12" />),
  eye: (<><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: (<><path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-10-8-10-8a18 18 0 0 1 5-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 10 8 10 8a18 18 0 0 1-2.2 3.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" /></>),
  edit: (<><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>),
  trash: (<><path d="M3 6h18M8 6V4h8v2" /><path d="m6 6 1 14h10l1-14M10 11v5M14 11v5" /></>),
  alert: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.01" /></>),
  warning: (<><path d="M12 3 2 20h20z" /><path d="M12 10v5M12 17.5v.01" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  inbox: (<><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>),
  hash: (<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />),
  minus: (<path d="M6 12h12" />),
  refresh: (<><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></>),
  key: (<><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l3 3M14 9l2 2" /></>),
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  spark: (<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />),
};

const Icon = ({ name, size = 18, className = "" }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICONS[name]}
  </svg>
);

/* =====================================================
   Static data & helpers
   ===================================================== */
const COUNTRY_CODES = [
  { value: "+91", label: "+91", sub: "India", flag: "🇮🇳" },
  { value: "+1", label: "+1", sub: "United States", flag: "🇺🇸" },
  { value: "+44", label: "+44", sub: "United Kingdom", flag: "🇬🇧" },
  { value: "+971", label: "+971", sub: "UAE", flag: "🇦🇪" },
  { value: "+61", label: "+61", sub: "Australia", flag: "🇦🇺" },
  { value: "+65", label: "+65", sub: "Singapore", flag: "🇸🇬" },
  { value: "+880", label: "+880", sub: "Bangladesh", flag: "🇧🇩" },
  { value: "+977", label: "+977", sub: "Nepal", flag: "🇳🇵" },
];

const STATUS_OPTIONS = [
  { value: "Pending", label: "Pending", dot: true },
  { value: "Approved", label: "Approved", dot: true },
  { value: "Rejected", label: "Rejected", dot: true },
];

const DOC_LABELS = {
  fssaiDoc: "FSSAI Licence Document",
  gstDoc: "GST Certificate",
  panDoc: "PAN Card",
  bankDoc: "Bank Statement / Passbook",
};

/* Same rules as the HireResturant form */
const LOGIN_ID_RE = /^[a-z][a-z0-9._]{3,19}$/;
const MIN_PASSWORD = 8;
const RESERVED_IDS = ["admin", "root", "support", "restaurant", "owner", "superadmin", "test"];

const PAGE_SIZE = 6;
const AVATAR_TONES = [
  "linear-gradient(145deg,#ff9a3c,#ff6a00)",
  "linear-gradient(145deg,#3b82f6,#1d4ed8)",
  "linear-gradient(145deg,#4ade80,#16a34a)",
  "linear-gradient(145deg,#a78bfa,#7c3aed)",
  "linear-gradient(145deg,#f472b6,#db2777)",
  "linear-gradient(145deg,#22d3ee,#0891b2)",
];

const slug = (s) => String(s).toLowerCase().replace(/\s+/g, "-");

const categoryOf = (value, list = []) => list.find((c) => c.value === value) || null;

const formatDate = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

const formatBytes = (b) =>
  b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`;

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase() || "R";

const toneOf = (key = "") => {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) % 997;
  return AVATAR_TONES[h % AVATAR_TONES.length];
};

const maskAccount = (n = "") => (n.length > 4 ? `•••• •••• ${n.slice(-4)}` : n);

const htmlToText = (html = "") =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const textToHtml = (text) =>
  text
    .split(/\n+/)
    .filter((l) => l.trim())
    .map((l) => `<p>${escapeHtml(l.trim())}</p>`)
    .join("");

const sanitizeHtml = (html) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstChild;
  root.querySelectorAll("script,style,object,embed,link,meta,form,input,button").forEach((n) => n.remove());
  root.querySelectorAll("iframe").forEach((n) => {
    const src = n.getAttribute("src") || "";
    if (!/^https:\/\/(www\.youtube\.com\/embed\/|player\.vimeo\.com\/video\/)/.test(src)) n.remove();
  });
  root.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((a) => {
      const n = a.name.toLowerCase();
      const v = a.value.trim().toLowerCase();
      if (n.startsWith("on") || ((n === "href" || n === "src") && v.startsWith("javascript:"))) {
        el.removeAttribute(a.name);
      }
    });
  });
  return root.innerHTML;
};

const countWords = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/* ---- Password helpers ---- */
const getRules = (pw, loginId) => ({
  length: pw.length >= MIN_PASSWORD,
  mix: /[A-Za-z]/.test(pw) && /\d/.test(pw),
  special: /[^A-Za-z0-9]/.test(pw),
  noId: !(LOGIN_ID_RE.test(loginId) && pw.toLowerCase().includes(loginId)),
});

const getStrength = (pw, loginId) => {
  if (!pw) return { score: 0, label: "" };
  const r = getRules(pw, loginId);
  let score = 0;
  if (r.length) score += 1;
  if (r.mix) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (r.special || pw.length >= 12) score += 1;
  if (!r.length) score = Math.min(score, 1);
  if (!r.noId) score = Math.min(score, 1);
  return { score, label: ["", "Weak", "Fair", "Good", "Strong"][score] || "Weak" };
};

const generatePassword = () => {
  const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "@#$%&*!?"];
  const all = sets.join("");
  const rnd = (n) => {
    const a = new Uint32Array(1);
    window.crypto.getRandomValues(a);
    return a[0] % n;
  };
  const chars = sets.map((s) => s[rnd(s.length)]);
  while (chars.length < 12) chars.push(all[rnd(all.length)]);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = rnd(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

/* allItems + selfId are used to make sure the Login ID is unique */
const validateEdit = (f, allItems, selfId) => {
  const e = {};
  if (!f.restaurantName.trim()) e.restaurantName = "Restaurant name is required";
  if (!f.ownerName.trim()) e.ownerName = "Owner name is required";
  if (!f.supportNumber) e.supportNumber = "Support number is required";
  else if (!/^\d{10}$/.test(f.supportNumber)) e.supportNumber = "Enter a valid 10 digit number";
  if (!f.email.trim()) e.email = "Email address is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = "Enter a valid email address";
  if (!f.category) e.category = "Please select a category";
  if (!f.address.trim()) e.address = "Address is required";
  else if (f.address.trim().length < 10) e.address = "Please enter the full address";
  if (!f.city.trim()) e.city = "City is required";
  if (!f.pinCode) e.pinCode = "Pin code is required";
  else if (!/^\d{6}$/.test(f.pinCode)) e.pinCode = "Enter a valid 6 digit pin code";
  if (countWords(f.descriptionText) < 5) e.descriptionText = "Write at least 5 words";
  if (!/^\d{14}$/.test(f.fssaiNumber)) e.fssaiNumber = "FSSAI number must be 14 digits";
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(f.gstNumber)) e.gstNumber = "Enter a valid GST number";
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(f.panNumber)) e.panNumber = "Enter a valid PAN (ABCDE1234F)";
  if (!/^\d{9,18}$/.test(f.bankDetails)) e.bankDetails = "Account number must be 9 to 18 digits";
  if (!f.accountHolder.trim()) e.accountHolder = "Account holder name is required";
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifscCode)) e.ifscCode = "Enter a valid IFSC code";

  /* Login ID */
  if (!f.loginId) e.loginId = "Login ID is required";
  else if (!LOGIN_ID_RE.test(f.loginId))
    e.loginId = "Use 4–20 characters: letters, numbers, . or _ (start with a letter)";
  else if (RESERVED_IDS.includes(f.loginId)) e.loginId = "This Login ID is not available, try another";
  else if (allItems.some((i) => i.id !== selfId && (i.loginId || "").toLowerCase() === f.loginId))
    e.loginId = "This Login ID is already taken";

  /* Password – optional, blank keeps the current password */
  if (f.password || f.confirmPassword) {
    if (!f.password) e.password = "Enter the new password";
    else if (f.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters`;
    else if (!getRules(f.password, f.loginId).mix) e.password = "Include at least one letter and one number";
    else if (!getRules(f.password, f.loginId).noId) e.password = "Password must not contain the Login ID";

    if (!f.confirmPassword) e.confirmPassword = "Please confirm the new password";
    else if (f.password && f.confirmPassword !== f.password) e.confirmPassword = "Passwords do not match";
  }
  return e;
};

/* =====================================================
   Premium Dropdown
   ===================================================== */
const ResturantManageDropdown = ({
  value,
  options,
  onChange,
  placeholder = "Select",
  searchable = false,
  variant = "field",
  hasError = false,
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(-1);
  const [openUp, setOpenUp] = useState(false);
  const rootRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.sub || "").toLowerCase().includes(q)
    );
  }, [options, query]);

  useEffect(() => {
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const rect = rootRef.current.getBoundingClientRect();
    setOpenUp(window.innerHeight - rect.bottom < 300 && rect.top > 300);
    setQuery("");
    setCursor(options.findIndex((o) => o.value === value));
    if (searchable) setTimeout(() => searchRef.current && searchRef.current.focus(), 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && listRef.current && cursor >= 0) {
      const el = listRef.current.children[cursor];
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    }
  }, [cursor, open]);

  const choose = (opt) => {
    onChange(opt.value);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (visible[cursor]) choose(visible[cursor]);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`ResturantManage-dropdown ResturantManage-dropdown--${variant} ${
        open ? "ResturantManage-dropdown--open" : ""
      } ${hasError ? "ResturantManage-dropdown--error" : ""}`}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        id={id}
        className="ResturantManage-dropdownTrigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? (
          <span className="ResturantManage-dropdownValue">
            {selected.flag && <span className="ResturantManage-dropdownFlag">{selected.flag}</span>}
            {selected.dot && (
              <span className={`ResturantManage-dot ResturantManage-dot--${slug(selected.value)}`} />
            )}
            <span>{selected.label}</span>
          </span>
        ) : (
          <span className="ResturantManage-dropdownPlaceholder">{placeholder}</span>
        )}
        <Icon name="chevron" size={16} className="ResturantManage-dropdownChevron" />
      </button>

      <div className={`ResturantManage-dropdownMenu ${openUp ? "ResturantManage-dropdownMenu--up" : ""}`}>
        {searchable && (
          <div className="ResturantManage-dropdownSearch">
            <Icon name="search" size={15} />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
            />
          </div>
        )}
        <ul className="ResturantManage-dropdownList" role="listbox" ref={listRef}>
          {visible.length === 0 && <li className="ResturantManage-dropdownEmpty">No results found</li>}
          {visible.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                className={`ResturantManage-dropdownItem ${
                  o.value === value ? "ResturantManage-dropdownItem--selected" : ""
                } ${i === cursor ? "ResturantManage-dropdownItem--cursor" : ""}`}
                onMouseEnter={() => setCursor(i)}
                onClick={() => choose(o)}
              >
                {o.flag && <span className="ResturantManage-dropdownItemFlag">{o.flag}</span>}
                {o.dot && <span className={`ResturantManage-dot ResturantManage-dot--${slug(o.value)}`} />}
                <span className="ResturantManage-dropdownItemText">
                  <span className="ResturantManage-dropdownItemLabel">{o.label}</span>
                  {o.sub && <span className="ResturantManage-dropdownItemSub">{o.sub}</span>}
                </span>
                {o.value === value && <Icon name="check" size={16} className="ResturantManage-dropdownItemTick" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* =====================================================
   Modal shell (Esc, overlay click, scroll lock)
   ===================================================== */
const ResturantManageModal = ({ onClose, size = "md", children, labelledBy }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="ResturantManage-overlay" onMouseDown={onClose}>
      <div
        className={`ResturantManage-modal ResturantManage-modal--${size}`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        {children}
      </div>
    </div>
  );
};

/* Premium checkbox (supports the "some selected" state) */
const ResturantManageCheck = ({ checked, indeterminate = false, onChange, label }) => (
  <label className="ResturantManage-check">
    <input
      type="checkbox"
      className="ResturantManage-checkInput"
      checked={checked}
      onChange={onChange}
      aria-label={label}
    />
    <span
      className={`ResturantManage-checkBox ${
        indeterminate ? "ResturantManage-checkBox--indeterminate" : ""
      }`}
    >
      <Icon name={indeterminate ? "minus" : "check"} size={13} />
    </span>
  </label>
);

const StatusBadge = ({ status }) => (
  <span className={`ResturantManage-badge ResturantManage-status--${slug(status)}`}>
    <span className={`ResturantManage-dot ResturantManage-dot--${slug(status)}`} />
    {status}
  </span>
);

const InfoRow = ({ icon, label, value, mono = false }) => (
  <div className="ResturantManage-info">
    <span className="ResturantManage-infoIcon">
      <Icon name={icon} size={16} />
    </span>
    <div className="ResturantManage-infoText">
      <span className="ResturantManage-infoLabel">{label}</span>
      <span className={`ResturantManage-infoValue ${mono ? "ResturantManage-infoValue--mono" : ""}`}>
        {value || "-"}
      </span>
    </div>
  </div>
);

/* =====================================================
   View modal
   ===================================================== */
const ResturantManageView = ({ item, onClose, onEdit }) => {
  const cat = categoryOf(item.category);
  const docs = item.docs || {};
  const html = useMemo(() => sanitizeHtml(item.description), [item.description]);

  return (
    <ResturantManageModal onClose={onClose} size="lg" labelledBy="ResturantManage-viewTitle">
      <header className="ResturantManage-modalHead ResturantManage-modalHead--view">
        <span className="ResturantManage-modalAvatar" style={{ background: toneOf(item.id) }}>
          {initials(item.restaurantName)}
        </span>
        <div className="ResturantManage-modalHeadText">
          <h3 className="ResturantManage-modalTitle" id="ResturantManage-viewTitle">
            {item.restaurantName}
          </h3>
          <div className="ResturantManage-modalMeta">
            <span className="ResturantManage-idChip">{item.id}</span>
            <StatusBadge status={item.status} />
          </div>
        </div>
        <button type="button" className="ResturantManage-modalClose" onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
      </header>

      <div className="ResturantManage-modalBody">
        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="utensils" size={16} /> Basic Details
          </h4>
          <div className="ResturantManage-infoGrid">
            <InfoRow icon="user" label="Owner Name" value={item.ownerName} />
            <InfoRow icon="phone" label="Support Number" value={`${item.countryCode || ""} ${item.supportNumber}`} />
            <InfoRow icon="mail" label="Email Address" value={item.email} />
            <InfoRow icon="tag" label="Category" value={cat ? `${cat.flag} ${cat.label}` : item.category} />
            <InfoRow icon="calendar" label="Submitted On" value={formatDate(item.createdAt)} />
            <InfoRow icon="building" label="City" value={item.city} />
          </div>
        </section>

        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="lock" size={16} /> Login Credentials
          </h4>
          <div className="ResturantManage-infoGrid">
            <InfoRow icon="key" label="Login ID" value={item.loginId} mono />
            <InfoRow icon="lock" label="Password" value="••••••••••" />
          </div>
          {item.passwordUpdatedAt && (
            <p className="ResturantManage-note">Password last changed on {formatDate(item.passwordUpdatedAt)}</p>
          )}
        </section>

        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="pin" size={16} /> Address
          </h4>
          <div className="ResturantManage-infoGrid ResturantManage-infoGrid--one">
            <InfoRow icon="pin" label="Full Address" value={`${item.address}, ${item.city} - ${item.pinCode}`} />
          </div>
        </section>

        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="list" size={16} /> Description
          </h4>
          <div className="ResturantManage-description" dangerouslySetInnerHTML={{ __html: html }} />
        </section>

        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="shield" size={16} /> Verification Details
          </h4>
          <div className="ResturantManage-infoGrid">
            <InfoRow icon="card" label="FSSAI Licence No." value={item.fssaiNumber} />
            <InfoRow icon="doc" label="GST No." value={item.gstNumber} />
            <InfoRow icon="card" label="PAN" value={item.panNumber} />
            <InfoRow icon="bank" label="Bank Account" value={maskAccount(item.bankDetails)} />
            <InfoRow icon="user" label="Account Holder" value={item.accountHolder} />
            <InfoRow icon="bank" label="IFSC Code" value={item.ifscCode} />
          </div>
        </section>

        <section className="ResturantManage-section">
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="file" size={16} /> Uploaded Documents
          </h4>
          <ul className="ResturantManage-docList">
            {Object.keys(DOC_LABELS).map((k) => (
              <li className="ResturantManage-docItem" key={k}>
                <span className="ResturantManage-docIcon">
                  <Icon name="file" size={18} />
                </span>
                <span className="ResturantManage-docText">
                  <span className="ResturantManage-docLabel">{DOC_LABELS[k]}</span>
                  <span className="ResturantManage-docName">
                    {docs[k] ? `${docs[k].name} · ${formatBytes(docs[k].size)}` : "Not uploaded"}
                  </span>
                </span>
                {docs[k] && (
                  <span className="ResturantManage-docOk">
                    <Icon name="check" size={14} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="ResturantManage-modalFoot">
        <button type="button" className="ResturantManage-btn ResturantManage-btn--ghost" onClick={onClose}>
          Close
        </button>
        <button type="button" className="ResturantManage-btn ResturantManage-btn--primary" onClick={onEdit}>
          <Icon name="edit" size={16} /> Edit Restaurant
        </button>
      </footer>
    </ResturantManageModal>
  );
};

/* =====================================================
   Edit modal
   ===================================================== */
const FieldError = ({ message }) =>
  message ? (
    <p className="ResturantManage-error" role="alert">
      <Icon name="alert" size={13} />
      {message}
    </p>
  ) : null;

const FieldHint = ({ hint }) =>
  hint ? (
    <p className={`ResturantManage-hint ResturantManage-hint--${hint.tone || "info"}`}>
      {hint.tone === "ok" && <Icon name="check" size={13} />}
      {hint.text}
    </p>
  ) : null;

const EditField = ({ name, label, icon, value, onChange, error, hint, placeholder, full, inputMode, maxLength }) => (
  <div className={`ResturantManage-field ${full ? "ResturantManage-field--full" : ""}`}>
    <label className="ResturantManage-label" htmlFor={`ResturantManage-${name}`}>
      <Icon name={icon} size={15} />
      {label}
    </label>
    <div className={`ResturantManage-control ${error ? "ResturantManage-control--error" : ""}`}>
      <input
        id={`ResturantManage-${name}`}
        name={name}
        className="ResturantManage-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={name === "loginId" ? false : undefined}
        autoCapitalize={name === "loginId" ? "off" : undefined}
      />
    </div>
    {error ? <FieldError message={error} /> : <FieldHint hint={hint} />}
  </div>
);

const PasswordField = ({ name, label, value, onChange, error, hint, placeholder, show, onToggle }) => (
  <div className="ResturantManage-field">
    <label className="ResturantManage-label" htmlFor={`ResturantManage-${name}`}>
      <Icon name="lock" size={15} />
      {label}
    </label>
    <div className={`ResturantManage-control ${error ? "ResturantManage-control--error" : ""}`}>
      <input
        id={`ResturantManage-${name}`}
        name={name}
        type={show ? "text" : "password"}
        className="ResturantManage-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="new-password"
        spellCheck={false}
        autoCapitalize="off"
      />
      <button
        type="button"
        className="ResturantManage-eye"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
      >
        <Icon name={show ? "eyeOff" : "eye"} size={17} />
      </button>
    </div>
    {error ? <FieldError message={error} /> : <FieldHint hint={hint} />}
  </div>
);

const ResturantManageEdit = ({ item, allItems, onClose, onSave }) => {
  const originalText = useMemo(() => htmlToText(item.description), [item.description]);
  const [form, setForm] = useState({
    restaurantName: item.restaurantName || "",
    ownerName: item.ownerName || "",
    countryCode: item.countryCode || "+91",
    supportNumber: item.supportNumber || "",
    email: item.email || "",
    category: item.category || "",
    address: item.address || "",
    city: item.city || "",
    pinCode: item.pinCode || "",
    descriptionText: originalText,
    status: item.status || "Pending",
    fssaiNumber: item.fssaiNumber || "",
    gstNumber: item.gstNumber || "",
    panNumber: item.panNumber || "",
    bankDetails: item.bankDetails || "",
    accountHolder: item.accountHolder || "",
    ifscCode: item.ifscCode || "",
    loginId: item.loginId || "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const bodyRef = useRef(null);

  const clearError = (name) =>
    setErrors((p) => {
      if (!p[name]) return p;
      const n = { ...p };
      delete n[name];
      return n;
    });

  const setValue = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }));
    clearError(name);
    if (name === "password") clearError("confirmPassword");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === "supportNumber") v = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pinCode") v = value.replace(/\D/g, "").slice(0, 6);
    if (name === "fssaiNumber") v = value.replace(/\D/g, "").slice(0, 14);
    if (name === "bankDetails") v = value.replace(/\D/g, "").slice(0, 18);
    if (name === "gstNumber") v = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15);
    if (name === "panNumber") v = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    if (name === "ifscCode") v = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11);
    if (name === "loginId") v = value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 20);
    setValue(name, v);
  };

  /* ---- Login ID live hint ---- */
  const idFormatOk = LOGIN_ID_RE.test(form.loginId);
  const idReserved = RESERVED_IDS.includes(form.loginId);
  const idTaken =
    idFormatOk &&
    allItems.some((i) => i.id !== item.id && (i.loginId || "").toLowerCase() === form.loginId);
  let idHint = { tone: "info", text: "Used to sign in to the restaurant panel" };
  if (form.loginId) {
    if (idReserved) idHint = { tone: "bad", text: "This Login ID is not available, try another" };
    else if (idTaken) idHint = { tone: "bad", text: "This Login ID is already taken" };
    else if (idFormatOk) idHint = { tone: "ok", text: "Login ID is available" };
    else idHint = { tone: "info", text: "4–20 characters, start with a letter" };
  }

  /* ---- Password helpers ---- */
  const rules = getRules(form.password, form.loginId);
  const strength = getStrength(form.password, form.loginId);
  const matchOk = form.confirmPassword && form.confirmPassword === form.password;
  const pwBlank = !form.password && !form.confirmPassword;

  const ruleItems = [
    { key: "length", text: `At least ${MIN_PASSWORD} characters`, ok: rules.length },
    { key: "mix", text: "One letter and one number", ok: rules.mix },
    { key: "noId", text: "Does not contain the Login ID", ok: !!form.password && rules.noId },
    { key: "special", text: "A symbol like @ # $ (recommended)", ok: rules.special },
  ];

  const handleGenerate = () => {
    const pw = generatePassword();
    setValue("password", pw);
    setValue("confirmPassword", pw);
    setShowPw(true);
  };

  const submit = (e) => {
    e.preventDefault();
    if (saving) return;
    const errs = validateEdit(form, allItems, item.id);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first =
        bodyRef.current &&
        bodyRef.current.querySelector(
          ".ResturantManage-control--error, .ResturantManage-dropdown--error, textarea[aria-invalid='true']"
        );
      if (first && first.scrollIntoView) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSaving(true);
    setTimeout(() => {
      // eslint-disable-next-line no-unused-vars
      const { descriptionText, password, confirmPassword, ...rest } = form;
      const description =
        descriptionText.trim() === originalText ? item.description : textToHtml(descriptionText);
      const updated = { ...item, ...rest, description, updatedAt: new Date().toISOString() };
      if (password) {
        updated.password = password; // blank = keep the current password
        updated.passwordUpdatedAt = new Date().toISOString();
      }
      onSave(updated);
    }, 600);
  };

  return (
    <ResturantManageModal onClose={onClose} size="lg" labelledBy="ResturantManage-editTitle">
      <form onSubmit={submit} noValidate autoComplete="off" className="ResturantManage-modalForm">
        <header className="ResturantManage-modalHead">
          <span className="ResturantManage-modalIcon ResturantManage-modalIcon--blue">
            <Icon name="edit" size={22} />
          </span>
          <div className="ResturantManage-modalHeadText">
            <h3 className="ResturantManage-modalTitle" id="ResturantManage-editTitle">
              Edit Restaurant
            </h3>
            <p className="ResturantManage-modalSub">Update details for {item.id}</p>
          </div>
          <button type="button" className="ResturantManage-modalClose" onClick={onClose} aria-label="Close">
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="ResturantManage-modalBody" ref={bodyRef}>
          <h4 className="ResturantManage-sectionTitle">
            <Icon name="utensils" size={16} /> Restaurant Details
          </h4>
          <div className="ResturantManage-formGrid">
            <EditField name="restaurantName" label="Restaurant Name" icon="store" value={form.restaurantName} onChange={handleChange} error={errors.restaurantName} placeholder="Enter restaurant name" />
            <EditField name="ownerName" label="Owner Name" icon="user" value={form.ownerName} onChange={handleChange} error={errors.ownerName} placeholder="Enter owner name" />

            <div className="ResturantManage-field">
              <label className="ResturantManage-label" htmlFor="ResturantManage-supportNumber">
                <Icon name="phone" size={15} />
                Support Number
              </label>
              <div className="ResturantManage-phone">
                <ResturantManageDropdown
                  variant="compact"
                  value={form.countryCode}
                  options={COUNTRY_CODES}
                  onChange={(v) => setValue("countryCode", v)}
                />
                <div className={`ResturantManage-control ResturantManage-control--phone ${errors.supportNumber ? "ResturantManage-control--error" : ""}`}>
                  <input
                    id="ResturantManage-supportNumber"
                    name="supportNumber"
                    className="ResturantManage-input"
                    value={form.supportNumber}
                    onChange={handleChange}
                    placeholder="10 digit number"
                    inputMode="numeric"
                    autoComplete="off"
                  />
                </div>
              </div>
              <FieldError message={errors.supportNumber} />
            </div>

            <EditField name="email" label="Email Address" icon="mail" value={form.email} onChange={handleChange} error={errors.email} placeholder="Enter email address" />

            <div className="ResturantManage-field">
              <label className="ResturantManage-label" htmlFor="ResturantManage-category">
                <Icon name="tag" size={15} />
                Category
              </label>
              <ResturantManageDropdown
                id="ResturantManage-category"
                value={form.category}
                options={CATEGORIES}
                onChange={(v) => setValue("category", v)}
                placeholder="Select Category"
                searchable
                hasError={!!errors.category}
              />
              <FieldError message={errors.category} />
            </div>

            <div className="ResturantManage-field">
              <label className="ResturantManage-label">
                <Icon name="shield" size={15} />
                Status
              </label>
              <ResturantManageDropdown
                value={form.status}
                options={STATUS_OPTIONS}
                onChange={(v) => setValue("status", v)}
              />
            </div>

            <EditField name="address" label="Address" icon="pin" value={form.address} onChange={handleChange} error={errors.address} placeholder="Enter full address" full />
            <EditField name="city" label="City" icon="building" value={form.city} onChange={handleChange} error={errors.city} placeholder="Enter city" />
            <EditField name="pinCode" label="Pin Code" icon="pin" value={form.pinCode} onChange={handleChange} error={errors.pinCode} placeholder="6 digit pin code" inputMode="numeric" />

            <div className="ResturantManage-field ResturantManage-field--full">
              <label className="ResturantManage-label" htmlFor="ResturantManage-descriptionText">
                <Icon name="list" size={15} />
                Description
              </label>
              <textarea
                id="ResturantManage-descriptionText"
                className={`ResturantManage-textarea ${errors.descriptionText ? "ResturantManage-textarea--error" : ""}`}
                rows={4}
                value={form.descriptionText}
                aria-invalid={!!errors.descriptionText}
                onChange={(e) => setValue("descriptionText", e.target.value)}
                placeholder="Write restaurant description here..."
              />
              <FieldError message={errors.descriptionText} />
            </div>
          </div>

          {/* ---------- Login credentials ---------- */}
          <h4 className="ResturantManage-sectionTitle ResturantManage-sectionTitle--spaced">
            <Icon name="lock" size={16} /> Login Credentials
          </h4>
          <div className="ResturantManage-formGrid">
            <EditField
              name="loginId"
              label="Login ID"
              icon="key"
              value={form.loginId}
              onChange={handleChange}
              error={errors.loginId}
              hint={idHint}
              placeholder="e.g. spice.garden"
              maxLength={20}
              full
            />
            <PasswordField
              name="password"
              label="New Password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              hint={pwBlank ? { tone: "info", text: "Leave blank to keep the current password" } : null}
              placeholder="Enter new password"
              show={showPw}
              onToggle={() => setShowPw((s) => !s)}
            />
            <PasswordField
              name="confirmPassword"
              label="Confirm New Password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              hint={matchOk ? { tone: "ok", text: "Passwords match" } : null}
              placeholder="Re-enter new password"
              show={showPw}
              onToggle={() => setShowPw((s) => !s)}
            />

            <aside className="ResturantManage-pwPanel" aria-label="Password strength and rules">
              <div className="ResturantManage-pwPanelCol">
                <div className="ResturantManage-pwPanelHead">
                  <span className="ResturantManage-pwPanelTitle">Password strength</span>
                  <span
                    className={`ResturantManage-strengthLabel ResturantManage-strengthLabel--l${strength.score}`}
                    aria-live="polite"
                  >
                    {strength.label || "Not changed"}
                  </span>
                </div>
                <div className="ResturantManage-strengthBars">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={n}
                      className={`ResturantManage-strengthBar ${
                        n <= strength.score ? `ResturantManage-strengthBar--l${strength.score}` : ""
                      }`}
                    />
                  ))}
                </div>
                <button type="button" className="ResturantManage-gen" onClick={handleGenerate}>
                  <Icon name="spark" size={15} />
                  Generate strong password
                </button>
              </div>

              <ul className="ResturantManage-rules">
                {ruleItems.map((r) => (
                  <li key={r.key} className={`ResturantManage-rule ${r.ok ? "ResturantManage-rule--ok" : ""}`}>
                    <span className="ResturantManage-ruleDot">{r.ok && <Icon name="check" size={11} />}</span>
                    {r.text}
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          <h4 className="ResturantManage-sectionTitle ResturantManage-sectionTitle--spaced">
            <Icon name="shield" size={16} /> Verification Details
          </h4>
          <div className="ResturantManage-formGrid">
            <EditField name="fssaiNumber" label="FSSAI Licence No." icon="card" value={form.fssaiNumber} onChange={handleChange} error={errors.fssaiNumber} placeholder="14 digit number" inputMode="numeric" />
            <EditField name="gstNumber" label="GST No." icon="doc" value={form.gstNumber} onChange={handleChange} error={errors.gstNumber} placeholder="15 character GST" />
            <EditField name="panNumber" label="PAN" icon="card" value={form.panNumber} onChange={handleChange} error={errors.panNumber} placeholder="ABCDE1234F" />
            <EditField name="bankDetails" label="Bank Account No." icon="bank" value={form.bankDetails} onChange={handleChange} error={errors.bankDetails} placeholder="Account number" inputMode="numeric" />
            <EditField name="accountHolder" label="Account Holder" icon="user" value={form.accountHolder} onChange={handleChange} error={errors.accountHolder} placeholder="Account holder name" />
            <EditField name="ifscCode" label="IFSC Code" icon="bank" value={form.ifscCode} onChange={handleChange} error={errors.ifscCode} placeholder="SBIN0001234" />
          </div>
        </div>

        <footer className="ResturantManage-modalFoot">
          <button type="button" className="ResturantManage-btn ResturantManage-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="ResturantManage-btn ResturantManage-btn--primary" disabled={saving}>
            {saving ? (
              <>
                <span className="ResturantManage-spinner" /> Saving...
              </>
            ) : (
              <>
                <Icon name="check" size={16} /> Save Changes
              </>
            )}
          </button>
        </footer>
      </form>
    </ResturantManageModal>
  );
};

/* =====================================================
   Delete modal
   ===================================================== */
const ResturantManageDelete = ({ item, onClose, onConfirm }) => {
  const [busy, setBusy] = useState(false);

  const confirm = () => {
    setBusy(true);
    setTimeout(() => onConfirm(item.id), 500);
  };

  return (
    <ResturantManageModal onClose={busy ? () => {} : onClose} size="sm" labelledBy="ResturantManage-deleteTitle">
      <div className="ResturantManage-confirm">
        <span className="ResturantManage-confirmIcon">
          <Icon name="warning" size={34} />
        </span>
        <h3 className="ResturantManage-confirmTitle" id="ResturantManage-deleteTitle">
          Delete Restaurant?
        </h3>
        <p className="ResturantManage-confirmText">
          You are about to delete <strong>{item.restaurantName}</strong> ({item.id}). Its login will stop working.
          This action cannot be undone.
        </p>
        <div className="ResturantManage-confirmActions">
          <button type="button" className="ResturantManage-btn ResturantManage-btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="ResturantManage-btn ResturantManage-btn--danger" onClick={confirm} disabled={busy}>
            {busy ? (
              <>
                <span className="ResturantManage-spinner" /> Deleting...
              </>
            ) : (
              <>
                <Icon name="trash" size={16} /> Yes, Delete
              </>
            )}
          </button>
        </div>
      </div>
    </ResturantManageModal>
  );
};

/* =====================================================
   Bulk delete modal
   ===================================================== */
const ResturantManageBulkDelete = ({ count, onClose, onConfirm }) => {
  const [busy, setBusy] = useState(false);

  const confirm = () => {
    setBusy(true);
    setTimeout(onConfirm, 500);
  };

  return (
    <ResturantManageModal onClose={busy ? () => {} : onClose} size="sm" labelledBy="ResturantManage-bulkTitle">
      <div className="ResturantManage-confirm">
        <span className="ResturantManage-confirmIcon">
          <Icon name="warning" size={34} />
        </span>
        <h3 className="ResturantManage-confirmTitle" id="ResturantManage-bulkTitle">
          Delete {count} {count === 1 ? "restaurant" : "restaurants"}?
        </h3>
        <p className="ResturantManage-confirmText">
          All selected restaurants will be removed permanently. This action cannot be undone.
        </p>
        <div className="ResturantManage-confirmActions">
          <button type="button" className="ResturantManage-btn ResturantManage-btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="ResturantManage-btn ResturantManage-btn--danger" onClick={confirm} disabled={busy}>
            {busy ? (
              <>
                <span className="ResturantManage-spinner" /> Deleting...
              </>
            ) : (
              <>
                <Icon name="trash" size={16} /> Delete All
              </>
            )}
          </button>
        </div>
      </div>
    </ResturantManageModal>
  );
};

/* =====================================================
   Main component
   ===================================================== */
const ResturantManage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // { type: 'view' | 'edit' | 'delete', id }
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/restaurants`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setItems(
            json.data.map((r) => ({
              ...r,
              id: r._id,
            }))
          );
        }
      })
      .catch(() => setItems([]));

    fetch(`${import.meta.env.VITE_API_URL}/categories`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setCategories(
            json.data
              .filter((c) => c.status !== "inactive")
              .map((c) => ({
                value: c.name,
                label: c.name,
                sub: c.subtitle || "",
                flag: c.emoji || "",
              }))
          );
        }
      })
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    setPage(1);
    setSelected([]);
  }, [search, category, status]);

  /* drop selected ids that no longer exist (after delete / sync) */
  useEffect(() => {
    setSelected((prev) => {
      const ids = new Set(items.map((i) => i.id));
      const next = prev.filter((id) => ids.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [items]);

  const stats = useMemo(
    () => ({
      total: items.length,
      pending: items.filter((i) => i.status === "Pending").length,
      approved: items.filter((i) => i.status === "Approved").length,
      rejected: items.filter((i) => i.status === "Rejected").length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((i) => {
        const mq =
          !q ||
          [i.restaurantName, i.ownerName, i.email, i.id, i.city, i.loginId]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q));
        const mc = category === "All" || i.category === category;
        const ms = status === "All" || i.status === status;
        return mq && mc && ms;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [items, search, category, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);
  const showingFrom = filtered.length ? start + 1 : 0;
  const showingTo = start + pageItems.length;

  const current = modal && modal.id ? items.find((i) => i.id === modal.id) : null;

  /* ---------- selection ---------- */
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const pageSelectedCount = pageItems.filter((r) => selectedSet.has(r.id)).length;
  const allPageSelected = pageItems.length > 0 && pageSelectedCount === pageItems.length;
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected;
  const allFilteredSelected = filtered.length > 0 && filtered.every((r) => selectedSet.has(r.id));

  const toggleRow = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const togglePage = () => {
    const ids = pageItems.map((r) => r.id);
    setSelected((prev) =>
      allPageSelected ? prev.filter((id) => !ids.includes(id)) : Array.from(new Set([...prev, ...ids]))
    );
  };

  const selectAllFiltered = () => setSelected(filtered.map((r) => r.id));
  const clearSelection = () => setSelected([]);

  const toggleStatus = async (r) => {
    const nextStatus = r.status === "Approved" ? "Pending" : "Approved";
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/restaurants/${r.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Failed to update status");
      setItems((prev) =>
        prev.map((i) => (i.id === r.id ? { ...i, status: json.data?.status || nextStatus } : i))
      );
      setToast({
        type: "success",
        text: `${r.restaurantName || "Restaurant"} marked as ${nextStatus}`,
      });
    } catch (err) {
      setToast({ type: "danger", text: err.message || "Failed to update status" });
    }
  };

  const bulkStatus = async (newStatus) => {
    const ids = [...selected];
    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`${import.meta.env.VITE_API_URL}/restaurants/${id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          })
        )
      );
      const idSet = new Set(ids);
      setItems((prev) =>
        prev.map((i) => (idSet.has(i.id) ? { ...i, status: newStatus } : i))
      );
      setToast({
        type: "success",
        text: `${ids.length} ${ids.length === 1 ? "restaurant" : "restaurants"} marked as ${newStatus}`,
      });
      setSelected([]);
    } catch {
      setToast({ type: "danger", text: "Failed to update status" });
    }
  };

  const handleBulkDelete = async () => {
    const ids = [...selected];
    try {
      await Promise.all(
        ids.map((id) =>
          fetch(`${import.meta.env.VITE_API_URL}/restaurants/${id}`, { method: "DELETE" })
        )
      );
      const idSet = new Set(ids);
      setItems((prev) => prev.filter((i) => !idSet.has(i.id)));
      setModal(null);
      setToast({ type: "danger", text: `${ids.length} ${ids.length === 1 ? "restaurant" : "restaurants"} deleted` });
      setSelected([]);
    } catch {
      setToast({ type: "danger", text: "Failed to delete restaurants" });
    }
  };

  const closeModal = () => setModal(null);

  const openEditPage = (restaurant) => {
    setModal(null);
    navigate(`/restaurants/hire?id=${restaurant._id || restaurant.id}`, {
      state: { restaurant },
    });
  };

  const openDetailsPage = (restaurant) => {
    setModal(null);
    navigate(`/restaurants/${restaurant._id || restaurant.id}`, {
      state: { restaurant },
    });
  };

  const handleDelete = async (id) => {
    const target = items.find((i) => i.id === id);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/restaurants/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setItems((prev) => prev.filter((i) => i.id !== id));
      setModal(null);
      setToast({ type: "danger", text: `${target ? target.restaurantName : "Restaurant"} deleted` });
    } catch {
      setToast({ type: "danger", text: "Could not delete restaurant" });
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setStatus("All");
  };

  const categoryOptions = [{ value: "All", label: "All Categories" }, ...categories];
  const statusFilterOptions = [{ value: "All", label: "All Status" }, ...STATUS_OPTIONS];

  const STAT_CARDS = [
    { key: "total", label: "Total Restaurants", value: stats.total, icon: "store", tone: "orange" },
    { key: "pending", label: "Pending", value: stats.pending, icon: "clock", tone: "blue" },
    { key: "approved", label: "Approved", value: stats.approved, icon: "checkCircle", tone: "green" },
    { key: "rejected", label: "Rejected", value: stats.rejected, icon: "xCircle", tone: "red" },
  ];

  return (
    <section className="ResturantManage">
      {/* ---------- Stats ---------- */}
      <div className="ResturantManage-stats">
        {STAT_CARDS.map((s) => (
          <article key={s.key} className="ResturantManage-statCard">
            <span className={`ResturantManage-statIcon ResturantManage-statIcon--${s.tone}`}>
              <Icon name={s.icon} size={26} />
            </span>
            <div className="ResturantManage-statInfo">
              <p className="ResturantManage-statLabel">{s.label}</p>
              <h3 className="ResturantManage-statValue">{s.value}</h3>
            </div>
          </article>
        ))}
      </div>

      {/* ---------- Table card ---------- */}
      <div className="ResturantManage-card">
        <header className="ResturantManage-toolbar">
          <div className="ResturantManage-title">
            <span className="ResturantManage-titleIcon">
              <Icon name="utensils" size={26} />
            </span>
            <div className="ResturantManage-titleText">
              <h2 className="ResturantManage-heading">Manage Restaurants</h2>
              <p className="ResturantManage-subheading">All submitted restaurants appear here</p>
            </div>
          </div>

          <div className="ResturantManage-tools">
            <label className="ResturantManage-search">
              <Icon name="search" size={18} />
              <input
                type="text"
                className="ResturantManage-searchInput"
                placeholder="Search by name, owner, email, Login ID or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button type="button" className="ResturantManage-searchClear" onClick={() => setSearch("")} aria-label="Clear search">
                  <Icon name="close" size={13} />
                </button>
              )}
            </label>
            <div className="ResturantManage-toolSelect">
              <ResturantManageDropdown
                variant="filter"
                value={category}
                options={categoryOptions}
                onChange={setCategory}
                searchable
              />
            </div>
            <div className="ResturantManage-toolSelect ResturantManage-toolSelect--small">
              <ResturantManageDropdown
                variant="filter"
                value={status}
                options={statusFilterOptions}
                onChange={setStatus}
              />
            </div>
          </div>
        </header>

        {/* ---------- Bulk action bar ---------- */}
        {selected.length > 0 && (
          <div className="ResturantManage-bulk" role="region" aria-label="Bulk actions">
            <div className="ResturantManage-bulkInfo">
              <span className="ResturantManage-bulkCount">{selected.length}</span>
              <span className="ResturantManage-bulkText">
                {selected.length === 1 ? "restaurant" : "restaurants"} selected
              </span>
              {allPageSelected && !allFilteredSelected && filtered.length > pageItems.length && (
                <button type="button" className="ResturantManage-bulkLink" onClick={selectAllFiltered}>
                  Select all {filtered.length}
                </button>
              )}
              <button type="button" className="ResturantManage-bulkLink" onClick={clearSelection}>
                Clear
              </button>
            </div>
            <div className="ResturantManage-bulkActions">
              <button type="button" className="ResturantManage-bulkBtn ResturantManage-bulkBtn--approve" onClick={() => bulkStatus("Approved")}>
                <Icon name="checkCircle" size={16} /> Approve
              </button>
              <button type="button" className="ResturantManage-bulkBtn ResturantManage-bulkBtn--pending" onClick={() => bulkStatus("Pending")}>
                <Icon name="clock" size={16} /> Pending
              </button>
              <button type="button" className="ResturantManage-bulkBtn ResturantManage-bulkBtn--reject" onClick={() => bulkStatus("Rejected")}>
                <Icon name="xCircle" size={16} /> Reject
              </button>
              <button type="button" className="ResturantManage-bulkBtn ResturantManage-bulkBtn--delete" onClick={() => setModal({ type: "bulkDelete" })}>
                <Icon name="trash" size={16} /> Delete
              </button>
            </div>
          </div>
        )}

        {/* ---------- Select all (shown on small screens where the header is hidden) ---------- */}
        {pageItems.length > 0 && (
          <div className="ResturantManage-mobileSelect">
            <ResturantManageCheck
              checked={allPageSelected}
              indeterminate={somePageSelected}
              onChange={togglePage}
              label="Select all restaurants on this page"
            />
            <span className="ResturantManage-mobileSelectText">Select all on this page</span>
          </div>
        )}

        <div className="ResturantManage-tableWrap">
          <table className="ResturantManage-table">
            <thead className="ResturantManage-thead">
              <tr>
                <th className="ResturantManage-th ResturantManage-th--check">
                  <ResturantManageCheck
                    checked={allPageSelected}
                    indeterminate={somePageSelected}
                    onChange={togglePage}
                    label="Select all restaurants on this page"
                  />
                </th>
                <th className="ResturantManage-th ResturantManage-th--index">#</th>
                <th className="ResturantManage-th">Restaurant</th>
                <th className="ResturantManage-th">Owner</th>
                <th className="ResturantManage-th">Category</th>
                <th className="ResturantManage-th">Contact</th>
                <th className="ResturantManage-th">Login ID</th>
                <th className="ResturantManage-th">City</th>
                <th className="ResturantManage-th">Commission</th>
                <th className="ResturantManage-th">Status</th>
                <th className="ResturantManage-th">Submitted</th>
                <th className="ResturantManage-th ResturantManage-th--action">Action</th>
              </tr>
            </thead>

            <tbody className="ResturantManage-tbody">
              {pageItems.length === 0 && (
                <tr className="ResturantManage-row ResturantManage-row--empty">
                  <td className="ResturantManage-empty" colSpan={11}>
                    <div className="ResturantManage-emptyBox">
                      <span className="ResturantManage-emptyIcon">
                        <Icon name={items.length ? "search" : "inbox"} size={34} />
                      </span>
                      <p className="ResturantManage-emptyTitle">
                        {items.length ? "No restaurants match your filters" : "No restaurants yet"}
                      </p>
                      <p className="ResturantManage-emptyText">
                        {items.length
                          ? "Try a different search or clear the filters."
                          : "Submit a restaurant from the form and it will show up here."}
                      </p>
                      {items.length > 0 ? (
                        <button type="button" className="ResturantManage-btn ResturantManage-btn--primary ResturantManage-btn--sm" onClick={clearFilters}>
                          Clear filters
                        </button>
                      ) : (
                        <button type="button" className="ResturantManage-btn ResturantManage-btn--primary ResturantManage-btn--sm" onClick={() => navigate("/restaurants/hire")}>
                          Hire Restaurant
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {pageItems.map((r, i) => {
                const cat = categoryOf(r.category, categories);
                return (
                  <tr
                    className={`ResturantManage-row ${selectedSet.has(r.id) ? "ResturantManage-row--selected" : ""}`}
                    key={r.id}
                  >
                    <td className="ResturantManage-td ResturantManage-td--check" data-label="Select">
                      <ResturantManageCheck
                        checked={selectedSet.has(r.id)}
                        onChange={() => toggleRow(r.id)}
                        label={`Select ${r.restaurantName}`}
                      />
                    </td>
                    <td className="ResturantManage-td ResturantManage-td--index" data-label="No.">
                      {start + i + 1}
                    </td>
                    <td className="ResturantManage-td ResturantManage-td--name" data-label="Restaurant">
                      <button
                        type="button"
                        className="ResturantManage-restaurant ResturantManage-restaurantLink"
                        onClick={() => openDetailsPage(r)}
                        title={`View ${r.restaurantName} & foods`}
                      >
                        <span className="ResturantManage-avatar" style={{ background: toneOf(r.id) }}>
                          {initials(r.restaurantName)}
                        </span>
                        <span className="ResturantManage-restaurantText">
                          <span className="ResturantManage-restaurantName">{r.restaurantName}</span>
                          <span className="ResturantManage-restaurantId">{r.id}</span>
                        </span>
                      </button>
                    </td>
                    <td className="ResturantManage-td" data-label="Owner">
                      {r.ownerName}
                    </td>
                    <td className="ResturantManage-td" data-label="Category">
                      <span className="ResturantManage-category">
                        {cat && <span>{cat.flag}</span>}
                        {cat ? cat.label : r.category}
                      </span>
                    </td>
                    <td className="ResturantManage-td ResturantManage-td--contact" data-label="Contact">
                      <span className="ResturantManage-contact">
                        <span>{`${r.countryCode || ""} ${r.supportNumber}`}</span>
                        <span className="ResturantManage-contactMail">{r.email}</span>
                      </span>
                    </td>
                    <td className="ResturantManage-td" data-label="Login ID">
                      {r.loginId ? (
                        <span className="ResturantManage-login">{r.loginId}</span>
                      ) : (
                        <span className="ResturantManage-loginMissing">Not set</span>
                      )}
                    </td>
                    <td className="ResturantManage-td" data-label="City">
                      {r.city}
                    </td>
                    <td className="ResturantManage-td" data-label="Commission">
                      <span className="ResturantManage-commissionBadge">{r.commissionPercent ?? 10}%</span>
                    </td>
                    <td className="ResturantManage-td" data-label="Status">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={r.status === "Approved"}
                        aria-label={`Toggle status for ${r.restaurantName}`}
                        className={`ResturantManage-switch ${r.status === "Approved" ? "is-on" : ""}`}
                        onClick={() => toggleStatus(r)}
                        title={r.status}
                      >
                        <span />
                      </button>
                    </td>
                    <td className="ResturantManage-td ResturantManage-td--date" data-label="Submitted">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="ResturantManage-td ResturantManage-td--action" data-label="Action">
                      <div className="ResturantManage-actions">
                        <button type="button" className="ResturantManage-actionBtn ResturantManage-actionBtn--view" onClick={() => openDetailsPage(r)} aria-label={`View ${r.restaurantName}`} title="View Restaurant & Foods">
                          <Icon name="eye" size={16} />
                        </button>
                        <button type="button" className="ResturantManage-actionBtn ResturantManage-actionBtn--edit" onClick={() => openEditPage(r)} aria-label={`Edit ${r.restaurantName}`} title="Edit">
                          <Icon name="edit" size={16} />
                        </button>
                        <button type="button" className="ResturantManage-actionBtn ResturantManage-actionBtn--delete" onClick={() => setModal({ type: "delete", id: r.id })} aria-label={`Delete ${r.restaurantName}`} title="Delete">
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <footer className="ResturantManage-footer">
          <p className="ResturantManage-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} entries
          </p>
          <div className="ResturantManage-pagination">
            <button type="button" className="ResturantManage-pageBtn" disabled={safePage === 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
              <Icon name="chevronLeft" size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className={`ResturantManage-pageBtn ${n === safePage ? "ResturantManage-pageBtn--active" : ""}`} onClick={() => setPage(n)}>
                {n}
              </button>
            ))}
            <button type="button" className="ResturantManage-pageBtn" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
              <Icon name="chevronRight" size={16} />
            </button>
          </div>
        </footer>
      </div>

      {/* ---------- Modals ---------- */}
      {modal && current && modal.type === "view" && (
        <ResturantManageView item={current} onClose={closeModal} onEdit={() => openEditPage(current)} />
      )}
      {modal && current && modal.type === "delete" && (
        <ResturantManageDelete item={current} onClose={closeModal} onConfirm={handleDelete} />
      )}
      {modal && modal.type === "bulkDelete" && selected.length > 0 && (
        <ResturantManageBulkDelete count={selected.length} onClose={closeModal} onConfirm={handleBulkDelete} />
      )}

      {/* ---------- Toast ---------- */}
      {toast && (
        <div className={`ResturantManage-toast ResturantManage-toast--${toast.type}`} role="status">
          <Icon name={toast.type === "success" ? "checkCircle" : "trash"} size={18} />
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <Icon name="close" size={13} />
          </button>
        </div>
      )}
    </section>
  );
};

export default ResturantManage;