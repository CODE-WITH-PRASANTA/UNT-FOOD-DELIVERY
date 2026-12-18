import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Customers.css'

/* ------------------------------------------------------------------ */
/*  Constants & mock data                                              */
/* ------------------------------------------------------------------ */
const PAGE_SIZE = 6
const TODAY = new Date(2026, 11, 15) // reference "today" so the demo data lines up

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]
const PLAN_OPTIONS = [
  { value: 'all', label: 'All Plans' },
  { value: 'premium', label: 'Premium' },
  { value: 'standard', label: 'Standard' },
  { value: 'basic', label: 'Basic' },
]
const EDIT_STATUS = STATUS_OPTIONS.slice(1)
const EDIT_PLANS = PLAN_OPTIONS.slice(1)
const EXPORT_FORMATS = [
  { value: 'csv', label: 'CSV (Excel, Google Sheets)' },
  { value: 'json', label: 'JSON' },
]

const PLAN_LABEL = { premium: 'Premium', standard: 'Standard', basic: 'Basic' }
const AVATAR_COLORS = [
  ['#fb923c', '#f97316'],
  ['#818cf8', '#6366f1'],
  ['#34d399', '#10b981'],
  ['#f472b6', '#ec4899'],
  ['#38bdf8', '#0ea5e9'],
  ['#a78bfa', '#8b5cf6'],
]

const mkDate = (back) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - back)
const DATE_PRESETS = [
  { key: 'week', label: 'Last 7 days', from: mkDate(6), to: mkDate(0) },
  { key: 'month', label: 'Last 30 days', from: mkDate(29), to: mkDate(0) },
  { key: 'quarter', label: 'Last 90 days', from: mkDate(89), to: mkDate(0) },
]

const FIRST = ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Rohan', 'Karan', 'Manish', 'Suresh', 'Imran', 'Tarun', 'Vikram', 'Sanjay',
  'Ananya', 'Diya', 'Isha', 'Meera', 'Neha', 'Pooja', 'Riya', 'Swati', 'Divya', 'Ritu', 'Lipsa', 'Ishita', 'Nisha', 'Tanvi']
const LAST = ['Sharma', 'Das', 'Kumar', 'Patel', 'Roy', 'Singh', 'Gupta', 'Mehta', 'Nair', 'Rao', 'Joshi', 'Verma', 'Mishra',
  'Behera', 'Panda', 'Nayak', 'Patra', 'Iyer', 'Malhotra', 'Sahoo', 'Dash', 'Mohanty', 'Khan', 'Reddy']

// [name, email, phone, orders, spent, status, plan, joined]
const FIXED = [
  ['Rahul Sharma', 'rahul@gmail.com', '+91 98765 43210', 12, 4850, 'active', 'premium', '2026-12-15T10:45'],
  ['Priya Das', 'priya@gmail.com', '+91 87654 32109', 8, 2760, 'active', 'basic', '2026-12-14T16:20'],
  ['Amit Kumar', 'amit@gmail.com', '+91 76543 21098', 15, 5200, 'active', 'premium', '2026-12-13T13:15'],
  ['Sneha Patel', 'sneha@gmail.com', '+91 65432 10987', 6, 1850, 'inactive', 'basic', '2026-12-12T19:30'],
  ['Deepak Roy', 'deepak@gmail.com', '+91 54321 09876', 10, 3420, 'active', 'standard', '2026-12-11T11:25'],
  ['Kavita Singh', 'kavita@gmail.com', '+91 43210 98765', 7, 2130, 'active', 'basic', '2026-12-10T21:50'],
]

/** Deterministic demo data: 2,480 customers (2,140 active / 340 inactive / 892 premium) */
const buildCustomers = () => {
  let seed = 20261215
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }
  const rest = 2474
  const statuses = shuffle([...Array(339).fill('inactive'), ...Array(2135).fill('active')])
  const plans = shuffle([...Array(890).fill('premium'), ...Array(700).fill('standard'), ...Array(884).fill('basic')])
  const startMs = new Date(2026, 0, 1).getTime()
  const endMs = new Date(2026, 11, 10, 9, 0).getTime()
  const times = Array.from({ length: rest }, () => startMs + rand() * (endMs - startMs)).sort((a, b) => b - a)
  const domains = ['gmail.com', 'gmail.com', 'outlook.com', 'yahoo.com']

  const list = FIXED.map(([name, email, phone, orders, spent, status, plan, at]) => ({
    name, email, phone, orders, spent, status, plan, joined: new Date(at),
  }))
  for (let i = 0; i < rest; i++) {
    const first = FIRST[Math.floor(rand() * FIRST.length)]
    const last = LAST[Math.floor(rand() * LAST.length)]
    const orders = 1 + Math.floor(rand() * 38)
    const spent = Math.round((orders * (120 + Math.floor(rand() * 330))) / 10) * 10
    const phone = `+91 ${6 + Math.floor(rand() * 4)}${String(Math.floor(rand() * 1e4)).padStart(4, '0')} ${String(
      Math.floor(rand() * 1e5)
    ).padStart(5, '0')}`
    list.push({
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 7}@${domains[Math.floor(rand() * domains.length)]}`,
      phone,
      orders,
      spent,
      status: statuses[i],
      plan: plans[i],
      joined: new Date(times[i]),
    })
  }
  return list.map((c, i) => ({ ...c, id: `CUS-${String(i + 1).padStart(4, '0')}`, colorIdx: i % AVATAR_COLORS.length, avatar: null }))
}

const INITIAL_CUSTOMERS = buildCustomers()

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const asDate = (d) => {
  if (!d) return null
  const parsed = d instanceof Date ? d : new Date(d)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}
const fmtDate = (d) => {
  const dt = asDate(d)
  return dt ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}
const fmtTime = (d) => {
  const dt = asDate(d)
  return dt ? dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''
}
const fmtMoney = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`
const fmtNum = (n) => Number(n || 0).toLocaleString('en-IN')
const toInput = (d) => {
  const dt = asDate(d) || new Date()
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}
const fromInput = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const plural = (n, word) => `${fmtNum(n)} ${word}${n === 1 ? '' : 's'}`
const initials = (name) =>
  name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

const normalisePhone = (value) => {
  let digits = value.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length !== 10) return null
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

const download = (filename, text, mime) => {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const toCsv = (list) => {
  const head = ['ID', 'Name', 'Email', 'Phone', 'Total Orders', 'Spent Amount (INR)', 'Status', 'Plan', 'Joined On']
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
  const lines = list.map((c) =>
    [c.id, c.name, c.email, c.phone, c.orders, c.spent, c.status, PLAN_LABEL[c.plan], `${fmtDate(c.joined)} ${fmtTime(c.joined)}`]
      .map(esc)
      .join(',')
  )
  return '\uFEFF' + [head.map(esc).join(','), ...lines].join('\n')
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const Svg = ({ children, size = 18, stroke = 2, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {children}
  </svg>
)

const Icon = {
  users: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
      <circle cx="5.2" cy="10" r="2.2" />
      <circle cx="18.8" cy="10" r="2.2" />
      <path d="M1.5 17.5a4 4 0 0 1 3.5-3.4M22.5 17.5a4 4 0 0 0-3.5-3.4" />
    </Svg>
  ),
  check: (p) => (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  ),
  pause: (p) => (
    <Svg {...p}>
      <path d="M9.5 7v10M14.5 7v10" />
    </Svg>
  ),
  star: (p) => (
    <Svg {...p} fill="currentColor">
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </Svg>
  ),
  crown: (p) => (
    <Svg {...p} fill="currentColor" stroke="none">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10H4.8z" />
    </Svg>
  ),
  diamond: (p) => (
    <Svg {...p} fill="currentColor" stroke="none">
      <path d="M12 3l9 9-9 9-9-9z" />
    </Svg>
  ),
  calendar: (p) => (
    <Svg {...p}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
      <path d="M8 2.5v4M16 2.5v4M3 10h18" />
    </Svg>
  ),
  chevron: (p) => (
    <Svg {...p}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  ),
  search: (p) => (
    <Svg {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  ),
  download: (p) => (
    <Svg {...p}>
      <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 19.5h15" />
    </Svg>
  ),
  eye: (p) => (
    <Svg {...p}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  edit: (p) => (
    <Svg {...p}>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z" />
      <path d="m13.5 7.5 3 3" />
    </Svg>
  ),
  trash: (p) => (
    <Svg {...p}>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
    </Svg>
  ),
  x: (p) => (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
  arrowUp: (p) => (
    <Svg {...p}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  ),
  sort: (p) => (
    <Svg {...p}>
      <path d="m8 9 4-4 4 4M8 15l4 4 4-4" />
    </Svg>
  ),
  mail: (p) => (
    <Svg {...p}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3 7 9 6.5L21 7" />
    </Svg>
  ),
  phone: (p) => (
    <Svg {...p}>
      <path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L15 13l4 1.5V18a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </Svg>
  ),
  info: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.8h.01" />
    </Svg>
  ),
  user: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Svg>
  ),
}

/* ------------------------------------------------------------------ */
/*  UI primitives                                                      */
/* ------------------------------------------------------------------ */
const useOutside = (ref, active, onOutside) => {
  const cb = useRef(onOutside)
  cb.current = onOutside
  useEffect(() => {
    if (!active) return undefined
    const down = (e) => {
      if (ref.current && !ref.current.contains(e.target)) cb.current()
    }
    const key = (e) => {
      if (e.key === 'Escape') cb.current()
    }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [active, ref])
}

/** Premium custom dropdown with keyboard support */
const CustomersSelect = ({ id, value, options, onChange, ariaLabel, variant = 'field' }) => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrapRef = useRef(null)
  const selected = options.find((o) => o.value === value)

  useOutside(wrapRef, open, () => setOpen(false))

  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const choose = (opt) => {
    onChange(opt.value)
    setOpen(false)
  }
  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % options.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i - 1 + options.length) % options.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(options[active])
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`Customers-select Customers-select--${variant} ${open ? 'is-open' : ''}`} ref={wrapRef}>
      <button
        type="button"
        id={id}
        aria-label={ariaLabel}
        className="Customers-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span>{selected ? selected.label : 'Select'}</span>
        <Icon.chevron size={16} className="Customers-select-chevron" />
      </button>
      {open && (
        <ul className="Customers-select-menu" role="listbox">
          {options.map((opt, i) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`Customers-select-option ${opt.value === value ? 'is-selected' : ''} ${i === active ? 'is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(opt)}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Icon.check size={15} stroke={2.6} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const CustomersCheck = ({ checked, indeterminate = false, onChange, label }) => {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])
  return (
    <label className="Customers-check">
      <input ref={ref} type="checkbox" checked={checked} onChange={onChange} aria-label={label} />
      <span className="Customers-check-box">
        {indeterminate ? <i className="Customers-check-dash" /> : <Icon.check size={13} stroke={3.2} />}
      </span>
    </label>
  )
}

const CustomersAvatar = ({ customer = {}, size = 'md' }) => {
  const idx = Math.abs(Number(customer?.colorIdx) || 0) % AVATAR_COLORS.length
  const [a, b] = AVATAR_COLORS[idx] || AVATAR_COLORS[0]
  return customer?.avatar ? (
    <img className={`Customers-avatar Customers-avatar--${size}`} src={customer.avatar} alt={customer.name || 'Customer'} />
  ) : (
    <span className={`Customers-avatar Customers-avatar--${size}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} aria-hidden="true">
      {initials(customer?.name || 'Customer')}
    </span>
  )
}

const CustomersStatus = ({ status }) => (
  <span className={`Customers-status Customers-status--${status}`}>
    <i className="Customers-status-dot" />
    {status === 'active' ? 'Active' : 'Inactive'}
  </span>
)

const CustomersPlan = ({ plan }) => (
  <span className={`Customers-plan Customers-plan--${plan}`}>
    {plan === 'premium' && <Icon.crown size={13} />}
    {plan === 'standard' && <Icon.diamond size={8} />}
    {PLAN_LABEL[plan]}
  </span>
)

const CustomersModal = ({ title, subtitle, tone = 'neutral', icon, onClose, size = 'md', children }) => {
  const dialogRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const previouslyFocused = document.activeElement
    dialogRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus?.()
    }
  }, [])

  const trapFocus = (e) => {
    if (e.key !== 'Tab') return
    const nodes = dialogRef.current.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
    if (!nodes.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <div
      className="Customers-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`Customers-modal Customers-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="Customers-modal-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={trapFocus}
      >
        <header className="Customers-modal-header">
          <span className={`Customers-modal-icon Customers-modal-icon--${tone}`}>{icon}</span>
          <div className="Customers-modal-heading">
            <h2 id="Customers-modal-title" className="Customers-modal-title">
              {title}
            </h2>
            {subtitle && <p className="Customers-modal-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="Customers-modal-close" onClick={onClose} aria-label="Close">
            <Icon.x size={18} />
          </button>
        </header>
        {children}
      </div>
    </div>,
    document.body
  )
}

/* ------------------------------------------------------------------ */
/*  Modal contents                                                     */
/* ------------------------------------------------------------------ */
const CustomersViewModal = ({ customer, onClose, onEdit, onDelete }) => (
  <CustomersModal
    title="Customer details"
    subtitle={`${customer.id} · joined ${fmtDate(customer.joined)}`}
    tone="info"
    icon={<Icon.eye size={22} />}
    onClose={onClose}
  >
    <div className="Customers-modal-body">
      <div className="Customers-profile">
        <CustomersAvatar customer={customer} size="xl" />
        <div className="Customers-profile-info">
          <h3>{customer.name}</h3>
          <div className="Customers-profile-tags">
            <CustomersStatus status={customer.status} />
            <CustomersPlan plan={customer.plan} />
          </div>
        </div>
      </div>

      <div className="Customers-kpis">
        <div>
          <strong>{customer.orders}</strong>
          <span>Total orders</span>
        </div>
        <div>
          <strong>{fmtMoney(customer.spent)}</strong>
          <span>Total spent</span>
        </div>
        <div>
          <strong>{fmtMoney(customer.spent / customer.orders)}</strong>
          <span>Avg. order</span>
        </div>
      </div>

      <ul className="Customers-contact">
        <li>
          <span className="Customers-contact-icon">
            <Icon.mail size={16} />
          </span>
          <span>
            <small>Email</small>
            {customer.email}
          </span>
        </li>
        <li>
          <span className="Customers-contact-icon">
            <Icon.phone size={16} />
          </span>
          <span>
            <small>Phone</small>
            {customer.phone}
          </span>
        </li>
        <li>
          <span className="Customers-contact-icon">
            <Icon.calendar size={16} />
          </span>
          <span>
            <small>Joined on</small>
            {fmtDate(customer.joined)}, {fmtTime(customer.joined)}
          </span>
        </li>
      </ul>
    </div>
    <footer className="Customers-modal-footer">
      <button type="button" className="Customers-btn Customers-btn--danger-soft" onClick={onDelete}>
        <Icon.trash size={16} /> Delete
      </button>
      <button type="button" className="Customers-btn Customers-btn--ghost" onClick={onEdit}>
        <Icon.edit size={16} /> Edit
      </button>
      <button type="button" className="Customers-btn Customers-btn--primary" onClick={onClose}>
        Done
      </button>
    </footer>
  </CustomersModal>
)

const CustomersEditModal = ({ customer, allCustomers, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    status: customer.status,
    plan: customer.plan,
  })
  const [errors, setErrors] = useState({})

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }
  const onInput = (key) => (e) => set(key)(e.target.value)

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter the customer’s full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Enter a valid email address, like name@example.com.'
    else if (allCustomers.some((c) => c.id !== customer.id && c.email.toLowerCase() === form.email.trim().toLowerCase()))
      next.email = 'Another customer already uses this email.'
    const phone = normalisePhone(form.phone)
    if (!phone) next.phone = 'Enter a 10-digit mobile number.'
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ ...form, name: form.name.trim(), email: form.email.trim(), phone })
  }

  const dirty =
    form.name !== customer.name || form.email !== customer.email || form.phone !== customer.phone ||
    form.status !== customer.status || form.plan !== customer.plan

  return (
    <CustomersModal
      title="Edit customer"
      subtitle={`${customer.id} · update contact details, status and plan`}
      tone="neutral"
      icon={<Icon.edit size={22} />}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate>
        <div className="Customers-modal-body">
          <div className="Customers-field">
            <label htmlFor="Customers-edit-name">Full name</label>
            <input id="Customers-edit-name" className={`Customers-input ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={onInput('name')} autoComplete="off" />
            {errors.name && <p className="Customers-error">{errors.name}</p>}
          </div>
          <div className="Customers-field">
            <label htmlFor="Customers-edit-email">Email</label>
            <input id="Customers-edit-email" type="email" className={`Customers-input ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={onInput('email')} autoComplete="off" />
            {errors.email && <p className="Customers-error">{errors.email}</p>}
          </div>
          <div className="Customers-field">
            <label htmlFor="Customers-edit-phone">Phone</label>
            <input id="Customers-edit-phone" type="tel" inputMode="tel" className={`Customers-input ${errors.phone ? 'is-invalid' : ''}`} value={form.phone} onChange={onInput('phone')} autoComplete="off" />
            {errors.phone && <p className="Customers-error">{errors.phone}</p>}
          </div>
          <div className="Customers-field-row">
            <div className="Customers-field">
              <label htmlFor="Customers-edit-status">Status</label>
              <CustomersSelect id="Customers-edit-status" value={form.status} options={EDIT_STATUS} onChange={set('status')} />
            </div>
            <div className="Customers-field">
              <label htmlFor="Customers-edit-plan">Plan</label>
              <CustomersSelect id="Customers-edit-plan" value={form.plan} options={EDIT_PLANS} onChange={set('plan')} />
            </div>
          </div>
        </div>
        <footer className="Customers-modal-footer">
          <button type="button" className="Customers-btn Customers-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Customers-btn Customers-btn--primary" disabled={!dirty}>
            <Icon.check size={16} stroke={2.6} /> Save changes
          </button>
        </footer>
      </form>
    </CustomersModal>
  )
}

const CustomersDeleteModal = ({ customers, onClose, onConfirm }) => {
  const [understood, setUnderstood] = useState(false)
  const many = customers.length > 1
  return (
    <CustomersModal
      title={many ? `Delete ${fmtNum(customers.length)} customers?` : 'Delete customer?'}
      subtitle="You can undo this right after deleting"
      tone="danger"
      icon={<Icon.trash size={22} />}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onConfirm()
        }}
      >
        <div className="Customers-modal-body">
          <ul className="Customers-delete-list">
            {customers.slice(0, 3).map((c) => (
              <li key={c.id}>
                <CustomersAvatar customer={c} size="sm" />
                <span>
                  <strong>{c.name}</strong>
                  <small>{c.email}</small>
                </span>
              </li>
            ))}
            {customers.length > 3 && <li className="Customers-delete-more">+ {fmtNum(customers.length - 3)} more</li>}
          </ul>
          <div className="Customers-confirm">
            <CustomersCheck checked={understood} onChange={(e) => setUnderstood(e.target.checked)} label="Confirm deletion" />
            <span onClick={() => setUnderstood((v) => !v)}>
              I understand {many ? 'these customers and their details' : 'this customer and their details'} will be removed.
            </span>
          </div>
        </div>
        <footer className="Customers-modal-footer">
          <button type="button" className="Customers-btn Customers-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Customers-btn Customers-btn--danger" disabled={!understood}>
            <Icon.trash size={16} /> Delete {many ? 'all' : ''}
          </button>
        </footer>
      </form>
    </CustomersModal>
  )
}

const CustomersExportModal = ({ counts, initialScope, onClose, onExport }) => {
  const [scope, setScope] = useState(initialScope)
  const [format, setFormat] = useState('csv')
  const scopeOptions = [
    { value: 'filtered', label: `Current results (${fmtNum(counts.filtered)})` },
    { value: 'all', label: `All customers (${fmtNum(counts.all)})` },
    ...(counts.selected > 0 ? [{ value: 'selected', label: `Selected rows (${fmtNum(counts.selected)})` }] : []),
  ]
  const count = counts[scope]
  return (
    <CustomersModal
      title="Export customers"
      subtitle="Download a file you can open in Excel or Google Sheets"
      tone="neutral"
      icon={<Icon.download size={22} />}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (count > 0) onExport(scope, format)
        }}
      >
        <div className="Customers-modal-body">
          <div className="Customers-field">
            <label htmlFor="Customers-export-scope">What to export</label>
            <CustomersSelect id="Customers-export-scope" value={scope} options={scopeOptions} onChange={setScope} />
          </div>
          <div className="Customers-field">
            <label htmlFor="Customers-export-format">File format</label>
            <CustomersSelect id="Customers-export-format" value={format} options={EXPORT_FORMATS} onChange={setFormat} />
          </div>
          <p className={`Customers-note ${count === 0 ? 'is-empty' : ''}`}>
            <Icon.info size={16} />
            {count === 0 ? 'There are no customers to export in this selection.' : `${plural(count, 'customer')} will be exported with name, contact, orders, spend, status, plan and join date.`}
          </p>
        </div>
        <footer className="Customers-modal-footer">
          <button type="button" className="Customers-btn Customers-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Customers-btn Customers-btn--primary" disabled={count === 0}>
            <Icon.download size={16} /> Download
          </button>
        </footer>
      </form>
    </CustomersModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Stat sparkline                                                     */
/* ------------------------------------------------------------------ */
const SPARK = 'M2 52 C18 50 28 44 42 46 C58 48 64 34 80 34 C96 34 102 22 120 20 C134 18 142 8 158 4'

const CustomersSpark = ({ tone }) => {
  const id = `Customers-spark-${tone}`
  return (
    <svg className="Customers-spark" viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${SPARK} L158 60 L2 60 Z`} fill={`url(#${id})`} />
      <path d={SPARK} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const Customers = () => {
  const [customers, setCustomers] = useState([])

  useEffect(() => {
    let active = true
    let restId = ''
    try {
      const raw = localStorage.getItem('account_session') || sessionStorage.getItem('account_session')
      const u = raw ? JSON.parse(raw) : null
      if (u?.role === 'restaurant' && u?.restaurant) {
        restId = typeof u.restaurant === 'object' ? u.restaurant._id : u.restaurant
      }
    } catch {
      restId = ''
    }
    const url = restId
      ? `${import.meta.env.VITE_API_URL}/orders?restaurant=${encodeURIComponent(restId)}`
      : `${import.meta.env.VITE_API_URL}/orders`
    fetch(url, { credentials: 'include' })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return
        const byKey = new Map()
        for (const o of Array.isArray(json.data) ? json.data : []) {
          const key = (o.customerEmail || o.customerPhone || o.customerName || o._id).toLowerCase()
          const existing = byKey.get(key)
          const ts = new Date(o.createdAt).getTime()
          if (existing) {
            existing.orders += 1
            existing.spent += Number(o.totalAmount || 0)
            if (ts > existing.lastOrder) existing.lastOrder = ts
          } else {
            byKey.set(key, {
              id: byKey.size + 1,
              name: o.customerName || 'Customer',
              email: o.customerEmail || '—',
              phone: o.customerPhone || '—',
              city: o.deliveryAddress || '—',
              orders: 1,
              spent: Number(o.totalAmount || 0),
              joined: ts,
              lastOrder: ts,
              status: 'active',
              plan: 'Regular',
              avatar: '',
              color: '#ea580c',
            })
          }
        }
        setCustomers(Array.from(byKey.values()))
      })
      .catch(() => {
        if (active) setCustomers([])
      })
    return () => { active = false }
  }, [])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [range, setRange] = useState(null) // { key, from, to } | null  (filters "Joined On")
  const [sort, setSort] = useState({ key: 'joined', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set())

  const [dateOpen, setDateOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [customError, setCustomError] = useState('')

  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])

  const dateRef = useRef(null)
  useOutside(dateRef, dateOpen, () => setDateOpen(false))

  /* ---------- derived ---------- */
  const stats = useMemo(
    () => ({
      total: customers.length,
      active: customers.filter((c) => c.status === 'active').length,
      inactive: customers.filter((c) => c.status === 'inactive').length,
      premium: customers.filter((c) => c.plan === 'premium').length,
    }),
    [customers]
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const qDigits = q.replace(/\D/g, '')
    const from = range ? range.from.getTime() : null
    const to = range ? new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1).getTime() : null
    const list = customers.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (planFilter !== 'all' && c.plan !== planFilter) return false
      if (range && (c.joined.getTime() < from || c.joined.getTime() >= to)) return false
      if (q) {
        const hit =
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (qDigits.length > 1 && c.phone.replace(/\D/g, '').includes(qDigits))
        if (!hit) return false
      }
      return true
    })
    const dir = sort.dir === 'asc' ? 1 : -1
    const getters = {
      name: (a, b) => a.name.localeCompare(b.name),
      orders: (a, b) => a.orders - b.orders,
      spent: (a, b) => a.spent - b.spent,
      joined: (a, b) => a.joined - b.joined,
    }
    return list.sort((a, b) => getters[sort.key](a, b) * dir)
  }, [customers, query, statusFilter, planFilter, range, sort])

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const rows = visible.slice(start, start + PAGE_SIZE)

  const windowStart = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => windowStart + i)

  useEffect(() => {
    setPage(1)
  }, [query, statusFilter, planFilter, range, sort])

  const allOnPage = rows.length > 0 && rows.every((c) => selected.has(c.id))
  const someOnPage = rows.some((c) => selected.has(c.id))
  const hasFilters = query || statusFilter !== 'all' || planFilter !== 'all' || range

  const rangeLabel = range
    ? range.from.getTime() === range.to.getTime()
      ? fmtDate(range.from)
      : `${fmtDate(range.from)} - ${fmtDate(range.to)}`
    : 'All time'
  const dateOptions = [{ key: 'all', label: 'All time' }, ...DATE_PRESETS]

  const modalCustomer = modal?.id ? customers.find((c) => c.id === modal.id) : null
  const deleteList = modal?.type === 'delete' ? customers.filter((c) => modal.ids.includes(c.id)) : []

  /* ---------- actions ---------- */
  const pushToast = useCallback((message, kind = 'success', action = null) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind, action }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 6000 : 3500)
    return id
  }, [])
  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id))
  const closeModal = useCallback(() => setModal(null), [])

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' }))

  const toggleSelect = (id) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const togglePage = () =>
    setSelected((s) => {
      const next = new Set(s)
      if (allOnPage) rows.forEach((c) => next.delete(c.id))
      else rows.forEach((c) => next.add(c.id))
      return next
    })

  const saveCustomer = (values) => {
    setCustomers((list) => list.map((c) => (c.id === modal.id ? { ...c, ...values } : c)))
    pushToast(`${values.name} updated`)
    closeModal()
  }

  const bulkStatus = (status) => {
    const ids = new Set(selected)
    setCustomers((list) => list.map((c) => (ids.has(c.id) ? { ...c, status } : c)))
    pushToast(`${plural(ids.size, 'customer')} marked ${status}`)
    setSelected(new Set())
  }

  const confirmDelete = () => {
    const removed = deleteList
    const ids = new Set(removed.map((c) => c.id))
    setCustomers((list) => list.filter((c) => !ids.has(c.id)))
    setSelected((s) => {
      const next = new Set(s)
      ids.forEach((id) => next.delete(id))
      return next
    })
    closeModal()
    const toastId = pushToast(`${plural(removed.length, 'customer')} deleted`, 'danger', {
      label: 'Undo',
      run: () => {
        setCustomers((list) => [...list, ...removed])
        dismissToast(toastId)
        pushToast('Customers restored')
      },
    })
  }

  const runExport = (scope, format) => {
    const list = scope === 'all' ? customers : scope === 'selected' ? customers.filter((c) => selected.has(c.id)) : visible
    const stamp = toInput(TODAY)
    if (format === 'json') {
      const data = list.map((c) => ({
        id: c.id, name: c.name, email: c.email, phone: c.phone, totalOrders: c.orders, spentAmount: c.spent,
        status: c.status, plan: c.plan, joinedOn: c.joined.toISOString(),
      }))
      download(`customers-${stamp}.json`, JSON.stringify(data, null, 2), 'application/json')
    } else {
      download(`customers-${stamp}.csv`, toCsv(list), 'text/csv;charset=utf-8')
    }
    closeModal()
    pushToast(`Exported ${plural(list.length, 'customer')} as ${format.toUpperCase()}`)
  }

  const applyPreset = (p) => {
    if (p.key === 'all') {
      setRange(null)
      setCustomFrom('')
      setCustomTo('')
    } else {
      setRange({ key: p.key, from: p.from, to: p.to })
      setCustomFrom(toInput(p.from))
      setCustomTo(toInput(p.to))
    }
    setCustomError('')
    setDateOpen(false)
  }
  const applyCustom = () => {
    if (!customFrom || !customTo) return setCustomError('Pick both dates.')
    const from = fromInput(customFrom)
    const to = fromInput(customTo)
    if (from > to) return setCustomError('Start date must be before the end date.')
    setRange({ key: 'custom', from, to })
    setCustomError('')
    setDateOpen(false)
  }

  const clearAllFilters = () => {
    setQuery('')
    setStatusFilter('all')
    setPlanFilter('all')
    setRange(null)
  }

  const statCards = [
    { key: 'total', tone: 'orange', label: 'Total Customers', value: stats.total, trend: '+12.5%', icon: <Icon.users size={34} stroke={1.9} />,
      onClick: clearAllFilters },
    { key: 'active', tone: 'green', label: 'Active Customers', value: stats.active, trend: '+10.8%', icon: <Icon.check size={26} stroke={3.2} />,
      onClick: () => { setStatusFilter('active'); setPlanFilter('all') } },
    { key: 'inactive', tone: 'red', label: 'Inactive Customers', value: stats.inactive, trend: '+8.2%', icon: <Icon.pause size={26} stroke={3.2} />,
      onClick: () => { setStatusFilter('inactive'); setPlanFilter('all') } },
    { key: 'premium', tone: 'purple', label: 'Premium Customers', value: stats.premium, trend: '+15.3%', icon: <Icon.star size={30} />,
      onClick: () => { setPlanFilter('premium'); setStatusFilter('all') } },
  ]

  const renderSortHead = (k, children, center) => (
    <th key={k} className={center ? 'Customers-center' : ''} aria-sort={sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className={`Customers-sort ${sort.key === k ? 'is-active' : ''}`} onClick={() => toggleSort(k)}>
        {children}
        {sort.key === k ? (
          <Icon.arrowUp size={13} stroke={2.6} className={sort.dir === 'desc' ? 'is-desc' : ''} />
        ) : (
          <Icon.sort size={13} />
        )}
      </button>
    </th>
  )

  /* ---------- render ---------- */
  return (
    <div className="Customers">
      {/* Header */}
      <header className="Customers-header">
        <div className="Customers-heading">
          <h1 className="Customers-title">
            <span className="Customers-title-icon">
              <Icon.users size={32} stroke={2.2} />
            </span>
            Customers
          </h1>
          <p className="Customers-subtitle">Manage your customers and view their details</p>
        </div>

        <div className="Customers-date" ref={dateRef}>
          <button
            type="button"
            className={`Customers-date-trigger ${dateOpen ? 'is-open' : ''}`}
            aria-haspopup="dialog"
            aria-expanded={dateOpen}
            onClick={() => setDateOpen((o) => !o)}
          >
            <Icon.calendar size={16} />
            <span>{rangeLabel}</span>
            <Icon.chevron size={16} className="Customers-date-chevron" />
          </button>

          {dateOpen && (
            <div className="Customers-popover" role="dialog" aria-label="Filter by joined date">
              <p className="Customers-popover-label Customers-popover-label--top">Joined between</p>
              <ul className="Customers-date-list">
                {dateOptions.map((p) => {
                  const isSel = p.key === 'all' ? !range : range?.key === p.key
                  return (
                    <li key={p.key}>
                      <button type="button" className={`Customers-date-option ${isSel ? 'is-selected' : ''}`} onClick={() => applyPreset(p)}>
                        <span>
                          {p.label}
                          {p.from && (
                            <small>
                              {fmtDate(p.from)} – {fmtDate(p.to)}
                            </small>
                          )}
                        </span>
                        {isSel && <Icon.check size={16} stroke={2.6} />}
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="Customers-date-custom">
                <p className="Customers-popover-label">Custom range</p>
                <div className="Customers-date-inputs">
                  <input type="date" className="Customers-input" aria-label="From date" value={customFrom} max={customTo || undefined} onChange={(e) => setCustomFrom(e.target.value)} />
                  <input type="date" className="Customers-input" aria-label="To date" value={customTo} min={customFrom || undefined} onChange={(e) => setCustomTo(e.target.value)} />
                </div>
                {customError && <p className="Customers-error">{customError}</p>}
                <button type="button" className="Customers-btn Customers-btn--primary Customers-btn--block" onClick={applyCustom}>
                  Apply range
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Stat cards */}
      <section className="Customers-stats" aria-label="Customer summary">
        {statCards.map((s) => (
          <button key={s.key} type="button" className={`Customers-stat Customers-stat--${s.tone}`} onClick={s.onClick} aria-label={`${s.label}: ${fmtNum(s.value)}. Show these customers`}>
            <span className="Customers-stat-icon">{s.icon}</span>
            <span className="Customers-stat-text">
              <strong className="Customers-stat-value">{fmtNum(s.value)}</strong>
              <span className="Customers-stat-label">{s.label}</span>
              <span className="Customers-stat-trend">
                <Icon.arrowUp size={13} stroke={3} /> {s.trend}
              </span>
            </span>
            <CustomersSpark tone={s.tone} />
          </button>
        ))}
      </section>

      {/* Toolbar */}
      <section className="Customers-toolbar">
        <label className="Customers-search">
          <Icon.search size={18} />
          <input
            type="search"
            placeholder="Search by Name, Email or Phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search customers"
          />
        </label>
        <div className="Customers-filters">
          <CustomersSelect variant="pill" ariaLabel="Filter by status" value={statusFilter} options={STATUS_OPTIONS} onChange={setStatusFilter} />
          <CustomersSelect variant="pill" ariaLabel="Filter by plan" value={planFilter} options={PLAN_OPTIONS} onChange={setPlanFilter} />
          <button
            type="button"
            className="Customers-export"
            onClick={() => setModal({ type: 'export' })}
          >
            <Icon.download size={16} /> Export
          </button>
        </div>
      </section>

      {/* Table card */}
      <section className="Customers-card">
        {selected.size > 0 && (
          <div className="Customers-bulk" role="region" aria-label="Bulk actions">
            <span className="Customers-bulk-count">{fmtNum(selected.size)} selected</span>
            {selected.size < visible.length && (
              <button type="button" className="Customers-bulk-link" onClick={() => setSelected(new Set(visible.map((c) => c.id)))}>
                Select all {fmtNum(visible.length)}
              </button>
            )}
            <div className="Customers-bulk-actions">
              <button type="button" className="Customers-bulk-btn" onClick={() => bulkStatus('active')}>
                <Icon.check size={15} stroke={2.6} /> Activate
              </button>
              <button type="button" className="Customers-bulk-btn" onClick={() => bulkStatus('inactive')}>
                <Icon.pause size={15} stroke={2.6} /> Deactivate
              </button>
              <button type="button" className="Customers-bulk-btn" onClick={() => setModal({ type: 'export', scope: 'selected' })}>
                <Icon.download size={15} /> Export
              </button>
              <button type="button" className="Customers-bulk-btn Customers-bulk-btn--danger" onClick={() => setModal({ type: 'delete', ids: [...selected] })}>
                <Icon.trash size={15} /> Delete
              </button>
              <button type="button" className="Customers-bulk-clear" onClick={() => setSelected(new Set())} aria-label="Clear selection">
                <Icon.x size={16} />
              </button>
            </div>
          </div>
        )}

        <div className="Customers-table-wrap">
          <table className="Customers-table">
            <thead>
              <tr>
                <th className="Customers-col-check">
                  <CustomersCheck checked={allOnPage} indeterminate={someOnPage && !allOnPage} onChange={togglePage} label="Select all on this page" />
                </th>
                <th className="Customers-col-index">#</th>
                {renderSortHead('name', 'Customer')}
                <th>Email</th>
                <th>Phone</th>
                {renderSortHead('orders', 'Total Orders', true)}
                {renderSortHead('spent', 'Spent Amount', true)}
                <th className="Customers-center">Status</th>
                <th className="Customers-center">Plan</th>
                {renderSortHead('joined', 'Joined On')}
                <th className="Customers-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <tr key={c.id} className={`Customers-row ${selected.has(c.id) ? 'is-selected' : ''}`}>
                  <td data-label="Select" className="Customers-col-check">
                    <CustomersCheck checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} label={`Select ${c.name}`} />
                  </td>
                  <td data-label="#" className="Customers-index">{start + i + 1}</td>
                  <td className="Customers-cell-main">
                    <div className="Customers-customer">
                      <CustomersAvatar customer={c} />
                      <span className="Customers-name">{c.name}</span>
                    </div>
                  </td>
                  <td data-label="Email" className="Customers-email">{c.email}</td>
                  <td data-label="Phone" className="Customers-phone">{c.phone}</td>
                  <td data-label="Total Orders" className="Customers-orders">{c.orders}</td>
                  <td data-label="Spent Amount" className="Customers-spent">{fmtMoney(c.spent)}</td>
                  <td data-label="Status" className="Customers-center"><CustomersStatus status={c.status} /></td>
                  <td data-label="Plan" className="Customers-center"><CustomersPlan plan={c.plan} /></td>
                  <td data-label="Joined On" className="Customers-date-cell">
                    <span>{fmtDate(c.joined)}</span>
                    <span>{fmtTime(c.joined)}</span>
                  </td>
                  <td data-label="Actions">
                    <div className="Customers-actions">
                      <button type="button" className="Customers-action Customers-action--view" title="View customer" aria-label={`View ${c.name}`} onClick={() => setModal({ type: 'view', id: c.id })}>
                        <Icon.eye size={16} />
                      </button>
                      <button type="button" className="Customers-action Customers-action--edit" title="Edit customer" aria-label={`Edit ${c.name}`} onClick={() => setModal({ type: 'edit', id: c.id })}>
                        <Icon.edit size={16} />
                      </button>
                      <button type="button" className="Customers-action Customers-action--delete" title="Delete customer" aria-label={`Delete ${c.name}`} onClick={() => setModal({ type: 'delete', ids: [c.id] })}>
                        <Icon.trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="Customers-empty">
              <span className="Customers-empty-icon">
                <Icon.users size={34} stroke={1.6} />
              </span>
              <h3>{customers.length === 0 ? 'No customers yet' : 'No customers found'}</h3>
              <p>{customers.length === 0 ? 'Customers will appear here once they sign up.' : 'Try a different search, status, plan or date range.'}</p>
              {hasFilters && (
                <button type="button" className="Customers-btn Customers-btn--primary" onClick={clearAllFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        <footer className="Customers-footer">
          <p className="Customers-showing">
            {visible.length === 0
              ? 'Showing 0 customers'
              : `Showing ${fmtNum(start + 1)} to ${fmtNum(Math.min(start + PAGE_SIZE, visible.length))} of ${fmtNum(visible.length)} customers`}
          </p>
          {totalPages > 1 && (
            <nav className="Customers-pagination" aria-label="Pagination">
              <button type="button" className="Customers-page" disabled={currentPage === 1} onClick={() => setPage(1)} aria-label="First page">«</button>
              <button type="button" className="Customers-page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Previous page">‹</button>
              {pageNumbers.map((p) => (
                <button key={p} type="button" className={`Customers-page ${p === currentPage ? 'is-active' : ''}`} aria-current={p === currentPage ? 'page' : undefined} onClick={() => setPage(p)}>
                  {p}
                </button>
              ))}
              <button type="button" className="Customers-page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} aria-label="Next page">›</button>
              <button type="button" className="Customers-page" disabled={currentPage === totalPages} onClick={() => setPage(totalPages)} aria-label="Last page">»</button>
            </nav>
          )}
        </footer>
      </section>

      {/* Modals */}
      {modal?.type === 'view' && modalCustomer && (
        <CustomersViewModal
          customer={modalCustomer}
          onClose={closeModal}
          onEdit={() => setModal({ type: 'edit', id: modalCustomer.id })}
          onDelete={() => setModal({ type: 'delete', ids: [modalCustomer.id] })}
        />
      )}
      {modal?.type === 'edit' && modalCustomer && (
        <CustomersEditModal customer={modalCustomer} allCustomers={customers} onClose={closeModal} onSave={saveCustomer} />
      )}
      {modal?.type === 'delete' && deleteList.length > 0 && (
        <CustomersDeleteModal customers={deleteList} onClose={closeModal} onConfirm={confirmDelete} />
      )}
      {modal?.type === 'export' && (
        <CustomersExportModal
          counts={{ all: customers.length, filtered: visible.length, selected: selected.size }}
          initialScope={modal.scope === 'selected' && selected.size > 0 ? 'selected' : 'filtered'}
          onClose={closeModal}
          onExport={runExport}
        />
      )}

      {/* Toasts */}
      <div className="Customers-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`Customers-toast Customers-toast--${t.kind}`}>
            <span className="Customers-toast-icon">
              {t.kind === 'danger' ? <Icon.trash size={13} stroke={2.6} /> : <Icon.check size={14} stroke={3} />}
            </span>
            <span className="Customers-toast-text">{t.message}</span>
            {t.action && (
              <button type="button" className="Customers-toast-action" onClick={t.action.run}>
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Customers