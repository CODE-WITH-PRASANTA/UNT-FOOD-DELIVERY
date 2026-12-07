import React, { useEffect, useRef, useState } from 'react'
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

/* ---------------- DATA ---------------- */
const AddLocationStates = {
  Odisha: [
    { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
    { name: 'Cuttack', lat: 20.4625, lng: 85.883 },
    { name: 'Puri', lat: 19.8135, lng: 85.8312 },
    { name: 'Berhampur', lat: 19.315, lng: 84.7941 },
    { name: 'Rourkela', lat: 22.2604, lng: 84.8536 },
    { name: 'Sambalpur', lat: 21.4669, lng: 83.9812 },
    { name: 'Balasore', lat: 21.4934, lng: 86.9135 },
  ],
  'West Bengal': [{ name: 'Kolkata', lat: 22.5726, lng: 88.3639 }],
  Jharkhand: [{ name: 'Ranchi', lat: 23.3441, lng: 85.3096 }],
  Chhattisgarh: [{ name: 'Raipur', lat: 21.2514, lng: 81.6296 }],
  'Andhra Pradesh': [{ name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185 }],
}

const AddLocationStateList = Object.keys(AddLocationStates)
const AddLocationAllCities = Object.values(AddLocationStates).flat()

const AddLocationInitial = [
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
]

const AddLocationEmptyForm = {
  name: '',
  state: 'Odisha',
  city: 'Bhubaneswar',
  place: '',
  pincode: '',
  address: '',
  popular: false,
}

/* Free OpenStreetMap embed url (no API key needed) */
const AddLocationMapUrl = (cityName) => {
  const city =
    AddLocationAllCities.find((c) => c.name === cityName) ||
    AddLocationAllCities[0]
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
  // kept only for duplicate-name checking (replace with your API data)
  const [locations, setLocations] = useState(AddLocationInitial)
  const [form, setForm] = useState(AddLocationEmptyForm)
  const [errors, setErrors] = useState({})
  const [mapCity, setMapCity] = useState('Bhubaneswar')
  const [toast, setToast] = useState(null)

  const toastTimer = useRef(null)

  useEffect(() => {
    return () => clearTimeout(toastTimer.current)
  }, [])

  const showToast = (message) => {
    clearTimeout(toastTimer.current)
    setToast({ message })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }

  const cityOptions = AddLocationStates[form.state] || []

  /* ---------- form handlers ---------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === 'state') {
      const firstCity = (AddLocationStates[value] || [])[0]
      setForm((prev) => ({
        ...prev,
        state: value,
        city: firstCity ? firstCity.name : '',
      }))
      setErrors((prev) => ({ ...prev, state: '', city: '' }))
      if (firstCity) setMapCity(firstCity.name)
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
    const trimmedAddress = form.address.trim()

    if (!trimmedName) next.name = 'Location name is required'
    else if (trimmedName.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      locations.some((l) => l.name.toLowerCase() === trimmedName.toLowerCase())
    )
      next.name = 'This location already exists'

    if (!form.state) next.state = 'Please choose a state'
    if (!form.city) next.city = 'Please choose a city'

    if (!trimmedPlace) next.place = 'Place is required'
    else if (trimmedPlace.length < 2) next.place = 'Enter at least 2 characters'

    if (!form.pincode) next.pincode = 'Pincode is required'
    else if (!/^[1-9][0-9]{5}$/.test(form.pincode))
      next.pincode = 'Enter a valid 6-digit pincode'

    if (!trimmedAddress) next.address = 'Address is required'
    else if (trimmedAddress.length < 5) next.address = 'Enter the full address'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const resetForm = () => {
    setForm(AddLocationEmptyForm)
    setErrors({})
    setMapCity(AddLocationEmptyForm.city)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      id: Date.now(),
      status: 'Active',
      name: form.name.trim(),
      state: form.state,
      city: form.city,
      place: form.place.trim(),
      pincode: form.pincode,
      address: form.address.trim(),
      popular: form.popular,
    }

    // TODO: send `payload` to your API here
    setLocations((prev) => [...prev, payload])
    showToast('Location added successfully')
    resetForm()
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
          <strong>Add Location</strong>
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
            Add New Location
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
                    {AddLocationStateList.map((s) => (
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
                    {cityOptions.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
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

            {/* Address */}
            <div className="AddLocation__field">
              <label className="AddLocation__label" htmlFor="AddLocation-address">
                Address <span className="AddLocation__star">*</span>
              </label>
              <textarea
                id="AddLocation-address"
                name="address"
                rows="3"
                className={`AddLocation__input AddLocation__textarea ${errors.address ? 'AddLocation__input--error' : ''}`}
                placeholder="Enter full address..."
                value={form.address}
                onChange={handleChange}
              />
              {errors.address && (
                <span className="AddLocation__error">{errors.address}</span>
              )}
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
                Add Location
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