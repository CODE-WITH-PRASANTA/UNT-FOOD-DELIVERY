import React, { useState, useEffect, useRef, useCallback } from 'react'
import './Profile.css'

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG – no extra packages needed)                      */
/* ------------------------------------------------------------------ */
const ICONS = {
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  history:
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  upload:
    '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:
    '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  building:
    '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
}

const Icon = ({ name, size = 18, className = '' }) => (
  <svg
    className={`Profile-icon ${className}`}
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
const STORAGE_KEY = 'Profile-data'

const DEFAULT_PROFILE = {
  name: 'Admin User',
  phone: '+91 9876543210',
  email: 'admin@unt.com',
  city: 'Bhubaneswar',
  address: '123 Main Road, Bhubaneswar, Odisha',
  pin: '751001',
  photo: null,
}

const DEFAULT_PREFS = {
  email: true,
  sms: true,
  push: true,
  orders: true,
  promos: false,
  weekly: true,
}

const TABS = [
  { id: 'profile', label: 'Profile Information', icon: 'user' },
  { id: 'password', label: 'Change Password', icon: 'lock' },
  { id: 'notifications', label: 'Notification Preferences', icon: 'bell' },
  { id: 'activity', label: 'Activity Log', icon: 'history' },
]

const PREF_LIST = [
  { key: 'email', title: 'Email Notifications', hint: 'Get notified via email', icon: 'mail' },
  { key: 'sms', title: 'SMS Notifications', hint: 'Get notified via SMS', icon: 'phone' },
  { key: 'push', title: 'Push Notifications', hint: 'Instant alerts in your browser', icon: 'bell' },
  { key: 'orders', title: 'Order Alerts', hint: 'New, cancelled and delayed orders', icon: 'bag' },
  { key: 'promos', title: 'Offers & Updates', hint: 'Product news and tips', icon: 'tag' },
  { key: 'weekly', title: 'Weekly Report', hint: 'Sales summary every Monday', icon: 'history' },
]

const ACTIVITY = [
  { id: 1, type: 'login', title: 'Signed in', detail: 'Chrome on Windows, Bhubaneswar', time: 'Today, 09:12 AM' },
  { id: 2, type: 'orders', title: 'Refunded order #UNT-2481', detail: 'Amount ₹349 returned to customer', time: 'Today, 08:40 AM' },
  { id: 3, type: 'settings', title: 'Updated delivery radius', detail: 'Changed from 6 km to 8 km', time: 'Yesterday, 06:25 PM' },
  { id: 4, type: 'security', title: 'Password changed', detail: 'Your password was updated', time: 'Yesterday, 11:02 AM' },
  { id: 5, type: 'orders', title: 'Approved new restaurant', detail: 'Spice Route added to the platform', time: '5 Dec, 04:18 PM' },
  { id: 6, type: 'login', title: 'Signed in', detail: 'Safari on iPhone, Cuttack', time: '5 Dec, 09:50 AM' },
  { id: 7, type: 'settings', title: 'Enabled SMS notifications', detail: 'Notification preferences updated', time: '3 Dec, 02:31 PM' },
  { id: 8, type: 'security', title: 'Two-factor code verified', detail: 'Login from a new device', time: '2 Dec, 08:07 PM' },
  { id: 9, type: 'orders', title: 'Exported monthly sales', detail: 'November report, CSV format', time: '1 Dec, 10:44 AM' },
  { id: 10, type: 'login', title: 'Signed in', detail: 'Chrome on Windows, Bhubaneswar', time: '30 Nov, 09:05 AM' },
]

const FILTERS = [
  ['all', 'All'],
  ['login', 'Sign-ins'],
  ['orders', 'Orders'],
  ['settings', 'Settings'],
  ['security', 'Security'],
]
const ACTIVITY_ICON = { login: 'login', orders: 'bag', settings: 'gear', security: 'shield' }

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
const DefaultAvatar = () => (
  <svg className="Profile-default-avatar" viewBox="0 0 100 100" role="img" aria-label="Default profile picture">
    <defs>
      <linearGradient id="Profile-avatar-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9dcff" />
        <stop offset="1" stopColor="#eef4ff" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#Profile-avatar-bg)" />
    <path d="M8 100c2-20 16-30 42-30s40 10 42 30z" fill="#1e2f6b" />
    <path d="M40 70h20l-10 18z" fill="#fff" />
    <path d="M47.5 76h5l2 12-4.5 6-4.5-6z" fill="#f97316" />
    <rect x="43" y="56" width="14" height="16" rx="6" fill="#d9966e" />
    <ellipse cx="50" cy="42" rx="17" ry="20" fill="#e5a67d" />
    <path d="M32 40c-2-16 8-24 19-24 12 0 20 8 17 24-3-8-8-12-18-12s-14 4-18 12z" fill="#1d1a2b" />
    <path d="M38 52c3 12 21 12 24 0-3 6-6 8-12 8s-9-2-12-8z" fill="#2b2433" opacity=".85" />
    <path d="M44 53c3 3 9 3 12 0" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <circle cx="43" cy="42" r="1.7" fill="#2b2433" />
    <circle cx="57" cy="42" r="1.7" fill="#2b2433" />
  </svg>
)

const Avatar = ({ photo, alt }) => (photo ? <img src={photo} alt={alt} /> : <DefaultAvatar />)

const Toggle = ({ checked, onChange, label, tone = 'blue' }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`Profile-toggle is-${tone} ${checked ? 'is-on' : ''}`}
    onClick={() => onChange(!checked)}
  >
    <span className="Profile-toggle-knob" />
  </button>
)

const Field = ({ id, label, required, icon, error, children }) => (
  <div className={`Profile-field ${error ? 'has-error' : ''}`}>
    <label className="Profile-label" htmlFor={id}>
      {label}
      {required && <span className="Profile-required"> *</span>}
    </label>
    <div className="Profile-input-wrap">
      <Icon name={icon} size={18} className="Profile-input-icon" />
      {children}
    </div>
    {error && (
      <span className="Profile-error" role="alert">
        <Icon name="alert" size={13} /> {error}
      </span>
    )}
  </div>
)

const SectionHead = ({ icon, title, subtitle }) => (
  <header className="Profile-section-head">
    <span className="Profile-section-icon">
      <Icon name={icon} size={22} />
    </span>
    <div>
      <h2 className="Profile-section-title">{title}</h2>
      <p className="Profile-section-sub">{subtitle}</p>
    </div>
  </header>
)

/* ------------------------------------------------------------------ */
/*  Change password panel                                              */
/* ------------------------------------------------------------------ */
const RULES = [
  ['At least 8 characters', (p) => p.length >= 8],
  ['Upper and lower case letters', (p) => /[a-z]/.test(p) && /[A-Z]/.test(p)],
  ['At least one number', (p) => /\d/.test(p)],
  ['At least one symbol', (p) => /[^A-Za-z0-9]/.test(p)],
]
const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

const PasswordPanel = ({ onSuccess }) => {
  const empty = { current: '', next: '', confirm: '' }
  const [form, setForm] = useState(empty)
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const score = RULES.filter(([, test]) => test(form.next)).length

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.current) er.current = 'Enter your current password'
    if (form.next.length < 8) er.next = 'Use at least 8 characters'
    else if (score < 3) er.next = 'Add numbers, symbols or capital letters'
    else if (form.next === form.current) er.next = 'New password must be different'
    if (form.confirm !== form.next) er.confirm = 'Passwords do not match'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setForm(empty)
      onSuccess()
    }, 700)
  }

  const renderField = (key, label, autoComplete) => (
    <div className={`Profile-field ${errors[key] ? 'has-error' : ''}`} key={key}>
      <label className="Profile-label" htmlFor={`Profile-pw-${key}`}>
        {label}
        <span className="Profile-required"> *</span>
      </label>
      <div className="Profile-input-wrap">
        <Icon name="lock" size={18} className="Profile-input-icon" />
        <input
          id={`Profile-pw-${key}`}
          className="Profile-input Profile-input-has-action"
          type={show[key] ? 'text' : 'password'}
          value={form[key]}
          onChange={set(key)}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="Profile-input-action"
          aria-label={show[key] ? 'Hide password' : 'Show password'}
          onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
        >
          <Icon name={show[key] ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
      {errors[key] && (
        <span className="Profile-error" role="alert">
          <Icon name="alert" size={13} /> {errors[key]}
        </span>
      )}
    </div>
  )

  return (
    <form className="Profile-card Profile-password" onSubmit={submit} noValidate>
      <SectionHead icon="lock" title="Change Password" subtitle="Use a strong password you don’t use anywhere else" />
      <div className="Profile-password-grid">
        <div className="Profile-password-fields">
          {renderField('current', 'Current Password', 'current-password')}
          {renderField('next', 'New Password', 'new-password')}
          {renderField('confirm', 'Confirm New Password', 'new-password')}
        </div>
        <aside className="Profile-rules" aria-live="polite">
          <h3>Password strength: {form.next ? STRENGTH_LABELS[score] : '—'}</h3>
          <div className={`Profile-strength level-${form.next ? score : 0}`}>
            <i />
            <i />
            <i />
            <i />
          </div>
          <ul>
            {RULES.map(([text, test]) => (
              <li key={text} className={test(form.next) ? 'is-met' : ''}>
                <Icon name={test(form.next) ? 'checkCircle' : 'alert'} size={16} />
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <div className="Profile-actions">
        <button type="submit" className="Profile-btn Profile-btn-primary" disabled={busy}>
          {busy ? <span className="Profile-spinner" aria-hidden="true" /> : <Icon name="lock" size={18} />}
          {busy ? 'Updating…' : 'Update Password'}
        </button>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/*  Activity log panel                                                 */
/* ------------------------------------------------------------------ */
const ActivityPanel = () => {
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(5)
  const items = ACTIVITY.filter((a) => filter === 'all' || a.type === filter)

  return (
    <section className="Profile-card Profile-activity">
      <SectionHead icon="history" title="Activity Log" subtitle="Recent actions on your account" />
      <div className="Profile-filters" role="group" aria-label="Filter activity">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`Profile-chip ${filter === id ? 'is-active' : ''}`}
            onClick={() => {
              setFilter(id)
              setLimit(5)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {items.length === 0 ? (
        <p className="Profile-empty">No activity in this category yet.</p>
      ) : (
        <ul className="Profile-timeline">
          {items.slice(0, limit).map((a) => (
            <li key={a.id} className={`Profile-timeline-item is-${a.type}`}>
              <span className="Profile-timeline-icon">
                <Icon name={ACTIVITY_ICON[a.type]} size={18} />
              </span>
              <div className="Profile-timeline-body">
                <strong>{a.title}</strong>
                <span>{a.detail}</span>
              </div>
              <time className="Profile-timeline-time">{a.time}</time>
            </li>
          ))}
        </ul>
      )}
      {items.length > limit && (
        <div className="Profile-actions Profile-actions-center">
          <button type="button" className="Profile-btn Profile-btn-outline" onClick={() => setLimit((l) => l + 5)}>
            Load more
          </button>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const loadSaved = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        profile: { ...DEFAULT_PROFILE, ...parsed.profile },
        prefs: { ...DEFAULT_PREFS, ...parsed.prefs },
      }
    }
  } catch (e) {
    /* storage unavailable – use defaults */
  }
  return { profile: DEFAULT_PROFILE, prefs: DEFAULT_PREFS }
}

const Profile = () => {
  const [saved, setSaved] = useState(loadSaved)
  const [profile, setProfile] = useState(saved.profile)
  const [prefs, setPrefs] = useState(saved.prefs)
  const [activeTab, setActiveTab] = useState('profile')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [toast, setToast] = useState(null)
  const fileRef = useRef(null)
  const toastTimer = useRef(null)

  const dirty =
    JSON.stringify({ profile, prefs }) !== JSON.stringify({ profile: saved.profile, prefs: saved.prefs })

  const notify = useCallback((type, message) => {
    clearTimeout(toastTimer.current)
    setToast({ type, message })
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    if (!dirty) return undefined
    const h = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const setField = (key) => (e) => {
    let value = e.target.value
    if (key === 'pin') value = value.replace(/\D/g, '').slice(0, 6)
    setProfile((p) => ({ ...p, [key]: value }))
    setErrors((er) => (er[key] ? { ...er, [key]: undefined } : er))
  }

  const setPref = (key) => (value) => setPrefs((p) => ({ ...p, [key]: value }))

  const handlePhotoFile = (file) => {
    if (!file) return
    if (!/^image\/(jpe?g|png)$/i.test(file.type)) return notify('error', 'Please choose a JPG or PNG image.')
    if (file.size > 2 * 1024 * 1024) return notify('error', 'Photo must be smaller than 2 MB.')
    const reader = new FileReader()
    reader.onload = () => {
      setProfile((p) => ({ ...p, photo: reader.result }))
      notify('success', 'Photo selected. Update your profile to keep it.')
    }
    reader.onerror = () => notify('error', 'Could not read that file. Try another image.')
    reader.readAsDataURL(file)
  }

  const onFileInput = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    handlePhotoFile(file)
  }

  const validate = () => {
    const er = {}
    const phoneDigits = profile.phone.replace(/\D/g, '')
    const local = phoneDigits.length === 12 && phoneDigits.startsWith('91') ? phoneDigits.slice(2) : phoneDigits
    if (!profile.name.trim()) er.name = 'Full name is required'
    else if (profile.name.trim().length < 2) er.name = 'Enter at least 2 characters'
    if (!/^[6-9]\d{9}$/.test(local)) er.phone = 'Enter a valid 10-digit mobile number'
    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) er.email = 'Enter a valid email address'
    if (!profile.city.trim()) er.city = 'City is required'
    if (profile.address.trim().length < 5) er.address = 'Enter your full address'
    if (!/^\d{6}$/.test(profile.pin)) er.pin = 'Pin code must be 6 digits'
    return er
  }

  const handleSave = () => {
    if (!dirty) return notify('info', 'No changes to update.')
    const er = validate()
    setErrors(er)
    const count = Object.keys(er).length
    if (count) {
      setActiveTab('profile')
      return notify('error', `Fix ${count} ${count > 1 ? 'fields' : 'field'} before updating.`)
    }
    setSaving(true)
    setTimeout(() => {
      const next = { profile, prefs }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch (e) {
        /* ignore quota errors */
      }
      setSaved(next)
      setSaving(false)
      notify('success', 'Profile updated successfully.')
    }, 700)
  }

  const handleDiscard = () => {
    setProfile(saved.profile)
    setPrefs(saved.prefs)
    setErrors({})
    notify('success', 'Changes discarded.')
  }

  const photoAlt = `${profile.name || 'Admin'} profile photo`

  const renderProfile = () => (
    <>
      <div className="Profile-split">
        <section className="Profile-card Profile-personal">
          <SectionHead icon="user" title="Personal Information" subtitle="Update your personal details" />
          <div className="Profile-form">
            <Field id="Profile-name" label="Full Name" required icon="user" error={errors.name}>
              <input
                id="Profile-name"
                className="Profile-input"
                value={profile.name}
                onChange={setField('name')}
                autoComplete="name"
                placeholder="Your full name"
              />
            </Field>
            <Field id="Profile-phone" label="Phone Number" required icon="phone" error={errors.phone}>
              <input
                id="Profile-phone"
                className="Profile-input"
                type="tel"
                inputMode="tel"
                value={profile.phone}
                onChange={setField('phone')}
                autoComplete="tel"
                placeholder="+91 98765 43210"
              />
            </Field>
            <Field id="Profile-email" label="Email Address" required icon="mail" error={errors.email}>
              <input
                id="Profile-email"
                className="Profile-input"
                type="email"
                value={profile.email}
                onChange={setField('email')}
                autoComplete="email"
                placeholder="name@company.com"
              />
            </Field>
            <Field id="Profile-city" label="City" required icon="building" error={errors.city}>
              <input
                id="Profile-city"
                className="Profile-input"
                value={profile.city}
                onChange={setField('city')}
                autoComplete="address-level2"
                placeholder="Your city"
              />
            </Field>
            <Field id="Profile-address" label="Address" required icon="pin" error={errors.address}>
              <input
                id="Profile-address"
                className="Profile-input"
                value={profile.address}
                onChange={setField('address')}
                autoComplete="street-address"
                placeholder="Street, area, state"
              />
            </Field>
            <Field id="Profile-pin" label="Pin Code" required icon="pin" error={errors.pin}>
              <input
                id="Profile-pin"
                className="Profile-input"
                inputMode="numeric"
                value={profile.pin}
                onChange={setField('pin')}
                autoComplete="postal-code"
                placeholder="6-digit pin code"
              />
            </Field>
          </div>
        </section>

        <div className="Profile-aside">
          <div className="Profile-status">
            <Icon name="checkCircle" size={26} className="Profile-status-icon" />
            <div>
              <span className="Profile-status-label">Account Status</span>
              <strong className="Profile-status-value">Active</strong>
            </div>
          </div>

          <div
            className={`Profile-photo-card ${dragging ? 'is-dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handlePhotoFile(e.dataTransfer.files?.[0])
            }}
          >
            <h3 className="Profile-photo-title">Profile Photo</h3>
            <div className="Profile-photo-frame">
              <Avatar photo={profile.photo} alt={photoAlt} />
            </div>
            <button type="button" className="Profile-btn Profile-btn-soft" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={18} /> Change Photo
            </button>
            <span className="Profile-photo-hint">JPG, PNG (Max Size: 2MB)</span>
            {profile.photo && (
              <button
                type="button"
                className="Profile-link"
                onClick={() => setProfile((p) => ({ ...p, photo: null }))}
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="Profile-quick" aria-label="Quick settings">
        <div className="Profile-quick-title">
          <Icon name="gear" size={28} className="Profile-quick-icon" />
          <div>
            <h3>Quick Settings</h3>
            <p>Manage your account preferences</p>
          </div>
        </div>
        <div className="Profile-quick-toggles">
          <div className="Profile-quick-item">
            <Toggle tone="orange" checked={prefs.email} onChange={setPref('email')} label="Email Notifications" />
            <div>
              <strong>Email Notifications</strong>
              <span>Get notified via email</span>
            </div>
          </div>
          <div className="Profile-quick-item">
            <Toggle tone="blue" checked={prefs.sms} onChange={setPref('sms')} label="SMS Notifications" />
            <div>
              <strong>SMS Notifications</strong>
              <span>Get notified via SMS</span>
            </div>
          </div>
        </div>
        <div className="Profile-quick-actions">
          {dirty && (
            <button type="button" className="Profile-btn Profile-btn-ghost" onClick={handleDiscard}>
              Discard
            </button>
          )}
          <button type="button" className="Profile-btn Profile-btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="Profile-spinner" aria-hidden="true" /> : <Icon name="save" size={18} />}
            {saving ? 'Updating…' : 'Update Profile'}
          </button>
        </div>
      </section>
    </>
  )

  const renderNotifications = () => (
    <section className="Profile-card Profile-notifications">
      <SectionHead icon="bell" title="Notification Preferences" subtitle="Choose how and when we contact you" />
      <ul className="Profile-pref-list">
        {PREF_LIST.map((p) => (
          <li key={p.key} className="Profile-pref">
            <span className="Profile-pref-icon">
              <Icon name={p.icon} size={20} />
            </span>
            <div className="Profile-pref-text">
              <strong>{p.title}</strong>
              <span>{p.hint}</span>
            </div>
            <Toggle
              tone={p.key === 'email' ? 'orange' : 'blue'}
              checked={prefs[p.key]}
              onChange={setPref(p.key)}
              label={p.title}
            />
          </li>
        ))}
      </ul>
      <div className="Profile-actions">
        {dirty && (
          <button type="button" className="Profile-btn Profile-btn-ghost" onClick={handleDiscard}>
            Discard
          </button>
        )}
        <button type="button" className="Profile-btn Profile-btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <span className="Profile-spinner" aria-hidden="true" /> : <Icon name="save" size={18} />}
          {saving ? 'Saving…' : 'Save Preferences'}
        </button>
      </div>
    </section>
  )

  return (
    <div className="Profile">
      <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={onFileInput} />

      <main className="Profile-main">
        <div className="Profile-tabs" role="tablist" aria-label="Profile sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`Profile-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              aria-controls="Profile-tabpanel"
              className={`Profile-tab ${activeTab === t.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon name={t.icon} size={18} />
              <span>{t.label}</span>
              {t.id === 'profile' && Object.values(errors).some(Boolean) && (
                <span className="Profile-tab-badge" aria-label="Has errors" />
              )}
            </button>
          ))}
        </div>

        <div id="Profile-tabpanel" role="tabpanel" aria-labelledby={`Profile-tab-${activeTab}`} className="Profile-panel">
          {activeTab === 'profile' && renderProfile()}
          {activeTab === 'password' && <PasswordPanel onSuccess={() => notify('success', 'Password updated successfully.')} />}
          {activeTab === 'notifications' && renderNotifications()}
          {activeTab === 'activity' && <ActivityPanel />}
        </div>
      </main>

      <div className="Profile-toast-region" aria-live="polite">
        {toast && (
          <div className={`Profile-toast is-${toast.type}`}>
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

export default Profile