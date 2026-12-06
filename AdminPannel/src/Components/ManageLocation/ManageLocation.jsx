import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiMapPin,
  FiPlus,
  FiSearch,
  FiFilter,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiTrash2,
  FiX,
  FiCheck,
  FiAlertTriangle,
} from 'react-icons/fi'
import './ManageLocation.css'

/* ---------------- DATA ---------------- */
const ManageLocationCities = [
  'Bhubaneswar',
  'Cuttack',
  'Puri',
  'Berhampur',
  'Rourkela',
  'Sambalpur',
]

const ManageLocationInitial = [
  {
    id: 1,
    name: 'Bhubaneswar',
    address: 'Unit-1, Bhubaneswar, Odisha',
    city: 'Bhubaneswar',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Cuttack',
    address: 'Badambadi, Cuttack, Odisha',
    city: 'Cuttack',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Puri',
    address: 'Swargadwar, Puri, Odisha',
    city: 'Puri',
    status: 'Active',
  },
  {
    id: 4,
    name: 'Rourkela',
    address: 'Rourkela, Sundargarh, Odisha',
    city: 'Rourkela',
    status: 'Active',
  },
  {
    id: 5,
    name: 'Berhampur',
    address: 'NH-59, Berhampur, Odisha',
    city: 'Berhampur',
    status: 'Inactive',
  },
]

const ManageLocationEmptyForm = {
  name: '',
  address: '',
  city: 'Bhubaneswar',
  status: 'Active',
}

const ManageLocationPageSize = 5

/* Build the page number list with ellipsis */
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

/* ---------------- COMPONENT ---------------- */
const ManageLocation = ({ onAddNew }) => {
  const [locations, setLocations] = useState(ManageLocationInitial)
  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('All Cities')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(ManageLocationEmptyForm)
  const [errors, setErrors] = useState({})

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  const filterRef = useRef(null)
  const toastTimer = useRef(null)

  /* close filter dropdown on outside click */
  useEffect(() => {
    const handleOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* close popups with Escape */
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false)
        setDeleteTarget(null)
        setFilterOpen(false)
      }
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

  /* ---------- filtering + pagination ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return locations.filter((l) => {
      const matchCity = cityFilter === 'All Cities' || l.city === cityFilter
      const matchSearch =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      return matchCity && matchSearch
    })
  }, [locations, search, cityFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ManageLocationPageSize))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * ManageLocationPageSize
  const pageRows = filtered.slice(startIndex, startIndex + ManageLocationPageSize)

  const showingFrom = filtered.length === 0 ? 0 : startIndex + 1
  const showingTo = startIndex + pageRows.length

  /* ---------- modal (add / edit) ---------- */
  const openAdd = () => {
    if (typeof onAddNew === 'function') {
      onAddNew()
      return
    }
    setEditingId(null)
    setForm(ManageLocationEmptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (loc) => {
    setEditingId(loc.id)
    setForm({
      name: loc.name,
      address: loc.address,
      city: loc.city,
      status: loc.status,
    })
    setErrors({})
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingId(null)
    setErrors({})
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const next = {}
    const name = form.name.trim()
    const address = form.address.trim()

    if (!name) next.name = 'Location name is required'
    else if (name.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      locations.some(
        (l) => l.id !== editingId && l.name.toLowerCase() === name.toLowerCase()
      )
    )
      next.name = 'This location already exists'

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
      address: form.address.trim(),
      city: form.city,
      status: form.status,
    }

    if (editingId) {
      setLocations((prev) =>
        prev.map((l) => (l.id === editingId ? { ...l, ...payload } : l))
      )
      showToast('Location updated successfully')
    } else {
      setLocations((prev) => [...prev, { id: Date.now(), ...payload }])
      showToast('Location added successfully')
    }
    closeModal()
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

  const pages = ManageLocationPageList(safePage, totalPages)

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
              placeholder="Search location..."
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

          <div className="ManageLocation__filter" ref={filterRef}>
            <button
              type="button"
              className="ManageLocation__filterBtn"
              onClick={() => setFilterOpen((o) => !o)}
            >
              <FiFilter className="ManageLocation__filterIcon" />
              {cityFilter}
              <FiChevronDown
                className={`ManageLocation__filterArrow ${filterOpen ? 'ManageLocation__filterArrow--open' : ''}`}
              />
            </button>

            {filterOpen && (
              <ul className="ManageLocation__filterMenu">
                {['All Cities', ...ManageLocationCities].map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      className={`ManageLocation__filterItem ${c === cityFilter ? 'ManageLocation__filterItem--active' : ''}`}
                      onClick={() => {
                        setCityFilter(c)
                        setFilterOpen(false)
                        setPage(1)
                      }}
                    >
                      {c}
                      {c === cityFilter && <FiCheck />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* table */}
        <div className="ManageLocation__tableWrap">
          <table className="ManageLocation__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Location Name</th>
                <th>Address</th>
                <th>City / Area</th>
                <th>Status</th>
                <th className="ManageLocation__thAction">Action</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr className="ManageLocation__emptyRow">
                  <td colSpan="6">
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
                      </div>
                    </td>
                    <td data-label="Address">{loc.address}</td>
                    <td data-label="City / Area">{loc.city}</td>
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
                          className="ManageLocation__iconBtn ManageLocation__iconBtn--edit"
                          onClick={() => openEdit(loc)}
                          aria-label={`Edit ${loc.name}`}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          className="ManageLocation__iconBtn ManageLocation__iconBtn--delete"
                          onClick={() => setDeleteTarget(loc)}
                          aria-label={`Delete ${loc.name}`}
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

      {/* ---------- ADD / EDIT MODAL ---------- */}
      {modalOpen && (
        <div className="ManageLocation__overlay" onClick={closeModal}>
          <form
            className="ManageLocation__modal ManageLocation__modal--form"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="ManageLocation__modalHead">
              <h4 className="ManageLocation__modalTitle">
                <span className="ManageLocation__modalTitleIcon">
                  <FiMapPin />
                </span>
                {editingId ? 'Edit Location' : 'Add New Location'}
              </h4>
              <button
                type="button"
                className="ManageLocation__modalClose"
                onClick={closeModal}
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

            <div className="ManageLocation__row2">
              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-city">
                  City / Area
                </label>
                <select
                  id="ManageLocation-city"
                  name="city"
                  className="ManageLocation__input ManageLocation__select"
                  value={form.city}
                  onChange={handleChange}
                >
                  {ManageLocationCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ManageLocation__field">
                <label className="ManageLocation__label" htmlFor="ManageLocation-status">
                  Status
                </label>
                <select
                  id="ManageLocation-status"
                  name="status"
                  className="ManageLocation__input ManageLocation__select"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="ManageLocation__modalBtns">
              <button
                type="button"
                className="ManageLocation__modalCancel"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button type="submit" className="ManageLocation__modalSave">
                {editingId ? 'Update Location' : 'Add Location'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ---------- DELETE CONFIRM MODAL ---------- */}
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