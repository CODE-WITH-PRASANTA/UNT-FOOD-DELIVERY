import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import './AddDeliveryBoy.css'

/* ================= Icons (inline SVG, no package needed) ================= */
const Svg = ({ size = 18, children, fill = 'none', sw = 2, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
)
const ImageIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1.6" />
    <path d="m21 15-4.5-4.5L6 21" />
  </Svg>
)
const CloudUpload = (p) => (
  <Svg {...p} sw={2.2}>
    <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4.8 4.8 0 0 1-.5 9.5" />
    <path d="M12 21v-9M8.5 15.2 12 11.7l3.5 3.5" />
  </Svg>
)
const UserIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <circle cx="12" cy="7.5" r="4.5" />
    <path d="M3.5 21c0-4.4 3.8-7 8.5-7s8.5 2.6 8.5 7z" />
  </Svg>
)
const PhoneIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" />
  </Svg>
)
const MailIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M3 5h18a1 1 0 0 1 1 1v.4l-10 6.2L2 6.4V6a1 1 0 0 1 1-1z" />
    <path d="M22 8.7V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.7l10 6.2z" />
  </Svg>
)
const PinIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  </Svg>
)
const BuildingIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M4 21V8l6-3v16zM11 21V3l9 3v15zM6 10h2v2H6zm0 4h2v2H6zm7-6h2v2h-2zm0 4h2v2h-2zm0 4h2v2h-2zm4-8h1.5v2H17zm0 4h1.5v2H17z" />
  </Svg>
)
const KeyIcon = (p) => (
  <Svg {...p} sw={2.2}>
    <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </Svg>
)
const LockIcon = (p) => (
  <Svg {...p} sw={2.2}>
    <rect x="3.5" y="11" width="17" height="10.5" rx="2.5" />
    <path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" />
  </Svg>
)
const ShieldIcon = (p) => (
  <Svg {...p} sw={2.2}>
    <path d="M12 2.5 4.5 5.5v6c0 4.8 3.2 8.9 7.5 10 4.3-1.1 7.5-5.2 7.5-10v-6z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </Svg>
)
const EyeOffIcon = (p) => (
  <Svg {...p}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <path d="m1 1 22 22" />
  </Svg>
)
const SparkIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
  </Svg>
)
const ListIcon = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="M3 6h.01M3 12h.01M3 18h.01M8 6h13M8 12h13M8 18h13" />
  </Svg>
)
const CheckIcon = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m4 12.5 5 5L20 6.5" />
  </Svg>
)
const BanIcon = (p) => (
  <Svg {...p} sw={2.2}>
    <circle cx="12" cy="12" r="9" />
    <path d="m5.6 5.6 12.8 12.8" />
  </Svg>
)
const ResetIcon = (p) => (
  <Svg {...p} sw={2.4}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </Svg>
)
const SendIcon = (p) => (
  <Svg {...p} fill="currentColor" sw={0}>
    <path d="M21.7 2.3a1 1 0 0 0-1-.2L2.5 9.4a1 1 0 0 0 .1 1.9l7 2.3 2.3 7a1 1 0 0 0 1.9.1l7.3-18.2a1 1 0 0 0-.4-1.2z" />
  </Svg>
)
const EyeIcon = (p) => (
  <Svg {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
)
const EditIcon = (p) => (
  <Svg {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </Svg>
)
const TrashIcon = (p) => (
  <Svg {...p}>
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
  </Svg>
)
const CloseIcon = (p) => (
  <Svg {...p} sw={2.4}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
)
const AlertIcon = (p) => (
  <Svg {...p}>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4M12 17h.01" />
  </Svg>
)
const TruckIcon = (p) => (
  <Svg {...p}>
    <path d="M1 4h13v12H1zM14 8h4l4 4v4h-8z" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </Svg>
)
const ChevronDown = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
)
const ChevronLeft = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m15 18-6-6 6-6" />
  </Svg>
)
const ChevronRight = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m9 18 6-6-6-6" />
  </Svg>
)
const ChevronsLeft = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
  </Svg>
)
const ChevronsRight = (p) => (
  <Svg {...p} sw={2.6}>
    <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
  </Svg>
)
const SearchIcon = (p) => (
  <Svg {...p} sw={2.4}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Svg>
)

/* ================= Config ================= */

/* Delivery locations (area + city). Replace with your API data. */
const LOCATION_OPTIONS = [
  { value: 'Saheed Nagar', label: 'Saheed Nagar', meta: 'Bhubaneswar' },
  { value: 'Patia', label: 'Patia', meta: 'Bhubaneswar' },
  { value: 'Jaydev Vihar', label: 'Jaydev Vihar', meta: 'Bhubaneswar' },
  { value: 'Nayapalli', label: 'Nayapalli', meta: 'Bhubaneswar' },
  { value: 'Khandagiri', label: 'Khandagiri', meta: 'Bhubaneswar' },
  { value: 'Chandrasekharpur', label: 'Chandrasekharpur', meta: 'Bhubaneswar' },
  { value: 'Buxi Bazaar', label: 'Buxi Bazaar', meta: 'Cuttack' },
  { value: 'CDA Sector 9', label: 'CDA Sector 9', meta: 'Cuttack' },
  { value: 'Grand Road', label: 'Grand Road', meta: 'Puri' },
  { value: 'Penthakata', label: 'Penthakata', meta: 'Puri' },
  { value: 'Gopalpur Road', label: 'Gopalpur Road', meta: 'Berhampur' },
  { value: 'Civil Township', label: 'Civil Township', meta: 'Rourkela' },
  { value: 'Ainthapali', label: 'Ainthapali', meta: 'Sambalpur' },
]
const CODE_OPTIONS = [
  { value: '+91', label: 'India', short: '+91', meta: '+91' },
  { value: '+1', label: 'United States', short: '+1', meta: '+1' },
  { value: '+44', label: 'United Kingdom', short: '+44', meta: '+44' },
  { value: '+971', label: 'UAE', short: '+971', meta: '+971' },
  { value: '+61', label: 'Australia', short: '+61', meta: '+61' },
]
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50].map((n) => ({ value: n, label: String(n) }))

const MAX_SIZE = 2 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

/* Login ID: starts with a letter, 4–20 chars, letters / numbers / . / _ */
const LOGIN_ID_RE = /^[a-z][a-z0-9._]{3,19}$/
const MIN_PASSWORD = 8

const EMPTY_FORM = {
  name: '',
  countryCode: '+91',
  phone: '',
  email: '',
  address: '',
  city: '',
  location: '',
  status: 'Active',
  loginId: '',
  password: '',
  confirmPassword: '',
  image: '',
}

/* Demo data (replace with your API data).
   NOTE: demo passwords are kept in plain text only for this front-end demo.
   In a real project, send the password to your server over HTTPS and store only a hash. */
const SEED = [
  ['Rahul Sharma', '9876543210', 'Bhubaneswar', 'Saheed Nagar', 'Active'],
  ['Amit Kumar', '9123456780', 'Bhubaneswar', 'Patia', 'Inactive'],
  ['Priya Das', '9437012345', 'Cuttack', 'Buxi Bazaar', 'Active'],
  ['Sanjay Nayak', '9861098610', 'Puri', 'Grand Road', 'Active'],
  ['Rohit Mishra', '9040123456', 'Bhubaneswar', 'Jaydev Vihar', 'Active'],
  ['Deepak Sahoo', '9348765432', 'Cuttack', 'CDA Sector 9', 'Inactive'],
  ['Manoj Behera', '9777012345', 'Berhampur', 'Gopalpur Road', 'Active'],
  ['Suresh Patra', '9556677889', 'Rourkela', 'Civil Township', 'Active'],
  ['Anil Panda', '9658123456', 'Bhubaneswar', 'Nayapalli', 'Inactive'],
  ['Vikash Singh', '9090909090', 'Sambalpur', 'Ainthapali', 'Active'],
  ['Kiran Jena', '9437654321', 'Puri', 'Penthakata', 'Active'],
  ['Nitin Rout', '9861234567', 'Cuttack', 'Buxi Bazaar', 'Active'],
]
const INITIAL_BOYS = SEED.map(([name, phone, city, location, status], i) => ({
  id: i + 1,
  name,
  countryCode: '+91',
  phone,
  email: i % 4 === 1 ? '' : `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  address: `${i + 10}, Station Road, ${city}`,
  city,
  location,
  status,
  loginId: name.split(' ')[0].toLowerCase() + (101 + i),
  password: 'Welcome@123',
  image: '',
}))

/* ================= Helpers ================= */
const getRules = (pw) => ({
  length: pw.length >= MIN_PASSWORD,
  mix: /[A-Za-z]/.test(pw) && /\d/.test(pw),
  special: /[^A-Za-z0-9]/.test(pw),
})

const getStrength = (pw) => {
  if (!pw) return { score: 0, label: '' }
  const r = getRules(pw)
  let score = 0
  if (r.length) score += 1
  if (r.mix) score += 1
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1
  if (r.special || pw.length >= 12) score += 1
  if (!r.length) score = Math.min(score, 1)
  const label = ['', 'Weak', 'Fair', 'Good', 'Strong'][score] || 'Weak'
  return { score, label }
}

const generatePassword = () => {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '@#$%&*!?']
  const all = sets.join('')
  const rnd = (n) => {
    const a = new Uint32Array(1)
    window.crypto.getRandomValues(a)
    return a[0] % n
  }
  const chars = sets.map((s) => s[rnd(s.length)])
  while (chars.length < 12) chars.push(all[rnd(all.length)])
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = rnd(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

/* opts: { boys, editId, isEdit } */
const validate = (v, { boys = [], editId = null, isEdit = false } = {}) => {
  const e = {}
  if (!v.name.trim()) e.name = 'Full name is required'
  else if (v.name.trim().length < 2) e.name = 'Enter at least 2 characters'
  if (!v.phone) e.phone = 'Mobile number is required'
  else if (!/^\d{10}$/.test(v.phone)) e.phone = 'Enter a valid 10 digit number'
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address'
  if (!v.address.trim()) e.address = 'Address is required'
  if (!v.city.trim()) e.city = 'City is required'
  if (!v.location) e.location = 'Please select a location'

  /* Login ID */
  const lid = v.loginId.trim().toLowerCase()
  if (!lid) e.loginId = 'Login ID is required'
  else if (!LOGIN_ID_RE.test(lid)) e.loginId = 'Use 4–20 characters: letters, numbers, . or _ (start with a letter)'
  else if (boys.some((b) => b.id !== editId && b.loginId.toLowerCase() === lid)) {
    e.loginId = 'This Login ID is already taken'
  }

  /* Password (optional when editing: blank = keep current password) */
  const needPassword = !isEdit || v.password || v.confirmPassword
  if (needPassword) {
    if (!v.password) e.password = 'Password is required'
    else if (v.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters`
    else if (!getRules(v.password).mix) e.password = 'Include at least one letter and one number'

    if (!v.confirmPassword) e.confirmPassword = 'Please confirm the password'
    else if (v.password && v.confirmPassword !== v.password) e.confirmPassword = 'Passwords do not match'
  }
  return e
}

const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')

const readImage = (file) =>
  new Promise((resolve, reject) => {
    if (!ALLOWED.includes(file.type)) return reject(new Error('Only JPG, PNG or WEBP images are allowed'))
    if (file.size > MAX_SIZE) return reject(new Error('Image must be 2MB or smaller'))
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read the image'))
    reader.readAsDataURL(file)
  })

/* 1 … 4 5 6 … 12  style page list */
const getPageItems = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  let start = Math.max(2, current - 1)
  let end = Math.min(total - 1, current + 1)
  if (current <= 3) {
    start = 2
    end = 4
  } else if (current >= total - 2) {
    start = total - 3
    end = total - 1
  }
  const items = [1]
  if (start > 2) items.push('ellipsis-start')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < total - 1) items.push('ellipsis-end')
  items.push(total)
  return items
}

/* ================= Premium Dropdown =================
   - Menu is rendered in a portal, so it is never clipped by cards / popups
   - Opens up or down depending on the available space
   - Phones (<= 680px) get a full-width bottom sheet
   - Keyboard: ↑ ↓ Home End Enter Esc, type-to-select
*/
const Dropdown = ({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select',
  title,
  searchable = false,
  error,
  menuMinWidth = 0,
  leadingInitial = false,
  triggerClassName = '',
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)

  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)

  const selected = options.find((o) => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q
      ? options.filter((o) => o.label.toLowerCase().includes(q) || (o.meta || '').toLowerCase().includes(q))
      : options
  }, [options, query])

  const openMenu = () => {
    setSheet(window.matchMedia('(max-width: 680px)').matches)
    setQuery('')
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const closeMenu = (focusTrigger = true) => {
    setOpen(false)
    setQuery('')
    if (focusTrigger && triggerRef.current) triggerRef.current.focus()
  }
  const choose = (opt) => {
    onChange(opt.value)
    closeMenu()
  }

  /* position (desktop / tablet) */
  const place = useCallback(() => {
    if (!triggerRef.current) return
    const r = triggerRef.current.getBoundingClientRect()
    const vh = window.innerHeight
    const vw = window.innerWidth
    const width = Math.min(Math.max(r.width, menuMinWidth), vw - 16)
    const left = Math.min(Math.max(8, r.left), vw - width - 8)
    const below = vh - r.bottom - 14
    const above = r.top - 14
    const flip = below < 230 && above > below
    const maxHeight = Math.max(150, Math.min(flip ? above : below, 340))
    setPos({
      left,
      width,
      maxHeight,
      top: flip ? undefined : r.bottom + 6,
      bottom: flip ? vh - r.top + 6 : undefined,
      flip,
    })
  }, [menuMinWidth])

  useLayoutEffect(() => {
    if (!open || sheet) return undefined
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, sheet, place])

  /* outside click */
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (triggerRef.current && triggerRef.current.contains(e.target)) return
      if (menuRef.current && menuRef.current.contains(e.target)) return
      setOpen(false)
      setQuery('')
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
    }
  }, [open])

  /* lock page scroll while the bottom sheet is open */
  useEffect(() => {
    if (!open || !sheet) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open, sheet])

  /* focus search box (desktop only, so phones don't pop the keyboard) */
  useEffect(() => {
    if (open && searchable && !sheet && searchRef.current) searchRef.current.focus()
  }, [open, searchable, sheet, pos])

  /* keep highlighted option visible */
  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector(`[data-index="${active}"]`)
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [active, open, pos, filtered])

  const onKeyNav = (e) => {
    const isTrigger = e.target === triggerRef.current

    if (!open) {
      if (isTrigger && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault()
        openMenu()
      } else if (isTrigger && !searchable && e.key.length === 1 && /\S/.test(e.key)) {
        const idx = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()))
        if (idx >= 0) onChange(options[idx].value)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
        break
      case 'Home':
        if (isTrigger) {
          e.preventDefault()
          setActive(0)
        }
        break
      case 'End':
        if (isTrigger) {
          e.preventDefault()
          setActive(Math.max(0, filtered.length - 1))
        }
        break
      case 'Enter':
        e.preventDefault()
        if (filtered[active]) choose(filtered[active])
        break
      case 'Escape':
        e.preventDefault() // stops the popup behind from closing too
        e.stopPropagation()
        closeMenu()
        break
      case 'Tab':
        closeMenu(false)
        break
      default:
        if (isTrigger && !searchable && e.key.length === 1 && /\S/.test(e.key)) {
          const idx = filtered.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()))
          if (idx >= 0) setActive(idx)
        }
    }
  }

  const menuStyle = sheet
    ? undefined
    : { left: pos?.left, width: pos?.width, top: pos?.top, bottom: pos?.bottom, maxHeight: pos?.maxHeight }

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={[
          'AddDeliveryBoy__dropdown-trigger',
          triggerClassName,
          open ? 'AddDeliveryBoy__dropdown-trigger--open' : '',
          error ? 'AddDeliveryBoy__dropdown-trigger--error' : '',
          selected ? '' : 'AddDeliveryBoy__dropdown-trigger--placeholder',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={onKeyNav}
      >
        <span className="AddDeliveryBoy__dropdown-value">
          {selected ? (selected.short !== undefined ? selected.short : selected.label) : placeholder}
        </span>
        <ChevronDown size={18} className="AddDeliveryBoy__dropdown-chevron" />
      </button>

      {open &&
        (sheet || pos) &&
        createPortal(
          <div className="AddDeliveryBoy__portal">
            {sheet && <div className="AddDeliveryBoy__dropdown-backdrop" />}
            <div
              ref={menuRef}
              className={[
                'AddDeliveryBoy__dropdown-menu',
                sheet ? 'AddDeliveryBoy__dropdown-menu--sheet' : '',
                !sheet && pos?.flip ? 'AddDeliveryBoy__dropdown-menu--up' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={menuStyle}
            >
              {sheet && (
                <div className="AddDeliveryBoy__sheet-head">
                  <span className="AddDeliveryBoy__sheet-handle" />
                  <div className="AddDeliveryBoy__sheet-row">
                    <h4 className="AddDeliveryBoy__sheet-title">{title || placeholder}</h4>
                    <button
                      type="button"
                      className="AddDeliveryBoy__sheet-close"
                      onClick={() => closeMenu(false)}
                      aria-label="Close"
                    >
                      <CloseIcon size={16} />
                    </button>
                  </div>
                </div>
              )}

              {searchable && (
                <div className="AddDeliveryBoy__dropdown-search">
                  <SearchIcon size={16} />
                  <input
                    ref={searchRef}
                    type="text"
                    className="AddDeliveryBoy__dropdown-search-input"
                    placeholder="Search..."
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setActive(0)
                    }}
                    onKeyDown={onKeyNav}
                    aria-label="Search options"
                  />
                </div>
              )}

              <ul ref={listRef} className="AddDeliveryBoy__dropdown-list" role="listbox">
                {filtered.length === 0 && <li className="AddDeliveryBoy__dropdown-empty">No results found</li>}
                {filtered.map((o, i) => {
                  const isSel = o.value === value
                  return (
                    <li
                      key={String(o.value)}
                      role="option"
                      aria-selected={isSel}
                      data-index={i}
                      className={[
                        'AddDeliveryBoy__dropdown-option',
                        i === active ? 'AddDeliveryBoy__dropdown-option--active' : '',
                        isSel ? 'AddDeliveryBoy__dropdown-option--selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(o)}
                    >
                      {leadingInitial && (
                        <span className="AddDeliveryBoy__dropdown-initial">{o.label.charAt(0)}</span>
                      )}
                      <span className="AddDeliveryBoy__dropdown-label">{o.label}</span>
                      {o.meta && <span className="AddDeliveryBoy__dropdown-meta">{o.meta}</span>}
                      {isSel && <CheckIcon size={16} className="AddDeliveryBoy__dropdown-check" />}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

/* ================= Small shared pieces ================= */
const Avatar = ({ name, image, size = 'md' }) =>
  image ? (
    <img className={`AddDeliveryBoy__avatar AddDeliveryBoy__avatar--${size}`} src={image} alt={name} />
  ) : (
    <span className={`AddDeliveryBoy__avatar AddDeliveryBoy__avatar--${size} AddDeliveryBoy__avatar--text`}>
      {initials(name) || '?'}
    </span>
  )

const Field = ({ id, label, required, icon, error, hint, full, children }) => (
  <div className={`AddDeliveryBoy__field ${full ? 'AddDeliveryBoy__field--full' : ''}`}>
    <label className="AddDeliveryBoy__label" htmlFor={id}>
      <span className="AddDeliveryBoy__label-icon">{icon}</span>
      {label}
      {required && <span className="AddDeliveryBoy__required">*</span>}
    </label>
    {children}
    {error ? (
      <p className="AddDeliveryBoy__error" role="alert">
        {error}
      </p>
    ) : (
      hint && <p className={`AddDeliveryBoy__hint AddDeliveryBoy__hint--${hint.tone || 'info'}`}>{hint.text}</p>
    )}
  </div>
)

/* Password input with show / hide button */
const PasswordInput = ({ id, value, onChange, placeholder, error, show, onToggle, autoComplete }) => (
  <div className="AddDeliveryBoy__pw">
    <input
      id={id}
      className={`AddDeliveryBoy__input AddDeliveryBoy__input--pw ${error ? 'AddDeliveryBoy__input--error' : ''}`}
      type={show ? 'text' : 'password'}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoComplete={autoComplete}
      spellCheck={false}
      autoCapitalize="off"
    />
    <button
      type="button"
      className="AddDeliveryBoy__pw-toggle"
      onClick={onToggle}
      aria-label={show ? 'Hide password' : 'Show password'}
      aria-pressed={show}
    >
      {show ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
    </button>
  </div>
)

const ImageUploader = ({ inputId, value, onSelect, onRemove, error }) => {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = (files) => {
    if (files && files[0]) onSelect(files[0])
  }

  return (
    <div className="AddDeliveryBoy__upload-panel">
      <div className="AddDeliveryBoy__upload-head">
        <div className="AddDeliveryBoy__upload-head-icon">
          <ImageIcon size={26} />
        </div>
        <div className="AddDeliveryBoy__upload-head-text">
          <h3 className="AddDeliveryBoy__upload-title">Upload Profile Image</h3>
          <p className="AddDeliveryBoy__upload-sub">Choose an attractive image for your delivery boy</p>
        </div>
      </div>

      <div
        className={`AddDeliveryBoy__dropzone ${dragOver ? 'AddDeliveryBoy__dropzone--over' : ''} ${
          error ? 'AddDeliveryBoy__dropzone--error' : ''
        }`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current && inputRef.current.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current && inputRef.current.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          className="AddDeliveryBoy__file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />

        {value ? (
          <div className="AddDeliveryBoy__preview">
            <img className="AddDeliveryBoy__preview-img" src={value} alt="Profile preview" />
            <button
              type="button"
              className="AddDeliveryBoy__preview-remove"
              aria-label="Remove image"
              onClick={(e) => {
                e.stopPropagation()
                onRemove()
              }}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        ) : (
          <>
            <span className="AddDeliveryBoy__cloud">
              <CloudUpload size={64} />
            </span>
            <p className="AddDeliveryBoy__drop-title">Click to upload or drag and drop</p>
            <p className="AddDeliveryBoy__drop-note">Supports: JPG, PNG, WEBP | Max Size: 2MB</p>
          </>
        )}
      </div>
      {error && (
        <p className="AddDeliveryBoy__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/* Form body shared by "Add" form and "Edit" popup */
const DeliveryBoyFields = ({
  prefix,
  values,
  errors,
  imageError,
  setField,
  onImage,
  onRemoveImage,
  isEdit = false,
  isIdTaken,
}) => {
  const [reveal, setReveal] = useState(false)

  /* Login ID live status */
  const lid = values.loginId.trim().toLowerCase()
  const idFormatOk = LOGIN_ID_RE.test(lid)
  const idTaken = idFormatOk && isIdTaken(lid)
  let idHint = null
  if (!errors.loginId) {
    if (!lid) idHint = { tone: 'info', text: 'Delivery boy uses this ID to sign in' }
    else if (idTaken) idHint = { tone: 'bad', text: 'This Login ID is already taken' }
    else if (idFormatOk) idHint = { tone: 'ok', text: 'Login ID is available' }
  }

  /* Password helpers */
  const rules = getRules(values.password)
  const strength = getStrength(values.password)
  const matchOk = values.confirmPassword && values.confirmPassword === values.password
  const passwordHint =
    isEdit && !values.password && !values.confirmPassword
      ? { tone: 'info', text: 'Leave blank to keep the current password' }
      : null

  const handleGenerate = () => {
    const pw = generatePassword()
    setField('password', pw)
    setField('confirmPassword', pw)
    setReveal(true)
  }

  return (
    <div className="AddDeliveryBoy__form-body">
      <ImageUploader
        inputId={`${prefix}-image`}
        value={values.image}
        onSelect={onImage}
        onRemove={onRemoveImage}
        error={imageError}
      />

      <div className="AddDeliveryBoy__fields">
        <Field id={`${prefix}-name`} label="Full Name" required icon={<UserIcon size={17} />} error={errors.name} full>
          <input
            id={`${prefix}-name`}
            className={`AddDeliveryBoy__input ${errors.name ? 'AddDeliveryBoy__input--error' : ''}`}
            type="text"
            placeholder="Enter full name"
            value={values.name}
            onChange={(e) => setField('name', e.target.value)}
          />
        </Field>

        <Field id={`${prefix}-phone`} label="Phone Number" required icon={<PhoneIcon size={16} />} error={errors.phone}>
          <div className="AddDeliveryBoy__phone">
            <Dropdown
              id={`${prefix}-code`}
              value={values.countryCode}
              options={CODE_OPTIONS}
              onChange={(v) => setField('countryCode', v)}
              title="Country code"
              ariaLabel="Country code"
              menuMinWidth={230}
              triggerClassName="AddDeliveryBoy__dropdown-trigger--code"
            />
            <input
              id={`${prefix}-phone`}
              className={`AddDeliveryBoy__input ${errors.phone ? 'AddDeliveryBoy__input--error' : ''}`}
              type="tel"
              inputMode="numeric"
              placeholder="Enter mobile number"
              value={values.phone}
              onChange={(e) => setField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
        </Field>

        <Field id={`${prefix}-email`} label="Email Address" icon={<MailIcon size={17} />} error={errors.email}>
          <input
            id={`${prefix}-email`}
            className={`AddDeliveryBoy__input ${errors.email ? 'AddDeliveryBoy__input--error' : ''}`}
            type="email"
            placeholder="Enter email address"
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
          />
        </Field>

        <Field id={`${prefix}-address`} label="Address" required icon={<PinIcon size={17} />} error={errors.address}>
          <input
            id={`${prefix}-address`}
            className={`AddDeliveryBoy__input ${errors.address ? 'AddDeliveryBoy__input--error' : ''}`}
            type="text"
            placeholder="Enter complete address"
            value={values.address}
            onChange={(e) => setField('address', e.target.value)}
          />
        </Field>

        <Field id={`${prefix}-city`} label="City" required icon={<BuildingIcon size={17} />} error={errors.city}>
          <input
            id={`${prefix}-city`}
            className={`AddDeliveryBoy__input ${errors.city ? 'AddDeliveryBoy__input--error' : ''}`}
            type="text"
            placeholder="Enter city name"
            value={values.city}
            onChange={(e) => setField('city', e.target.value)}
          />
        </Field>

        <Field
          id={`${prefix}-location`}
          label="Assign Location"
          required
          icon={<PinIcon size={17} />}
          error={errors.location}
        >
          <Dropdown
            id={`${prefix}-location`}
            value={values.location}
            options={LOCATION_OPTIONS}
            onChange={(v) => {
              setField('location', v)
              /* auto-fill the city when it is still empty */
              const opt = LOCATION_OPTIONS.find((o) => o.value === v)
              if (opt && !values.city.trim()) setField('city', opt.meta)
            }}
            placeholder="Select Location"
            title="Assign Location"
            searchable
            leadingInitial
            error={errors.location}
          />
        </Field>

        <Field id={`${prefix}-status`} label="Status" required icon={<ListIcon size={17} />}>
          <div className="AddDeliveryBoy__status-toggle" role="radiogroup" aria-label="Status">
            <button
              type="button"
              role="radio"
              aria-checked={values.status === 'Active'}
              className={`AddDeliveryBoy__status-btn ${
                values.status === 'Active' ? 'AddDeliveryBoy__status-btn--active' : ''
              }`}
              onClick={() => setField('status', 'Active')}
            >
              <CheckIcon size={18} />
              Active
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={values.status === 'Inactive'}
              className={`AddDeliveryBoy__status-btn ${
                values.status === 'Inactive' ? 'AddDeliveryBoy__status-btn--inactive-on' : ''
              }`}
              onClick={() => setField('status', 'Inactive')}
            >
              <BanIcon size={18} />
              Inactive
            </button>
          </div>
        </Field>

        {/* ---------- Login credentials ---------- */}
        <div className="AddDeliveryBoy__section">
          <span className="AddDeliveryBoy__section-icon">
            <ShieldIcon size={18} />
          </span>
          <div>
            <h4 className="AddDeliveryBoy__section-title">Login Credentials</h4>
            <p className="AddDeliveryBoy__section-sub">
              {isEdit
                ? 'Change the Login ID or set a new password'
                : 'Create the ID and password for the delivery app'}
            </p>
          </div>
        </div>

        <Field
          id={`${prefix}-loginid`}
          label="Login ID"
          required
          icon={<KeyIcon size={17} />}
          error={errors.loginId}
          hint={idHint}
        >
          <input
            id={`${prefix}-loginid`}
            className={`AddDeliveryBoy__input ${errors.loginId || idTaken ? 'AddDeliveryBoy__input--error' : ''}`}
            type="text"
            placeholder="e.g. rahul.sharma"
            value={values.loginId}
            maxLength={20}
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="off"
            onChange={(e) => setField('loginId', e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
          />
        </Field>

        <Field
          id={`${prefix}-password`}
          label={isEdit ? 'New Password' : 'Password'}
          required={!isEdit}
          icon={<LockIcon size={17} />}
          error={errors.password}
          hint={passwordHint}
        >
          <PasswordInput
            id={`${prefix}-password`}
            value={values.password}
            onChange={(v) => setField('password', v)}
            placeholder={isEdit ? 'Enter new password' : 'Create a password'}
            error={errors.password}
            show={reveal}
            onToggle={() => setReveal((s) => !s)}
            autoComplete="new-password"
          />
          {values.password && (
            <div className="AddDeliveryBoy__strength" aria-live="polite">
              <div className="AddDeliveryBoy__strength-bars">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={`AddDeliveryBoy__strength-bar ${
                      n <= strength.score ? `AddDeliveryBoy__strength-bar--l${strength.score}` : ''
                    }`}
                  />
                ))}
              </div>
              <span className={`AddDeliveryBoy__strength-label AddDeliveryBoy__strength-label--l${strength.score}`}>
                {strength.label}
              </span>
            </div>
          )}
        </Field>

        <Field
          id={`${prefix}-confirm`}
          label="Confirm Password"
          required={!isEdit}
          icon={<LockIcon size={17} />}
          error={errors.confirmPassword}
          hint={matchOk ? { tone: 'ok', text: 'Passwords match' } : null}
        >
          <PasswordInput
            id={`${prefix}-confirm`}
            value={values.confirmPassword}
            onChange={(v) => setField('confirmPassword', v)}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
            show={reveal}
            onToggle={() => setReveal((s) => !s)}
            autoComplete="new-password"
          />
        </Field>

        <div className="AddDeliveryBoy__rules">
          <p className="AddDeliveryBoy__rules-title">Password must have</p>
          <ul className="AddDeliveryBoy__rules-list">
            <li className={rules.length ? 'AddDeliveryBoy__rule AddDeliveryBoy__rule--ok' : 'AddDeliveryBoy__rule'}>
              <span className="AddDeliveryBoy__rule-dot">{rules.length && <CheckIcon size={11} />}</span>
              At least {MIN_PASSWORD} characters
            </li>
            <li className={rules.mix ? 'AddDeliveryBoy__rule AddDeliveryBoy__rule--ok' : 'AddDeliveryBoy__rule'}>
              <span className="AddDeliveryBoy__rule-dot">{rules.mix && <CheckIcon size={11} />}</span>
              One letter and one number
            </li>
            <li className={rules.special ? 'AddDeliveryBoy__rule AddDeliveryBoy__rule--ok' : 'AddDeliveryBoy__rule'}>
              <span className="AddDeliveryBoy__rule-dot">{rules.special && <CheckIcon size={11} />}</span>
              A symbol like @ # $ (recommended)
            </li>
          </ul>
          <button type="button" className="AddDeliveryBoy__gen" onClick={handleGenerate}>
            <SparkIcon size={15} />
            Generate strong password
          </button>
        </div>
      </div>
    </div>
  )
}

/* Generic modal */
const Modal = ({ title, icon, tone = 'blue', onClose, children, size = 'md' }) => {
  useEffect(() => {
    // a dropdown inside the popup calls preventDefault() on Esc, so the popup stays open
    const onKey = (e) => e.key === 'Escape' && !e.defaultPrevented && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="AddDeliveryBoy__overlay" onMouseDown={onClose}>
      <div
        className={`AddDeliveryBoy__modal AddDeliveryBoy__modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="AddDeliveryBoy__modal-head">
          <div className="AddDeliveryBoy__modal-title-wrap">
            <span className={`AddDeliveryBoy__modal-icon AddDeliveryBoy__modal-icon--${tone}`}>{icon}</span>
            <h3 className="AddDeliveryBoy__modal-title">{title}</h3>
          </div>
          <button type="button" className="AddDeliveryBoy__modal-close" onClick={onClose} aria-label="Close">
            <CloseIcon size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ================= Pagination ================= */
const Pagination = ({ page, totalPages, total, from, to, pageSize, onPage, onPageSize }) => {
  const items = getPageItems(page, totalPages)
  return (
    <div className="AddDeliveryBoy__pagination">
      <div className="AddDeliveryBoy__pagination-left">
        <p className="AddDeliveryBoy__page-info">
          Showing <strong>{from}</strong> to <strong>{to}</strong> of <strong>{total}</strong> delivery boys
        </p>
        <div className="AddDeliveryBoy__rows">
          <span className="AddDeliveryBoy__rows-label">Rows per page</span>
          <Dropdown
            id="adb-page-size"
            value={pageSize}
            options={PAGE_SIZE_OPTIONS}
            onChange={onPageSize}
            title="Rows per page"
            ariaLabel="Rows per page"
            triggerClassName="AddDeliveryBoy__dropdown-trigger--compact"
          />
        </div>
      </div>

      <nav className="AddDeliveryBoy__pager" aria-label="Pagination">
        <button
          type="button"
          className="AddDeliveryBoy__page-btn AddDeliveryBoy__page-btn--edge"
          onClick={() => onPage(1)}
          disabled={page === 1}
          aria-label="First page"
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          type="button"
          className="AddDeliveryBoy__page-btn"
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="AddDeliveryBoy__page-numbers">
          {items.map((it) =>
            typeof it === 'number' ? (
              <button
                key={it}
                type="button"
                className={`AddDeliveryBoy__page-btn ${it === page ? 'AddDeliveryBoy__page-btn--active' : ''}`}
                onClick={() => onPage(it)}
                aria-current={it === page ? 'page' : undefined}
                aria-label={`Page ${it}`}
              >
                {it}
              </button>
            ) : (
              <span key={it} className="AddDeliveryBoy__page-ellipsis" aria-hidden="true">
                …
              </span>
            )
          )}
        </div>

        <span className="AddDeliveryBoy__page-status">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          className="AddDeliveryBoy__page-btn"
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
        <button
          type="button"
          className="AddDeliveryBoy__page-btn AddDeliveryBoy__page-btn--edge"
          onClick={() => onPage(totalPages)}
          disabled={page === totalPages}
          aria-label="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </nav>
    </div>
  )
}

/* ================= Main component ================= */
const AddDeliveryBoy = () => {
  const [boys, setBoys] = useState(INITIAL_BOYS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [imageError, setImageError] = useState('')

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)

  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null) // { id, values }
  const [editErrors, setEditErrors] = useState({})
  const [editImageError, setEditImageError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const [toast, setToast] = useState('')
  const tableRef = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }

  /* is this Login ID used by someone else? */
  const isIdTakenBy = (selfId) => (loginId) =>
    boys.some((b) => b.id !== selfId && b.loginId.toLowerCase() === loginId.toLowerCase())

  /* ---- Pagination ---- */
  const total = boys.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const pageRows = boys.slice(startIdx, startIdx + pageSize)
  const from = total === 0 ? 0 : startIdx + 1
  const to = startIdx + pageRows.length

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const scrollToTable = () => {
    const el = tableRef.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const goToPage = (p) => {
    setPage(Math.min(Math.max(1, p), totalPages))
    scrollToTable()
  }
  const changePageSize = (size) => {
    setPageSize(size)
    setPage(1)
  }

  /* ---- Add form ---- */
  const setField = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setErrors((e) => ({
      ...e,
      [key]: undefined,
      ...(key === 'password' ? { confirmPassword: undefined } : {}),
    }))
  }
  const handleImage = async (file) => {
    try {
      const data = await readImage(file)
      setImageError('')
      setForm((f) => ({ ...f, image: data }))
    } catch (err) {
      setImageError(err.message)
    }
  }
  const handleReset = () => {
    setForm(EMPTY_FORM)
    setErrors({})
    setImageError('')
  }
  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(form, { boys })
    setErrors(errs)
    if (Object.keys(errs).length) return
    // eslint-disable-next-line no-unused-vars
    const { confirmPassword, ...data } = form
    setBoys((list) => [
      ...list,
      { ...data, id: Date.now(), name: form.name.trim(), loginId: form.loginId.trim().toLowerCase() },
    ]) // added at the bottom
    setPage(Math.ceil((boys.length + 1) / pageSize)) // jump to the page that shows the new row
    handleReset()
    showToast('Delivery boy added successfully')
    setTimeout(() => tableRef.current && tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }

  /* ---- Edit popup ---- */
  const openEdit = (boy) => {
    // password fields start blank: leaving them blank keeps the current password
    setEditing({ id: boy.id, values: { ...boy, password: '', confirmPassword: '' } })
    setEditErrors({})
    setEditImageError('')
  }
  const setEditField = (key, val) => {
    setEditing((s) => ({ ...s, values: { ...s.values, [key]: val } }))
    setEditErrors((e) => ({
      ...e,
      [key]: undefined,
      ...(key === 'password' ? { confirmPassword: undefined } : {}),
    }))
  }
  const handleEditImage = async (file) => {
    try {
      const data = await readImage(file)
      setEditImageError('')
      setEditField('image', data)
    } catch (err) {
      setEditImageError(err.message)
    }
  }
  const closeEdit = useCallback(() => setEditing(null), [])
  const handleEditSave = (e) => {
    e.preventDefault()
    const errs = validate(editing.values, { boys, editId: editing.id, isEdit: true })
    setEditErrors(errs)
    if (Object.keys(errs).length) return
    // eslint-disable-next-line no-unused-vars
    const { confirmPassword, ...data } = editing.values
    setBoys((list) =>
      list.map((b) =>
        b.id === editing.id
          ? {
              ...data,
              id: b.id,
              name: data.name.trim(),
              loginId: data.loginId.trim().toLowerCase(),
              password: data.password || b.password, // blank = keep current password
            }
          : b
      )
    )
    setEditing(null)
    showToast('Delivery boy updated successfully')
  }

  /* ---- View / Delete popups ---- */
  const closeView = useCallback(() => setViewing(null), [])
  const closeDelete = useCallback(() => setDeleting(null), [])
  const confirmDelete = () => {
    setBoys((list) => list.filter((b) => b.id !== deleting.id))
    setDeleting(null)
    showToast('Delivery boy deleted')
  }

  return (
    <div className="AddDeliveryBoy">
      {/* ================= Add form card ================= */}
      <form className="AddDeliveryBoy__card" onSubmit={handleSubmit} noValidate autoComplete="off">
        <DeliveryBoyFields
          prefix="add"
          values={form}
          errors={errors}
          imageError={imageError}
          setField={setField}
          onImage={handleImage}
          onRemoveImage={() => setField('image', '')}
          isIdTaken={isIdTakenBy(null)}
        />

        <div className="AddDeliveryBoy__footer">
          <button type="button" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--outline" onClick={handleReset}>
            <ResetIcon size={20} />
            Reset Form
          </button>
          <button type="submit" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--primary">
            <SendIcon size={20} />
            Add Delivery Boy
          </button>
        </div>
      </form>

      {/* ================= Table ================= */}
      <section className="AddDeliveryBoy__table-card" ref={tableRef}>
        <div className="AddDeliveryBoy__table-head">
          <div className="AddDeliveryBoy__table-title-wrap">
            <span className="AddDeliveryBoy__table-icon">
              <TruckIcon size={22} />
            </span>
            <div>
              <h2 className="AddDeliveryBoy__table-title">Delivery Boys</h2>
              <p className="AddDeliveryBoy__table-sub">Manage all your delivery partners</p>
            </div>
          </div>
          <span className="AddDeliveryBoy__count">{total} Total</span>
        </div>

        <div className="AddDeliveryBoy__table-wrap">
          <table className="AddDeliveryBoy__table">
            <thead className="AddDeliveryBoy__thead">
              <tr>
                <th>#</th>
                <th>Delivery Boy</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Login ID</th>
                <th>Location</th>
                <th>Status</th>
                <th className="AddDeliveryBoy__th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {total === 0 && (
                <tr className="AddDeliveryBoy__empty-row">
                  <td colSpan={8} className="AddDeliveryBoy__empty">
                    No delivery boys yet. Fill the form above and click “Add Delivery Boy”.
                  </td>
                </tr>
              )}
              {pageRows.map((b, i) => (
                <tr className="AddDeliveryBoy__tr" key={b.id}>
                  <td data-label="#" className="AddDeliveryBoy__td AddDeliveryBoy__td--num">
                    {startIdx + i + 1}
                  </td>
                  <td data-label="Delivery Boy" className="AddDeliveryBoy__td">
                    <div className="AddDeliveryBoy__person">
                      <Avatar name={b.name} image={b.image} />
                      <div className="AddDeliveryBoy__person-info">
                        <span className="AddDeliveryBoy__person-name">{b.name}</span>
                        <span className="AddDeliveryBoy__person-addr">{b.address}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Phone" className="AddDeliveryBoy__td">
                    {b.countryCode} {b.phone}
                  </td>
                  <td data-label="Email" className="AddDeliveryBoy__td AddDeliveryBoy__td--email">
                    {b.email || '—'}
                  </td>
                  <td data-label="Login ID" className="AddDeliveryBoy__td">
                    <span className="AddDeliveryBoy__login">
                      <KeyIcon size={14} />
                      {b.loginId}
                    </span>
                  </td>
                  <td data-label="Location" className="AddDeliveryBoy__td">
                    <div className="AddDeliveryBoy__loc">
                      <span className="AddDeliveryBoy__chip">{b.location}</span>
                      <span className="AddDeliveryBoy__loc-city">{b.city}</span>
                    </div>
                  </td>
                  <td data-label="Status" className="AddDeliveryBoy__td">
                    <span
                      className={`AddDeliveryBoy__badge ${
                        b.status === 'Active' ? 'AddDeliveryBoy__badge--active' : 'AddDeliveryBoy__badge--inactive'
                      }`}
                    >
                      {b.status === 'Active' ? <CheckIcon size={14} /> : <BanIcon size={14} />}
                      {b.status}
                    </span>
                  </td>
                  <td data-label="Actions" className="AddDeliveryBoy__td AddDeliveryBoy__td--actions">
                    <div className="AddDeliveryBoy__actions">
                      <button
                        type="button"
                        className="AddDeliveryBoy__action AddDeliveryBoy__action--view"
                        aria-label={`View ${b.name}`}
                        onClick={() => setViewing(b)}
                      >
                        <EyeIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className="AddDeliveryBoy__action AddDeliveryBoy__action--edit"
                        aria-label={`Edit ${b.name}`}
                        onClick={() => openEdit(b)}
                      >
                        <EditIcon size={18} />
                      </button>
                      <button
                        type="button"
                        className="AddDeliveryBoy__action AddDeliveryBoy__action--delete"
                        aria-label={`Delete ${b.name}`}
                        onClick={() => setDeleting(b)}
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={total}
            from={from}
            to={to}
            pageSize={pageSize}
            onPage={goToPage}
            onPageSize={changePageSize}
          />
        )}
      </section>

      {/* ================= View popup ================= */}
      {viewing && (
        <Modal title="Delivery Boy Details" icon={<EyeIcon size={20} />} onClose={closeView}>
          <div className="AddDeliveryBoy__modal-body">
            <div className="AddDeliveryBoy__view-top">
              <Avatar name={viewing.name} image={viewing.image} size="xl" />
              <div>
                <h4 className="AddDeliveryBoy__view-name">{viewing.name}</h4>
                <span
                  className={`AddDeliveryBoy__badge ${
                    viewing.status === 'Active' ? 'AddDeliveryBoy__badge--active' : 'AddDeliveryBoy__badge--inactive'
                  }`}
                >
                  {viewing.status === 'Active' ? <CheckIcon size={14} /> : <BanIcon size={14} />}
                  {viewing.status}
                </span>
              </div>
            </div>

            <dl className="AddDeliveryBoy__details">
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <PhoneIcon size={15} /> Phone
                </dt>
                <dd>
                  {viewing.countryCode} {viewing.phone}
                </dd>
              </div>
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <MailIcon size={15} /> Email
                </dt>
                <dd>{viewing.email || '—'}</dd>
              </div>
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <BuildingIcon size={15} /> City
                </dt>
                <dd>{viewing.city}</dd>
              </div>
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <PinIcon size={15} /> Location
                </dt>
                <dd>{viewing.location}</dd>
              </div>
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <KeyIcon size={15} /> Login ID
                </dt>
                <dd>{viewing.loginId}</dd>
              </div>
              <div className="AddDeliveryBoy__detail">
                <dt>
                  <LockIcon size={15} /> Password
                </dt>
                <dd className="AddDeliveryBoy__masked">••••••••</dd>
              </div>
              <div className="AddDeliveryBoy__detail AddDeliveryBoy__detail--full">
                <dt>
                  <PinIcon size={15} /> Address
                </dt>
                <dd>{viewing.address}</dd>
              </div>
            </dl>
          </div>
          <div className="AddDeliveryBoy__modal-foot">
            <button type="button" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--outline" onClick={closeView}>
              Close
            </button>
            <button
              type="button"
              className="AddDeliveryBoy__btn AddDeliveryBoy__btn--primary"
              onClick={() => {
                const b = viewing
                setViewing(null)
                openEdit(b)
              }}
            >
              <EditIcon size={18} />
              Edit
            </button>
          </div>
        </Modal>
      )}

      {/* ================= Edit popup ================= */}
      {editing && (
        <Modal title="Edit Delivery Boy" icon={<EditIcon size={20} />} tone="orange" size="lg" onClose={closeEdit}>
          <form onSubmit={handleEditSave} noValidate autoComplete="off" className="AddDeliveryBoy__edit-form">
            <div className="AddDeliveryBoy__modal-body AddDeliveryBoy__modal-body--form">
              <DeliveryBoyFields
                prefix="edit"
                values={editing.values}
                errors={editErrors}
                imageError={editImageError}
                setField={setEditField}
                onImage={handleEditImage}
                onRemoveImage={() => setEditField('image', '')}
                isEdit
                isIdTaken={isIdTakenBy(editing.id)}
              />
            </div>
            <div className="AddDeliveryBoy__modal-foot">
              <button type="button" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--outline" onClick={closeEdit}>
                Cancel
              </button>
              <button type="submit" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--primary">
                <CheckIcon size={18} />
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= Delete popup ================= */}
      {deleting && (
        <Modal title="Delete Delivery Boy" icon={<AlertIcon size={20} />} tone="red" size="sm" onClose={closeDelete}>
          <div className="AddDeliveryBoy__modal-body">
            <p className="AddDeliveryBoy__confirm-text">
              Are you sure you want to delete <strong>{deleting.name}</strong>? This action cannot be undone.
            </p>
          </div>
          <div className="AddDeliveryBoy__modal-foot">
            <button type="button" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--outline" onClick={closeDelete}>
              Cancel
            </button>
            <button type="button" className="AddDeliveryBoy__btn AddDeliveryBoy__btn--danger" onClick={confirmDelete}>
              <TrashIcon size={18} />
              Delete
            </button>
          </div>
        </Modal>
      )}

      {/* ================= Toast ================= */}
      {toast && (
        <div className="AddDeliveryBoy__toast" role="status">
          <CheckIcon size={18} />
          {toast}
        </div>
      )}
    </div>
  )
}

export default AddDeliveryBoy