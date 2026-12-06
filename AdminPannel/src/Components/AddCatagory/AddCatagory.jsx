import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiTag,
  FiHome,
  FiChevronRight,
  FiPlus,
  FiGrid,
  FiList,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiImage,
  FiX,
  FiCheck,
  FiAlertTriangle,
  FiRefreshCw,
} from 'react-icons/fi'
import './AddCatagory.css'

/* ---------------- DATA ---------------- */
/* Default categories use an emoji as the picture.
   When you upload an image, it replaces the emoji. */
const AddCatagoryInitial = [
  { id: 1, name: 'Burgers', image: null, emoji: '🍔' },
  { id: 2, name: 'Pizza', image: null, emoji: '🍕' },
  { id: 3, name: 'Fast Food', image: null, emoji: '🍟' },
  { id: 4, name: 'Beverages', image: null, emoji: '🧃' },
  { id: 5, name: 'Cakes', image: null, emoji: '🍰' },
  { id: 6, name: 'Ice Cream', image: null, emoji: '🍨' },
  { id: 7, name: 'Noodles', image: null, emoji: '🍜' },
  { id: 8, name: 'Salads', image: null, emoji: '🥗' },
]

const AddCatagoryEmptyForm = { name: '', image: null, emoji: null }

const AddCatagoryAllowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml']
const AddCatagoryMaxSize = 2 * 1024 * 1024 // 2 MB

/* Small helper: renders the uploaded image or the emoji */
const AddCatagoryPicture = ({ image, emoji, alt }) => {
  if (image) return <img src={image} alt={alt} className="AddCatagory__pictureImg" />
  return <span className="AddCatagory__pictureEmoji">{emoji || '🍽️'}</span>
}

/* ---------------- COMPONENT ---------------- */
const AddCatagory = () => {
  const [categories, setCategories] = useState(AddCatagoryInitial)
  const [form, setForm] = useState(AddCatagoryEmptyForm)
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')
  const [dragging, setDragging] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  const formRef = useRef(null)
  const fileRef = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  /* close delete popup with Escape */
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

    if (!AddCatagoryAllowedTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Only JPG, PNG or SVG files are allowed' }))
      return
    }
    if (file.size > AddCatagoryMaxSize) {
      setErrors((prev) => ({ ...prev, image: 'Image must be smaller than 2 MB' }))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: reader.result, emoji: null }))
      setErrors((prev) => ({ ...prev, image: '' }))
    }
    reader.onerror = () => {
      setErrors((prev) => ({ ...prev, image: 'Could not read this file, try again' }))
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e) => {
    processFile(e.target.files && e.target.files[0])
    e.target.value = '' // allow selecting the same file again
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFile(e.dataTransfer.files && e.dataTransfer.files[0])
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragging(false)
  }

  const removeImage = () => {
    setForm((prev) => ({ ...prev, image: null, emoji: null }))
  }

  /* ---------- form ---------- */
  const handleNameChange = (e) => {
    setForm((prev) => ({ ...prev, name: e.target.value }))
    setErrors((prev) => ({ ...prev, name: '' }))
  }

  const validate = () => {
    const next = {}
    const name = form.name.trim()

    if (!name) next.name = 'Category name is required'
    else if (name.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      categories.some(
        (c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase()
      )
    )
      next.name = 'This category already exists'

    if (!form.image && !form.emoji) next.image = 'Category image is required'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const resetForm = () => {
    setForm(AddCatagoryEmptyForm)
    setErrors({})
    setEditingId(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      image: form.image,
      emoji: form.emoji,
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, ...payload } : c))
      )
      showToast('Category updated successfully')
    } else {
      setCategories((prev) => [...prev, { id: Date.now(), ...payload }])
      showToast('Category added successfully')
    }
    resetForm()
  }

  /* ---------- card actions ---------- */
  const handleEdit = (cat) => {
    setEditingId(cat.id)
    setForm({ name: cat.name, image: cat.image, emoji: cat.emoji })
    setErrors({})
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    if (editingId === deleteTarget.id) resetForm()
    showToast('Category deleted', 'danger')
    setDeleteTarget(null)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, search])

  const hasPicture = Boolean(form.image || form.emoji)

  return (
    <section className="AddCatagory">
    
      <div className="AddCatagory__layout">
        {/* ---------- FORM CARD ---------- */}
        <article className="AddCatagory__card AddCatagory__formCard" ref={formRef}>
          <h3 className="AddCatagory__cardTitle">
            <span className="AddCatagory__cardIcon AddCatagory__cardIcon--round">
              {editingId ? <FiEdit2 /> : <FiPlus />}
            </span>
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h3>

          <form className="AddCatagory__form" onSubmit={handleSubmit} noValidate>
            <div className="AddCatagory__field">
              <label className="AddCatagory__label" htmlFor="AddCatagory-name">
                Category Name <span className="AddCatagory__star">*</span>
              </label>
              <input
                id="AddCatagory-name"
                type="text"
                className={`AddCatagory__input ${errors.name ? 'AddCatagory__input--error' : ''}`}
                placeholder="Enter category name..."
                value={form.name}
                onChange={handleNameChange}
                maxLength={30}
              />
              {errors.name && <span className="AddCatagory__error">{errors.name}</span>}
            </div>

            <div className="AddCatagory__field">
              <span className="AddCatagory__label">
                Category Image <span className="AddCatagory__star">*</span>
              </span>

              <input
                ref={fileRef}
                id="AddCatagory-file"
                type="file"
                accept=".jpg,.jpeg,.png,.svg,image/jpeg,image/png,image/svg+xml"
                className="AddCatagory__fileInput"
                onChange={handleFileChange}
              />

              {hasPicture ? (
                <div className="AddCatagory__preview">
                  <div className="AddCatagory__previewPic">
                    <AddCatagoryPicture
                      image={form.image}
                      emoji={form.emoji}
                      alt="Category preview"
                    />
                  </div>
                  <div className="AddCatagory__previewBtns">
                    <button
                      type="button"
                      className="AddCatagory__previewBtn"
                      onClick={() => fileRef.current && fileRef.current.click()}
                    >
                      <FiRefreshCw /> Change
                    </button>
                    <button
                      type="button"
                      className="AddCatagory__previewBtn AddCatagory__previewBtn--remove"
                      onClick={removeImage}
                    >
                      <FiX /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`AddCatagory__drop ${dragging ? 'AddCatagory__drop--active' : ''} ${errors.image ? 'AddCatagory__drop--error' : ''}`}
                  onClick={() => fileRef.current && fileRef.current.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      fileRef.current && fileRef.current.click()
                    }
                  }}
                >
                  <FiImage className="AddCatagory__dropIcon" />
                  <strong className="AddCatagory__dropTitle">Click to upload image</strong>
                  <span className="AddCatagory__dropSub">or drag and drop</span>
                  <small className="AddCatagory__dropHint">Supports: JPG, PNG, SVG</small>
                </div>
              )}

              {errors.image && <span className="AddCatagory__error">{errors.image}</span>}
            </div>

            <div className="AddCatagory__btnRow">
              <button type="submit" className="AddCatagory__submit">
                {editingId ? <FiCheck /> : <FiPlus />}
                {editingId ? 'Update Category' : 'Add Category'}
              </button>

              {editingId && (
                <button type="button" className="AddCatagory__cancel" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </article>

        {/* ---------- ALL CATEGORIES ---------- */}
        <article className="AddCatagory__card AddCatagory__listCard">
          <header className="AddCatagory__listHead">
            <h3 className="AddCatagory__cardTitle AddCatagory__cardTitle--flat">
              <span className="AddCatagory__cardIcon AddCatagory__cardIcon--soft">
                <FiGrid />
              </span>
              All Categories
              <em className="AddCatagory__count">{categories.length}</em>
            </h3>

            <div className="AddCatagory__tools">
              <div className="AddCatagory__search">
                <FiSearch className="AddCatagory__searchIcon" />
                <input
                  type="text"
                  className="AddCatagory__searchInput"
                  placeholder="Search category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="AddCatagory__searchClear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <div className="AddCatagory__viewSwitch" role="group" aria-label="Change view">
                <button
                  type="button"
                  className={`AddCatagory__viewBtn ${view === 'grid' ? 'AddCatagory__viewBtn--active' : ''}`}
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  title="Grid view"
                >
                  <FiGrid />
                </button>
                <button
                  type="button"
                  className={`AddCatagory__viewBtn ${view === 'list' ? 'AddCatagory__viewBtn--active' : ''}`}
                  onClick={() => setView('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  title="List view"
                >
                  <FiList />
                </button>
              </div>
            </div>
          </header>

          {filtered.length === 0 ? (
            <div className="AddCatagory__empty">
              <FiTag />
              <p>No categories found</p>
            </div>
          ) : (
            <ul
              className={`AddCatagory__items ${view === 'grid' ? 'AddCatagory__items--grid' : 'AddCatagory__items--list'}`}
            >
              {filtered.map((cat, index) => (
                <li
                  key={cat.id}
                  className={`AddCatagory__item ${editingId === cat.id ? 'AddCatagory__item--editing' : ''}`}
                  style={{ animationDelay: `${Math.min(index, 10) * 0.04}s` }}
                >
                  {view === 'list' && (
                    <span className="AddCatagory__itemIndex">{index + 1}</span>
                  )}

                  <div className="AddCatagory__itemPic">
                    <AddCatagoryPicture image={cat.image} emoji={cat.emoji} alt={cat.name} />
                  </div>

                  <h4 className="AddCatagory__itemName">{cat.name}</h4>

                  <div className="AddCatagory__itemActions">
                    <button
                      type="button"
                      className="AddCatagory__iconBtn AddCatagory__iconBtn--edit"
                      onClick={() => handleEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      type="button"
                      className="AddCatagory__iconBtn AddCatagory__iconBtn--delete"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      {/* ---------- DELETE CONFIRM MODAL ---------- */}
      {deleteTarget && (
        <div className="AddCatagory__overlay" onClick={() => setDeleteTarget(null)}>
          <div
            className="AddCatagory__modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="AddCatagory__modalIcon">
              <FiAlertTriangle />
            </span>
            <h4 className="AddCatagory__modalTitle">Delete Category?</h4>
            <p className="AddCatagory__modalText">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This
              action cannot be undone.
            </p>
            <div className="AddCatagory__modalBtns">
              <button
                type="button"
                className="AddCatagory__modalCancel"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="AddCatagory__modalDelete"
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
        <div className={`AddCatagory__toast AddCatagory__toast--${toast.type}`}>
          {toast.type === 'success' ? <FiCheck /> : <FiTrash2 />}
          {toast.message}
        </div>
      )}
    </section>
  )
}

export default AddCatagory