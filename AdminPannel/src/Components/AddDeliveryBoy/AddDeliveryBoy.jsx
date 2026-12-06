import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiPlus,
  FiUsers,
  FiPhone,
  FiMail,
  FiMapPin,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiImage,
  FiX,
  FiCheck,
  FiRefreshCw,
  FiAlertTriangle,
} from 'react-icons/fi'
import './AddDeliveryBoy.css'

/* ---------------- DATA ---------------- */
const AddDeliveryBoyAreas = [
  'Bhubaneswar',
  'Cuttack',
  'Puri',
  'Rourkela',
  'Berhampur',
  'Sambalpur',
]

const AddDeliveryBoyInitial = [
  { id: 1, name: 'Rohit Kumar', phone: '9876543210', email: '', area: 'Bhubaneswar', status: 'Active', image: null },
  { id: 2, name: 'Sanjay Das', phone: '8765432109', email: '', area: 'Cuttack', status: 'Active', image: null },
  { id: 3, name: 'Amit Patel', phone: '7654321098', email: '', area: 'Puri', status: 'Active', image: null },
  { id: 4, name: 'Deepak Singh', phone: '6543210987', email: '', area: 'Rourkela', status: 'Inactive', image: null },
  { id: 5, name: 'Suraj Mishra', phone: '5432109876', email: '', area: 'Berhampur', status: 'Active', image: null },
]

const AddDeliveryBoyEmptyForm = {
  name: '',
  phone: '',
  email: '',
  area: '',
  image: null,
}

const AddDeliveryBoyPageSize = 5
const AddDeliveryBoyAllowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml']
const AddDeliveryBoyMaxSize = 2 * 1024 * 1024 // 2 MB

const AddDeliveryBoyAvatarColors = [
  ['#2f55c4', '#0f2a6b'],
  ['#ff9a3d', '#f26a0c'],
  ['#4f8dff', '#1f5fe0'],
  ['#8b5cf6', '#5b34c9'],
  ['#14b8a6', '#0b7f73'],
  ['#ef476f', '#c4254b'],
]

/* ---------------- HELPERS ---------------- */
const AddDeliveryBoyInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

const AddDeliveryBoyColor = (name) => {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  const [from, to] = AddDeliveryBoyAvatarColors[hash % AddDeliveryBoyAvatarColors.length]
  return `linear-gradient(145deg, ${from}, ${to})`
}

/* Page numbers with ellipsis: 1 … 4 5 6 … 12 */
const AddDeliveryBoyPageList = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('...')
    result.push(p)
  })
  return result
}

/* Avatar: uploaded photo or colored initials */
const AddDeliveryBoyAvatar = ({ name, image, size = 'md' }) => (
  <span
    className={`AddDeliveryBoy__avatar AddDeliveryBoy__avatar--${size}`}
    style={image ? undefined : { background: AddDeliveryBoyColor(name || 'A') }}
  >
    {image ? (
      <img src={image} alt={name} className="AddDeliveryBoy__avatarImg" />
    ) : (
      AddDeliveryBoyInitials(name || 'A')
    )}
  </span>
)

/* ---------------- COMPONENT ---------------- */
const AddDeliveryBoy = () => {
  const [boys, setBoys] = useState(AddDeliveryBoyInitial)
  const [form, setForm] = useState(AddDeliveryBoyEmptyForm)
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  const formRef = useRef(null)
  const fileRef = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setDeleteTarget(null)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  const showToast = (message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }

  /* ---------- image upload ---------- */
  const processFile = (file) => {
    if (!file) return

    if (!AddDeliveryBoyAllowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Only JPG, PNG or SVG files are allowed' }))
      return
    }
    if (file.size > AddDeliveryBoyMaxSize) {
      setErrors((prev) => ({ ...prev, image: 'Image must be smaller than 2 MB' }))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: reader.result }))
      setErrors((prev) => ({ ...prev, image: '' }))
    }
    reader.onerror = () => {
      setErrors((prev) => ({ ...prev, image: 'Could not read this file, try again' }))
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e) => {
    processFile(e.target.files && e.target.files[0])
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFile(e.dataTransfer.files && e.dataTransfer.files[0])
  }

  /* ---------- form ---------- */
  const handleChange = (e) => {
    const { name } = e.target
    let { value } = e.target
    if (name === 'phone') value = value.replace(/\D/g, '').slice(0, 10)
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const next = {}
    const name = form.name.trim()
    const email = form.email.trim()

    if (!name) next.name = 'Full name is required'
    else if (name.length < 3) next.name = 'Enter at least 3 characters'

    if (!form.phone) next.phone = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(form.phone))
      next.phone = 'Enter a valid 10-digit mobile number'
    else if (boys.some((b) => b.id !== editingId && b.phone === form.phone))
      next.phone = 'This phone number is already registered'

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      next.email = 'Enter a valid email address'

    if (!form.area) next.area = 'Please select an area or city'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const resetForm = () => {
    setForm(AddDeliveryBoyEmptyForm)
    setErrors({})
    setEditingId(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      phone: form.phone,
      email: form.email.trim(),
      area: form.area,
      image: form.image,
    }

    if (editingId) {
      setBoys((prev) => prev.map((b) => (b.id === editingId ? { ...b, ...payload } : b)))
      showToast('Delivery boy updated successfully')
    } else {
      setBoys((prev) => [...prev, { id: Date.now(), status: 'Active', ...payload }])
      showToast('Delivery boy added successfully')
      /* jump to the last page so the new row is visible */
      const nextTotal = Math.ceil((filteredCount + 1) / AddDeliveryBoyPageSize)
      setSearch('')
      setPage(Math.max(1, nextTotal))
    }
    resetForm()
  }

  /* ---------- row actions ---------- */
  const handleEdit = (boy) => {
    setEditingId(boy.id)
    setForm({
      name: boy.name,
      phone: boy.phone,
      email: boy.email,
      area: boy.area,
      image: boy.image,
    })
    setErrors({})
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleToggleStatus = (id) => {
    setBoys((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' } : b
      )
    )
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setBoys((prev) => prev.filter((b) => b.id !== deleteTarget.id))
    if (editingId === deleteTarget.id) resetForm()
    showToast('Delivery boy deleted', 'danger')
    setDeleteTarget(null)
  }

  /* ---------- search + pagination ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return boys
    return boys.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.area.toLowerCase().includes(q)
    )
  }, [boys, search])

  const filteredCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(filteredCount / AddDeliveryBoyPageSize))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * AddDeliveryBoyPageSize
  const pageRows = filtered.slice(startIndex, startIndex + AddDeliveryBoyPageSize)

  const showingFrom = filteredCount === 0 ? 0 : startIndex + 1
  const showingTo = startIndex + pageRows.length
  const pages = AddDeliveryBoyPageList(safePage, totalPages)

  return (
    <section className="AddDeliveryBoy">
      <div className="AddDeliveryBoy__layout">
        {/* ---------- FORM CARD ---------- */}
        <article className="AddDeliveryBoy__card AddDeliveryBoy__formCard" ref={formRef}>
          <h3 className="AddDeliveryBoy__cardTitle">
            <span className="AddDeliveryBoy__cardIcon AddDeliveryBoy__cardIcon--round">
              {editingId ? <FiEdit2 /> : <FiPlus />}
            </span>
            {editingId ? 'Edit Delivery Boy' : 'Add Delivery Boy'}
          </h3>

          <form className="AddDeliveryBoy__form" onSubmit={handleSubmit} noValidate>
            {/* name */}
            <div className="AddDeliveryBoy__field">
              <label className="AddDeliveryBoy__label" htmlFor="AddDeliveryBoy-name">
                Full Name <span className="AddDeliveryBoy__star">*</span>
              </label>
              <input
                id="AddDeliveryBoy-name"
                name="name"
                type="text"
                className={`AddDeliveryBoy__input ${errors.name ? 'AddDeliveryBoy__input--error' : ''}`}
                placeholder="Enter delivery boy name"
                value={form.name}
                onChange={handleChange}
                maxLength={40}
              />
              {errors.name && <span className="AddDeliveryBoy__error">{errors.name}</span>}
            </div>

            {/* phone */}
            <div className="AddDeliveryBoy__field">
              <label className="AddDeliveryBoy__label" htmlFor="AddDeliveryBoy-phone">
                Phone Number <span className="AddDeliveryBoy__star">*</span>
              </label>
              <div className="AddDeliveryBoy__inputWrap">
                <FiPhone className="AddDeliveryBoy__inputIcon" />
                <input
                  id="AddDeliveryBoy-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  className={`AddDeliveryBoy__input AddDeliveryBoy__input--icon ${errors.phone ? 'AddDeliveryBoy__input--error' : ''}`}
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
              {errors.phone && <span className="AddDeliveryBoy__error">{errors.phone}</span>}
            </div>

            {/* email */}
            <div className="AddDeliveryBoy__field">
              <label className="AddDeliveryBoy__label" htmlFor="AddDeliveryBoy-email">
                Email Address
              </label>
              <div className="AddDeliveryBoy__inputWrap">
                <FiMail className="AddDeliveryBoy__inputIcon" />
                <input
                  id="AddDeliveryBoy-email"
                  name="email"
                  type="email"
                  className={`AddDeliveryBoy__input AddDeliveryBoy__input--icon ${errors.email ? 'AddDeliveryBoy__input--error' : ''}`}
                  placeholder="Enter email address (optional)"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
              {errors.email && <span className="AddDeliveryBoy__error">{errors.email}</span>}
            </div>

            {/* area */}
            <div className="AddDeliveryBoy__field">
              <label className="AddDeliveryBoy__label" htmlFor="AddDeliveryBoy-area">
                Area / City <span className="AddDeliveryBoy__star">*</span>
              </label>
              <div className="AddDeliveryBoy__inputWrap">
                <FiMapPin className="AddDeliveryBoy__inputIcon AddDeliveryBoy__inputIcon--blue" />
                <select
                  id="AddDeliveryBoy-area"
                  name="area"
                  className={`AddDeliveryBoy__input AddDeliveryBoy__input--icon AddDeliveryBoy__select ${form.area ? '' : 'AddDeliveryBoy__select--placeholder'} ${errors.area ? 'AddDeliveryBoy__input--error' : ''}`}
                  value={form.area}
                  onChange={handleChange}
                >
                  <option value="">Select area or city</option>
                  {AddDeliveryBoyAreas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <FiChevronDown className="AddDeliveryBoy__selectArrow" />
              </div>
              {errors.area && <span className="AddDeliveryBoy__error">{errors.area}</span>}
            </div>

            {/* image */}
            <div className="AddDeliveryBoy__field">
              <span className="AddDeliveryBoy__label">Profile Image</span>

              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,.svg,image/jpeg,image/png,image/svg+xml"
                className="AddDeliveryBoy__fileInput"
                onChange={handleFileChange}
              />

              {form.image ? (
                <div className="AddDeliveryBoy__preview">
                  <AddDeliveryBoyAvatar name={form.name || 'A'} image={form.image} size="xl" />
                  <div className="AddDeliveryBoy__previewBtns">
                    <button
                      type="button"
                      className="AddDeliveryBoy__previewBtn"
                      onClick={() => fileRef.current && fileRef.current.click()}
                    >
                      <FiRefreshCw /> Change
                    </button>
                    <button
                      type="button"
                      className="AddDeliveryBoy__previewBtn AddDeliveryBoy__previewBtn--remove"
                      onClick={() => setForm((prev) => ({ ...prev, image: null }))}
                    >
                      <FiX /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`AddDeliveryBoy__drop ${dragging ? 'AddDeliveryBoy__drop--active' : ''} ${errors.image ? 'AddDeliveryBoy__drop--error' : ''}`}
                  onClick={() => fileRef.current && fileRef.current.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault()
                    setDragging(false)
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      fileRef.current && fileRef.current.click()
                    }
                  }}
                >
                  <FiImage className="AddDeliveryBoy__dropIcon" />
                  <strong className="AddDeliveryBoy__dropTitle">Click to upload image</strong>
                  <span className="AddDeliveryBoy__dropSub">or drag and drop</span>
                  <small className="AddDeliveryBoy__dropHint">Supports: JPG, PNG, SVG</small>
                </div>
              )}

              {errors.image && <span className="AddDeliveryBoy__error">{errors.image}</span>}
            </div>

            <div className="AddDeliveryBoy__btnRow">
              <button type="submit" className="AddDeliveryBoy__submit">
                {editingId ? <FiCheck /> : <FiPlus />}
                {editingId ? 'Update Delivery Boy' : 'Add Delivery Boy'}
              </button>

              {editingId && (
                <button type="button" className="AddDeliveryBoy__cancel" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </article>

        {/* ---------- MANAGE CARD ---------- */}
        <article className="AddDeliveryBoy__card AddDeliveryBoy__manageCard">
          <header className="AddDeliveryBoy__manageHead">
            <h3 className="AddDeliveryBoy__cardTitle AddDeliveryBoy__cardTitle--flat">
              <span className="AddDeliveryBoy__cardIcon AddDeliveryBoy__cardIcon--soft">
                <FiUsers />
              </span>
              Manage Delivery Boys
            </h3>

            <div className="AddDeliveryBoy__search">
              <FiSearch className="AddDeliveryBoy__searchIcon" />
              <input
                type="text"
                className="AddDeliveryBoy__searchInput"
                placeholder="Search delivery boy..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
              {search && (
                <button
                  type="button"
                  className="AddDeliveryBoy__searchClear"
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
          </header>

          <div className="AddDeliveryBoy__tableWrap">
            <table className="AddDeliveryBoy__table">
              <thead>
                <tr>
                  <th className="AddDeliveryBoy__thIndex">#</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th className="AddDeliveryBoy__thAction">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr className="AddDeliveryBoy__emptyRow">
                    <td colSpan="6">
                      <div className="AddDeliveryBoy__empty">
                        <FiUsers />
                        <p>No delivery boys found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageRows.map((boy, index) => (
                    <tr
                      key={boy.id}
                      className={`AddDeliveryBoy__row ${editingId === boy.id ? 'AddDeliveryBoy__row--editing' : ''}`}
                    >
                      <td data-label="#" className="AddDeliveryBoy__index">
                        {startIndex + index + 1}
                      </td>
                      <td data-label="Name">
                        <div className="AddDeliveryBoy__person">
                          <AddDeliveryBoyAvatar name={boy.name} image={boy.image} />
                          <span className="AddDeliveryBoy__personName">{boy.name}</span>
                        </div>
                      </td>
                      <td data-label="Phone">{boy.phone}</td>
                      <td data-label="Area">{boy.area}</td>
                      <td data-label="Status">
                        <button
                          type="button"
                          className={`AddDeliveryBoy__status AddDeliveryBoy__status--${boy.status.toLowerCase()}`}
                          onClick={() => handleToggleStatus(boy.id)}
                          title="Click to change status"
                        >
                          <i className="AddDeliveryBoy__statusDot" />
                          {boy.status}
                        </button>
                      </td>
                      <td data-label="Action">
                        <div className="AddDeliveryBoy__actions">
                          <button
                            type="button"
                            className="AddDeliveryBoy__iconBtn AddDeliveryBoy__iconBtn--edit"
                            onClick={() => handleEdit(boy)}
                            aria-label={`Edit ${boy.name}`}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            className="AddDeliveryBoy__iconBtn AddDeliveryBoy__iconBtn--delete"
                            onClick={() => setDeleteTarget(boy)}
                            aria-label={`Delete ${boy.name}`}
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

          <footer className="AddDeliveryBoy__footer">
            <p className="AddDeliveryBoy__showing">
              {filteredCount === 0
                ? 'Showing 0 entries'
                : `Showing ${showingFrom} to ${showingTo} of ${filteredCount} entries`}
            </p>

            <div className="AddDeliveryBoy__pagination">
              <button
                type="button"
                className="AddDeliveryBoy__pageBtn"
                onClick={() => setPage(safePage - 1)}
                disabled={safePage === 1}
                aria-label="Previous page"
              >
                <FiChevronLeft />
              </button>

              {pages.map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="AddDeliveryBoy__dots">
                    …
                  </span>
                ) : (
                  <button
                    type="button"
                    key={p}
                    className={`AddDeliveryBoy__pageBtn ${p === safePage ? 'AddDeliveryBoy__pageBtn--active' : ''}`}
                    onClick={() => setPage(p)}
                    aria-current={p === safePage ? 'page' : undefined}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                type="button"
                className="AddDeliveryBoy__pageBtn"
                onClick={() => setPage(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label="Next page"
              >
                <FiChevronRight />
              </button>
            </div>
          </footer>
        </article>
      </div>

      {/* ---------- DELETE CONFIRM MODAL ---------- */}
      {deleteTarget && (
        <div className="AddDeliveryBoy__overlay" onClick={() => setDeleteTarget(null)}>
          <div
            className="AddDeliveryBoy__modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="AddDeliveryBoy__modalIcon">
              <FiAlertTriangle />
            </span>
            <h4 className="AddDeliveryBoy__modalTitle">Delete Delivery Boy?</h4>
            <p className="AddDeliveryBoy__modalText">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This
              action cannot be undone.
            </p>
            <div className="AddDeliveryBoy__modalBtns">
              <button
                type="button"
                className="AddDeliveryBoy__modalCancel"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="AddDeliveryBoy__modalDelete"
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
        <div className={`AddDeliveryBoy__toast AddDeliveryBoy__toast--${toast.type}`}>
          {toast.type === 'success' ? <FiCheck /> : <FiTrash2 />}
          {toast.message}
        </div>
      )}
    </section>
  )
}

export default AddDeliveryBoy