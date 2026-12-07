import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  FiMapPin,
  FiPlus,
  FiSearch,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiEye,
  FiTrash2,
  FiX,
  FiCheck,
  FiAlertTriangle,
  FiFlag,
  FiNavigation,
  FiHash,
  FiStar,
  FiToggleRight,
} from 'react-icons/fi'
import './ManageLocation.css'

/* ---------------- DATA ---------------- */
const ManageLocationStates = {
  Odisha: [
    'Bhubaneswar',
    'Cuttack',
    'Puri',
    'Berhampur',
    'Rourkela',
    'Sambalpur',
    'Balasore',
  ],
  'West Bengal': ['Kolkata'],
  Jharkhand: ['Ranchi'],
  Chhattisgarh: ['Raipur'],
  'Andhra Pradesh': ['Visakhapatnam'],
}

const ManageLocationStateList = Object.keys(ManageLocationStates)
const ManageLocationAllCities = [
  ...new Set(Object.values(ManageLocationStates).flat()),
]

const ManageLocationStatusDots = {
  Active: '#22c55e',
  Inactive: '#7a85a8',
}

const ManageLocationInitial = [
  {
    id: 1,
    name: 'Bhubaneswar',
    state: 'Odisha',
    city: 'Bhubaneswar',
    place: 'Unit-1',
    pincode: '751001',
    address: 'Unit-1, Bhubaneswar, Odisha',
    popular: true,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Cuttack',
    state: 'Odisha',
    city: 'Cuttack',
    place: 'Badambadi',
    pincode: '753001',
    address: 'Badambadi, Cuttack, Odisha',
    popular: false,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Puri',
    state: 'Odisha',
    city: 'Puri',
    place: 'Swargadwar',
    pincode: '752001',
    address: 'Swargadwar, Puri, Odisha',
    popular: true,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Rourkela',
    state: 'Odisha',
    city: 'Rourkela',
    place: 'Sector-2',
    pincode: '769002',
    address: 'Sector-2, Rourkela, Sundargarh, Odisha',
    popular: false,
    status: 'Active',
  },
  {
    id: 5,
    name: 'Berhampur',
    state: 'Odisha',
    city: 'Berhampur',
    place: 'Gandhi Nagar',
    pincode: '760001',
    address: 'Gandhi Nagar, NH-59, Berhampur, Odisha',
    popular: false,
    status: 'Inactive',
  },
  {
    id: 6,
    name: 'Kolkata Central',
    state: 'West Bengal',
    city: 'Kolkata',
    place: 'Park Street',
    pincode: '700016',
    address: 'Park Street, Kolkata, West Bengal',
    popular: false,
    status: 'Active',
  },
]

const ManageLocationEmptyForm = {
  name: '',
  state: 'Odisha',
  city: 'Bhubaneswar',
  place: '',
  pincode: '',
  address: '',
  status: 'Active',
  popular: false,
}

const ManageLocationPageSize = 5

/* page number list with ellipsis */
const ManageLocationPageList = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('...')
    result.push(p)
  })
  return result
}

/* =====================================================
   PREMIUM DROPDOWN
   - custom trigger + portal menu (never clipped by cards/modals)
   - opens upward when there is no space below
   - bottom sheet on phones
   - full keyboard support
   ===================================================== */
const ManageLocationDropdown = ({
  id,
  name,
  label,
  ariaLabel,
  value,
  onChange,
  options,
  icon: Icon,
  error,
  dotColors,
  placeholder = 'Select',
}) => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [pos, setPos] = useState(null)
  const [sheet, setSheet] = useState(false)

  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const listRef = useRef(null)

  const listId = `${id || name}-listbox`
  const disabled = options.length === 0

  /* work out where the menu should appear */
  const measure = useCallback(() => {
    const el = triggerRef.current
    if (!el) return

    const isSheet = window.matchMedia('(max-width: 640px)').matches
    setSheet(isSheet)

    const r = el.getBoundingClientRect()
    const spaceBelow = window.innerHeight - r.bottom
    const spaceAbove = r.top
    const need = Math.min(280, options.length * 44 + 14)
    const up = spaceBelow < need + 16 && spaceAbove > spaceBelow
    const maxHeight = Math.max(140, Math.min(280, (up ? spaceAbove : spaceBelow) - 24))
    const left = Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8))

    setPos({
      left,
      width: r.width,
      top: up ? undefined : r.bottom + 8,
      bottom: up ? window.innerHeight - r.top + 8 : undefined,
      maxHeight,
      up,
    })
  }, [options.length])

  useLayoutEffect(() => {
    if (!open) return undefined
    measure()

    const onScrollOrResize = (e) => {
      if (e && e.target && menuRef.current && menuRef.current.contains(e.target)) return
      measure()
    }
    window.addEventListener('resize', onScrollOrResize)
    window.addEventListener('scroll', onScrollOrResize, true)
    return () => {
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
    }
  }, [open, measure])

  /* outside click + Escape */
  useEffect(() => {
    if (!open) return undefined

    const handleOutside = (e) => {
      if (triggerRef.current && triggerRef.current.contains(e.target)) return
      if (menuRef.current && menuRef.current.contains(e.target)) return
      setOpen(false)
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        if (triggerRef.current) triggerRef.current.focus()
      }
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  /* keep the highlighted option visible while using the keyboard */
  useEffect(() => {
    if (!open || active < 0 || !listRef.current) return
    const item = listRef.current.children[active]
    if (item && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' })
  }, [active, open, pos])

  const openMenu = () => {
    if (disabled) return
    const idx = options.indexOf(value)
    setActive(idx >= 0 ? idx : 0)
    setOpen(true)
  }

  const choose = (option) => {
    onChange(name, option)
    setOpen(false)
    if (triggerRef.current) triggerRef.current.focus()
  }

  const handleKeyDown = (e) => {
    if (disabled) return

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => Math.min(options.length - 1, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => Math.max(0, i - 1))
        break
      case 'Home':
        e.preventDefault()
        setActive(0)
        break
      case 'End':
        e.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (active >= 0) choose(options[active])
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        break
    }
  }

  const dotFor = (opt) =>
    dotColors && dotColors[opt] ? (
      <i className="ManageLocation__optDot" style={{ background: dotColors[opt] }} />
    ) : null

  return (
    <div className="ManageLocation__dd">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        className={`ManageLocation__ddTrigger ${open ? 'ManageLocation__ddTrigger--open' : ''} ${error ? 'ManageLocation__ddTrigger--error' : ''}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        onKeyUp={(e) => {
          if (e.key === ' ') e.preventDefault()
        }}
      >
        {Icon && (
          <span className="ManageLocation__ddIcon">
            <Icon />
          </span>
        )}
        <span className="ManageLocation__ddValue">
          {dotFor(value)}
          <span className="ManageLocation__ddText">{value || placeholder}</span>
        </span>
        <span className="ManageLocation__ddChevron">
          <FiChevronDown />
        </span>
      </button>

      {open &&
        pos &&
        createPortal(
          <>
            {sheet && <div className="ManageLocation__backdrop" onClick={() => setOpen(false)} />}
            <div
              ref={menuRef}
              className={`ManageLocation__menu ${sheet ? 'ManageLocation__menu--sheet' : ''} ${!sheet && pos.up ? 'ManageLocation__menu--up' : ''}`}
              style={
                sheet
                  ? undefined
                  : {
                      left: pos.left,
                      width: pos.width,
                      top: pos.top,
                      bottom: pos.bottom,
                    }
              }
            >
              {sheet && (
                <div className="ManageLocation__sheetHead">
                  <span className="ManageLocation__sheetTitle">
                    {label || ariaLabel || 'Select an option'}
                  </span>
                  <button
                    type="button"
                    className="ManageLocation__sheetClose"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                  >
                    <FiX />
                  </button>
                </div>
              )}

              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                className="ManageLocation__list"
                style={sheet ? undefined : { maxHeight: pos.maxHeight }}
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              >
                {options.map((opt, i) => (
                  <li
                    key={opt}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={opt === value}
                    className={`ManageLocation__option ${i === active ? 'ManageLocation__option--active' : ''} ${opt === value ? 'ManageLocation__option--selected' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(opt)}
                  >
                    <span className="ManageLocation__optionLabel">
                      {dotFor(opt)}
                      {opt}
                    </span>
                    {opt === value && <FiCheck className="ManageLocation__optionCheck" />}
                  </li>
                ))}
              </ul>
            </div>
          </>,
          document.body
        )}
    </div>
  )
}

/* ---------------- COMPONENT ---------------- */
const ManageLocation = ({ onAddNew }) => {
  const [locations, setLocations] = useState(ManageLocationInitial)

  /* filters */
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState('All States')
  const [cityFilter, setCityFilter] = useState('All Cities')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [page, setPage] = useState(1)

  /* popups */
  const [formMode, setFormMode] = useState(null) // 'add' | 'edit' | null
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(ManageLocationEmptyForm)
  const [errors, setErrors] = useState({})
  const [viewTarget, setViewTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  /* close popups with Escape (skipped while a dropdown is open) */
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('.ManageLocation__menu')) return
      setFormMode(null)
      setViewTarget(null)
      setDeleteTarget(null)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = (message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }

  /* ---------- filter option lists ---------- */
  const stateFilterOptions = ['All States', ...ManageLocationStateList]
  const cityFilterOptions = [
    'All Cities',
    ...(stateFilter === 'All States'
      ? ManageLocationAllCities
      : ManageLocationStates[stateFilter] || []),
  ]
  const statusFilterOptions = ['All Status', 'Active', 'Inactive']

  const handleStateFilter = (_name, value) => {
    setStateFilter(value)
    setCityFilter('All Cities')
    setPage(1)
  }

  const handleCityFilter = (_name, value) => {
    setCityFilter(value)
    setPage(1)
  }

  const handleStatusFilter = (_name, value) => {
    setStatusFilter(value)
    setPage(1)
  }

  /* ---------- filtering + pagination ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return locations.filter((l) => {
      const matchState = stateFilter === 'All States' || l.state === stateFilter
      const matchCity = cityFilter === 'All Cities' || l.city === cityFilter
      const matchStatus = statusFilter === 'All Status' || l.status === statusFilter
      const matchSearch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.place.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q) ||
        l.pincode.includes(q) ||
        l.address.toLowerCase().includes(q)
      return matchState && matchCity && matchStatus && matchSearch
    })
  }, [locations, search, stateFilter, cityFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ManageLocationPageSize))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * ManageLocationPageSize
  const pageRows = filtered.slice(startIndex, startIndex + ManageLocationPageSize)

  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1
  const showingTo = startIndex + pageRows.length
  const pages = ManageLocationPageList(safePage, totalPages)

  const hasActiveFilters =
    search ||
    stateFilter !== 'All States' ||
    cityFilter !== 'All Cities' ||
    statusFilter !== 'All Status'

  const clearFilters = () => {
    setSearch('')
    setStateFilter('All States')
    setCityFilter('All Cities')
    setStatusFilter('All Status')
    setPage(1)
  }

  /* ---------- add / edit popup ---------- */
  const openAdd = () => {
    if (typeof onAddNew === 'function') {
      onAddNew()
      return
    }
    setEditingId(null)
    setForm(ManageLocationEmptyForm)
    setErrors({})
    setFormMode('add')
  }

  const openEdit = (loc) => {
    setEditingId(loc.id)
    setForm({
      name: loc.name,
      state: loc.state,
      city: loc.city,
      place: loc.place,
      pincode: loc.pincode,
      address: loc.address,
      status: loc.status,
      popular: loc.popular,
    })
    setErrors({})
    setViewTarget(null)
    setFormMode('edit')
  }

  const closeForm = () => {
    setFormMode(null)
    setEditingId(null)
    setErrors({})
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === 'state') {
      const firstCity = (ManageLocationStates[value] || [])[0] || ''
      setForm((prev) => ({ ...prev, state: value, city: firstCity }))
      setErrors((prev) => ({ ...prev, state: '', city: '' }))
      return
    }

    if (name === 'pincode') {
      const digits = value.replace(/\D/g, '').slice(0, 6)
      setForm((prev) => ({ ...prev, pincode: digits }))
      setErrors((prev) => ({ ...prev, pincode: '' }))
      return
    }

    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  /* dropdowns call this with (name, value) */
  const handleSelect = (name, value) =>
    handleChange({ target: { name, value, type: 'select-one', checked: false } })

  const validate = () => {
    const next = {}
    const name = form.name.trim()
    const place = form.place.trim()
    const address = form.address.trim()

    if (!name) next.name = 'Location name is required'
    else if (name.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      locations.some(
        (l) => l.id !== editingId && l.name.toLowerCase() === name.toLowerCase()
      )
    )
      next.name = 'This location already exists'

    if (!form.state) next.state = 'Please choose a state'
    if (!form.city) next.city = 'Please choose a city'

    if (!place) next.place = 'Place is required'
    else if (place.length < 2) next.place = 'Enter at least 2 characters'

    if (!form.pincode) next.pincode = 'Pincode is required'
    else if (!/^[1-9][0-9]{5}$/.test(form.pincode))
      next.pincode = 'Enter a valid 6-digit pincode'

    if (!address) next.address = 'Address is required'
    else if (address.length < 5) next.address = 'Enter the full address'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      state: form.state,
      city: form.city,
      place: form.place.trim(),
      pincode: form.pincode,
      address: form.address.trim(),
      status: form.status,
      popular: form.popular,
    }

    if (formMode === 'edit') {
      setLocations((prev) =>
        prev.map((l) => (l.id === editingId ? { ...l, ...payload } : l))
      )
      showToast('Location updated successfully')
    } else {
      setLocations((prev) => [...prev, { id: Date.now(), ...payload }])
      showToast('Location added successfully')
    }
    closeForm()
  }

  /* ---------- row actions ---------- */
  const handleToggleStatus = (id) => {
    setLocations((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, status: l.status === 'Active' ? 'Inactive' : 'Active' }
          : l
      )
    )
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setLocations((prev) => prev.filter((l) => l.id !== deleteTarget.id))
    showToast('Location deleted', 'danger')
    setDeleteTarget(null)
  }

  return (
    <section className="ManageLocation">
      {/* ---------- PAGE HEADER ---------- */}
      <header className="ManageLocation__pageHeader">
        <div className="ManageLocation__pageLeft">
          <span className="ManageLocation__pageIcon">
            <FiMapPin />
          </span>
          <div>
            <h1 className="ManageLocation__pageTitle">Manage Locations</h1>
            <p className="ManageLocation__pageSub">
              View, edit and manage all delivery locations
            </p>
          </div>
        </div>

        <button type="button" className="ManageLocation__addBtn" onClick={openAdd}>
          <FiPlus />
          Add New Location
        </button>
      </header>

      {/* ---------- MAIN CARD ---------- */}
      <div className="ManageLocation__card">
        {/* toolbar */}
        <div className="ManageLocation__toolbar">
          <div className="ManageLocation__search">
            <FiSearch className="ManageLocation__searchIcon" />
            <input
              type="text"
              className="ManageLocation__searchInput"
              placeholder="Search by name, place, city, pincode..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            {search && (
              <button
                type="button"
                className="ManageLocation__searchClear"
                onClick={() => {
                  setSearch('')
                  setPage(1)
                }}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>

          <div className="ManageLocation__filterBox">
            <ManageLocationDropdown
              id="ManageLocation-stateFilter"
              name="stateFilter"
              label="Filter by state"
              ariaLabel="Filter by state"
              icon={FiFlag}
              value={stateFilter}
              onChange={handleStateFilter}
              options={stateFilterOptions}
            />
          </div>

          <div className="ManageLocation__filterBox">
            <ManageLocationDropdown
              id="ManageLocation-cityFilter"
              name="cityFilter"
              label="Filter by city"
              ariaLabel="Filter by city"
              icon={FiMapPin}
              value={cityFilter}
              onChange={handleCityFilter}
              options={cityFilterOptions}
            />
          </div>

          <div className="ManageLocation__filterBox">
            <ManageLocationDropdown
              id="ManageLocation-statusFilter"
              name="statusFilter"
              label="Filter by status"
              ariaLabel="Filter by status"
              icon={FiToggleRight}
              value={statusFilter}
              onChange={handleStatusFilter}
              options={statusFilterOptions}
              dotColors={ManageLocationStatusDots}
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="ManageLocation__clearBtn"
              onClick={clearFilters}
            >
              <FiX />
              Clear
            </button>
          )}
        </div>

        {/* table */}
        <div className="ManageLocation__tableWrap">
          <table className="ManageLocation__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Location Name</th>
                <th>Place</th>
                <th>City / State</th>
                <th>Pincode</th>
                <th>Address</th>
                <th>Status</th>
                <th className="ManageLocation__thAction">Action</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr className="ManageLocation__emptyRow">
                  <td colSpan="8">
                    <div className="ManageLocation__empty">
                      <FiMapPin />
                      <p>No locations found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((loc, index) => (
                  <tr key={loc.id} className="ManageLocation__row">
                    <td data-label="#" className="ManageLocation__index">
                      {startIndex + index + 1}
                    </td>
                    <td data-label="Location Name">
                      <div className="ManageLocation__nameBox">
                        <span className="ManageLocation__pin">
                          <FiMapPin />
                        </span>
                        <span className="ManageLocation__name">{loc.name}</span>
                        {loc.popular && (
                          <span className="ManageLocation__popular" title="Popular location">
                            <FiStar />
                          </span>
                        )}
                      </div>
                    </td>
                    <td data-label="Place">{loc.place}</td>
                    <td data-label="City / State">
                      {loc.city}, {loc.state}
                    </td>
                    <td data-label="Pincode">{loc.pincode}</td>
                    <td data-label="Address" className="ManageLocation__addrCell">
                      {loc.address}
                    </td>
                    <td data-label="Status">
                      <button
                        type="button"
                        className={`ManageLocation__status ManageLocation__status--${loc.status.toLowerCase()}`}
                        onClick={() => handleToggleStatus(loc.id)}
                        title="Click to change status"
                      >
                        <i className="ManageLocation__statusDot" />
                        {loc.status}
                      </button>
                    </td>
                    <td data-label="Action">
                      <div className="ManageLocation__actions">
                        <button
                          type="button"
                          className="ManageLocation__iconBtn ManageLocation__iconBtn--view"
                          onClick={() => setViewTarget(loc)}
                          aria-label={`View ${loc.name}`}
                          title="View"
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          className="ManageLocation__iconBtn ManageLocation__iconBtn--edit"
                          onClick={() => openEdit(loc)}
                          aria-label={`Edit ${loc.name}`}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="ManageLocation__iconBtn ManageLocation__iconBtn--delete"
                          onClick={() => setDeleteTarget(loc)}
                          aria-label={`Delete ${loc.name}`}
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* footer */}
        <footer className="ManageLocation__footer">
          <p className="ManageLocation__showing">
            {filtered.length === 0
              ? 'Showing 0 entries'
              : `Showing ${showingFrom} to ${showingTo} of ${filtered.length} entries`}
          </p>

          <div className="ManageLocation__pagination">
            <button
              type="button"
              className="ManageLocation__pageBtn"
              onClick={() => setPage(safePage - 1)}
              disabled={safePage === 1}
              aria-label="Previous page"
            >
              <FiChevronLeft />
            </button>

            {pages.map((p, i) =>
              p === '...' ? (
                <span key={`dots-${i}`} className="ManageLocation__dots">
                  …
                </span>
              ) : (
                <button
                  type="button"
                  key={p}
                  className={`ManageLocation__pageBtn ${p === safePage ? 'ManageLocation__pageBtn--active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              )
            )}

            <button
              type="button"
              className="ManageLocation__pageBtn"
              onClick={() => setPage(safePage + 1)}
              disabled={safePage === totalPages}
              aria-label="Next page"
            >
              <FiChevronRight />
            </button>
          </div>
        </footer>
      </div>

      {/* ---------- VIEW POPUP ---------- */}
      {viewTarget && (
        <div className="ManageLocation__overlay" onClick={() => setViewTarget(null)}>
          <div
            className="ManageLocation__modal ManageLocation__modal--view"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ManageLocation__modalHead">
              <h4 className="ManageLocation__modalTitle">
                <span className="ManageLocation__modalTitleIcon ManageLocation__modalTitleIcon--blue">
                  <FiEye />
                </span>
                Location Details
              </h4>
              <button
                type="button"
                className="ManageLocation__modalClose"
                onClick={() => setViewTarget(null)}
                aria-label="Close"
              >
                <FiX />
              </button>
            </div>

            <div className="ManageLocation__viewHero">
              <span className="ManageLocation__viewPin">
                <FiMapPin />
              </span>
              <div className="ManageLocation__viewHeroText">
                <h3 className="ManageLocation__viewName">
                  {viewTarget.name}
                  {viewTarget.popular && (
                    <span className="ManageLocation__popular" title="Popular location">
                      <FiStar />
                    </span>
                  )}
                </h3>
                <span
                  className={`ManageLocation__status ManageLocation__status--static ManageLocation__status--${viewTarget.status.toLowerCase()}`}
                >
                  <i className="ManageLocation__statusDot" />
                  {viewTarget.status}
                </span>
              </div>
            </div>

            <dl className="ManageLocation__details">
              <div className="ManageLocation__detail">
                <dt>State</dt>
                <dd>{viewTarget.state}</dd>
              </div>
              <div className="ManageLocation__detail">
                <dt>City</dt>
                <dd>{viewTarget.city}</dd>
              </div>
              <div className="ManageLocation__detail">
                <dt>Place</dt>
                <dd>{viewTarget.place}</dd>
              </div>
              <div className="ManageLocation__detail">
                <dt>Pincode</dt>
                <dd>{viewTarget.pincode}</dd>
              </div>
              <div className="ManageLocation__detail ManageLocation__detail--full">
                <dt>Full Address</dt>
                <dd>{viewTarget.address}</dd>
              </div>
              <div className="ManageLocation__detail">
                <dt>Popular Location</dt>
                <dd>{viewTarget.popular ? 'Yes' : 'No'}</dd>
              </div>
            </dl>

            <div className="ManageLocation__modalBtns">
              <button
                type="button"
                className="ManageLocation__modalCancel"
                onClick={() => setViewTarget(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="ManageLocation__modalSave"
                onClick={() => openEdit(viewTarget)}
              >
                <FiEdit2 />
                Edit Location
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- ADD / EDIT POPUP ---------- */}
      {formMode && (
        <div className="ManageLocation__overlay" onClick={closeForm}>
          <form
            className="ManageLocation__modal ManageLocation__modal--form"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="ManageLocation__modalHead">
              <h4 className="ManageLocation__modalTitle">
                <span className="ManageLocation__modalTitleIcon">
                  {formMode === 'edit' ? <FiEdit2 /> : <FiPlus />}
                </span>
                {formMode === 'edit' ? 'Edit Location' : 'Add New Location'}
              </h4>
              <button
                type="button"
                className="ManageLocation__modalClose"
                onClick={closeForm}
                aria-label="Close"
              >
                <FiX />
              </button>
            </div>

            <div className="ManageLocation__field">
              <label className="ManageLocation__label" htmlFor="ManageLocation-name">
                Location Name <span className="ManageLocation__star">*</span>
              </label>
              <input
                id="ManageLocation-name"
                name="name"
                type="text"
                className={`ManageLocation__input ${errors.name ? 'ManageLocation__input--error' : ''}`}
                placeholder="e.g. Bhubaneswar"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <span className="ManageLocation__error">{errors.name}</span>}
            </div>

            <div className="ManageLocation__row2">
              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-state">
                  Choose State <span className="ManageLocation__star">*</span>
                </label>
                <ManageLocationDropdown
                  id="ManageLocation-state"
                  name="state"
                  label="Choose State"
                  icon={FiFlag}
                  value={form.state}
                  onChange={handleSelect}
                  options={ManageLocationStateList}
                  error={errors.state}
                  placeholder="Select state"
                />
                {errors.state && (
                  <span className="ManageLocation__error">{errors.state}</span>
                )}
              </div>

              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-city">
                  Choose City <span className="ManageLocation__star">*</span>
                </label>
                <ManageLocationDropdown
                  id="ManageLocation-city"
                  name="city"
                  label="Choose City"
                  icon={FiMapPin}
                  value={form.city}
                  onChange={handleSelect}
                  options={ManageLocationStates[form.state] || []}
                  error={errors.city}
                  placeholder="Select city"
                />
                {errors.city && <span className="ManageLocation__error">{errors.city}</span>}
              </div>
            </div>

            <div className="ManageLocation__row2">
              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-place">
                  Place <span className="ManageLocation__star">*</span>
                </label>
                <div className="ManageLocation__iconInput">
                  <FiNavigation className="ManageLocation__inputIcon" />
                  <input
                    id="ManageLocation-place"
                    name="place"
                    type="text"
                    className={`ManageLocation__input ManageLocation__input--icon ${errors.place ? 'ManageLocation__input--error' : ''}`}
                    placeholder="e.g. Unit-1"
                    value={form.place}
                    onChange={handleChange}
                  />
                </div>
                {errors.place && <span className="ManageLocation__error">{errors.place}</span>}
              </div>

              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-pincode">
                  Pincode <span className="ManageLocation__star">*</span>
                </label>
                <div className="ManageLocation__iconInput">
                  <FiHash className="ManageLocation__inputIcon" />
                  <input
                    id="ManageLocation-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className={`ManageLocation__input ManageLocation__input--icon ${errors.pincode ? 'ManageLocation__input--error' : ''}`}
                    placeholder="e.g. 751001"
                    value={form.pincode}
                    onChange={handleChange}
                  />
                </div>
                {errors.pincode && (
                  <span className="ManageLocation__error">{errors.pincode}</span>
                )}
              </div>
            </div>

            <div className="ManageLocation__field">
              <label className="ManageLocation__label" htmlFor="ManageLocation-address">
                Address <span className="ManageLocation__star">*</span>
              </label>
              <textarea
                id="ManageLocation-address"
                name="address"
                rows="3"
                className={`ManageLocation__input ManageLocation__textarea ${errors.address ? 'ManageLocation__input--error' : ''}`}
                placeholder="Enter full address..."
                value={form.address}
                onChange={handleChange}
              />
              {errors.address && (
                <span className="ManageLocation__error">{errors.address}</span>
              )}
            </div>

            <div className="ManageLocation__row2 ManageLocation__row2--center">
              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-status">
                  Status
                </label>
                <ManageLocationDropdown
                  id="ManageLocation-status"
                  name="status"
                  label="Status"
                  icon={FiToggleRight}
                  value={form.status}
                  onChange={handleSelect}
                  options={['Active', 'Inactive']}
                  dotColors={ManageLocationStatusDots}
                />
              </div>

              <label className="ManageLocation__check">
                <input
                  type="checkbox"
                  name="popular"
                  checked={form.popular}
                  onChange={handleChange}
                  className="ManageLocation__checkInput"
                />
                <span className="ManageLocation__checkBox">
                  <FiCheck />
                </span>
                Popular Location
              </label>
            </div>

            <div className="ManageLocation__modalBtns">
              <button
                type="button"
                className="ManageLocation__modalCancel"
                onClick={closeForm}
              >
                Cancel
              </button>
              <button type="submit" className="ManageLocation__modalSave">
                {formMode === 'edit' ? 'Update Location' : 'Add Location'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ---------- DELETE POPUP ---------- */}
      {deleteTarget && (
        <div className="ManageLocation__overlay" onClick={() => setDeleteTarget(null)}>
          <div
            className="ManageLocation__modal ManageLocation__modal--center"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="ManageLocation__modalIcon">
              <FiAlertTriangle />
            </span>
            <h4 className="ManageLocation__modalTitle ManageLocation__modalTitle--center">
              Delete Location?
            </h4>
            <p className="ManageLocation__modalText">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This
              action cannot be undone.
            </p>
            <div className="ManageLocation__modalBtns">
              <button
                type="button"
                className="ManageLocation__modalCancel"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ManageLocation__modalDelete"
                onClick={confirmDelete}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- TOAST ---------- */}
      {toast && (
        <div className={`ManageLocation__toast ManageLocation__toast--${toast.type}`}>
          {toast.type === 'success' ? <FiCheck /> : <FiTrash2 />}
          {toast.message}
        </div>
      )}
    </section>
  )
}

export default ManageLocation