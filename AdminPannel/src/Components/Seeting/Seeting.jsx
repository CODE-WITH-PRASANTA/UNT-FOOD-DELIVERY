import React, { useState, useEffect, useRef, useCallback } from 'react'
import './Seeting.css'

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG – no extra packages needed)                      */
/* ------------------------------------------------------------------ */
const ICONS = {
  settings:
    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  palette:
    '<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  upload:
    '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
}

const Icon = ({ name, size = 18, className = '' }) => (
  <svg
    className={`Seeting-icon ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: ICONS[name] }}
  />
)

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = 'Seeting-settings'

const DEFAULTS = {
  // general
  siteTitle: 'UNT - Delivering Deliciousness',
  tagline: 'Fast Delivery, Happy Customers',
  logo: null,
  primaryColor: '#f97316',
  secondaryColor: '#1e3a8a',
  theme: 'light',
  twoFactor: true,
  sessionTimeout: '24',
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: false,
  // payment
  currency: 'INR',
  gateway: 'razorpay',
  codEnabled: true,
  onlinePayments: true,
  taxRate: '5',
  deliveryFee: '30',
  minOrder: '99',
  // notification
  notificationEmail: 'alerts@unt.com',
  orderAlerts: true,
  lowStockAlerts: true,
  dailySummary: false,
  notificationSound: true,
  // seo
  metaTitle: 'UNT - Fast Food Delivery',
  metaDescription: 'Order your favourite meals online and get them delivered fast and fresh.',
  metaKeywords: 'food delivery, online ordering, restaurant',
  allowIndexing: true,
  // social
  facebook: '',
  instagram: '',
  twitter: '',
  youtube: '',
  // other
  language: 'en',
  timezone: 'Asia/Kolkata',
  maintenanceMode: false,
  autoBackup: true,
}

const PRIMARY_PRESETS = ['#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#2563eb', '#0ea5e9', '#10b981', '#eab308']
const SECONDARY_PRESETS = ['#1e3a8a', '#0f172a', '#312e81', '#064e3b', '#7f1d1d', '#134e4a', '#4c1d95', '#1f2937']

const THEMES = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
]

const TIMEOUTS = [
  ['0.25', '15 Minutes'],
  ['0.5', '30 Minutes'],
  ['1', '1 Hour'],
  ['8', '8 Hours'],
  ['24', '24 Hours'],
  ['168', '7 Days'],
]

const TABS = [
  { id: 'general', label: 'General Settings', icon: 'settings' },
  { id: 'payment', label: 'Payment Settings', icon: 'card' },
  { id: 'notification', label: 'Notification Settings', icon: 'bell' },
  { id: 'seo', label: 'SEO Settings', icon: 'search' },
  { id: 'social', label: 'Social Media', icon: 'share' },
  { id: 'other', label: 'Other Settings', icon: 'dots' },
]

const PANELS = {
  payment: [
    {
      title: 'Payment Options',
      icon: 'card',
      fields: [
        {
          key: 'currency',
          label: 'Currency',
          type: 'select',
          options: [
            ['INR', 'Indian Rupee (₹)'],
            ['USD', 'US Dollar ($)'],
            ['EUR', 'Euro (€)'],
            ['GBP', 'British Pound (£)'],
          ],
        },
        {
          key: 'gateway',
          label: 'Gateway',
          type: 'select',
          options: [
            ['razorpay', 'Razorpay'],
            ['stripe', 'Stripe'],
            ['paypal', 'PayPal'],
            ['cashfree', 'Cashfree'],
          ],
        },
        {
          key: 'onlinePayments',
          label: 'Online Payments',
          type: 'toggle',
          text: 'Enable Online Payments',
          hint: 'Cards, UPI and net banking',
        },
        {
          key: 'codEnabled',
          label: 'Cash on Delivery',
          type: 'toggle',
          text: 'Enable Cash on Delivery',
          hint: 'Pay when the order arrives',
        },
      ],
    },
    {
      title: 'Charges & Taxes',
      icon: 'tag',
      fields: [
        { key: 'taxRate', label: 'Tax Rate (%)', type: 'number', min: 0, max: 100, placeholder: '5' },
        { key: 'deliveryFee', label: 'Delivery Fee', type: 'number', min: 0, placeholder: '30' },
        { key: 'minOrder', label: 'Min. Order', type: 'number', min: 0, placeholder: '99' },
      ],
    },
  ],
  notification: [
    {
      title: 'Alert Preferences',
      icon: 'bell',
      fields: [
        {
          key: 'notificationEmail',
          label: 'Alert Email',
          type: 'email',
          placeholder: 'alerts@yourdomain.com',
        },
        {
          key: 'orderAlerts',
          label: 'Order Alerts',
          type: 'toggle',
          text: 'Notify on new orders',
          hint: 'Get an alert for every order',
        },
        {
          key: 'lowStockAlerts',
          label: 'Stock Alerts',
          type: 'toggle',
          text: 'Notify on low stock',
          hint: 'When an item is running out',
        },
        {
          key: 'dailySummary',
          label: 'Daily Summary',
          type: 'toggle',
          text: 'Send daily report',
          hint: 'Sales summary every night',
        },
        {
          key: 'notificationSound',
          label: 'Sound',
          type: 'toggle',
          text: 'Play alert sound',
          hint: 'For new orders on dashboard',
        },
      ],
    },
  ],
  seo: [
    {
      title: 'Search Appearance',
      icon: 'search',
      fields: [
        { key: 'metaTitle', label: 'Meta Title', type: 'text', placeholder: 'Page title', max: 70 },
        {
          key: 'metaDescription',
          label: 'Description',
          type: 'textarea',
          placeholder: 'Short description shown in search results',
          max: 160,
        },
        { key: 'metaKeywords', label: 'Keywords', type: 'text', placeholder: 'keyword one, keyword two' },
        {
          key: 'allowIndexing',
          label: 'Indexing',
          type: 'toggle',
          text: 'Allow search engines',
          hint: 'Let Google list your site',
        },
      ],
    },
  ],
  social: [
    {
      title: 'Social Profiles',
      icon: 'share',
      fields: [
        { key: 'facebook', label: 'Facebook', type: 'url', placeholder: 'https://facebook.com/yourpage' },
        { key: 'instagram', label: 'Instagram', type: 'url', placeholder: 'https://instagram.com/yourpage' },
        { key: 'twitter', label: 'X (Twitter)', type: 'url', placeholder: 'https://x.com/yourpage' },
        { key: 'youtube', label: 'YouTube', type: 'url', placeholder: 'https://youtube.com/@yourchannel' },
      ],
    },
  ],
  other: [
    {
      title: 'Regional',
      icon: 'globe',
      fields: [
        {
          key: 'language',
          label: 'Language',
          type: 'select',
          options: [
            ['en', 'English'],
            ['hi', 'Hindi'],
            ['or', 'Odia'],
            ['bn', 'Bengali'],
          ],
        },
        {
          key: 'timezone',
          label: 'Timezone',
          type: 'select',
          options: [
            ['Asia/Kolkata', 'India (IST)'],
            ['UTC', 'UTC'],
            ['America/New_York', 'New York (EST)'],
            ['Europe/London', 'London (GMT)'],
          ],
        },
      ],
    },
    {
      title: 'System',
      icon: 'settings',
      fields: [
        {
          key: 'maintenanceMode',
          label: 'Maintenance',
          type: 'toggle',
          text: 'Enable maintenance mode',
          hint: 'Visitors see a “back soon” page',
        },
        {
          key: 'autoBackup',
          label: 'Backups',
          type: 'toggle',
          text: 'Enable daily auto backup',
          hint: 'Keeps the last 7 days of data',
        },
      ],
    },
  ],
}

// field key -> tab id (used to jump to the tab that has an error)
const FIELD_TAB = { siteTitle: 'general', tagline: 'general' }
Object.entries(PANELS).forEach(([tabId, cards]) =>
  cards.forEach((card) => card.fields.forEach((f) => (FIELD_TAB[f.key] = tabId)))
)

/* ------------------------------------------------------------------ */
/*  Small reusable pieces                                              */
/* ------------------------------------------------------------------ */
const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`Seeting-toggle ${checked ? 'is-on' : ''}`}
    onClick={() => onChange(!checked)}
  >
    <span className="Seeting-toggle-knob" />
  </button>
)

const ToggleRow = ({ text, hint, checked, onChange }) => (
  <div className="Seeting-toggle-row">
    <Toggle checked={checked} onChange={onChange} label={text} />
    <div className="Seeting-toggle-text">
      <span className="Seeting-toggle-title">{text}</span>
      <span className="Seeting-toggle-hint">{hint}</span>
    </div>
  </div>
)

const NativeSelect = ({ value, onChange, options, id }) => (
  <div className="Seeting-select">
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
    <Icon name="chevron" size={16} className="Seeting-select-arrow" />
  </div>
)

const Dropdown = ({ value, options, onChange, renderValue, renderOption, footer, label }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={`Seeting-dropdown ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="Seeting-dropdown-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="Seeting-dropdown-value">{renderValue(value)}</span>
        <Icon name="chevron" size={16} className="Seeting-dropdown-arrow" />
      </button>
      {open && (
        <div className="Seeting-dropdown-menu" role="listbox" aria-label={label}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              className={`Seeting-dropdown-item ${o.value === value ? 'is-selected' : ''}`}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {renderOption(o)}
              {o.value === value && <Icon name="check" size={15} className="Seeting-dropdown-check" />}
            </button>
          ))}
          {footer}
        </div>
      )}
    </div>
  )
}

const ColorSelect = ({ value, onChange, presets, label }) => (
  <Dropdown
    label={label}
    value={value}
    onChange={onChange}
    options={presets.map((c) => ({ value: c }))}
    renderValue={(v) => (
      <>
        <span className="Seeting-dot" style={{ background: v }} />
        <span>{v}</span>
      </>
    )}
    renderOption={(o) => (
      <>
        <span className="Seeting-dot" style={{ background: o.value }} />
        <span>{o.value}</span>
      </>
    )}
    footer={
      <label className="Seeting-custom-color">
        <span>Custom colour</span>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    }
  />
)

const Field = ({ label, required, htmlFor, error, children }) => (
  <div className={`Seeting-row ${error ? 'has-error' : ''}`}>
    <label className="Seeting-label" htmlFor={htmlFor}>
      {label}
      {required && <span className="Seeting-required"> *</span>}
    </label>
    <div className="Seeting-control">
      {children}
      {error && (
        <span className="Seeting-error" role="alert">
          <Icon name="alert" size={13} /> {error}
        </span>
      )}
    </div>
  </div>
)

const Card = ({ icon, title, children, className = '' }) => (
  <section className={`Seeting-card ${className}`}>
    <header className="Seeting-card-head">
      <span className="Seeting-card-icon">
        <Icon name={icon} size={20} />
      </span>
      <h2 className="Seeting-card-title">{title}</h2>
    </header>
    {children}
  </section>
)

/* ------------------------------------------------------------------ */
/*  Default logo + live preview                                        */
/* ------------------------------------------------------------------ */
const DefaultLogo = () => (
  <svg className="Seeting-default-logo" viewBox="0 0 120 52" role="img" aria-label="UNT logo">
    <circle cx="60" cy="14" r="11" fill="#f97316" />
    <path d="M54 14h12M60 8v12" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="38" cy="14" r="5" fill="#fdba74" />
    <circle cx="82" cy="14" r="5" fill="#fdba74" />
    <text
      x="60"
      y="45"
      textAnchor="middle"
      fontFamily="Plus Jakarta Sans, Arial, sans-serif"
      fontWeight="800"
      fontSize="25"
      fill="#f97316"
      stroke="#1e3a8a"
      strokeWidth="1"
      paintOrder="stroke"
    >
      UNT
    </text>
  </svg>
)

const useResolvedTheme = (theme) => {
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  )
  useEffect(() => {
    if (!window.matchMedia) return undefined
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const h = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
}

const LivePreview = ({ theme }) => {
  const resolved = useResolvedTheme(theme)
  return (
    <div className="Seeting-preview">
      <h3 className="Seeting-preview-title">Live Preview</h3>
      <div className={`Seeting-preview-frame is-${resolved}`} aria-label={`Dashboard preview, ${resolved} theme`}>
        <aside className="Seeting-preview-side">
          <span className="Seeting-preview-brand" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className={`Seeting-preview-nav ${i === 2 ? 'is-active' : ''}`} />
          ))}
        </aside>
        <div className="Seeting-preview-main">
          <div className="Seeting-preview-top">
            <span className="Seeting-preview-search" />
            <span className="Seeting-preview-avatar" />
          </div>
          <div className="Seeting-preview-stats">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="Seeting-preview-stat">
                <span className="Seeting-preview-stat-dot" />
                <span className="Seeting-preview-stat-lines">
                  <i />
                  <i />
                </span>
              </div>
            ))}
          </div>
          <div className="Seeting-preview-panels">
            <div className="Seeting-preview-chart">
              <svg viewBox="0 0 120 50" preserveAspectRatio="none">
                <path d="M0 42 L18 36 L34 40 L52 26 L70 30 L88 14 L104 18 L120 6 L120 50 L0 50Z" className="area" />
                <path d="M0 42 L18 36 L34 40 L52 26 L70 30 L88 14 L104 18 L120 6" className="line" />
              </svg>
            </div>
            <div className="Seeting-preview-donut">
              <span className="ring" />
              <span className="legend">
                <i />
                <i />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Change-password modal                                              */
/* ------------------------------------------------------------------ */
const getStrength = (pw) => {
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  return score
}
const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

const PasswordModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [errors, setErrors] = useState({})
  const firstRef = useRef(null)

  useEffect(() => {
    firstRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.current) er.current = 'Enter your current password'
    if (form.next.length < 8) er.next = 'Use at least 8 characters'
    else if (getStrength(form.next) < 2) er.next = 'Add numbers, symbols or capital letters'
    else if (form.next === form.current) er.next = 'New password must be different'
    if (form.confirm !== form.next) er.confirm = 'Passwords do not match'
    setErrors(er)
    if (Object.keys(er).length === 0) onSuccess()
  }

  const strength = getStrength(form.next)

  const renderPw = (key, label, ref) => (
    <div className={`Seeting-modal-field ${errors[key] ? 'has-error' : ''}`}>
      <label htmlFor={`Seeting-pw-${key}`}>{label}</label>
      <div className="Seeting-input-wrap">
        <input
          id={`Seeting-pw-${key}`}
          ref={ref}
          className="Seeting-input"
          type={show[key] ? 'text' : 'password'}
          value={form[key]}
          onChange={set(key)}
          autoComplete={key === 'current' ? 'current-password' : 'new-password'}
        />
        <button
          type="button"
          className="Seeting-input-action"
          aria-label={show[key] ? 'Hide password' : 'Show password'}
          onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
        >
          <Icon name={show[key] ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
      {errors[key] && (
        <span className="Seeting-error" role="alert">
          <Icon name="alert" size={13} /> {errors[key]}
        </span>
      )}
    </div>
  )

  return (
    <div className="Seeting-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="Seeting-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="Seeting-modal-title"
        onSubmit={submit}
        noValidate
      >
        <header className="Seeting-modal-head">
          <span className="Seeting-card-icon">
            <Icon name="lock" size={20} />
          </span>
          <h2 id="Seeting-modal-title">Change password</h2>
          <button type="button" className="Seeting-modal-close" aria-label="Close" onClick={onClose}>
            <Icon name="x" size={18} />
          </button>
        </header>

        {renderPw('current', 'Current password', firstRef)}
        {renderPw('next', 'New password')}
        <div className="Seeting-strength" aria-live="polite">
          <div className={`Seeting-strength-bar level-${strength}`}>
            <i />
            <i />
            <i />
            <i />
          </div>
          <span>{form.next ? STRENGTH_LABELS[strength] : 'Use 8+ characters with a mix of letters, numbers and symbols'}</span>
        </div>
        {renderPw('confirm', 'Confirm new password')}

        <footer className="Seeting-modal-foot">
          <button type="button" className="Seeting-btn Seeting-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Seeting-btn Seeting-btn-primary">
            Update password
          </button>
        </footer>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const loadSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch (e) {
    /* storage unavailable – use defaults */
  }
  return { ...DEFAULTS }
}

const Seeting = () => {
  const [saved, setSaved] = useState(loadSettings)
  const [settings, setSettings] = useState(saved)
  const [activeTab, setActiveTab] = useState('general')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [toast, setToast] = useState(null)
  const fileRef = useRef(null)
  const toastTimer = useRef(null)

  const dirty = JSON.stringify(settings) !== JSON.stringify(saved)

  const notify = useCallback((type, message) => {
    clearTimeout(toastTimer.current)
    setToast({ type, message })
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined
    const h = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const update = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  const handleLogo = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return notify('error', 'Please choose an image file (PNG, JPG, SVG or WebP).')
    if (file.size > 2 * 1024 * 1024) return notify('error', 'Logo must be smaller than 2 MB.')
    const reader = new FileReader()
    reader.onload = () => {
      update('logo', reader.result)
      notify('success', 'Logo updated. Save changes to keep it.')
    }
    reader.onerror = () => notify('error', 'Could not read that file. Try another image.')
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const er = {}
    if (!settings.siteTitle.trim()) er.siteTitle = 'Site title is required'
    if (!settings.tagline.trim()) er.tagline = 'Tagline is required'
    ;['taxRate', 'deliveryFee', 'minOrder'].forEach((k) => {
      const v = settings[k]
      if (v !== '' && (isNaN(Number(v)) || Number(v) < 0)) er[k] = 'Enter a valid number'
    })
    if (Number(settings.taxRate) > 100) er.taxRate = 'Tax rate cannot exceed 100%'
    if (settings.notificationEmail && !/^\S+@\S+\.\S+$/.test(settings.notificationEmail))
      er.notificationEmail = 'Enter a valid email address'
    ;['facebook', 'instagram', 'twitter', 'youtube'].forEach((k) => {
      if (settings[k] && !/^https?:\/\/\S+\.\S+/.test(settings[k])) er[k] = 'Enter a full link starting with https://'
    })
    return er
  }

  const handleSave = () => {
    if (!dirty) return notify('info', 'No changes to save.')
    const er = validate()
    setErrors(er)
    const keys = Object.keys(er)
    if (keys.length) {
      setActiveTab(FIELD_TAB[keys[0]] || 'general')
      return notify('error', `Fix ${keys.length} ${keys.length > 1 ? 'fields' : 'field'} before saving.`)
    }
    setSaving(true)
    // Replace this timeout with your API call, e.g. await api.put('/settings', settings)
    setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      } catch (e) {
        /* ignore quota errors */
      }
      setSaved(settings)
      setSaving(false)
      notify('success', 'Settings saved successfully.')
    }, 700)
  }

  const handleReset = () => {
    if (!dirty) return notify('info', 'Nothing to reset.')
    setSettings(saved)
    setErrors({})
    notify('success', 'Changes discarded. Showing your last saved settings.')
  }

  const tabErrors = {}
  Object.keys(errors).forEach((k) => errors[k] && (tabErrors[FIELD_TAB[k]] = true))

  const rootStyle = {
    '--Seeting-primary': settings.primaryColor,
    '--Seeting-secondary': settings.secondaryColor,
  }

  /* ---------------- generic field renderer for other tabs ---------------- */
  const renderField = (f) => {
    const id = `Seeting-${f.key}`
    const val = settings[f.key]
    if (f.type === 'toggle') {
      return (
        <Field key={f.key} label={f.label}>
          <ToggleRow text={f.text} hint={f.hint} checked={val} onChange={(v) => update(f.key, v)} />
        </Field>
      )
    }
    return (
      <Field key={f.key} label={f.label} htmlFor={id} error={errors[f.key]}>
        {f.type === 'select' ? (
          <NativeSelect id={id} value={val} onChange={(v) => update(f.key, v)} options={f.options} />
        ) : f.type === 'textarea' ? (
          <>
            <textarea
              id={id}
              className="Seeting-input Seeting-textarea"
              rows={3}
              maxLength={f.max}
              value={val}
              placeholder={f.placeholder}
              onChange={(e) => update(f.key, e.target.value)}
            />
            {f.max && (
              <span className="Seeting-counter">
                {val.length}/{f.max}
              </span>
            )}
          </>
        ) : (
          <input
            id={id}
            className="Seeting-input"
            type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : 'text'}
            inputMode={f.type === 'number' ? 'decimal' : undefined}
            min={f.min}
            max={f.max && f.type === 'number' ? f.max : undefined}
            maxLength={f.type === 'text' ? f.max : undefined}
            value={val}
            placeholder={f.placeholder}
            onChange={(e) => update(f.key, e.target.value)}
          />
        )}
      </Field>
    )
  }

  /* ---------------- General tab ---------------- */
  const renderGeneral = () => (
    <div className="Seeting-grid">
      <Card icon="settings" title="Site Information" className="Seeting-site">
        <Field label="Site Title" required htmlFor="Seeting-siteTitle" error={errors.siteTitle}>
          <input
            id="Seeting-siteTitle"
            className="Seeting-input"
            type="text"
            value={settings.siteTitle}
            onChange={(e) => update('siteTitle', e.target.value)}
            placeholder="Your site name"
          />
        </Field>
        <Field label="Tagline" required htmlFor="Seeting-tagline" error={errors.tagline}>
          <input
            id="Seeting-tagline"
            className="Seeting-input"
            type="text"
            value={settings.tagline}
            onChange={(e) => update('tagline', e.target.value)}
            placeholder="A short line about your business"
          />
        </Field>
        <Field label="Logo">
          <div className="Seeting-logo-wrap">
            <div className="Seeting-logo-box">
              {settings.logo ? <img src={settings.logo} alt="Site logo" /> : <DefaultLogo />}
            </div>
            <div className="Seeting-logo-actions">
              <button type="button" className="Seeting-btn Seeting-btn-outline" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={18} /> Change Logo
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleLogo} />
              <span className="Seeting-hint">
                Recommended Size: 200×60px
                {settings.logo && (
                  <button type="button" className="Seeting-link" onClick={() => update('logo', null)}>
                    Remove
                  </button>
                )}
              </span>
            </div>
          </div>
        </Field>
      </Card>

      <Card icon="palette" title="Appearance Settings" className="Seeting-appearance">
        <div className="Seeting-appearance-body">
          <div className="Seeting-appearance-form">
            <Field label="Primary Color">
              <ColorSelect
                label="Primary colour"
                value={settings.primaryColor}
                onChange={(v) => update('primaryColor', v)}
                presets={PRIMARY_PRESETS}
              />
            </Field>
            <Field label="Secondary Color">
              <ColorSelect
                label="Secondary colour"
                value={settings.secondaryColor}
                onChange={(v) => update('secondaryColor', v)}
                presets={SECONDARY_PRESETS}
              />
            </Field>
            <Field label="Dashboard Theme">
              <Dropdown
                label="Dashboard theme"
                value={settings.theme}
                onChange={(v) => update('theme', v)}
                options={THEMES}
                renderValue={(v) => {
                  const t = THEMES.find((x) => x.value === v)
                  return (
                    <>
                      <Icon name={t.icon} size={18} className="Seeting-theme-icon" />
                      <span>{t.label}</span>
                    </>
                  )
                }}
                renderOption={(o) => (
                  <>
                    <Icon name={o.icon} size={18} className="Seeting-theme-icon" />
                    <span>{o.label}</span>
                  </>
                )}
              />
            </Field>
          </div>
          <LivePreview theme={settings.theme} />
        </div>
      </Card>

      <Card icon="shield" title="Security Settings" className="Seeting-security">
        <Field label="Change Password">
          <button type="button" className="Seeting-btn Seeting-btn-outline" onClick={() => setShowPassword(true)}>
            <Icon name="lock" size={17} /> Change Password
          </button>
        </Field>
        <Field label="Two Factor Authentication">
          <ToggleRow
            text="Enable 2FA"
            hint="Add extra layer of security"
            checked={settings.twoFactor}
            onChange={(v) => {
              update('twoFactor', v)
              notify('info', v ? 'Two-factor authentication will be enabled when you save.' : 'Two-factor authentication will be turned off when you save.')
            }}
          />
        </Field>
        <Field label="Session Timeout" htmlFor="Seeting-sessionTimeout">
          <NativeSelect
            id="Seeting-sessionTimeout"
            value={settings.sessionTimeout}
            onChange={(v) => update('sessionTimeout', v)}
            options={TIMEOUTS}
          />
        </Field>
      </Card>

      <Card icon="bell" title="Notification Settings" className="Seeting-notify">
        <div className="Seeting-notify-body">
          <div className="Seeting-notify-list">
            <Field label="Email Notifications">
              <ToggleRow
                text="Enable Email Notifications"
                hint="Receive updates via email"
                checked={settings.emailNotifications}
                onChange={(v) => update('emailNotifications', v)}
              />
            </Field>
            <Field label="Push Notifications">
              <ToggleRow
                text="Enable Push Notifications"
                hint="Get instant alerts"
                checked={settings.pushNotifications}
                onChange={(v) => update('pushNotifications', v)}
              />
            </Field>
            <Field label="SMS Notifications">
              <ToggleRow
                text="Enable SMS Notifications"
                hint="Receive important alerts"
                checked={settings.smsNotifications}
                onChange={(v) => update('smsNotifications', v)}
              />
            </Field>
          </div>
          <aside className="Seeting-connect">
            <span className="Seeting-connect-icon">
              <Icon name="send" size={30} />
            </span>
            <h3>Stay Connected</h3>
            <p>Get the latest updates about your platform.</p>
          </aside>
        </div>
      </Card>
    </div>
  )

  /* ---------------- Other tabs ---------------- */
  const renderPanel = () => (
    <div className="Seeting-panel">
      {PANELS[activeTab].map((card) => (
        <Card key={card.title} icon={card.icon} title={card.title}>
          {card.fields.map(renderField)}
        </Card>
      ))}
    </div>
  )

  return (
    <div className="Seeting" style={rootStyle}>
      <nav className="Seeting-tabs" role="tablist" aria-label="Settings sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`Seeting-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            aria-controls="Seeting-tabpanel"
            className={`Seeting-tab ${activeTab === t.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <Icon name={t.icon} size={20} />
            <span>{t.label}</span>
            {tabErrors[t.id] && <span className="Seeting-tab-badge" aria-label="Has errors" />}
          </button>
        ))}
      </nav>

      <div id="Seeting-tabpanel" role="tabpanel" aria-labelledby={`Seeting-tab-${activeTab}`} className="Seeting-content">
        {activeTab === 'general' ? renderGeneral() : renderPanel()}
      </div>

      <footer className="Seeting-footer">
        <button type="button" className="Seeting-btn Seeting-btn-outline Seeting-reset" onClick={handleReset}>
          <Icon name="reset" size={18} /> Reset Settings
        </button>
        <span className={`Seeting-dirty ${dirty ? 'is-visible' : ''}`}>You have unsaved changes</span>
        <button
          type="button"
          className="Seeting-btn Seeting-btn-primary Seeting-save"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <span className="Seeting-spinner" aria-hidden="true" /> : <Icon name="save" size={18} />}
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </footer>

      {showPassword && (
        <PasswordModal
          onClose={() => setShowPassword(false)}
          onSuccess={() => {
            setShowPassword(false)
            notify('success', 'Password updated successfully.')
          }}
        />
      )}

      <div className="Seeting-toast-region" aria-live="polite">
        {toast && (
          <div className={`Seeting-toast is-${toast.type}`}>
            <Icon name={toast.type === 'error' ? 'alert' : 'check'} size={18} />
            <span>{toast.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="x" size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Seeting