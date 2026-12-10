import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  FiMapPin,
  FiHome,
  FiHelpCircle,
  FiMap,
  FiChevronDown,
  FiChevronRight,
  FiCheck,
  FiNavigation,
  FiHash,
  FiFlag,
} from 'react-icons/fi'
import { MdAddLocationAlt } from 'react-icons/md'
import './AddLocation.css'

const AddLocationEmptyForm = {
  name: '',
  state: '',
  city: '',
  place: '',
  pincode: '',
  popular: false,
}

const PIN_ICON = L.divIcon({
  className: 'AddLocation__leafletPin',
  html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#f26a0c;border:3px solid #fff;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,0.35);"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
})

/* ---------------- COMPONENT ---------------- */
const AddLocation = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const editFromState = location.state?.location || null
  const editIdFromQuery = searchParams.get('id')
  const editingId = editFromState?._id || editIdFromQuery || null

  const [locations, setLocations] = useState([])
  const [stateList, setStateList] = useState([])
  const [cityOptions, setCityOptions] = useState([])
  const [form, setForm] = useState(AddLocationEmptyForm)
  const [errors, setErrors] = useState({})
  const [mapCity, setMapCity] = useState('India')
  const [mapCoords, setMapCoords] = useState({ lat: 20.5937, lng: 78.9629 })
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  const toastTimer = useRef(null)
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)
  const pendingCityRef = useRef('')
  const stateListRef = useRef([])
  stateListRef.current = stateList

  useEffect(() => {
    return () => clearTimeout(toastTimer.current)
  }, [])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/locations`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setLocations(res.data)
      })
      .catch(() => {})

    fetch(`${import.meta.env.VITE_API_URL}/locations/states`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setStateList(res.data)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!form.state) {
      setCityOptions([])
      return
    }
    let cancelled = false
    fetch(`${import.meta.env.VITE_API_URL}/locations/cities?state=${encodeURIComponent(form.state)}`)
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return
        const cities = res.success && Array.isArray(res.data) ? res.data : []
        setCityOptions(cities)
        if (pendingCityRef.current) {
          const target = pendingCityRef.current.toLowerCase()
          const matched = cities.find(
            (c) => c.toLowerCase() === target || c.toLowerCase().includes(target) || target.includes(c.toLowerCase())
          )
          if (matched) {
            setForm((prev) => ({ ...prev, city: matched }))
            setMapCity(matched)
          }
          pendingCityRef.current = ''
        }
      })
      .catch(() => {
        if (!cancelled) setCityOptions([])
      })
    return () => {
      cancelled = true
    }
  }, [form.state])

  useEffect(() => {
    if (!form.city || !form.state) return
    let cancelled = false
    fetch(
      `${import.meta.env.VITE_API_URL}/locations/geocode?city=${encodeURIComponent(form.city)}&state=${encodeURIComponent(form.state)}`
    )
      .then((r) => r.json())
      .then((res) => {
        if (!cancelled && res.success && res.data) {
          setMapCoords(res.data)
          if (mapInstanceRef.current && markerRef.current) {
            mapInstanceRef.current.setView([res.data.lat, res.data.lng], 12)
            markerRef.current.setLatLng([res.data.lat, res.data.lng])
          }
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [form.city, form.state])

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current).setView([mapCoords.lat, mapCoords.lng], 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    const marker = L.marker([mapCoords.lat, mapCoords.lng], {
      draggable: true,
      icon: PIN_ICON,
    }).addTo(map)

    const handleMapPick = async (lat, lng) => {
      setMapCoords({ lat, lng })
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/locations/reverse-geocode?lat=${lat}&lng=${lng}`
        ).then((r) => r.json())

        if (res.success && res.data) {
          const rev = res.data
          const matchedState = stateListRef.current.find(
            (s) => s.toLowerCase() === (rev.state || '').toLowerCase()
          )
          if (rev.city) pendingCityRef.current = rev.city
          setForm((prev) => ({
            ...prev,
            state: matchedState || prev.state,
            place: rev.place || prev.place,
            pincode: rev.pincode || prev.pincode,
            name: prev.name || rev.place || rev.city || '',
          }))
          setErrors((prev) => ({ ...prev, state: '', city: '', place: '', pincode: '' }))
          setMapCity(rev.place || rev.city || `${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          showToast('Location selected from map')
        }
      } catch {
        setMapCity(`${lat.toFixed(4)}, ${lng.toFixed(4)}`)
      }
    }

    marker.on('dragend', () => {
      const pos = marker.getLatLng()
      handleMapPick(pos.lat, pos.lng)
    })

    map.on('click', (e) => {
      marker.setLatLng(e.latlng)
      handleMapPick(e.latlng.lat, e.latlng.lng)
    })

    mapInstanceRef.current = map
    markerRef.current = marker

    return () => {
      map.remove()
      mapInstanceRef.current = null
      markerRef.current = null
    }
  }, [])

  useEffect(() => {
    const populate = (loc) => {
      if (!loc) return
      setForm({
        name: loc.name || '',
        state: loc.state || 'Odisha',
        city: loc.city || 'Bhubaneswar',
        place: loc.place || '',
        pincode: loc.pincode || '',
        popular: Boolean(loc.popular),
      })
      setMapCity(loc.city || 'Bhubaneswar')
    }

    if (editFromState) {
      populate(editFromState)
      return
    }
    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/locations/${editIdFromQuery}`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) populate(res.data)
        })
        .catch(() => {})
    }
  }, [editFromState, editIdFromQuery])

  const showToast = (message) => {
    clearTimeout(toastTimer.current)
    setToast({ message })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }

  /* ---------- form handlers ---------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === 'state') {
      setForm((prev) => ({
        ...prev,
        state: value,
        city: '',
      }))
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
    if (name === 'city') setMapCity(value)
  }

  const validate = () => {
    const next = {}
    const trimmedName = form.name.trim()
    const trimmedPlace = form.place.trim()

    if (!trimmedName) next.name = 'Location name is required'
    else if (trimmedName.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      locations.some(
        (l) =>
          l._id !== editingId &&
          (l.name || '').toLowerCase() === trimmedName.toLowerCase()
      )
    )
      next.name = 'This location already exists'

    if (!form.state) next.state = 'Please choose a state'
    if (!form.city) next.city = 'Please choose a city'

    if (!trimmedPlace) next.place = 'Place is required'
    else if (trimmedPlace.length < 2) next.place = 'Enter at least 2 characters'

    if (!form.pincode) next.pincode = 'Pincode is required'
    else if (!/^[1-9][0-9]{5}$/.test(form.pincode))
      next.pincode = 'Enter a valid 6-digit pincode'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const resetForm = () => {
    setForm(AddLocationEmptyForm)
    setErrors({})
    setMapCity('India')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting || !validate()) return

    const payload = {
      name: form.name.trim(),
      state: form.state,
      city: form.city,
      place: form.place.trim(),
      pincode: form.pincode,
      popular: form.popular,
    }

    try {
      setSubmitting(true)
      const url = editingId
        ? `${import.meta.env.VITE_API_URL}/locations/${editingId}`
        : `${import.meta.env.VITE_API_URL}/locations`
      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const res = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(res.message || 'Could not save location')

      if (editingId) {
        showToast('Location updated successfully')
        setTimeout(() => navigate('/locations'), 800)
      } else {
        setLocations((prev) => [res.data, ...prev])
        showToast('Location added successfully')
        resetForm()
      }
    } catch (err) {
      const msg = err.message || 'Could not save location'
      setErrors((prev) => ({ ...prev, name: msg }))
      showToast(msg)
    } finally {
      setSubmitting(false)
    }
  }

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
          <strong>{editingId ? 'Edit Location' : 'Add Location'}</strong>
        </nav>
      </header>

      {/* ---------- FORM + MAP ---------- */}
      <div className="AddLocation__top">
        {/* FORM CARD */}
        <article className="AddLocation__card AddLocation__formCard">
          <h3 className="AddLocation__cardTitle">
            <span className="AddLocation__cardIcon AddLocation__cardIcon--navy">
              <FiMapPin />
            </span>
            {editingId ? 'Edit Location' : 'Add New Location'}
          </h3>

          <form className="AddLocation__form" onSubmit={handleSubmit} noValidate>
            {/* Location name */}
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

            {/* State + City */}
            <div className="AddLocation__row2">
              <div className="AddLocation__field">
                <label className="AddLocation__label" htmlFor="AddLocation-state">
                  Choose State <span className="AddLocation__star">*</span>
                </label>
                <div className="AddLocation__selectWrap">
                  <FiFlag className="AddLocation__selectIcon" />
                  <select
                    id="AddLocation-state"
                    name="state"
                    className={`AddLocation__input AddLocation__select ${errors.state ? 'AddLocation__input--error' : ''}`}
                    value={form.state}
                    onChange={handleChange}
                  >
                    <option value="">Select State</option>
                    {stateList.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className="AddLocation__selectArrow" />
                </div>
                {errors.state && <span className="AddLocation__error">{errors.state}</span>}
              </div>

              <div className="AddLocation__field">
                <label className="AddLocation__label" htmlFor="AddLocation-city">
                  Choose City <span className="AddLocation__star">*</span>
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
                    <option value="">
                      {!form.state
                        ? 'Select State First'
                        : cityOptions.length
                          ? 'Select City'
                          : 'Loading cities...'}
                    </option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className="AddLocation__selectArrow" />
                </div>
                {errors.city && <span className="AddLocation__error">{errors.city}</span>}
              </div>
            </div>

            {/* Place + Pincode */}
            <div className="AddLocation__row2">
              <div className="AddLocation__field">
                <label className="AddLocation__label" htmlFor="AddLocation-place">
                  Place <span className="AddLocation__star">*</span>
                </label>
                <div className="AddLocation__selectWrap">
                  <FiNavigation className="AddLocation__selectIcon" />
                  <input
                    id="AddLocation-place"
                    name="place"
                    type="text"
                    className={`AddLocation__input AddLocation__withIcon ${errors.place ? 'AddLocation__input--error' : ''}`}
                    placeholder="e.g. Unit-1"
                    value={form.place}
                    onChange={handleChange}
                  />
                </div>
                {errors.place && <span className="AddLocation__error">{errors.place}</span>}
              </div>

              <div className="AddLocation__field">
                <label className="AddLocation__label" htmlFor="AddLocation-pincode">
                  Pincode <span className="AddLocation__star">*</span>
                </label>
                <div className="AddLocation__selectWrap">
                  <FiHash className="AddLocation__selectIcon" />
                  <input
                    id="AddLocation-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className={`AddLocation__input AddLocation__withIcon ${errors.pincode ? 'AddLocation__input--error' : ''}`}
                    placeholder="e.g. 751001"
                    value={form.pincode}
                    onChange={handleChange}
                  />
                </div>
                {errors.pincode && (
                  <span className="AddLocation__error">{errors.pincode}</span>
                )}
              </div>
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
              <button type="submit" className="AddLocation__submit" disabled={submitting}>
                <MdAddLocationAlt />
                {submitting
                  ? editingId
                    ? 'Updating...'
                    : 'Adding...'
                  : editingId
                    ? 'Update Location'
                    : 'Add Location'}
              </button>
            </div>
          </form>
        </article>

        {/* MAP CARD */}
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
              title="Pick a state and city in the form to view it on the map"
              aria-label="Help"
            >
              <FiHelpCircle />
            </button>
          </header>

          <div className="AddLocation__map">
            <div
              ref={mapContainerRef}
              className="AddLocation__mapFrame"
              style={{ width: '100%', height: '100%', minHeight: '360px', zIndex: 1 }}
            />
            <span className="AddLocation__mapChip" style={{ zIndex: 500 }}>
              <FiMapPin />
              {mapCity}
            </span>
          </div>
        </article>
      </div>

      {/* ---------- TOAST ---------- */}
      {toast && (
        <div className="AddLocation__toast">
          <FiCheck />
          {toast.message}
        </div>
      )}
    </section>
  )
}

export default AddLocation