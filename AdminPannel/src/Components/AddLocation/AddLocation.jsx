import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiMapPin,
  FiHome,
  FiHelpCircle,
  FiMap,
  FiList,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiChevronRight,
  FiCheck,
  FiX,
  FiStar,
  FiAlertTriangle,
} from 'react-icons/fi'
import { MdAddLocationAlt } from 'react-icons/md'
import './AddLocation.css'

/* ---------------- DATA ---------------- */
const AddLocationCities = [
  { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
  { name: 'Cuttack', lat: 20.4625, lng: 85.883 },
  { name: 'Puri', lat: 19.8135, lng: 85.8312 },
  { name: 'Berhampur', lat: 19.315, lng: 84.7941 },
  { name: 'Rourkela', lat: 22.2604, lng: 84.8536 },
  { name: 'Sambalpur', lat: 21.4669, lng: 83.9812 },
]

const AddLocationInitial = [
  {
    id: 1,
    name: 'Bhubaneswar',
    address: 'Unit-1, Bhubaneswar, Odisha',
    city: 'Bhubaneswar',
    popular: true,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Cuttack',
    address: 'Badambadi, Cuttack, Odisha',
    city: 'Cuttack',
    popular: false,
    status: 'Active',
  },
]

const AddLocationEmptyForm = {
  name: '',
  address: '',
  city: 'Bhubaneswar',
  popular: false,
}

/* Build a free OpenStreetMap embed url (no API key needed) */
const AddLocationMapUrl = (cityName) => {
  const city =
    AddLocationCities.find((c) => c.name === cityName) || AddLocationCities[0]
  const dLng = 0.09
  const dLat = 0.05
  const bbox = [
    city.lng - dLng,
    city.lat - dLat,
    city.lng + dLng,
    city.lat + dLat,
  ].join('%2C')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${city.lat}%2C${city.lng}`
}

/* ---------------- COMPONENT ---------------- */
const AddLocation = () => {
  const [locations, setLocations] = useState(AddLocationInitial)
  const [form, setForm] = useState(AddLocationEmptyForm)
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [mapCity, setMapCity] = useState('Bhubaneswar')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  const formRef = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    return () => clearTimeout(toastTimer.current)
  }, [])

  const showToast = (message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }

  /* ---------- form handlers ---------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    if (name === 'city') setMapCity(value)
  }

  const validate = () => {
    const next = {}
    const trimmedName = form.name.trim()
    const trimmedAddress = form.address.trim()

    if (!trimmedName) next.name = 'Location name is required'
    else if (trimmedName.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      locations.some(
        (l) =>
          l.id !== editingId &&
          l.name.toLowerCase() === trimmedName.toLowerCase()
      )
    )
      next.name = 'This location already exists'

    if (!trimmedAddress) next.address = 'Address is required'
    else if (trimmedAddress.length < 5) next.address = 'Enter the full address'

    if (!form.city) next.city = 'Please select an area / city'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const resetForm = () => {
    setForm(AddLocationEmptyForm)
    setErrors({})
    setEditingId(null)
    setMapCity(AddLocationEmptyForm.city)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city,
      popular: form.popular,
    }

    if (editingId) {
      setLocations((prev) =>
        prev.map((l) => (l.id === editingId ? { ...l, ...payload } : l))
      )
      showToast('Location updated successfully')
    } else {
      setLocations((prev) => [
        ...prev,
        { id: Date.now(), status: 'Active', ...payload },
      ])
      showToast('Location added successfully')
    }
    resetForm()
  }

  /* ---------- table handlers ---------- */
  const handleEdit = (loc) => {
    setEditingId(loc.id)
    setForm({
      name: loc.name,
      address: loc.address,
      city: loc.city,
      popular: loc.popular,
    })
    setErrors({})
    setMapCity(loc.city)
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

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
    if (editingId === deleteTarget.id) resetForm()
    showToast('Location deleted', 'danger')
    setDeleteTarget(null)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return locations
    return locations.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
    )
  }, [locations, search])

  return (
    <section className="AddLocation">
      {/* ---------- PAGE HEADER ---------- */}
      <header className="AddLocation__pageHeader">
        <div className="AddLocation__pageLeft">
          <span className="AddLocation__pageIcon">
            <FiMapPin />
          </span>
          <div>
            <h1 className="AddLocation__pageTitle">Location Management</h1>
            <p className="AddLocation__pageSub">Add and manage delivery locations</p>
          </div>
        </div>

        <nav className="AddLocation__breadcrumb" aria-label="Breadcrumb">
          <FiHome className="AddLocation__crumbHome" />
          <span>Location Management</span>
          <FiChevronRight className="AddLocation__crumbArrow" />
          <strong>Add Location</strong>
        </nav>
      </header>

      <div className="AddLocation__layout">
        {/* ---------- FORM CARD ---------- */}
        <article className="AddLocation__card AddLocation__formCard" ref={formRef}>
          <h3 className="AddLocation__cardTitle">
            <span className="AddLocation__cardIcon AddLocation__cardIcon--navy">
              <FiMapPin />
            </span>
            {editingId ? 'Edit Location' : 'Add New Location'}
          </h3>

          <form className="AddLocation__form" onSubmit={handleSubmit} noValidate>
            <div className="AddLocation__field">
              <label className="AddLocation__label" htmlFor="AddLocation-name">
                Location Name <span className="AddLocation__star">*</span>
              </label>
              <input
                id="AddLocation-name"
                name="name"
                type="text"
                className={`AddLocation__input ${errors.name ? 'AddLocation__input--error' : ''}`}
                placeholder="e.g. Bhubaneswar"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <span className="AddLocation__error">{errors.name}</span>}
            </div>

            <div className="AddLocation__field">
              <label className="AddLocation__label" htmlFor="AddLocation-address">
                Address <span className="AddLocation__star">*</span>
              </label>
              <textarea
                id="AddLocation-address"
                name="address"
                rows="4"
                className={`AddLocation__input AddLocation__textarea ${errors.address ? 'AddLocation__input--error' : ''}`}
                placeholder="Enter full address..."
                value={form.address}
                onChange={handleChange}
              />
              {errors.address && (
                <span className="AddLocation__error">{errors.address}</span>
              )}
            </div>

            <div className="AddLocation__field">
              <label className="AddLocation__label" htmlFor="AddLocation-city">
                Select Area / City <span className="AddLocation__star">*</span>
              </label>
              <div className="AddLocation__selectWrap">
                <FiMapPin className="AddLocation__selectIcon" />
                <select
                  id="AddLocation-city"
                  name="city"
                  className={`AddLocation__input AddLocation__select ${errors.city ? 'AddLocation__input--error' : ''}`}
                  value={form.city}
                  onChange={handleChange}
                >
                  {AddLocationCities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <FiChevronDown className="AddLocation__selectArrow" />
              </div>
              {errors.city && <span className="AddLocation__error">{errors.city}</span>}
            </div>

            <label className="AddLocation__check">
              <input
                type="checkbox"
                name="popular"
                checked={form.popular}
                onChange={handleChange}
                className="AddLocation__checkInput"
              />
              <span className="AddLocation__checkBox">
                <FiCheck />
              </span>
              Set as Popular Location
            </label>

            <div className="AddLocation__btnRow">
              <button type="submit" className="AddLocation__submit">
                <MdAddLocationAlt />
                {editingId ? 'Update Location' : 'Add Location'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="AddLocation__cancel"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </article>

        {/* ---------- RIGHT COLUMN ---------- */}
        <div className="AddLocation__right">
          {/* MAP */}
          <article className="AddLocation__card AddLocation__mapCard">
            <header className="AddLocation__cardHead">
              <h3 className="AddLocation__cardTitle">
                <span className="AddLocation__cardIcon AddLocation__cardIcon--navy">
                  <FiMap />
                </span>
                Location Map
              </h3>
              <button
                type="button"
                className="AddLocation__help"
                title="Pick a city in the form or click a table row to view it on the map"
                aria-label="Help"
              >
                <FiHelpCircle />
              </button>
            </header>

            <div className="AddLocation__map">
              <iframe
                key={mapCity}
                title={`Map of ${mapCity}`}
                src={AddLocationMapUrl(mapCity)}
                className="AddLocation__mapFrame"
                loading="lazy"
              />
              <span className="AddLocation__mapChip">
                <FiMapPin />
                {mapCity}
              </span>
            </div>
          </article>

          {/* MANAGE LOCATIONS */}
          <article className="AddLocation__card AddLocation__manageCard">
            <header className="AddLocation__cardHead AddLocation__cardHead--wrap">
              <h3 className="AddLocation__cardTitle">
                <span className="AddLocation__cardIcon AddLocation__cardIcon--plain">
                  <FiList />
                </span>
                Manage Locations
              </h3>

              <div className="AddLocation__search">
                <FiSearch className="AddLocation__searchIcon" />
                <input
                  type="text"
                  className="AddLocation__searchInput"
                  placeholder="Search location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="AddLocation__searchClear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>
            </header>

            <div className="AddLocation__tableWrap">
              <table className="AddLocation__table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Location Name</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th className="AddLocation__thAction">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr className="AddLocation__emptyRow">
                      <td colSpan="5">
                        <div className="AddLocation__empty">
                          <FiMapPin />
                          <p>No locations found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((loc, index) => (
                      <tr
                        key={loc.id}
                        className={`AddLocation__row ${editingId === loc.id ? 'AddLocation__row--editing' : ''}`}
                        onClick={() => setMapCity(loc.city)}
                      >
                        <td data-label="#">{index + 1}</td>
                        <td data-label="Location Name" className="AddLocation__nameCell">
                          {loc.name}
                          {loc.popular && (
                            <span className="AddLocation__popular" title="Popular location">
                              <FiStar />
                            </span>
                          )}
                        </td>
                        <td data-label="Address">{loc.address}</td>
                        <td data-label="Status">
                          <button
                            type="button"
                            className={`AddLocation__status AddLocation__status--${loc.status.toLowerCase()}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleToggleStatus(loc.id)
                            }}
                            title="Click to change status"
                          >
                            <i className="AddLocation__statusDot" />
                            {loc.status}
                          </button>
                        </td>
                        <td data-label="Action">
                          <div className="AddLocation__actions">
                            <button
                              type="button"
                              className="AddLocation__iconBtn AddLocation__iconBtn--edit"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEdit(loc)
                              }}
                              aria-label={`Edit ${loc.name}`}
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              type="button"
                              className="AddLocation__iconBtn AddLocation__iconBtn--delete"
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeleteTarget(loc)
                              }}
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
          </article>
        </div>
      </div>

      {/* ---------- DELETE CONFIRM MODAL ---------- */}
      {deleteTarget && (
        <div className="AddLocation__overlay" onClick={() => setDeleteTarget(null)}>
          <div
            className="AddLocation__modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="AddLocation__modalIcon">
              <FiAlertTriangle />
            </span>
            <h4 className="AddLocation__modalTitle">Delete Location?</h4>
            <p className="AddLocation__modalText">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This
              action cannot be undone.
            </p>
            <div className="AddLocation__modalBtns">
              <button
                type="button"
                className="AddLocation__modalCancel"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="AddLocation__modalDelete"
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
        <div className={`AddLocation__toast AddLocation__toast--${toast.type}`}>
          {toast.type === 'success' ? <FiCheck /> : <FiTrash2 />}
          {toast.message}
        </div>
      )}
    </section>
  )
}

export default AddLocation