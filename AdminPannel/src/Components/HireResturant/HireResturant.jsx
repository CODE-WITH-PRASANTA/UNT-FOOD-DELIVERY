import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./HireResturant.css";

/* =====================================================
   Icons (inline SVG – no extra dependency)
   ===================================================== */
const ICONS = {
  utensils: (<><path d="M5 3v8a2 2 0 0 0 2 2v8" /><path d="M9 3v8a2 2 0 0 1-2 2" /><path d="M7 3v6" /><path d="M17 21V3c-2.5 1.5-4 4.5-4 8h4" /></>),
  store: (<><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M10 20v-5h4v5" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  phone: (<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  tag: (<><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.2" /></>),
  pin: (<><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>),
  building: (<><path d="M4 21V5l8-3v19" /><path d="M12 9h8v12" /><path d="M8 8v.01M8 12v.01M8 16v.01M16 13v.01M16 17v.01" /></>),
  list: (<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 8h10M7 12h10M7 16h6" /></>),
  card: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>),
  doc: (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></>),
  bank: (<><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18" /></>),
  shield: (<><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="m8.5 12 2.5 2.5L16 9.5" /></>),
  upload: (<><path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 8a4 4 0 0 1 0 8" /><path d="M12 21v-9M8.5 15.5 12 12l3.5 3.5" /></>),
  send: (<><path d="m22 2-11 11" /><path d="M22 2 15 22l-4-9-9-4z" /></>),
  refresh: (<><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  chevron: (<path d="m6 9 6 6 6-6" />),
  check: (<path d="m5 12 5 5 9-10" />),
  close: (<path d="M18 6 6 18M6 6l12 12" />),
  file: (<><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6" /></>),
  trash: (<><path d="M3 6h18M8 6V4h8v2" /><path d="m6 6 1 14h10l1-14M10 11v5M14 11v5" /></>),
  undo: (<><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>),
  redo: (<><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></>),
  bold: (<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />),
  italic: (<path d="M10 5h8M6 19h8M15 5 9 19" />),
  underline: (<><path d="M7 4v7a5 5 0 0 0 10 0V4" /><path d="M5 21h14" /></>),
  strike: (<><path d="M4 12h16" /><path d="M16 7a4 3 0 0 0-4-2c-2.5 0-4 1.2-4 3 0 4 8 2 8 6 0 2-1.8 3-4 3a4.5 3 0 0 1-4.5-2" /></>),
  alignLeft: (<path d="M4 6h16M4 10h10M4 14h16M4 18h10" />),
  alignCenter: (<path d="M4 6h16M7 10h10M4 14h16M7 18h10" />),
  alignRight: (<path d="M4 6h16M10 10h10M4 14h16M10 18h10" />),
  link: (<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>),
  image: (<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.7" /><path d="m21 16-5-5-9 9" /></>),
  video: (<><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m16 10 6-3v10l-6-3" /></>),
  code: (<path d="m8 8-5 4 5 4M16 8l5 4-5 4" />),
  expand: (<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />),
  alert: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.01" /></>),
  key: (<><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l3 3M14 9l2 2" /></>),
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  eye: (<><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: (<><path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-10-8-10-8a18 18 0 0 1 5-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 10 8 10 8a18 18 0 0 1-2.2 3.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" /></>),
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
   Static data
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

const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32].map((n) => ({
  value: String(n),
  label: `${n}`,
}));

const IMAGE_EXTS = /\.(jpe?g|png|gif|webp|avif|svg|bmp|ico|tiff?|heic|heif|jfif|apng)$/i;
const isImageFile = (file) =>
  Boolean(file && ((file.type && file.type.startsWith("image/")) || IMAGE_EXTS.test(file.name || "")));
const isPdfFile = (file) =>
  Boolean(file && (file.type === "application/pdf" || /\.pdf$/i.test(file.name || "")));

const FILE_RULES = {
  maxBytes: 2 * 1024 * 1024,
};

/* Login ID: starts with a letter, 4–20 chars, letters / numbers / . / _ */
const LOGIN_ID_RE = /^[a-z][a-z0-9._]{3,19}$/;
const MIN_PASSWORD = 8;
/* Replace with a real availability check from your server */
const RESERVED_IDS = ["admin", "root", "support", "restaurant", "owner", "superadmin", "test"];

const INITIAL_FORM = {
  restaurantName: "",
  ownerName: "",
  countryCode: "+91",
  supportNumber: "",
  email: "",
  category: "",
  address: "",
  city: "",
  pinCode: "",
  description: "",
  fssaiNumber: "",
  gstNumber: "",
  panNumber: "",
  bankDetails: "",
  accountHolder: "",
  ifscCode: "",
  commissionPercent: "10",
  loginId: "",
  password: "",
  confirmPassword: "",
};

const INITIAL_FILES = {
  restaurantImage: null,
  fssaiDoc: null,
  gstDoc: null,
  panDoc: null,
  bankDoc: null,
};

const UPLOADS = [
  { name: "fssaiDoc", label: "FSSAI Licence Document" },
  { name: "gstDoc", label: "GST Certificate" },
  { name: "panDoc", label: "PAN Card" },
  { name: "bankDoc", label: "Bank Statement / Passbook" },
];

/* =====================================================
   Helpers
   ===================================================== */
const formatBytes = (b) =>
  b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`;

const stripHtml = (html) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .trim();

const countWords = (html) => {
  const t = stripHtml(html);
  return t ? t.split(/\s+/).length : 0;
};

const toEmbedUrl = (url) => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
};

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

const validate = (f) => {
  const e = {};
  if (f.supportNumber && !/^\d{10}$/.test(f.supportNumber)) {
    e.supportNumber = "Enter a valid 10 digit number";
  }
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) {
    e.email = "Enter a valid email address";
  }
  if (f.pinCode && !/^\d{6}$/.test(f.pinCode)) {
    e.pinCode = "Enter a valid 6 digit pin code";
  }
  if (f.fssaiNumber && !/^\d{14}$/.test(f.fssaiNumber)) {
    e.fssaiNumber = "FSSAI number must be 14 digits";
  }
  if (f.gstNumber && !/^[A-Z0-9]{15}$/.test(f.gstNumber)) {
    e.gstNumber = "GST number must be 15 alphanumeric characters";
  }
  if (f.panNumber && !/^[A-Z]{5}\d{4}[A-Z]$/.test(f.panNumber)) {
    e.panNumber = "Enter a valid PAN (ABCDE1234F)";
  }
  if (f.bankDetails && !/^\d{9,18}$/.test(f.bankDetails)) {
    e.bankDetails = "Account number must be 9 to 18 digits";
  }
  if (f.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifscCode)) {
    e.ifscCode = "Enter a valid IFSC (e.g. SBIN0001234)";
  }
  if (f.commissionPercent !== "") {
    const pct = Number(f.commissionPercent);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      e.commissionPercent = "Enter commission between 0 and 100%";
    }
  }
  if (f.loginId) {
    if (!LOGIN_ID_RE.test(f.loginId)) {
      e.loginId = "Use 4–20 characters: letters, numbers, . or _ (start with a letter)";
    } else if (RESERVED_IDS.includes(f.loginId)) {
      e.loginId = "This Login ID is not available, try another";
    }
  }
  if (f.password || f.confirmPassword) {
    if (f.password && f.password.length < MIN_PASSWORD) {
      e.password = `Use at least ${MIN_PASSWORD} characters`;
    } else if (f.password && !getRules(f.password, f.loginId).mix) {
      e.password = "Include at least one letter and one number";
    } else if (f.password && !getRules(f.password, f.loginId).noId) {
      e.password = "Password must not contain the Login ID";
    }
    if (f.password && f.confirmPassword !== f.password) {
      e.confirmPassword = "Passwords do not match";
    }
  }
  return e;
};

/* =====================================================
   Premium Dropdown
   ===================================================== */
const HireResturantDropdown = ({
  value,
  options,
  onChange,
  placeholder = "Select",
  searchable = false,
  variant = "field",
  hasError = false,
  menuAlign = "left",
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
    if (open) {
      const rect = rootRef.current.getBoundingClientRect();
      setOpenUp(window.innerHeight - rect.bottom < 300 && rect.top > 300);
      setQuery("");
      setCursor(options.findIndex((o) => o.value === value));
      if (searchable) setTimeout(() => searchRef.current && searchRef.current.focus(), 40);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && listRef.current && cursor >= 0) {
      const el = listRef.current.children[cursor];
      if (el) el.scrollIntoView({ block: "nearest" });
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
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") {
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
      className={`HireResturant-dropdown HireResturant-dropdown--${variant} ${
        open ? "HireResturant-dropdown--open" : ""
      } ${hasError ? "HireResturant-dropdown--error" : ""}`}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        id={id}
        className="HireResturant-dropdownTrigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? (
          <span className="HireResturant-dropdownValue">
            {selected.flag && <span className="HireResturant-dropdownFlag">{selected.flag}</span>}
            <span>{selected.label}</span>
          </span>
        ) : (
          <span className="HireResturant-dropdownPlaceholder">{placeholder}</span>
        )}
        <Icon name="chevron" size={16} className="HireResturant-dropdownChevron" />
      </button>

      <div
        className={`HireResturant-dropdownMenu HireResturant-dropdownMenu--${menuAlign} ${
          openUp ? "HireResturant-dropdownMenu--up" : ""
        }`}
      >
        {searchable && (
          <div className="HireResturant-dropdownSearch">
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
        <ul className="HireResturant-dropdownList" role="listbox" ref={listRef}>
          {visible.length === 0 && (
            <li className="HireResturant-dropdownEmpty">No results found</li>
          )}
          {visible.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                className={`HireResturant-dropdownItem ${
                  o.value === value ? "HireResturant-dropdownItem--selected" : ""
                } ${i === cursor ? "HireResturant-dropdownItem--cursor" : ""}`}
                onMouseEnter={() => setCursor(i)}
                onClick={() => choose(o)}
              >
                {o.flag && <span className="HireResturant-dropdownItemFlag">{o.flag}</span>}
                <span className="HireResturant-dropdownItemText">
                  <span className="HireResturant-dropdownItemLabel">{o.label}</span>
                  {o.sub && <span className="HireResturant-dropdownItemSub">{o.sub}</span>}
                </span>
                {o.value === value && <Icon name="check" size={16} className="HireResturant-dropdownItemTick" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* =====================================================
   Field wrappers
   ===================================================== */
const HireResturantLabel = ({ icon, text, htmlFor }) => (
  <label className="HireResturant-label" htmlFor={htmlFor}>
    <Icon name={icon} size={16} className="HireResturant-labelIcon" />
    <span>{text}</span>
  </label>
);

const HireResturantError = ({ message }) =>
  message ? (
    <p className="HireResturant-error" role="alert">
      <Icon name="alert" size={13} />
      {message}
    </p>
  ) : null;

/* hint = { tone: "info" | "ok" | "bad", text } – shown only when there is no error */
const HireResturantHint = ({ hint }) =>
  hint ? (
    <p className={`HireResturant-hint HireResturant-hint--${hint.tone || "info"}`}>
      {hint.tone === "ok" && <Icon name="check" size={13} />}
      {hint.text}
    </p>
  ) : null;

const HireResturantText = ({
  name,
  label,
  labelIcon,
  inputIcon,
  placeholder,
  value,
  onChange,
  error,
  hint,
  full = false,
  type = "text",
  inputMode,
  maxLength,
}) => (
  <div
    className={`HireResturant-field ${full ? "HireResturant-field--full" : ""}`}
    data-field={name}
  >
    <HireResturantLabel icon={labelIcon} text={label} htmlFor={name} />
    <div className={`HireResturant-control ${error ? "HireResturant-control--error" : ""}`}>
      <input
        id={name}
        name={name}
        type={type}
        className="HireResturant-input"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        inputMode={inputMode}
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={name === "loginId" ? false : undefined}
        autoCapitalize={name === "loginId" ? "off" : undefined}
      />
    </div>
    {error ? <HireResturantError message={error} /> : <HireResturantHint hint={hint} />}
  </div>
);

/* Password input with show / hide button */
const HireResturantPassword = ({
  name,
  label,
  placeholder,
  value,
  onChange,
  error,
  hint,
  show,
  onToggle,
}) => (
  <div className="HireResturant-field" data-field={name}>
    <HireResturantLabel icon="lock" text={label} htmlFor={name} />
    <div className={`HireResturant-control ${error ? "HireResturant-control--error" : ""}`}>
      <input
        id={name}
        name={name}
        type={show ? "text" : "password"}
        className="HireResturant-input"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete="new-password"
        spellCheck={false}
        autoCapitalize="off"
      />
      <button
        type="button"
        className="HireResturant-eye"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
      >
        <Icon name={show ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
    {error ? <HireResturantError message={error} /> : <HireResturantHint hint={hint} />}
  </div>
);

/* =====================================================
   Login credentials card
   ===================================================== */
const HireResturantCredentials = ({ form, errors, onChange, setValue, resetKey }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
  }, [resetKey]);

  const { loginId, password, confirmPassword } = form;
  const idOk = LOGIN_ID_RE.test(loginId) && !RESERVED_IDS.includes(loginId);
  const idHint = !loginId
    ? { tone: "info", text: "Used to sign in to the restaurant panel" }
    : idOk
    ? { tone: "ok", text: "Login ID looks good" }
    : RESERVED_IDS.includes(loginId)
    ? { tone: "bad", text: "This Login ID is not available, try another" }
    : { tone: "info", text: "4–20 characters, start with a letter" };

  const rules = getRules(password, loginId);
  const strength = getStrength(password, loginId);
  const matchOk = confirmPassword && confirmPassword === password;

  const handleGenerate = () => {
    const pw = generatePassword();
    setValue("password", pw);
    setValue("confirmPassword", pw);
    setShow(true);
  };

  const ruleItems = [
    { key: "length", text: `At least ${MIN_PASSWORD} characters`, ok: rules.length },
    { key: "mix", text: "One letter and one number", ok: rules.mix },
    { key: "noId", text: "Does not contain the Login ID", ok: !!password && rules.noId },
    { key: "special", text: "A symbol like @ # $ (recommended)", ok: rules.special },
  ];

  return (
    <section className="HireResturant-card HireResturant-card--wide">
      <header className="HireResturant-cardHead">
        <span className="HireResturant-cardIcon HireResturant-cardIcon--blue">
          <Icon name="lock" size={26} />
        </span>
        <div className="HireResturant-cardHeadText">
          <h2 className="HireResturant-cardTitle">Login Credentials</h2>
          <p className="HireResturant-cardSub">Create the Login ID and password for the restaurant panel</p>
        </div>
      </header>

      <div className="HireResturant-credBody">
        <div className="HireResturant-fields HireResturant-credFields">
          <HireResturantText
            name="loginId"
            full
            label="Login ID"
            labelIcon="key"
            inputIcon="key"
            placeholder="e.g. spice.garden"
            value={loginId}
            onChange={onChange}
            error={errors.loginId}
            hint={idHint}
            maxLength={20}
          />
          <HireResturantPassword
            name="password"
            label="Password"
            placeholder="Create a password"
            value={password}
            onChange={onChange}
            error={errors.password}
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
          <HireResturantPassword
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={onChange}
            error={errors.confirmPassword}
            hint={matchOk ? { tone: "ok", text: "Passwords match" } : null}
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
        </div>

        <aside className="HireResturant-pwPanel" aria-label="Password strength and rules">
          <div className="HireResturant-pwPanelHead">
            <span className="HireResturant-pwPanelTitle">Password strength</span>
            <span
              className={`HireResturant-strengthLabel HireResturant-strengthLabel--l${strength.score}`}
              aria-live="polite"
            >
              {strength.label || "Not set"}
            </span>
          </div>

          <div className="HireResturant-strengthBars">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`HireResturant-strengthBar ${
                  n <= strength.score ? `HireResturant-strengthBar--l${strength.score}` : ""
                }`}
              />
            ))}
          </div>

          <ul className="HireResturant-rules">
            {ruleItems.map((r) => (
              <li
                key={r.key}
                className={`HireResturant-rule ${r.ok ? "HireResturant-rule--ok" : ""}`}
              >
                <span className="HireResturant-ruleDot">{r.ok && <Icon name="check" size={11} />}</span>
                {r.text}
              </li>
            ))}
          </ul>

          <button type="button" className="HireResturant-gen" onClick={handleGenerate}>
            <Icon name="spark" size={15} />
            Generate strong password
          </button>
        </aside>
      </div>
    </section>
  );
};

/* =====================================================
   File upload box
   ===================================================== */
const HireResturantUpload = ({ name, label, file, error, onSelect, onRemove }) => {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);

  const pick = (f) => f && onSelect(name, f);

  return (
    <div className="HireResturant-uploadWrap" data-field={name}>
      <div
        className={`HireResturant-upload ${drag ? "HireResturant-upload--drag" : ""} ${
          file ? "HireResturant-upload--filled" : ""
        } ${error ? "HireResturant-upload--error" : ""}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current && inputRef.current.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/*"
          className="HireResturant-uploadInput"
          onChange={(e) => {
            pick(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <p className="HireResturant-uploadTitle">{label}</p>

        {file ? (
          <div className="HireResturant-uploadFile" onClick={(e) => e.stopPropagation()}>
            <span className="HireResturant-uploadFileIcon">
              <Icon name="file" size={20} />
            </span>
            <span className="HireResturant-uploadFileInfo">
              <span className="HireResturant-uploadFileName">{file.name}</span>
              <span className="HireResturant-uploadFileSize">{formatBytes(file.size)}</span>
            </span>
            <button
              type="button"
              className="HireResturant-uploadRemove"
              onClick={() => onRemove(name)}
              aria-label={`Remove ${label}`}
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        ) : (
          <>
            <Icon name="upload" size={34} className="HireResturant-uploadIcon" />
            <p className="HireResturant-uploadClick">Click to upload file</p>
            <p className="HireResturant-uploadHint">Supports: PDF or Any Image (Max Size: 2MB)</p>
          </>
        )}
      </div>
      <HireResturantError message={error} />
    </div>
  );
};

/* =====================================================
   Premium Restaurant Cover Image Upload (with live preview)
   ===================================================== */
const HireResturantImageUpload = ({ file, existingUrl, error, onSelect, onRemove }) => {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setObjectUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const resolvedExisting = useMemo(() => {
    if (!existingUrl) return "";
    if (/^https?:\/\//i.test(existingUrl)) return existingUrl;
    const base = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");
    const normalized = existingUrl.startsWith("/") ? existingUrl : `/${existingUrl}`;
    return `${base}${normalized}`;
  }, [existingUrl]);

  const previewSrc = objectUrl || resolvedExisting;
  const pick = (f) => f && onSelect("restaurantImage", f);

  return (
    <div className="HireResturant-field HireResturant-field--full" data-field="restaurantImage">
      <HireResturantLabel icon="image" text="Restaurant Cover Image" htmlFor="restaurantImageInput" />
      <input
        id="restaurantImageInput"
        ref={inputRef}
        type="file"
        accept="image/*"
        className="HireResturant-uploadInput"
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {previewSrc ? (
        <div className={`HireResturant-coverPreview ${error ? "HireResturant-coverPreview--error" : ""}`}>
          <img src={previewSrc} alt="Restaurant cover preview" className="HireResturant-coverImg" />
          <div className="HireResturant-coverShade" aria-hidden="true" />
          <div className="HireResturant-coverBar">
            <div className="HireResturant-coverMeta">
              <span className="HireResturant-coverPill">
                <Icon name="check" size={13} />
                {file ? file.name : "Current Cover Photo"}
              </span>
              {file && <span className="HireResturant-coverSize">{formatBytes(file.size)}</span>}
            </div>
            <div className="HireResturant-coverActions">
              <button
                type="button"
                className="HireResturant-coverBtn"
                onClick={() => inputRef.current && inputRef.current.click()}
              >
                <Icon name="upload" size={14} />
                <span>Change</span>
              </button>
              {file && (
                <button
                  type="button"
                  className="HireResturant-coverBtn HireResturant-coverBtn--danger"
                  onClick={() => onRemove("restaurantImage")}
                  aria-label="Remove Restaurant Image"
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`HireResturant-coverDrop ${drag ? "HireResturant-coverDrop--drag" : ""} ${
            error ? "HireResturant-coverDrop--error" : ""
          }`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current && inputRef.current.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files[0]);
          }}
        >
          <span className="HireResturant-coverIcon">
            <Icon name="upload" size={24} />
          </span>
          <div className="HireResturant-coverText">
            <p className="HireResturant-coverTitle">Upload Restaurant Cover Photo</p>
            <p className="HireResturant-coverSub">
              Drag &amp; drop or <span>browse</span> • Shown on homepage &amp; menu header (Any image, Max 2MB)
            </p>
          </div>
        </div>
      )}
      <HireResturantError message={error} />
    </div>
  );
};

/* =====================================================
   Rich text editor
   ===================================================== */
const HireResturantEditor = ({ value, onChange, error, resetKey }) => {
  const editorRef = useRef(null);
  const savedRange = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState("16");
  const [color, setColor] = useState("#1b2559");
  const [words, setWords] = useState(0);

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = "";
    setWords(0);
  }, [resetKey]);

  useEffect(() => {
    document.body.style.overflow = fullscreen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  const sync = () => {
    const html = editorRef.current.innerHTML;
    const clean = stripHtml(html) ? html : "";
    setWords(countWords(html));
    onChange(clean);
  };

  const saveSel = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && editorRef.current.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSel = () => {
    editorRef.current.focus();
    const sel = window.getSelection();
    if (savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const exec = (cmd, val = null) => {
    editorRef.current.focus();
    document.execCommand(cmd, false, val);
    saveSel();
    sync();
  };

  const applyFontSize = (px) => {
    setFontSize(px);
    restoreSel();
    document.execCommand("fontSize", false, "7");
    editorRef.current.querySelectorAll('font[size="7"]').forEach((f) => {
      const span = document.createElement("span");
      span.style.fontSize = `${px}px`;
      span.innerHTML = f.innerHTML;
      f.replaceWith(span);
    });
    saveSel();
    sync();
  };

  const applyColor = (c) => {
    setColor(c);
    restoreSel();
    document.execCommand("foreColor", false, c);
    saveSel();
    sync();
  };

  const insertLink = () => {
    saveSel();
    const url = window.prompt("Enter link URL (https://...)");
    if (!url) return;
    restoreSel();
    const sel = window.getSelection();
    if (sel.isCollapsed) {
      document.execCommand("insertHTML", false, `<a href="${url}" target="_blank" rel="noreferrer">${url}</a>`);
    } else {
      document.execCommand("createLink", false, url);
    }
    sync();
  };

  const insertImage = () => {
    saveSel();
    const url = window.prompt("Enter image URL (https://...)");
    if (!url) return;
    restoreSel();
    document.execCommand("insertHTML", false, `<img src="${url}" alt="" style="max-width:100%;border-radius:8px;" />`);
    sync();
  };

  const insertVideo = () => {
    saveSel();
    const url = window.prompt("Enter YouTube / Vimeo / video URL");
    if (!url) return;
    restoreSel();
    const embed = toEmbedUrl(url);
    const html = embed
      ? `<iframe src="${embed}" width="100%" height="260" frameborder="0" allowfullscreen style="border-radius:8px;max-width:100%"></iframe><p><br></p>`
      : `<video src="${url}" controls style="max-width:100%;border-radius:8px"></video><p><br></p>`;
    document.execCommand("insertHTML", false, html);
    sync();
  };

  const insertCode = () => {
    saveSel();
    restoreSel();
    const text = window.getSelection().toString() || "code";
    const safe = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    document.execCommand("insertHTML", false, `<code>${safe}</code>&nbsp;`);
    sync();
  };

  const Btn = ({ icon, title, onClick, active }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      className={`HireResturant-toolBtn ${active ? "HireResturant-toolBtn--active" : ""}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Icon name={icon} size={16} />
    </button>
  );

  const Sep = () => <span className="HireResturant-toolSep" />;

  return (
    <div
      className={`HireResturant-editor ${fullscreen ? "HireResturant-editor--fullscreen" : ""} ${
        error ? "HireResturant-editor--error" : ""
      }`}
    >
      <div className="HireResturant-toolbar" onMouseDown={saveSel}>
        <Btn icon="undo" title="Undo" onClick={() => exec("undo")} />
        <Btn icon="redo" title="Redo" onClick={() => exec("redo")} />
        <Sep />
        <Btn icon="bold" title="Bold" onClick={() => exec("bold")} />
        <Btn icon="italic" title="Italic" onClick={() => exec("italic")} />
        <Btn icon="underline" title="Underline" onClick={() => exec("underline")} />
        <Btn icon="strike" title="Strikethrough" onClick={() => exec("strikeThrough")} />
        <Sep />
        <Btn icon="alignLeft" title="Align left" onClick={() => exec("justifyLeft")} />
        <Btn icon="alignCenter" title="Align center" onClick={() => exec("justifyCenter")} />
        <Btn icon="alignRight" title="Align right" onClick={() => exec("justifyRight")} />
        <Sep />

        <div className="HireResturant-toolSize" onMouseDown={saveSel}>
          <HireResturantDropdown
            variant="tool"
            value={fontSize}
            options={FONT_SIZES}
            onChange={applyFontSize}
          />
        </div>

        <label
          className="HireResturant-toolColor"
          title="Text colour"
          onMouseDown={saveSel}
        >
          <span className="HireResturant-toolColorLetter" style={{ borderBottomColor: color }}>
            A
          </span>
          <input type="color" value={color} onChange={(e) => applyColor(e.target.value)} />
        </label>

        <Btn icon="link" title="Insert link" onClick={insertLink} />
        <Btn icon="image" title="Insert image" onClick={insertImage} />
        <Btn icon="video" title="Insert video" onClick={insertVideo} />
        <Btn icon="code" title="Inline code" onClick={insertCode} />
        <Btn
          icon={fullscreen ? "close" : "expand"}
          title={fullscreen ? "Exit full screen" : "Full screen"}
          onClick={() => setFullscreen((f) => !f)}
          active={fullscreen}
        />
      </div>

      <div
        ref={editorRef}
        className="HireResturant-editable"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Write restaurant description here..."
        onInput={sync}
        onKeyUp={saveSel}
        onMouseUp={saveSel}
        onBlur={saveSel}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
        }}
        role="textbox"
        aria-multiline="true"
        aria-label="Restaurant description"
      />

      <div className="HireResturant-editorFoot">
        <span>{words} {words === 1 ? "word" : "words"}</span>
      </div>
    </div>
  );
};

/* =====================================================
   Main component
   ===================================================== */
const HireResturant = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editFromState = location.state?.restaurant || null;
  const editIdFromQuery = searchParams.get("id");
  const editingId = editFromState?._id || editIdFromQuery || null;
  const isEdit = Boolean(editingId);

  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [existingDocs, setExistingDocs] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const rootRef = useRef(null);

  useEffect(() => {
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

    fetch(`${import.meta.env.VITE_API_URL}/locations`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const seen = new Set();
          const list = [];
          for (const loc of json.data) {
            if (loc.status !== "Active" || !loc.city) continue;
            const key = loc.city.trim().toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            list.push({
              value: loc.city.trim(),
              label: loc.city.trim(),
              sub: loc.state || "",
            });
          }
          setCities(list);
        }
      })
      .catch(() => setCities([]));
  }, []);

  useEffect(() => {
    const populate = (r) => {
      if (!r) return;
      setForm({
        restaurantName: r.restaurantName || "",
        ownerName: r.ownerName || "",
        countryCode: r.countryCode || "+91",
        supportNumber: (r.supportNumber || "").replace(/^\+\d{1,3}/, "").slice(-10),
        email: r.email || "",
        category: r.category || "",
        address: r.address || "",
        city: r.city || "",
        pinCode: r.pinCode || "",
        description: r.description || "",
        fssaiNumber: r.fssaiNumber || "",
        gstNumber: r.gstNumber || "",
        panNumber: r.panNumber || "",
        bankDetails: r.bankDetails || "",
        accountHolder: r.accountHolder || "",
        ifscCode: r.ifscCode || "",
        commissionPercent: r.commissionPercent !== undefined ? String(r.commissionPercent) : "10",
        loginId: r.loginId || "",
        password: "",
        confirmPassword: "",
      });
      setExistingDocs({
        restaurantImage: r.restaurantImage || "",
        fssaiDoc: r.fssaiDoc || "",
        gstDoc: r.gstDoc || "",
        panDoc: r.panDoc || "",
        bankDoc: r.bankDoc || "",
      });
      setResetKey((k) => k + 1);
    };

    if (editFromState) {
      populate(editFromState);
      return;
    }
    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/restaurants/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) populate(json.data);
        })
        .catch(() => {});
    }
  }, [editFromState, editIdFromQuery]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const clearError = (name) =>
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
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
    if (name === "commissionPercent") v = value.replace(/[^\d.]/g, "").slice(0, 5);
    if (name === "loginId") v = value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 20);
    setValue(name, v);
  };

  const handleFileSelect = (name, file) => {
    const valid = name === "restaurantImage" ? isImageFile(file) : isImageFile(file) || isPdfFile(file);
    if (!valid) {
      setErrors((p) => ({
        ...p,
        [name]: name === "restaurantImage" ? "Only image files are allowed" : "Only PDF or image files are allowed",
      }));
      return;
    }
    if (file.size > FILE_RULES.maxBytes) {
      setErrors((p) => ({ ...p, [name]: "File is larger than 2MB" }));
      return;
    }
    setFiles((p) => ({ ...p, [name]: file }));
    clearError(name);
  };

  const handleFileRemove = (name) => setFiles((p) => ({ ...p, [name]: null }));

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setFiles(INITIAL_FILES);
    setErrors({});
    setResetKey((k) => k + 1);
  };

  const scrollToFirstError = (errs) => {
    const order = [
      "restaurantName", "ownerName", "supportNumber", "email", "category", "address", "city", "pinCode",
      "description", "fssaiNumber", "gstNumber", "panNumber", "bankDetails", "accountHolder", "ifscCode",
      "restaurantImage", "fssaiDoc", "gstDoc", "panDoc", "bankDoc", "loginId", "password", "confirmPassword",
    ];
    const first = order.find((k) => errs[k]);
    if (!first || !rootRef.current) return;
    const el = rootRef.current.querySelector(`[data-field="${first}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = el.querySelector("input, button");
      if (input) setTimeout(() => input.focus({ preventScroll: true }), 350);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setToast({ type: "error", text: "Please fix the highlighted fields and try again." });
      scrollToFirstError(errs);
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "confirmPassword") return;
        if (k === "password" && !v && isEdit) return;
        payload.append(k, v);
      });
      Object.entries(files).forEach(([k, f]) => {
        if (f) payload.append(k, f);
      });

      const url = isEdit
        ? `${import.meta.env.VITE_API_URL}/restaurants/${editingId}`
        : `${import.meta.env.VITE_API_URL}/restaurants`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: payload });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to save restaurant");

      setToast({
        type: "success",
        text: isEdit
          ? `${data.data?.restaurantName || form.restaurantName || "Restaurant"} updated successfully`
          : data.message || "Restaurant added & credentials sent",
      });
      if (isEdit) {
        setTimeout(() => navigate("/restaurants"), 700);
      } else {
        handleReset();
      }
    } catch (err) {
      setToast({ type: "error", text: err.message || "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const categoryLabel = useMemo(
    () => (categories.find((c) => c.value === form.category) || {}).label,
    [categories, form.category]
  );

  return (
    <form className="HireResturant" onSubmit={handleSubmit} noValidate autoComplete="off" ref={rootRef}>
      <div className="HireResturant-grid">
        {/* ============ Basic details ============ */}
        <section className="HireResturant-card">
          <header className="HireResturant-cardHead">
            <span className="HireResturant-cardIcon HireResturant-cardIcon--orange">
              <Icon name="utensils" size={26} />
            </span>
            <div className="HireResturant-cardHeadText">
              <h2 className="HireResturant-cardTitle">Restaurant Basic Details</h2>
              <p className="HireResturant-cardSub">Enter restaurant information below</p>
            </div>
          </header>

          <div className="HireResturant-fields">
            <HireResturantImageUpload
              file={files.restaurantImage}
              existingUrl={existingDocs.restaurantImage}
              error={errors.restaurantImage}
              onSelect={handleFileSelect}
              onRemove={handleFileRemove}
            />
            <HireResturantText
              name="restaurantName"
              label="Restaurant Name"
              labelIcon="store"
              inputIcon="store"
              placeholder="Enter restaurant name"
              value={form.restaurantName}
              onChange={handleChange}
              error={errors.restaurantName}
            />
            <HireResturantText
              name="ownerName"
              label="Owner Name"
              labelIcon="user"
              inputIcon="user"
              placeholder="Enter owner name"
              value={form.ownerName}
              onChange={handleChange}
              error={errors.ownerName}
            />

            {/* Phone */}
            <HireResturantText
              name="supportNumber"
              label="Official Support Number"
              labelIcon="phone"
              inputIcon="phone"
              type="tel"
              inputMode="numeric"
              placeholder="Enter 10-digit support number"
              value={form.supportNumber}
              onChange={handleChange}
              error={errors.supportNumber}
            />

            <HireResturantText
              name="email"
              type="email"
              label="Email Address"
              labelIcon="mail"
              inputIcon="mail"
              placeholder="Enter email address"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            {/* Category */}
            <div className="HireResturant-field HireResturant-field--full" data-field="category">
              <HireResturantLabel icon="tag" text="Restaurant Category" htmlFor="category" />
              <HireResturantDropdown
                id="category"
                variant="field"
                value={form.category}
                options={categories}
                onChange={(v) => setValue("category", v)}
                placeholder="Select Category"
                searchable
                hasError={!!errors.category}
              />
              <HireResturantError message={errors.category} />
              {categoryLabel && <span className="HireResturant-srOnly">{categoryLabel} selected</span>}
            </div>

            <HireResturantText
              name="address"
              full
              label="Restaurant Address"
              labelIcon="pin"
              inputIcon="pin"
              placeholder="Enter full restaurant address"
              value={form.address}
              onChange={handleChange}
              error={errors.address}
            />
            <div className="HireResturant-field" data-field="city">
              <HireResturantLabel icon="building" text="City" htmlFor="city" />
              <HireResturantDropdown
                id="city"
                variant="field"
                value={form.city}
                options={cities}
                onChange={(v) => setValue("city", v)}
                placeholder="Select City"
                searchable
                hasError={!!errors.city}
              />
              <HireResturantError message={errors.city} />
            </div>
            <HireResturantText
              name="pinCode"
              label="Pin Code"
              labelIcon="pin"
              inputIcon="pin"
              inputMode="numeric"
              placeholder="Enter pin code"
              value={form.pinCode}
              onChange={handleChange}
              error={errors.pinCode}
            />

            {/* Description */}
            <div className="HireResturant-field HireResturant-field--full" data-field="description">
              <HireResturantLabel icon="list" text="Description" />
              <HireResturantEditor
                value={form.description}
                onChange={(html) => setValue("description", html)}
                error={errors.description}
                resetKey={resetKey}
              />
              <HireResturantError message={errors.description} />
            </div>
          </div>
        </section>

        {/* ============ Documents ============ */}
        <section className="HireResturant-card">
          <header className="HireResturant-cardHead">
            <span className="HireResturant-cardIcon HireResturant-cardIcon--green">
              <Icon name="shield" size={26} />
            </span>
            <div className="HireResturant-cardHeadText">
              <h2 className="HireResturant-cardTitle">Documents &amp; Verification</h2>
              <p className="HireResturant-cardSub">Upload required documents for verification</p>
            </div>
          </header>

          <div className="HireResturant-fields">
            <HireResturantText
              name="fssaiNumber"
              label="FSSAI Licence Number"
              labelIcon="card"
              inputIcon="shield"
              inputMode="numeric"
              placeholder="Enter FSSAI Licence Number"
              value={form.fssaiNumber}
              onChange={handleChange}
              error={errors.fssaiNumber}
            />
            <HireResturantText
              name="gstNumber"
              label="GST No."
              labelIcon="doc"
              inputIcon="doc"
              placeholder="Enter GST Number"
              value={form.gstNumber}
              onChange={handleChange}
              error={errors.gstNumber}
            />
            <HireResturantText
              name="panNumber"
              label="PAN"
              labelIcon="card"
              inputIcon="card"
              placeholder="Enter PAN Number"
              value={form.panNumber}
              onChange={handleChange}
              error={errors.panNumber}
            />

            <div className="HireResturant-field" data-field="commissionPercent">
              <HireResturantLabel icon="tag" text="UNT Online Commission (%)" htmlFor="commissionPercent" />
              <div className={`HireResturant-control ${errors.commissionPercent ? "HireResturant-control--error" : ""}`}>
                <input
                  id="commissionPercent"
                  name="commissionPercent"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="HireResturant-input"
                  placeholder="e.g. 10 or 15"
                  value={form.commissionPercent}
                  onChange={handleChange}
                />
              </div>
              <HireResturantError message={errors.commissionPercent} />
            </div>

            <div className="HireResturant-bankBox">
              <div className="HireResturant-bankHead">
                <span className="HireResturant-bankBadge">
                  <Icon name="bank" size={16} />
                </span>
                <div>
                  <h3 className="HireResturant-bankTitle">Bank Account Details</h3>
                  <p className="HireResturant-bankSub">Used for restaurant order settlements and payouts</p>
                </div>
              </div>
              <div className="HireResturant-fields">
                <HireResturantText
                  name="bankDetails"
                  label="Bank Account Number"
                  labelIcon="bank"
                  inputIcon="bank"
                  inputMode="numeric"
                  placeholder="Enter Bank Account Number"
                  value={form.bankDetails}
                  onChange={handleChange}
                  error={errors.bankDetails}
                  full
                />
                <HireResturantText
                  name="accountHolder"
                  label="Account Holder Name"
                  labelIcon="user"
                  inputIcon="user"
                  placeholder="Enter Account Holder Name"
                  value={form.accountHolder}
                  onChange={handleChange}
                  error={errors.accountHolder}
                />
                <HireResturantText
                  name="ifscCode"
                  label="IFSC Code"
                  labelIcon="bank"
                  inputIcon="bank"
                  placeholder="Enter IFSC Code"
                  value={form.ifscCode}
                  onChange={handleChange}
                  error={errors.ifscCode}
                />
              </div>
            </div>

            {UPLOADS.map((u) => (
              <HireResturantUpload
                key={u.name}
                name={u.name}
                label={u.label}
                file={files[u.name]}
                error={errors[u.name]}
                onSelect={handleFileSelect}
                onRemove={handleFileRemove}
              />
            ))}
          </div>
        </section>

        {/* ============ Login credentials ============ */}
        <HireResturantCredentials
          form={form}
          errors={errors}
          onChange={handleChange}
          setValue={setValue}
          resetKey={resetKey}
        />
      </div>

      {/* ============ Actions ============ */}
      <div className="HireResturant-actions">
        <button
          type="button"
          className="HireResturant-btn HireResturant-btn--reset"
          onClick={handleReset}
          disabled={submitting}
        >
          <Icon name="refresh" size={18} />
          Reset Form
        </button>

        <button
          type="submit"
          className="HireResturant-btn HireResturant-btn--submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="HireResturant-spinner" />
              {isEdit ? "Updating..." : "Submitting..."}
            </>
          ) : (
            <>
              <Icon name="send" size={18} />
              {isEdit ? "Update Restaurant" : "Submit Restaurant"}
            </>
          )}
        </button>
      </div>

      {/* ============ Toast ============ */}
      {toast && (
        <div className={`HireResturant-toast HireResturant-toast--${toast.type}`} role="status">
          <Icon name="alert" size={18} />
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

    </form>
  );
};

export default HireResturant;