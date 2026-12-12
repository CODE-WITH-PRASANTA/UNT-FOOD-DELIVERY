import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './RefundOrders.css'

/* ------------------------------------------------------------------ */
/*  Constants & mock data                                              */
/* ------------------------------------------------------------------ */
const PAGE_SIZE = 6
const TODAY = new Date(2026, 11, 15) // reference "today" for the date presets

const ITEM_EMOJI = {
  Pizza: '🍕',
  Burger: '🍔',
  Fries: '🍟',
  'Cold Coffee': '🧋',
  Pasta: '🍝',
  'Ice Cream': '🍨',
  Biryani: '🍛',
  Sandwich: '🥪',
  Noodles: '🍜',
  Momos: '🥟',
}

const AVATAR_COLORS = [
  ['#fb923c', '#f97316'],
  ['#818cf8', '#6366f1'],
  ['#34d399', '#10b981'],
  ['#f472b6', '#ec4899'],
  ['#38bdf8', '#0ea5e9'],
  ['#a78bfa', '#8b5cf6'],
]

const STATUS = {
  pending: { label: 'Pending' },
  approved: { label: 'Approved' },
  rejected: { label: 'Rejected' },
  processing: { label: 'Processing' },
}

const REJECT_REASONS = [
  { value: 'Item delivered as described', label: 'Item delivered as described' },
  { value: 'Request outside refund window', label: 'Request outside refund window' },
  { value: 'Insufficient evidence', label: 'Insufficient evidence' },
  { value: 'Policy violation', label: 'Policy violation' },
  { value: 'Other', label: 'Other' },
]

const REFUND_METHODS = [
  { value: 'Original payment method', label: 'Original payment method' },
  { value: 'Wallet credit', label: 'Wallet credit' },
  { value: 'UPI / Bank transfer', label: 'UPI / Bank transfer' },
]

const APPROVE_STATUS = [
  { value: 'approved', label: 'Approved – refund issued' },
  { value: 'processing', label: 'Processing – refund in progress' },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'high', label: 'Amount: high to low' },
  { value: 'low', label: 'Amount: low to high' },
]

const RAW = [
  [1258, 'Rahul Sharma', 'Pizza', 1, 349, 'Wrong Item Received', '2026-12-15T11:45', 'pending'],
  [1257, 'Priya Das', 'Burger', 2, 298, 'Order not delivered', '2026-12-15T10:32', 'approved'],
  [1255, 'Amit Kumar', 'Fries', 1, 99, 'Food Quality Issue', '2026-12-14T21:20', 'rejected'],
  [1254, 'Sneha Patel', 'Cold Coffee', 1, 129, 'Late Delivery', '2026-12-14T20:15', 'pending'],
  [1253, 'Deepak Roy', 'Pasta', 1, 249, 'Change of Mind', '2026-12-14T19:40', 'approved'],
  [1251, 'Kavita Singh', 'Ice Cream', 1, 99, 'Item not found', '2026-12-13T18:25', 'rejected'],
  [1250, 'Vikram Joshi', 'Biryani', 1, 329, 'Food Quality Issue', '2026-12-13T14:10', 'approved'],
  [1249, 'Ananya Rao', 'Sandwich', 2, 218, 'Wrong Item Received', '2026-12-13T13:05', 'pending'],
  [1248, 'Rohan Mehta', 'Noodles', 1, 179, 'Late Delivery', '2026-12-12T21:50', 'approved'],
  [1246, 'Neha Gupta', 'Momos', 1, 149, 'Order not delivered', '2026-12-12T20:30', 'approved'],
  [1245, 'Arjun Nair', 'Pizza', 2, 698, 'Item not found', '2026-12-12T19:15', 'pending'],
  [1243, 'Pooja Verma', 'Burger', 1, 149, 'Change of Mind', '2026-12-12T13:45', 'approved'],
  [1242, 'Sanjay Das', 'Cold Coffee', 2, 258, 'Late Delivery', '2026-12-11T18:20', 'approved'],
  [1240, 'Ritu Mishra', 'Pasta', 2, 498, 'Food Quality Issue', '2026-12-11T16:00', 'rejected'],
  [1239, 'Manoj Behera', 'Fries', 2, 198, 'Wrong Item Received', '2026-12-11T12:35', 'approved'],
  [1237, 'Swati Panda', 'Ice Cream', 2, 198, 'Order not delivered', '2026-12-10T21:10', 'pending'],
  [1236, 'Imran Khan', 'Biryani', 2, 658, 'Late Delivery', '2026-12-10T20:05', 'approved'],
  [1234, 'Divya Nayak', 'Momos', 2, 298, 'Item not found', '2026-12-10T14:25', 'pending'],
  [1233, 'Suresh Patra', 'Sandwich', 1, 109, 'Change of Mind', '2026-12-10T11:40', 'rejected'],
  [1231, 'Meera Iyer', 'Noodles', 2, 358, 'Food Quality Issue', '2026-12-09T22:15', 'approved'],
  [1230, 'Karan Malhotra', 'Pizza', 1, 349, 'Wrong Item Received', '2026-12-09T20:45', 'pending'],
  [1228, 'Ishita Sahoo', 'Burger', 1, 149, 'Late Delivery', '2026-12-09T18:30', 'approved'],
  [1227, 'Tarun Dash', 'Cold Coffee', 1, 129, 'Order not delivered', '2026-12-09T15:10', 'pending'],
  [1225, 'Lipsa Mohanty', 'Pasta', 1, 249, 'Change of Mind', '2026-12-09T12:20', 'approved'],
]

const INITIAL_ORDERS = RAW.map(([no, customer, item, qty, amount, reason, at, status], i) => ({
  id: `#ORD-${no}`,
  customer,
  item,
  qty,
  amount,
  reason,
  requestedAt: new Date(at),
  status,
  avatar: null, // optional: set an image URL here
  image: null, // optional: set an item image URL here
  email: `${customer.split(' ')[0].toLowerCase()}@example.com`,
  colorIdx: i % AVATAR_COLORS.length,
  review: null,
}))

const DATE_PRESETS = [
  { key: 'week', label: 'Last 7 days', from: new Date(2026, 11, 9), to: new Date(2026, 11, 15) },
  { key: 'three', label: 'Last 3 days', from: new Date(2026, 11, 13), to: new Date(2026, 11, 15) },
  { key: 'today', label: 'Today', from: new Date(2026, 11, 15), to: new Date(2026, 11, 15) },
  { key: 'yesterday', label: 'Yesterday', from: new Date(2026, 11, 14), to: new Date(2026, 11, 14) },
]

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const fmtDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const fmtTime = (d) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
const fmtMoney = (n) => `₹${Number(n).toLocaleString('en-IN')}`
const toInput = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromInput = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const initials = (name) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

const getPageList = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, current, current - 1, current + 1])
  const pages = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push('…' + p)
    out.push(p)
  })
  return out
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
  refresh: (p) => (
    <Svg {...p}>
      <path d="M21 12a9 9 0 0 1-15.5 6.2" />
      <path d="M3 12A9 9 0 0 1 18.5 5.8" />
      <path d="M18.5 2v4h-4" />
      <path d="M5.5 22v-4h4" />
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
  filter: (p) => (
    <Svg {...p}>
      <path d="M3 4.5h18l-7 8.5v6l-4-2v-4z" />
    </Svg>
  ),
  eye: (p) => (
    <Svg {...p}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  check: (p) => (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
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
  box: (p) => (
    <Svg {...p}>
      <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
      <path d="M3.3 7.6 12 12.6l8.7-5M12 22V12.6" />
    </Svg>
  ),
  clock: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </Svg>
  ),
  empty: (p) => (
    <Svg {...p}>
      <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
      <path d="m9 10 6 6M15 10l-6 6" />
    </Svg>
  ),
  info: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </Svg>
  ),
}

/* ------------------------------------------------------------------ */
/*  Small hooks / UI primitives                                        */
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

/** Premium custom dropdown (keyboard accessible) */
const RefundOrdersSelect = ({ id, value, options, onChange, placeholder = 'Select', invalid = false }) => {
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
    <div className={`RefundOrders-select ${open ? 'is-open' : ''}`} ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`RefundOrders-select-trigger ${invalid ? 'is-invalid' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className={selected ? '' : 'RefundOrders-select-placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon.chevron size={16} className="RefundOrders-select-chevron" />
      </button>
      {open && (
        <ul className="RefundOrders-select-menu" role="listbox">
          {options.map((opt, i) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`RefundOrders-select-option ${opt.value === value ? 'is-selected' : ''} ${
                i === active ? 'is-active' : ''
              }`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(opt)}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Icon.check size={15} stroke={2.5} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const RefundOrdersStatus = ({ status }) => (
  <span className={`RefundOrders-status RefundOrders-status--${status}`}>
    <i className="RefundOrders-status-dot" />
    {STATUS[status].label}
  </span>
)

const RefundOrdersAvatar = ({ order, size = 'md' }) => {
  const [a, b] = AVATAR_COLORS[order.colorIdx]
  return order.avatar ? (
    <img className={`RefundOrders-avatar RefundOrders-avatar--${size}`} src={order.avatar} alt={order.customer} />
  ) : (
    <span
      className={`RefundOrders-avatar RefundOrders-avatar--${size}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
      aria-hidden="true"
    >
      {initials(order.customer)}
    </span>
  )
}

const RefundOrdersThumb = ({ order, size = 'md' }) =>
  order.image ? (
    <img className={`RefundOrders-thumb RefundOrders-thumb--${size}`} src={order.image} alt={order.item} />
  ) : (
    <span className={`RefundOrders-thumb RefundOrders-thumb--${size}`} aria-hidden="true">
      {ITEM_EMOJI[order.item] || '🍽️'}
    </span>
  )

/** Modal rendered in a portal with scroll lock, Esc to close and focus trap */
const RefundOrdersModal = ({ title, subtitle, tone = 'neutral', icon, onClose, children }) => {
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
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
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
      className="RefundOrders-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="RefundOrders-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="RefundOrders-modal-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={trapFocus}
      >
        <header className="RefundOrders-modal-header">
          <span className={`RefundOrders-modal-icon RefundOrders-modal-icon--${tone}`}>{icon}</span>
          <div className="RefundOrders-modal-heading">
            <h2 id="RefundOrders-modal-title" className="RefundOrders-modal-title">
              {title}
            </h2>
            {subtitle && <p className="RefundOrders-modal-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="RefundOrders-modal-close" onClick={onClose} aria-label="Close">
            <Icon.x size={18} />
          </button>
        </header>
        {children}
      </div>
    </div>,
    document.body
  )
}

const RefundOrdersOrderSummary = ({ order }) => (
  <div className="RefundOrders-summary">
    <RefundOrdersThumb order={order} size="lg" />
    <div className="RefundOrders-summary-info">
      <strong>
        {order.item} × {order.qty}
      </strong>
      <span>
        {order.id} · {order.customer}
      </span>
    </div>
    <div className="RefundOrders-summary-amount">
      <small>Requested</small>
      <strong>{fmtMoney(order.amount)}</strong>
    </div>
  </div>
)

/* ------------------------------------------------------------------ */
/*  Modal contents                                                     */
/* ------------------------------------------------------------------ */
const RefundOrdersViewModal = ({ order, onClose, onApprove, onReject }) => (
  <RefundOrdersModal
    title="Refund details"
    subtitle={`${order.id} · requested on ${fmtDate(order.requestedAt)}`}
    tone="info"
    icon={<Icon.eye size={22} />}
    onClose={onClose}
  >
    <div className="RefundOrders-modal-body">
      <RefundOrdersOrderSummary order={order} />

      <dl className="RefundOrders-details">
        <div>
          <dt>Customer</dt>
          <dd className="RefundOrders-details-customer">
            <RefundOrdersAvatar order={order} size="sm" />
            <span>
              {order.customer}
              <small>{order.email}</small>
            </span>
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <RefundOrdersStatus status={order.status} />
          </dd>
        </div>
        <div>
          <dt>Reason</dt>
          <dd>{order.reason}</dd>
        </div>
        <div>
          <dt>Request date</dt>
          <dd>
            {fmtDate(order.requestedAt)}, {fmtTime(order.requestedAt)}
          </dd>
        </div>
      </dl>

      <ol className="RefundOrders-timeline">
        <li className="is-done">
          <strong>Refund requested</strong>
          <span>
            {fmtDate(order.requestedAt)}, {fmtTime(order.requestedAt)}
          </span>
        </li>
        {order.review ? (
          <li className={`is-done is-${order.status}`}>
            <strong>
              {order.status === 'rejected'
                ? 'Refund rejected'
                : order.status === 'processing'
                ? 'Refund processing'
                : 'Refund approved'}
            </strong>
            <span>
              {order.review.at}
              {order.review.method ? ` · ${fmtMoney(order.review.amount)} via ${order.review.method}` : ''}
              {order.review.reason ? ` · ${order.review.reason}` : ''}
            </span>
            {order.review.note && <p>“{order.review.note}”</p>}
          </li>
        ) : (
          <li>
            <strong>{order.status === 'pending' ? 'Awaiting review' : 'Reviewed'}</strong>
            <span>
              {order.status === 'pending' ? 'No action has been taken yet' : 'Resolved before this panel was opened'}
            </span>
          </li>
        )}
      </ol>
    </div>

    <footer className="RefundOrders-modal-footer">
      {order.status === 'pending' && (
        <>
          <button type="button" className="RefundOrders-btn RefundOrders-btn--danger-soft" onClick={onReject}>
            <Icon.trash size={16} /> Reject
          </button>
          <button type="button" className="RefundOrders-btn RefundOrders-btn--success" onClick={onApprove}>
            <Icon.check size={16} /> Approve
          </button>
        </>
      )}
      <button type="button" className="RefundOrders-btn RefundOrders-btn--ghost" onClick={onClose}>
        Close
      </button>
    </footer>
  </RefundOrdersModal>
)

const RefundOrdersApproveModal = ({ order, onClose, onSubmit }) => {
  const [amount, setAmount] = useState(String(order.amount))
  const [method, setMethod] = useState(REFUND_METHODS[0].value)
  const [status, setStatus] = useState('approved')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const n = Number(amount)
    if (!amount || Number.isNaN(n) || n <= 0) return setError('Enter a refund amount greater than ₹0.')
    if (n > order.amount) return setError(`Refund can’t be more than ${fmtMoney(order.amount)}.`)
    onSubmit({ amount: n, method, status, note: note.trim() })
  }

  return (
    <RefundOrdersModal
      title="Approve refund"
      subtitle={`Confirm the amount and how the customer gets paid back`}
      tone="success"
      icon={<Icon.check size={22} stroke={2.5} />}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate>
        <div className="RefundOrders-modal-body">
          <RefundOrdersOrderSummary order={order} />

          <div className="RefundOrders-field">
            <label htmlFor="RefundOrders-approve-amount">Refund amount</label>
            <div className={`RefundOrders-input-wrap ${error ? 'is-invalid' : ''}`}>
              <span className="RefundOrders-input-prefix">₹</span>
              <input
                id="RefundOrders-approve-amount"
                className="RefundOrders-input RefundOrders-input--prefixed"
                type="number"
                inputMode="decimal"
                min="1"
                max={order.amount}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setError('')
                }}
              />
            </div>
            {error ? (
              <p className="RefundOrders-error">{error}</p>
            ) : (
              <p className="RefundOrders-hint">Up to {fmtMoney(order.amount)} can be refunded for this order.</p>
            )}
          </div>

          <div className="RefundOrders-field-row">
            <div className="RefundOrders-field">
              <label htmlFor="RefundOrders-approve-method">Refund method</label>
              <RefundOrdersSelect id="RefundOrders-approve-method" value={method} options={REFUND_METHODS} onChange={setMethod} />
            </div>
            <div className="RefundOrders-field">
              <label htmlFor="RefundOrders-approve-status">Mark as</label>
              <RefundOrdersSelect id="RefundOrders-approve-status" value={status} options={APPROVE_STATUS} onChange={setStatus} />
            </div>
          </div>

          <div className="RefundOrders-field">
            <label htmlFor="RefundOrders-approve-note">
              Note to customer <span className="RefundOrders-optional">(optional)</span>
            </label>
            <textarea
              id="RefundOrders-approve-note"
              className="RefundOrders-input RefundOrders-textarea"
              rows={3}
              maxLength={240}
              placeholder="Sorry about the trouble. Your refund is on its way."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <p className="RefundOrders-counter">{note.length}/240</p>
          </div>
        </div>

        <footer className="RefundOrders-modal-footer">
          <button type="button" className="RefundOrders-btn RefundOrders-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="RefundOrders-btn RefundOrders-btn--success">
            <Icon.check size={16} /> Approve refund
          </button>
        </footer>
      </form>
    </RefundOrdersModal>
  )
}

const RefundOrdersRejectModal = ({ order, onClose, onSubmit }) => {
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!reason) next.reason = 'Choose why this refund is being rejected.'
    if (note.trim().length < 10) next.note = 'Add a short message for the customer (at least 10 characters).'
    setErrors(next)
    if (Object.keys(next).length) return
    onSubmit({ reason, note: note.trim() })
  }

  return (
    <RefundOrdersModal
      title="Reject refund"
      subtitle="The customer will see your reason and message"
      tone="danger"
      icon={<Icon.trash size={22} />}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate>
        <div className="RefundOrders-modal-body">
          <RefundOrdersOrderSummary order={order} />

          <div className="RefundOrders-field">
            <label htmlFor="RefundOrders-reject-reason">Rejection reason</label>
            <RefundOrdersSelect
              id="RefundOrders-reject-reason"
              value={reason}
              options={REJECT_REASONS}
              placeholder="Select a reason"
              invalid={Boolean(errors.reason)}
              onChange={(v) => {
                setReason(v)
                setErrors((x) => ({ ...x, reason: '' }))
              }}
            />
            {errors.reason && <p className="RefundOrders-error">{errors.reason}</p>}
          </div>

          <div className="RefundOrders-field">
            <label htmlFor="RefundOrders-reject-note">Message to customer</label>
            <textarea
              id="RefundOrders-reject-note"
              className={`RefundOrders-input RefundOrders-textarea ${errors.note ? 'is-invalid' : ''}`}
              rows={4}
              maxLength={240}
              placeholder="Explain why we can’t refund this order."
              value={note}
              onChange={(e) => {
                setNote(e.target.value)
                setErrors((x) => ({ ...x, note: '' }))
              }}
            />
            <div className="RefundOrders-field-meta">
              {errors.note ? <p className="RefundOrders-error">{errors.note}</p> : <span />}
              <p className="RefundOrders-counter">{note.length}/240</p>
            </div>
          </div>
        </div>

        <footer className="RefundOrders-modal-footer">
          <button type="button" className="RefundOrders-btn RefundOrders-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="RefundOrders-btn RefundOrders-btn--danger">
            <Icon.trash size={16} /> Reject refund
          </button>
        </footer>
      </form>
    </RefundOrdersModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Stat card sparkline                                                */
/* ------------------------------------------------------------------ */
const SPARKS = {
  orange: 'M2 52 C20 50 28 44 42 46 C58 48 62 34 78 36 C94 38 98 22 116 20 C132 18 140 8 158 4',
  green: 'M2 54 C16 52 26 46 40 48 C56 50 62 36 78 34 C94 32 104 28 118 20 C132 12 142 12 158 4',
  red: 'M2 50 C18 52 28 40 44 42 C60 44 66 30 82 32 C98 34 108 20 124 22 C140 24 148 10 158 6',
  purple: 'M2 52 C18 48 30 50 44 42 C58 34 70 40 84 30 C98 20 112 24 126 16 C140 8 148 10 158 4',
}

const RefundOrdersSpark = ({ tone }) => {
  const id = `RefundOrders-spark-${tone}`
  return (
    <svg className="RefundOrders-spark" viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${SPARKS[tone]} L158 60 L2 60 Z`} fill={`url(#${id})`} />
      <path d={SPARKS[tone]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const DEFAULT_FILTERS = { reason: 'all', min: '', max: '', sort: 'newest' }

const RefundOrders = () => {
  const [orders, setOrders] = useState([])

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
      ? `${import.meta.env.VITE_API_URL}/orders?status=refunded&restaurant=${encodeURIComponent(restId)}`
      : `${import.meta.env.VITE_API_URL}/orders?status=refunded`
    fetch(url, { credentials: 'include' })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return
        const mapped = (Array.isArray(json.data) ? json.data : []).map((o, idx) => ({
          id: idx + 1,
          no: o.orderNumber || o._id.slice(-6).toUpperCase(),
          customer: o.customerName || 'Customer',
          item: (o.items || []).map((i) => `${i.name} x${i.qty}`).join(', ') || 'Order',
          qty: (o.items || []).reduce((s, i) => s + (i.qty || 1), 0),
          amount: Number(o.totalAmount || 0),
          reason: 'Refund requested',
          at: new Date(o.createdAt).getTime(),
          status: 'refunded',
        }))
        setOrders(mapped)
      })
      .catch(() => {
        if (active) setOrders([])
      })
    return () => { active = false }
  }, [])
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const [range, setRange] = useState({ key: 'week', from: DATE_PRESETS[0].from, to: DATE_PRESETS[0].to })
  const [dateOpen, setDateOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState(toInput(DATE_PRESETS[0].from))
  const [customTo, setCustomTo] = useState(toInput(DATE_PRESETS[0].to))
  const [customError, setCustomError] = useState('')

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [draft, setDraft] = useState(DEFAULT_FILTERS)
  const [filterOpen, setFilterOpen] = useState(false)

  const [modal, setModal] = useState(null) // { type: 'view' | 'approve' | 'reject', id }
  const [toasts, setToasts] = useState([])

  const dateRef = useRef(null)
  const filterRef = useRef(null)
  useOutside(dateRef, dateOpen, () => setDateOpen(false))
  useOutside(filterRef, filterOpen, () => setFilterOpen(false))

  /* ---------- derived data ---------- */
  const inRange = useMemo(() => {
    const from = range.from.getTime()
    const to = new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1).getTime()
    return orders.filter((o) => o.requestedAt.getTime() >= from && o.requestedAt.getTime() < to)
  }, [orders, range])

  const counts = useMemo(
    () => ({
      all: inRange.length,
      pending: inRange.filter((o) => o.status === 'pending').length,
      approved: inRange.filter((o) => o.status === 'approved').length,
      rejected: inRange.filter((o) => o.status === 'rejected').length,
      processing: inRange.filter((o) => o.status === 'processing').length,
    }),
    [inRange]
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase().replace('#', '')
    const min = filters.min === '' ? null : Number(filters.min)
    const max = filters.max === '' ? null : Number(filters.max)
    const list = inRange.filter((o) => {
      if (tab !== 'all' && o.status !== tab) return false
      if (q && !o.id.toLowerCase().replace('#', '').includes(q)) return false
      if (filters.reason !== 'all' && o.reason !== filters.reason) return false
      if (min !== null && o.amount < min) return false
      if (max !== null && o.amount > max) return false
      return true
    })
    const sorters = {
      newest: (a, b) => b.requestedAt - a.requestedAt,
      oldest: (a, b) => a.requestedAt - b.requestedAt,
      high: (a, b) => b.amount - a.amount,
      low: (a, b) => a.amount - b.amount,
    }
    return [...list].sort(sorters[filters.sort])
  }, [inRange, tab, query, filters])

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const rows = visible.slice(start, start + PAGE_SIZE)

  useEffect(() => {
    setPage(1)
  }, [tab, query, filters, range])

  const activeFilterCount =
    (filters.reason !== 'all' ? 1 : 0) +
    (filters.min !== '' ? 1 : 0) +
    (filters.max !== '' ? 1 : 0) +
    (filters.sort !== 'newest' ? 1 : 0)

  const reasonOptions = useMemo(
    () => [
      { value: 'all', label: 'All reasons' },
      ...[...new Set(orders.map((o) => o.reason))].map((r) => ({ value: r, label: r })),
    ],
    []
  )

  const rangeLabel = `${fmtDate(range.from)} - ${fmtDate(range.to)}`
  const modalOrder = modal ? orders.find((o) => o.id === modal.id) : null

  /* ---------- actions ---------- */
  const pushToast = useCallback((message, kind = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
  }, [])

  const closeModal = useCallback(() => setModal(null), [])

  const stamp = () => `${fmtDate(new Date())}, ${fmtTime(new Date())}`

  const handleApprove = ({ amount, method, status, note }) => {
    setOrders((list) =>
      list.map((o) =>
        o.id === modal.id ? { ...o, status, review: { at: stamp(), amount, method, note } } : o
      )
    )
    pushToast(
      `${modal.id} ${status === 'processing' ? 'is processing' : 'approved'} · ${fmtMoney(amount)} to ${method.toLowerCase()}`
    )
    closeModal()
  }

  const handleReject = ({ reason, note }) => {
    setOrders((list) =>
      list.map((o) => (o.id === modal.id ? { ...o, status: 'rejected', review: { at: stamp(), reason, note } } : o))
    )
    pushToast(`${modal.id} rejected`, 'danger')
    closeModal()
  }

  const applyPreset = (p) => {
    setRange({ key: p.key, from: p.from, to: p.to })
    setCustomFrom(toInput(p.from))
    setCustomTo(toInput(p.to))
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

  const applyFilters = () => {
    setFilters(draft)
    setFilterOpen(false)
  }
  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS)
    setFilters(DEFAULT_FILTERS)
    setFilterOpen(false)
  }

  const tabs = [
    { key: 'all', label: 'All Refunds' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'processing', label: 'Processing' },
  ]

  const stats = [
    { key: 'all', tone: 'orange', label: 'Total Refund Requests', value: counts.all, icon: <Icon.box size={30} stroke={1.8} /> },
    { key: 'approved', tone: 'green', label: 'Approved Refunds', value: counts.approved, icon: <Icon.check size={28} stroke={3} /> },
    { key: 'pending', tone: 'red', label: 'Pending Refunds', value: counts.pending, icon: <Icon.clock size={28} stroke={2.2} /> },
    { key: 'rejected', tone: 'purple', label: 'Rejected Refunds', value: counts.rejected, icon: <Icon.x size={28} stroke={3.2} /> },
  ]

  /* ---------- render ---------- */
  return (
    <div className="RefundOrders">
      {/* Header */}
      <header className="RefundOrders-header">
        <div className="RefundOrders-heading">
          <h1 className="RefundOrders-title">
            <span className="RefundOrders-title-icon">
              <Icon.refresh size={30} stroke={2.4} />
            </span>
            Refund Orders
          </h1>
          <p className="RefundOrders-subtitle">Manage customer refund requests and process them</p>
        </div>

        <div className="RefundOrders-date" ref={dateRef}>
          <button
            type="button"
            className={`RefundOrders-date-trigger ${dateOpen ? 'is-open' : ''}`}
            aria-haspopup="dialog"
            aria-expanded={dateOpen}
            onClick={() => setDateOpen((o) => !o)}
          >
            <Icon.calendar size={16} />
            <span>{rangeLabel}</span>
            <Icon.chevron size={16} className="RefundOrders-date-chevron" />
          </button>

          {dateOpen && (
            <div className="RefundOrders-popover RefundOrders-date-popover" role="dialog" aria-label="Choose date range">
              <ul className="RefundOrders-date-list">
                {DATE_PRESETS.map((p) => (
                  <li key={p.key}>
                    <button
                      type="button"
                      className={`RefundOrders-date-option ${range.key === p.key ? 'is-selected' : ''}`}
                      onClick={() => applyPreset(p)}
                    >
                      <span>
                        {p.label}
                        <small>
                          {fmtDate(p.from)}
                          {p.from.getTime() !== p.to.getTime() ? ` – ${fmtDate(p.to)}` : ''}
                        </small>
                      </span>
                      {range.key === p.key && <Icon.check size={16} stroke={2.6} />}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="RefundOrders-date-custom">
                <p className="RefundOrders-popover-label">Custom range</p>
                <div className="RefundOrders-date-inputs">
                  <input
                    type="date"
                    className="RefundOrders-input"
                    aria-label="From date"
                    value={customFrom}
                    max={customTo || undefined}
                    onChange={(e) => setCustomFrom(e.target.value)}
                  />
                  <input
                    type="date"
                    className="RefundOrders-input"
                    aria-label="To date"
                    value={customTo}
                    min={customFrom || undefined}
                    onChange={(e) => setCustomTo(e.target.value)}
                  />
                </div>
                {customError && <p className="RefundOrders-error">{customError}</p>}
                <button type="button" className="RefundOrders-btn RefundOrders-btn--primary RefundOrders-btn--block" onClick={applyCustom}>
                  Apply range
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Stat cards */}
      <section className="RefundOrders-stats" aria-label="Refund summary">
        {stats.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`RefundOrders-stat RefundOrders-stat--${s.tone} ${tab === s.key ? 'is-active' : ''}`}
            onClick={() => setTab(s.key)}
            aria-label={`${s.label}: ${s.value}. Show these requests`}
          >
            <span className="RefundOrders-stat-icon">{s.icon}</span>
            <span className="RefundOrders-stat-text">
              <strong className="RefundOrders-stat-value">{s.value}</strong>
              <span className="RefundOrders-stat-label">{s.label}</span>
            </span>
            <RefundOrdersSpark tone={s.tone} />
          </button>
        ))}
      </section>

      {/* Table card */}
      <section className="RefundOrders-card">
        <div className="RefundOrders-toolbar">
          <div className="RefundOrders-tabs" role="tablist" aria-label="Refund status">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                className={`RefundOrders-tab ${tab === t.key ? 'is-active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label} ({counts[t.key]})
              </button>
            ))}
          </div>

          <div className="RefundOrders-tools">
            <label className="RefundOrders-search">
              <Icon.search size={17} />
              <input
                type="search"
                placeholder="Search by Order ID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search by Order ID"
              />
            </label>

            <div className="RefundOrders-filter" ref={filterRef}>
              <button
                type="button"
                className={`RefundOrders-filter-btn ${filterOpen || activeFilterCount ? 'is-active' : ''}`}
                aria-haspopup="dialog"
                aria-expanded={filterOpen}
                onClick={() => {
                  setDraft(filters)
                  setFilterOpen((o) => !o)
                }}
              >
                <Icon.filter size={16} />
                Filter
                {activeFilterCount > 0 && <span className="RefundOrders-filter-badge">{activeFilterCount}</span>}
              </button>

              {filterOpen && (
                <div className="RefundOrders-popover RefundOrders-filter-popover" role="dialog" aria-label="Filter refunds">
                  <div className="RefundOrders-field">
                    <label htmlFor="RefundOrders-filter-reason">Reason</label>
                    <RefundOrdersSelect
                      id="RefundOrders-filter-reason"
                      value={draft.reason}
                      options={reasonOptions}
                      onChange={(v) => setDraft((d) => ({ ...d, reason: v }))}
                    />
                  </div>
                  <div className="RefundOrders-field">
                    <label htmlFor="RefundOrders-filter-min">Refund amount (₹)</label>
                    <div className="RefundOrders-field-row RefundOrders-field-row--tight">
                      <input
                        id="RefundOrders-filter-min"
                        type="number"
                        min="0"
                        className="RefundOrders-input"
                        placeholder="Min"
                        value={draft.min}
                        onChange={(e) => setDraft((d) => ({ ...d, min: e.target.value }))}
                      />
                      <input
                        type="number"
                        min="0"
                        className="RefundOrders-input"
                        placeholder="Max"
                        aria-label="Maximum amount"
                        value={draft.max}
                        onChange={(e) => setDraft((d) => ({ ...d, max: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="RefundOrders-field">
                    <label htmlFor="RefundOrders-filter-sort">Sort by</label>
                    <RefundOrdersSelect
                      id="RefundOrders-filter-sort"
                      value={draft.sort}
                      options={SORT_OPTIONS}
                      onChange={(v) => setDraft((d) => ({ ...d, sort: v }))}
                    />
                  </div>
                  <div className="RefundOrders-popover-actions">
                    <button type="button" className="RefundOrders-btn RefundOrders-btn--ghost" onClick={resetFilters}>
                      Reset
                    </button>
                    <button type="button" className="RefundOrders-btn RefundOrders-btn--primary" onClick={applyFilters}>
                      Apply filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="RefundOrders-table-wrap">
          <table className="RefundOrders-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th className="RefundOrders-center">Refund Amount</th>
                <th>Reason</th>
                <th>Request Date</th>
                <th>Status</th>
                <th className="RefundOrders-actions-head">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o, i) => (
                <tr key={o.id} className="RefundOrders-row">
                  <td data-label="#" className="RefundOrders-index">
                    {start + i + 1}
                  </td>
                  <td data-label="Order ID" className="RefundOrders-orderid">
                    {o.id}
                  </td>
                  <td data-label="Customer">
                    <div className="RefundOrders-customer">
                      <RefundOrdersAvatar order={o} />
                      <span>{o.customer}</span>
                    </div>
                  </td>
                  <td data-label="Items">
                    <div className="RefundOrders-item">
                      <RefundOrdersThumb order={o} />
                      <span>
                        {o.item} × {o.qty}
                      </span>
                    </div>
                  </td>
                  <td data-label="Refund Amount" className="RefundOrders-amount">
                    {fmtMoney(o.amount)}
                  </td>
                  <td data-label="Reason" className="RefundOrders-reason">
                    {o.reason}
                  </td>
                  <td data-label="Request Date" className="RefundOrders-date-cell">
                    <span>{fmtDate(o.requestedAt)}</span>
                    <span>{fmtTime(o.requestedAt)}</span>
                  </td>
                  <td data-label="Status">
                    <RefundOrdersStatus status={o.status} />
                  </td>
                  <td data-label="Actions">
                    <div className="RefundOrders-actions">
                      <button
                        type="button"
                        className="RefundOrders-action RefundOrders-action--view"
                        title="View details"
                        aria-label={`View ${o.id}`}
                        onClick={() => setModal({ type: 'view', id: o.id })}
                      >
                        <Icon.eye size={16} />
                      </button>
                      {o.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            className="RefundOrders-action RefundOrders-action--approve"
                            title="Approve refund"
                            aria-label={`Approve ${o.id}`}
                            onClick={() => setModal({ type: 'approve', id: o.id })}
                          >
                            <Icon.check size={16} stroke={2.8} />
                          </button>
                          <button
                            type="button"
                            className="RefundOrders-action RefundOrders-action--reject"
                            title="Reject refund"
                            aria-label={`Reject ${o.id}`}
                            onClick={() => setModal({ type: 'reject', id: o.id })}
                          >
                            <Icon.trash size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="RefundOrders-empty">
              <span className="RefundOrders-empty-icon">
                <Icon.empty size={34} stroke={1.6} />
              </span>
              <h3>No refund requests found</h3>
              <p>Try a different tab, date range or search, or clear your filters.</p>
              {(query || activeFilterCount > 0) && (
                <button
                  type="button"
                  className="RefundOrders-btn RefundOrders-btn--primary"
                  onClick={() => {
                    setQuery('')
                    setFilters(DEFAULT_FILTERS)
                    setDraft(DEFAULT_FILTERS)
                  }}
                >
                  Clear search & filters
                </button>
              )}
            </div>
          )}
        </div>

        <footer className="RefundOrders-footer">
          <p className="RefundOrders-showing">
            {visible.length === 0
              ? 'Showing 0 refund requests'
              : `Showing ${start + 1} to ${Math.min(start + PAGE_SIZE, visible.length)} of ${visible.length} refund requests`}
          </p>

          {totalPages > 1 && (
            <nav className="RefundOrders-pagination" aria-label="Pagination">
              <button
                type="button"
                className="RefundOrders-page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Previous page"
              >
                «
              </button>
              {getPageList(currentPage, totalPages).map((p) =>
                typeof p === 'string' ? (
                  <span key={p} className="RefundOrders-page-gap" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`RefundOrders-page ${p === currentPage ? 'is-active' : ''}`}
                    aria-current={p === currentPage ? 'page' : undefined}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                type="button"
                className="RefundOrders-page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                aria-label="Next page"
              >
                »
              </button>
            </nav>
          )}
        </footer>
      </section>

      {/* Modals */}
      {modal && modalOrder && modal.type === 'view' && (
        <RefundOrdersViewModal
          order={modalOrder}
          onClose={closeModal}
          onApprove={() => setModal({ type: 'approve', id: modalOrder.id })}
          onReject={() => setModal({ type: 'reject', id: modalOrder.id })}
        />
      )}
      {modal && modalOrder && modal.type === 'approve' && (
        <RefundOrdersApproveModal order={modalOrder} onClose={closeModal} onSubmit={handleApprove} />
      )}
      {modal && modalOrder && modal.type === 'reject' && (
        <RefundOrdersRejectModal order={modalOrder} onClose={closeModal} onSubmit={handleReject} />
      )}

      {/* Toasts */}
      <div className="RefundOrders-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`RefundOrders-toast RefundOrders-toast--${t.kind}`}>
            <span className="RefundOrders-toast-icon">
              {t.kind === 'success' ? <Icon.check size={14} stroke={3} /> : <Icon.x size={14} stroke={3} />}
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  )
}

export default RefundOrders