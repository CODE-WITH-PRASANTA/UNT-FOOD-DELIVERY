import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Notifications.css'

/* ------------------------------------------------------------------ */
/*  Constants & mock data                                              */
/* ------------------------------------------------------------------ */
const PAGE_SIZE = 5
const TODAY = new Date(2026, 11, 15) // reference "today" so the demo data lines up

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'offer', label: 'Offer' },
  { value: 'order', label: 'Order' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'system', label: 'System' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
]

const TYPE_LABEL = { offer: 'Offer', order: 'Order', wallet: 'Wallet', system: 'System' }

const mkDate = (back) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - back)

const DATE_PRESETS = [
  { key: 'today', label: 'Today', from: mkDate(0), to: mkDate(0) },
  { key: 'yesterday', label: 'Yesterday', from: mkDate(1), to: mkDate(1) },
  { key: 'week', label: 'Last 7 days', from: mkDate(6), to: mkDate(0) },
  { key: 'month', label: 'Last 30 days', from: mkDate(29), to: mkDate(0) },
]

// [type, icon, title, message, ISO date, isRead]
const RAW = [
  ['offer', 'offer', 'Special Discount Alert!', 'Get 20% OFF on all pizzas this weekend.', '2026-12-15T11:45', false],
  ['order', 'cart', 'New Order Received', 'Order #ORD-1258 has been placed.', '2026-12-15T11:30', false],
  ['order', 'delivered', 'Order Delivered', 'Order #ORD-1257 has been delivered.', '2026-12-15T10:20', true],
  ['wallet', 'wallet', 'Wallet Update', 'Your wallet has been credited with ₹500.', '2026-12-15T09:15', true],
  ['system', 'info', 'System Maintenance', 'Scheduled maintenance on Dec 16, 2026.', '2026-12-14T20:50', true],
  ['system', 'info', 'App Update Available', 'Version 3.4 is ready with faster order tracking.', '2026-12-14T17:30', true],
  ['order', 'cart', 'New Order Received', 'Order #ORD-1256 has been placed.', '2026-12-14T15:10', true],
  ['wallet', 'wallet', 'Wallet Top-up Successful', '₹1,000 has been added to your wallet.', '2026-12-14T12:05', false],
  ['system', 'alert', 'High Order Volume', 'Order traffic is 40% above normal right now.', '2026-12-14T11:20', true],
  ['offer', 'offer', 'Weekend Combo Offer', 'Buy 1 burger and get 1 free until Sunday.', '2026-12-13T19:45', true],
  ['order', 'delivered', 'Order Delivered', 'Order #ORD-1253 has been delivered.', '2026-12-13T14:30', true],
  ['system', 'shield', 'Security Alert', 'A new login was detected from an unknown device.', '2026-12-13T09:10', false],
  ['order', 'refund', 'Refund Request Received', 'A refund was requested for Order #ORD-1254.', '2026-12-12T20:15', false],
  ['wallet', 'wallet', 'Cashback Received', 'You earned ₹50 cashback on your last order.', '2026-12-12T08:25', true],
  ['system', 'info', 'Server Maintenance Completed', 'All services are running normally again.', '2026-12-12T06:40', true],
  ['system', 'alert', 'Payment Gateway Delay', 'Some UPI payments may take longer to confirm.', '2026-12-11T18:50', true],
  ['offer', 'offer', 'Free Delivery Today', 'Enjoy free delivery on orders above ₹299.', '2026-12-11T10:00', false],
  ['system', 'info', 'Policy Update', 'Our refund policy was updated. Review the changes.', '2026-12-11T09:00', true],
  ['order', 'cart', 'New Order Received', 'Order #ORD-1249 has been placed.', '2026-12-10T21:35', true],
  ['system', 'shield', 'Password Changed', 'Your account password was changed successfully.', '2026-12-10T16:20', true],
  ['wallet', 'wallet', 'Low Wallet Balance', 'Your wallet balance is below ₹100.', '2026-12-10T11:55', false],
  ['system', 'alert', 'Delivery Partner Shortage', 'Some areas may see delayed deliveries tonight.', '2026-12-09T19:10', true],
  ['order', 'delivered', 'Order Delivered', 'Order #ORD-1248 has been delivered.', '2026-12-09T13:45', true],
  ['system', 'info', 'Backup Completed', 'Daily data backup finished successfully.', '2026-12-09T03:00', true],
  ['offer', 'offer', 'Lunch Special', 'Flat ₹75 OFF on lunch orders, 12–3 PM.', '2026-12-08T11:30', true],
  ['system', 'update', 'Scheduled Maintenance Notice', 'Maintenance is planned for Dec 12, 2026 at 2 AM.', '2026-12-08T09:20', true],
  ['order', 'refund', 'Refund Approved', 'Refund for Order #ORD-1243 has been approved.', '2026-12-08T08:15', false],
  ['system', 'info', 'Welcome to the Admin Panel', 'Explore your dashboard to manage orders.', '2026-12-08T08:00', true],
]

const INITIAL_ITEMS = RAW.map(([type, icon, title, message, at, read], i) => ({
  id: `N-${String(i + 1).padStart(3, '0')}`,
  type,
  icon,
  title,
  message,
  date: new Date(at),
  read,
}))

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const fmtDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const fmtTime = (d) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const toInput = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromInput = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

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
  bell: (p) => (
    <Svg {...p}>
      <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </Svg>
  ),
  mail: (p) => (
    <Svg {...p}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3 7 9 6.5L21 7" />
    </Svg>
  ),
  eye: (p) => (
    <Svg {...p}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  trash: (p) => (
    <Svg {...p}>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 12.2A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.8L18 7" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
    </Svg>
  ),
  check: (p) => (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  ),
  checkCircle: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.8 2.8L16 9.5" />
    </Svg>
  ),
  x: (p) => (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
  search: (p) => (
    <Svg {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  ),
  chevron: (p) => (
    <Svg {...p}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  ),
  calendar: (p) => (
    <Svg {...p}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
      <path d="M8 2.5v4M16 2.5v4M3 10h18" />
    </Svg>
  ),
  offer: (p) => (
    <Svg {...p}>
      <path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
      <path d="m9 15 6-6" />
      <circle cx="9.5" cy="9.5" r=".6" />
      <circle cx="14.5" cy="14.5" r=".6" />
    </Svg>
  ),
  cart: (p) => (
    <Svg {...p}>
      <path d="M3 4h2.5l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.3" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </Svg>
  ),
  wallet: (p) => (
    <Svg {...p}>
      <path d="M19 7V5.5A1.5 1.5 0 0 0 17.5 4H5a2 2 0 0 0 0 4h14.5A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5H5a2 2 0 0 1-2-2V6" />
      <circle cx="16.5" cy="14" r="1.2" />
    </Svg>
  ),
  info: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.8h.01" />
    </Svg>
  ),
  alert: (p) => (
    <Svg {...p}>
      <path d="M10.3 4 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z" />
      <path d="M12 10v4M12 17h.01" />
    </Svg>
  ),
  shield: (p) => (
    <Svg {...p}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </Svg>
  ),
  refund: (p) => (
    <Svg {...p}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path d="M3.5 3.5v5h5" />
      <path d="M12 8v8M9.8 10.2c.5-.8 1.3-1.2 2.2-1.2 1.3 0 2.2.7 2.2 1.6s-.9 1.4-2.2 1.6c-1.3.2-2.2.7-2.2 1.6s.9 1.6 2.2 1.6c.9 0 1.7-.4 2.2-1.2" />
    </Svg>
  ),
  update: (p) => (
    <Svg {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.5 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.6 2.6-2-.5-.5-2z" />
    </Svg>
  ),
}

const ICON_TONE = {
  offer: 'orange',
  cart: 'green',
  delivered: 'green',
  wallet: 'purple',
  info: 'blue',
  alert: 'amber',
  shield: 'indigo',
  refund: 'orange',
  update: 'blue',
}

const NotificationsTile = ({ icon, size = 'md' }) => {
  const Glyph = icon === 'delivered' ? Icon.checkCircle : Icon[icon] || Icon.bell
  return (
    <span className={`Notifications-tile Notifications-tile--${size} Notifications-tile--${ICON_TONE[icon] || 'orange'}`}>
      <Glyph size={size === 'lg' ? 28 : 22} stroke={2.2} />
    </span>
  )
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
const NotificationsSelect = ({ id, value, options, onChange, ariaLabel, variant = 'field' }) => {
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
    <div className={`Notifications-select Notifications-select--${variant} ${open ? 'is-open' : ''}`} ref={wrapRef}>
      <button
        type="button"
        id={id}
        aria-label={ariaLabel}
        className="Notifications-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span>{selected ? selected.label : 'Select'}</span>
        <Icon.chevron size={16} className="Notifications-select-chevron" />
      </button>
      {open && (
        <ul className="Notifications-select-menu" role="listbox">
          {options.map((opt, i) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`Notifications-select-option ${opt.value === value ? 'is-selected' : ''} ${
                i === active ? 'is-active' : ''
              }`}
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

const NotificationsCheck = ({ checked, indeterminate = false, onChange, label }) => {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])
  return (
    <label className="Notifications-check">
      <input ref={ref} type="checkbox" checked={checked} onChange={onChange} aria-label={label} />
      <span className="Notifications-check-box">
        {indeterminate ? <i className="Notifications-check-dash" /> : <Icon.check size={13} stroke={3.2} />}
      </span>
    </label>
  )
}

const NotificationsTypePill = ({ type }) => (
  <span className={`Notifications-type Notifications-type--${type}`}>{TYPE_LABEL[type]}</span>
)

const NotificationsStatusPill = ({ read }) => (
  <span className={`Notifications-status Notifications-status--${read ? 'read' : 'unread'}`}>
    <i className="Notifications-status-dot" />
    {read ? 'Read' : 'Unread'}
  </span>
)

const NotificationsModal = ({ title, subtitle, tone = 'neutral', icon, onClose, children }) => {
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
      className="Notifications-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="Notifications-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="Notifications-modal-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={trapFocus}
      >
        <header className="Notifications-modal-header">
          <span className={`Notifications-modal-icon Notifications-modal-icon--${tone}`}>{icon}</span>
          <div className="Notifications-modal-heading">
            <h2 id="Notifications-modal-title" className="Notifications-modal-title">
              {title}
            </h2>
            {subtitle && <p className="Notifications-modal-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="Notifications-modal-close" onClick={onClose} aria-label="Close">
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
const NotificationsViewModal = ({ item, onClose, onToggleRead, onDelete }) => (
  <NotificationsModal
    title="Notification details"
    subtitle={`${item.id} · received ${fmtDate(item.date)}`}
    tone="info"
    icon={<Icon.eye size={22} />}
    onClose={onClose}
  >
    <div className="Notifications-modal-body">
      <div className="Notifications-preview">
        <NotificationsTile icon={item.icon} size="lg" />
        <div>
          <h3>{item.title}</h3>
          <p>{item.message}</p>
        </div>
      </div>

      <dl className="Notifications-details">
        <div>
          <dt>Type</dt>
          <dd>
            <NotificationsTypePill type={item.type} />
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <NotificationsStatusPill read={item.read} />
          </dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{fmtDate(item.date)}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{fmtTime(item.date)}</dd>
        </div>
      </dl>
    </div>

    <footer className="Notifications-modal-footer">
      <button type="button" className="Notifications-btn Notifications-btn--danger-soft" onClick={onDelete}>
        <Icon.trash size={16} /> Delete
      </button>
      <button type="button" className="Notifications-btn Notifications-btn--ghost" onClick={onToggleRead}>
        <Icon.mail size={16} /> {item.read ? 'Mark as unread' : 'Mark as read'}
      </button>
      <button type="button" className="Notifications-btn Notifications-btn--primary" onClick={onClose}>
        Done
      </button>
    </footer>
  </NotificationsModal>
)

const NotificationsDeleteModal = ({ items, onClose, onConfirm }) => {
  const [understood, setUnderstood] = useState(false)
  const many = items.length > 1
  return (
    <NotificationsModal
      title={many ? `Delete ${items.length} notifications?` : 'Delete notification?'}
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
        <div className="Notifications-modal-body">
          <ul className="Notifications-delete-list">
            {items.slice(0, 3).map((n) => (
              <li key={n.id}>
                <NotificationsTile icon={n.icon} />
                <span>
                  <strong>{n.title}</strong>
                  <small>{n.message}</small>
                </span>
              </li>
            ))}
            {items.length > 3 && <li className="Notifications-delete-more">+ {items.length - 3} more</li>}
          </ul>

          <div className="Notifications-confirm">
            <NotificationsCheck checked={understood} onChange={(e) => setUnderstood(e.target.checked)} label="Confirm deletion" />
            <span onClick={() => setUnderstood((v) => !v)}>
              I understand {many ? 'these notifications' : 'this notification'} will be removed from my inbox.
            </span>
          </div>
        </div>

        <footer className="Notifications-modal-footer">
          <button type="button" className="Notifications-btn Notifications-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Notifications-btn Notifications-btn--danger" disabled={!understood}>
            <Icon.trash size={16} /> Delete {many ? 'all' : ''}
          </button>
        </footer>
      </form>
    </NotificationsModal>
  )
}

const NotificationsMarkAllModal = ({ unreadAll, unreadFiltered, onClose, onConfirm }) => {
  const [scope, setScope] = useState('all')
  const options = [
    { value: 'all', label: `All unread notifications (${unreadAll})` },
    { value: 'filtered', label: `Only the current results (${unreadFiltered})` },
  ]
  const count = scope === 'all' ? unreadAll : unreadFiltered

  return (
    <NotificationsModal
      title="Mark all as read"
      subtitle="Clear the unread badge in one step"
      tone="success"
      icon={<Icon.checkCircle size={22} />}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (count > 0) onConfirm(scope)
        }}
      >
        <div className="Notifications-modal-body">
          <div className="Notifications-field">
            <label htmlFor="Notifications-markall-scope">Apply to</label>
            <NotificationsSelect id="Notifications-markall-scope" value={scope} options={options} onChange={setScope} />
          </div>
          <p className={`Notifications-note ${count === 0 ? 'is-empty' : ''}`}>
            <Icon.info size={16} />
            {count === 0
              ? 'There’s nothing unread in this selection.'
              : `${plural(count, 'notification')} will be marked as read.`}
          </p>
        </div>

        <footer className="Notifications-modal-footer">
          <button type="button" className="Notifications-btn Notifications-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="Notifications-btn Notifications-btn--success" disabled={count === 0}>
            <Icon.check size={16} /> Mark as read
          </button>
        </footer>
      </form>
    </NotificationsModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Stat sparkline                                                     */
/* ------------------------------------------------------------------ */
const SPARK = 'M2 52 C18 50 28 44 42 46 C58 48 64 34 80 34 C96 34 102 22 120 20 C134 18 142 8 158 4'

const NotificationsSpark = ({ tone }) => {
  const id = `Notifications-spark-${tone}`
  return (
    <svg className="Notifications-spark" viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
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
const Notifications = () => {
  const [items, setItems] = useState(INITIAL_ITEMS)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [range, setRange] = useState(null) // { key, from, to } | null
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set())

  const [dateOpen, setDateOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [customError, setCustomError] = useState('')

  const [modal, setModal] = useState(null) // { type, id?, ids? }
  const [toasts, setToasts] = useState([])

  const dateRef = useRef(null)
  useOutside(dateRef, dateOpen, () => setDateOpen(false))

  /* ---------- derived ---------- */
  const stats = useMemo(
    () => ({
      total: items.length,
      read: items.filter((n) => n.read).length,
      unread: items.filter((n) => !n.read).length,
      system: items.filter((n) => n.type === 'system').length,
    }),
    [items]
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const from = range ? range.from.getTime() : null
    const to = range ? new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1).getTime() : null
    return items
      .filter((n) => {
        if (typeFilter !== 'all' && n.type !== typeFilter) return false
        if (statusFilter === 'read' && !n.read) return false
        if (statusFilter === 'unread' && n.read) return false
        if (range && (n.date.getTime() < from || n.date.getTime() >= to)) return false
        if (q && !`${n.title} ${n.message} ${TYPE_LABEL[n.type]}`.toLowerCase().includes(q)) return false
        return true
      })
      .sort((a, b) => b.date - a.date)
  }, [items, query, typeFilter, statusFilter, range])

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const rows = visible.slice(start, start + PAGE_SIZE)

  const windowStart = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const pageNumbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => windowStart + i)

  useEffect(() => {
    setPage(1)
  }, [query, typeFilter, statusFilter, range])

  const allOnPage = rows.length > 0 && rows.every((n) => selected.has(n.id))
  const someOnPage = rows.some((n) => selected.has(n.id))
  const selectedItems = items.filter((n) => selected.has(n.id))
  const hasFilters = query || typeFilter !== 'all' || statusFilter !== 'all' || range

  const rangeLabel = range
    ? range.from.getTime() === range.to.getTime()
      ? fmtDate(range.from)
      : `${fmtDate(range.from)} - ${fmtDate(range.to)}`
    : 'Select Date Range'

  const dateOptions = [{ key: 'all', label: 'All time' }, ...DATE_PRESETS]

  const modalItem = modal?.id ? items.find((n) => n.id === modal.id) : null
  const deleteItems = modal?.type === 'delete' ? items.filter((n) => modal.ids.includes(n.id)) : []

  /* ---------- actions ---------- */
  const pushToast = useCallback((message, kind = 'success', action = null) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind, action }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 6000 : 3500)
    return id
  }, [])

  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id))
  const closeModal = useCallback(() => setModal(null), [])

  const setRead = (ids, read) => {
    const set = new Set(ids)
    setItems((list) => list.map((n) => (set.has(n.id) ? { ...n, read } : n)))
  }

  const openView = (n) => {
    if (!n.read) setRead([n.id], true)
    setModal({ type: 'view', id: n.id })
  }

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
      if (allOnPage) rows.forEach((n) => next.delete(n.id))
      else rows.forEach((n) => next.add(n.id))
      return next
    })

  const confirmDelete = () => {
    const removed = deleteItems
    const ids = new Set(removed.map((n) => n.id))
    setItems((list) => list.filter((n) => !ids.has(n.id)))
    setSelected((s) => {
      const next = new Set(s)
      ids.forEach((id) => next.delete(id))
      return next
    })
    closeModal()
    const toastId = pushToast(`${plural(removed.length, 'notification')} deleted`, 'danger', {
      label: 'Undo',
      run: () => {
        setItems((list) => [...list, ...removed])
        dismissToast(toastId)
        pushToast('Notifications restored')
      },
    })
  }

  const confirmMarkAll = (scope) => {
    const targets = (scope === 'all' ? items : visible).filter((n) => !n.read).map((n) => n.id)
    setRead(targets, true)
    closeModal()
    pushToast(`${plural(targets.length, 'notification')} marked as read`)
  }

  const bulkRead = (read) => {
    const ids = [...selected]
    setRead(ids, read)
    pushToast(`${plural(ids.length, 'notification')} marked as ${read ? 'read' : 'unread'}`)
    setSelected(new Set())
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
    setTypeFilter('all')
    setStatusFilter('all')
    setRange(null)
  }

  const statCards = [
    { key: 'total', tone: 'orange', label: 'Total Notifications', value: stats.total, icon: <Icon.bell size={28} stroke={2.2} />,
      onClick: clearAllFilters },
    { key: 'read', tone: 'blue', label: 'Read Notifications', value: stats.read, icon: <Icon.mail size={28} stroke={2.2} />,
      onClick: () => { setStatusFilter('read'); setTypeFilter('all') } },
    { key: 'unread', tone: 'green', label: 'Unread Notifications', value: stats.unread, icon: <Icon.eye size={28} stroke={2.2} />,
      onClick: () => { setStatusFilter('unread'); setTypeFilter('all') } },
    { key: 'system', tone: 'purple', label: 'System Alerts', value: stats.system, icon: <Icon.trash size={26} stroke={2.2} />,
      onClick: () => { setTypeFilter('system'); setStatusFilter('all') } },
  ]

  /* ---------- render ---------- */
  return (
    <div className="Notifications">
      {/* Header */}
      <header className="Notifications-header">
        <div className="Notifications-heading">
          <h1 className="Notifications-title">
            <span className="Notifications-title-icon">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5a1.6 1.6 0 0 0-1.6 1.6v.6C7.6 5.4 6 7.8 6 10.7c0 4.2-1.2 5.2-2.2 6.3-.4.4-.1 1.2.5 1.2h15.4c.6 0 .9-.8.5-1.2-1-1.1-2.2-2.1-2.2-6.3 0-2.9-1.6-5.3-4.4-6v-.6A1.6 1.6 0 0 0 12 2.5zM9.6 19.4a2.4 2.4 0 0 0 4.8 0z" />
              </svg>
            </span>
            Notifications
          </h1>
          <p className="Notifications-subtitle">Manage and view all system notifications</p>
        </div>

        <button
          type="button"
          className="Notifications-markall"
          onClick={() => setModal({ type: 'markAll' })}
          disabled={stats.unread === 0}
        >
          <Icon.check size={16} stroke={2.6} />
          Mark All as Read
        </button>
      </header>

      {/* Stat cards */}
      <section className="Notifications-stats" aria-label="Notification summary">
        {statCards.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`Notifications-stat Notifications-stat--${s.tone}`}
            onClick={s.onClick}
            aria-label={`${s.label}: ${s.value}. Show these notifications`}
          >
            <span className="Notifications-stat-icon">{s.icon}</span>
            <span className="Notifications-stat-text">
              <strong className="Notifications-stat-value">{s.value}</strong>
              <span className="Notifications-stat-label">{s.label}</span>
            </span>
            <NotificationsSpark tone={s.tone} />
          </button>
        ))}
      </section>

      {/* Toolbar */}
      <section className="Notifications-toolbar">
        <label className="Notifications-search">
          <Icon.search size={18} />
          <input
            type="search"
            placeholder="Search notifications..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search notifications"
          />
        </label>

        <div className="Notifications-filters">
          <NotificationsSelect
            variant="pill"
            ariaLabel="Filter by type"
            value={typeFilter}
            options={TYPE_OPTIONS}
            onChange={setTypeFilter}
          />
          <NotificationsSelect
            variant="pill"
            ariaLabel="Filter by status"
            value={statusFilter}
            options={STATUS_OPTIONS}
            onChange={setStatusFilter}
          />

          <div className="Notifications-date" ref={dateRef}>
            <button
              type="button"
              className={`Notifications-date-trigger ${dateOpen ? 'is-open' : ''} ${range ? 'has-value' : ''}`}
              aria-haspopup="dialog"
              aria-expanded={dateOpen}
              onClick={() => setDateOpen((o) => !o)}
            >
              <Icon.calendar size={16} />
              <span>{rangeLabel}</span>
              <Icon.chevron size={16} className="Notifications-date-chevron" />
            </button>

            {dateOpen && (
              <div className="Notifications-popover" role="dialog" aria-label="Choose date range">
                <ul className="Notifications-date-list">
                  {dateOptions.map((p) => {
                    const isSel = p.key === 'all' ? !range : range?.key === p.key
                    return (
                      <li key={p.key}>
                        <button
                          type="button"
                          className={`Notifications-date-option ${isSel ? 'is-selected' : ''}`}
                          onClick={() => applyPreset(p)}
                        >
                          <span>
                            {p.label}
                            {p.from && (
                              <small>
                                {fmtDate(p.from)}
                                {p.from.getTime() !== p.to.getTime() ? ` – ${fmtDate(p.to)}` : ''}
                              </small>
                            )}
                          </span>
                          {isSel && <Icon.check size={16} stroke={2.6} />}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="Notifications-date-custom">
                  <p className="Notifications-popover-label">Custom range</p>
                  <div className="Notifications-date-inputs">
                    <input
                      type="date"
                      className="Notifications-input"
                      aria-label="From date"
                      value={customFrom}
                      max={customTo || undefined}
                      onChange={(e) => setCustomFrom(e.target.value)}
                    />
                    <input
                      type="date"
                      className="Notifications-input"
                      aria-label="To date"
                      value={customTo}
                      min={customFrom || undefined}
                      onChange={(e) => setCustomTo(e.target.value)}
                    />
                  </div>
                  {customError && <p className="Notifications-error">{customError}</p>}
                  <button type="button" className="Notifications-btn Notifications-btn--primary Notifications-btn--block" onClick={applyCustom}>
                    Apply range
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Table card */}
      <section className="Notifications-card">
        {selected.size > 0 && (
          <div className="Notifications-bulk" role="region" aria-label="Bulk actions">
            <span className="Notifications-bulk-count">{selected.size} selected</span>
            {selected.size < visible.length && (
              <button
                type="button"
                className="Notifications-bulk-link"
                onClick={() => setSelected(new Set(visible.map((n) => n.id)))}
              >
                Select all {visible.length}
              </button>
            )}
            <div className="Notifications-bulk-actions">
              <button type="button" className="Notifications-bulk-btn" onClick={() => bulkRead(true)}>
                <Icon.check size={15} stroke={2.6} /> Mark read
              </button>
              <button type="button" className="Notifications-bulk-btn" onClick={() => bulkRead(false)}>
                <Icon.mail size={15} /> Mark unread
              </button>
              <button
                type="button"
                className="Notifications-bulk-btn Notifications-bulk-btn--danger"
                onClick={() => setModal({ type: 'delete', ids: [...selected] })}
              >
                <Icon.trash size={15} /> Delete
              </button>
              <button type="button" className="Notifications-bulk-clear" onClick={() => setSelected(new Set())} aria-label="Clear selection">
                <Icon.x size={16} />
              </button>
            </div>
          </div>
        )}

        <div className="Notifications-table-wrap">
          <table className="Notifications-table">
            <thead>
              <tr>
                <th className="Notifications-col-check">
                  <NotificationsCheck
                    checked={allOnPage}
                    indeterminate={someOnPage && !allOnPage}
                    onChange={togglePage}
                    label="Select all on this page"
                  />
                </th>
                <th className="Notifications-col-index">#</th>
                <th>Notification</th>
                <th>Type</th>
                <th>Status</th>
                <th>Date &amp; Time</th>
                <th className="Notifications-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((n, i) => (
                <tr key={n.id} className={`Notifications-row ${n.read ? '' : 'is-unread'} ${selected.has(n.id) ? 'is-selected' : ''}`}>
                  <td data-label="Select" className="Notifications-col-check">
                    <NotificationsCheck checked={selected.has(n.id)} onChange={() => toggleSelect(n.id)} label={`Select ${n.title}`} />
                  </td>
                  <td data-label="#" className="Notifications-index">
                    {start + i + 1}
                  </td>
                  <td className="Notifications-cell-main">
                    <button type="button" className="Notifications-main" onClick={() => openView(n)}>
                      <NotificationsTile icon={n.icon} />
                      <span className="Notifications-main-text">
                        <strong>{n.title}</strong>
                        <small>{n.message}</small>
                      </span>
                    </button>
                  </td>
                  <td data-label="Type">
                    <NotificationsTypePill type={n.type} />
                  </td>
                  <td data-label="Status">
                    <NotificationsStatusPill read={n.read} />
                  </td>
                  <td data-label="Date & Time" className="Notifications-date-cell">
                    <span>{fmtDate(n.date)}</span>
                    <span>{fmtTime(n.date)}</span>
                  </td>
                  <td data-label="Actions">
                    <div className="Notifications-actions">
                      <button
                        type="button"
                        className="Notifications-action Notifications-action--view"
                        title="View notification"
                        aria-label={`View ${n.title}`}
                        onClick={() => openView(n)}
                      >
                        <Icon.eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="Notifications-action Notifications-action--delete"
                        title="Delete notification"
                        aria-label={`Delete ${n.title}`}
                        onClick={() => setModal({ type: 'delete', ids: [n.id] })}
                      >
                        <Icon.trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="Notifications-empty">
              <span className="Notifications-empty-icon">
                <Icon.bell size={34} stroke={1.6} />
              </span>
              <h3>{items.length === 0 ? 'You’re all caught up' : 'No notifications found'}</h3>
              <p>
                {items.length === 0
                  ? 'New notifications will show up here as they arrive.'
                  : 'Try a different search, type, status or date range.'}
              </p>
              {hasFilters && (
                <button type="button" className="Notifications-btn Notifications-btn--primary" onClick={clearAllFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        <footer className="Notifications-footer">
          <p className="Notifications-showing">
            {visible.length === 0
              ? 'Showing 0 notifications'
              : `Showing ${start + 1} to ${Math.min(start + PAGE_SIZE, visible.length)} of ${visible.length} notifications`}
          </p>

          {totalPages > 1 && (
            <nav className="Notifications-pagination" aria-label="Pagination">
              <button
                type="button"
                className="Notifications-page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Previous page"
              >
                «
              </button>
              {pageNumbers.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`Notifications-page ${p === currentPage ? 'is-active' : ''}`}
                  aria-current={p === currentPage ? 'page' : undefined}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="Notifications-page"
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
      {modal?.type === 'view' && modalItem && (
        <NotificationsViewModal
          item={modalItem}
          onClose={closeModal}
          onToggleRead={() => setRead([modalItem.id], !modalItem.read)}
          onDelete={() => setModal({ type: 'delete', ids: [modalItem.id] })}
        />
      )}
      {modal?.type === 'delete' && deleteItems.length > 0 && (
        <NotificationsDeleteModal items={deleteItems} onClose={closeModal} onConfirm={confirmDelete} />
      )}
      {modal?.type === 'markAll' && (
        <NotificationsMarkAllModal
          unreadAll={stats.unread}
          unreadFiltered={visible.filter((n) => !n.read).length}
          onClose={closeModal}
          onConfirm={confirmMarkAll}
        />
      )}

      {/* Toasts */}
      <div className="Notifications-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`Notifications-toast Notifications-toast--${t.kind}`}>
            <span className="Notifications-toast-icon">
              {t.kind === 'danger' ? <Icon.trash size={13} stroke={2.6} /> : <Icon.check size={14} stroke={3} />}
            </span>
            <span className="Notifications-toast-text">{t.message}</span>
            {t.action && (
              <button type="button" className="Notifications-toast-action" onClick={t.action.run}>
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Notifications