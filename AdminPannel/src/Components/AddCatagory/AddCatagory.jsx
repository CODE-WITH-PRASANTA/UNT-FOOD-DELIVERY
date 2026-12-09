import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  FiTag,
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
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi'
import './AddCatagory.css'

/* ---------------- DATA ---------------- */
/* Default categories use an emoji as the picture.
   When you upload an image, it replaces the emoji. */
const AddCatagoryInitial = [
  { id: 1, name: 'North Indian', subtitle: 'Curries, tandoor, breads', image: null, emoji: '🍛' },
  { id: 2, name: 'South Indian', subtitle: 'Dosa, idli, meals', image: null, emoji: '🥞' },
  { id: 3, name: 'Chinese', subtitle: 'Noodles, manchurian, rice', image: null, emoji: '🥡' },
  { id: 4, name: 'Fast Food', subtitle: 'Burgers, fries, wraps', image: null, emoji: '🍔' },
  { id: 5, name: 'Pizza & Italian', subtitle: 'Pizzas, pasta, garlic bread', image: null, emoji: '🍕' },
  { id: 6, name: 'Beverages', subtitle: 'Juices, shakes, coffee, tea', image: null, emoji: '🧃' },
  { id: 7, name: 'Desserts & Cakes', subtitle: 'Cakes, pastries, ice cream', image: null, emoji: '🍰' },
  { id: 8, name: 'Biryani & Rice', subtitle: 'Hyderabadi, dum biryani, pulao', image: null, emoji: '🍲' },
  { id: 9, name: 'Healthy & Salads', subtitle: 'Fresh bowls, salads, smoothies', image: null, emoji: '🥗' },
  { id: 10, name: 'Sandwiches & Rolls', subtitle: 'Grilled sandwiches, kathi rolls', image: null, emoji: '🥪' },
]

const AddCatagoryEmptyForm = { name: '', subtitle: '', image: null, emoji: null }

const AddCatagoryAllowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml']
const AddCatagoryMaxSize = 2 * 1024 * 1024 // 2 MB
const PAGE_SIZE_GRID = 8
const PAGE_SIZE_LIST = 6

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
  const [currentPage, setCurrentPage] = useState(1)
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
    e.target.value = ''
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

  const handleSubtitleChange = (e) => {
    setForm((prev) => ({ ...prev, subtitle: e.target.value }))
    setErrors((prev) => ({ ...prev, subtitle: '' }))
  }

  const validate = () => {
    const next = {}
    const name = form.name.trim()
    const subtitle = form.subtitle.trim()

    if (!name) next.name = 'Category name is required'
    else if (name.length < 2) next.name = 'Enter at least 2 characters'
    else if (
      categories.some(
        (c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase()
      )
    )
      next.name = 'This category already exists'

    if (!subtitle) next.subtitle = 'Subtitle / sub-items are required'
    else if (subtitle.length < 3) next.subtitle = 'Enter at least 3 characters'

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
      subtitle: form.subtitle.trim(),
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
    setForm({
      name: cat.name,
      subtitle: cat.subtitle || '',
      image: cat.image,
      emoji: cat.emoji,
    })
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
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.subtitle && c.subtitle.toLowerCase().includes(q))
    )
  }, [categories, search])

  const pageSize = view === 'grid' ? PAGE_SIZE_GRID : PAGE_SIZE_LIST
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, safePage, pageSize])

  const handleSearchChange = (value) => {
    setSearch(value)
    setCurrentPage(1)
  }

  const handleViewChange = (nextView) => {
    setView(nextView)
    setCurrentPage(1)
  }

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    const pages = new Set([1, totalPages, safePage - 1, safePage, safePage + 1])
    return [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  }, [totalPages, safePage])

  const hasPicture = Boolean(form.image || form.emoji)
  const startIndex = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endIndex = Math.min(safePage * pageSize, filtered.length)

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
                placeholder="e.g. North Indian"
                value={form.name}
                onChange={handleNameChange}
                maxLength={35}
              />
              {errors.name && <span className="AddCatagory__error">{errors.name}</span>}
            </div>

            <div className="AddCatagory__field">
              <label className="AddCatagory__label" htmlFor="AddCatagory-subtitle">
                Category Subtitle <span className="AddCatagory__star">*</span>
              </label>
              <input
                id="AddCatagory-subtitle"
                type="text"
                className={`AddCatagory__input ${errors.subtitle ? 'AddCatagory__input--error' : ''}`}
                placeholder="e.g. Curries, tandoor, breads"
                value={form.subtitle}
                onChange={handleSubtitleChange}
                maxLength={60}
              />
              {errors.subtitle && <span className="AddCatagory__error">{errors.subtitle}</span>}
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
                      className="AddCatagory__btn AddCatagory__btn--secondary AddCatagory__btn--sm"
                      onClick={() => fileRef.current && fileRef.current.click()}
                    >
                      <FiRefreshCw /> Change
                    </button>
                    <button
                      type="button"
                      className="AddCatagory__btn AddCatagory__btn--dangerSoft AddCatagory__btn--sm"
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
              <button
                type="submit"
                className="AddCatagory__btn AddCatagory__btn--primary AddCatagory__submit"
              >
                {editingId ? <FiCheck /> : <FiPlus />}
                {editingId ? 'Update Category' : 'Add Category'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="AddCatagory__btn AddCatagory__btn--secondary AddCatagory__cancel"
                  onClick={resetForm}
                >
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
                  placeholder="Search category or items..."
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="AddCatagory__searchClear"
                    onClick={() => handleSearchChange('')}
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
                  onClick={() => handleViewChange('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  title="Grid view"
                >
                  <FiGrid />
                </button>
                <button
                  type="button"
                  className={`AddCatagory__viewBtn ${view === 'list' ? 'AddCatagory__viewBtn--active' : ''}`}
                  onClick={() => handleViewChange('list')}
                  aria-label="Table / List view"
                  aria-pressed={view === 'list'}
                  title="Table / List view"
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
              {search && (
                <button
                  type="button"
                  className="AddCatagory__btn AddCatagory__btn--secondary AddCatagory__btn--sm"
                  onClick={() => handleSearchChange('')}
                >
                  Reset Search
                </button>
              )}
            </div>
          ) : view === 'list' ? (
            <div className="AddCatagory__tableWrap">
              <table className="AddCatagory__table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Preview</th>
                    <th>Category &amp; Subtitle</th>
                    <th className="AddCatagory__thRight">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((cat, index) => {
                    const rowNumber = (safePage - 1) * pageSize + index + 1
                    return (
                      <tr
                        key={cat.id}
                        className={editingId === cat.id ? 'AddCatagory__tr--editing' : ''}
                      >
                        <td className="AddCatagory__tdNum">{rowNumber}</td>
                        <td>
                          <div className="AddCatagory__tablePic">
                            <AddCatagoryPicture
                              image={cat.image}
                              emoji={cat.emoji}
                              alt={cat.name}
                            />
                          </div>
                        </td>
                        <td className="AddCatagory__tdInfo">
                          <span className="AddCatagory__tdName">{cat.name}</span>
                          {cat.subtitle && (
                            <span className="AddCatagory__tdSub">{cat.subtitle}</span>
                          )}
                        </td>
                        <td className="AddCatagory__tdActions">
                          <button
                            type="button"
                            className="AddCatagory__iconBtn AddCatagory__iconBtn--edit"
                            onClick={() => handleEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                            title={`Edit ${cat.name}`}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            className="AddCatagory__iconBtn AddCatagory__iconBtn--delete"
                            onClick={() => setDeleteTarget(cat)}
                            aria-label={`Delete ${cat.name}`}
                            title={`Delete ${cat.name}`}
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <ul className="AddCatagory__items AddCatagory__items--grid">
              {paginatedItems.map((cat, index) => (
                <li
                  key={cat.id}
                  className={`AddCatagory__item ${editingId === cat.id ? 'AddCatagory__item--editing' : ''}`}
                  style={{ animationDelay: `${Math.min(index, 10) * 0.04}s` }}
                >
                  <div className="AddCatagory__itemPic">
                    <AddCatagoryPicture image={cat.image} emoji={cat.emoji} alt={cat.name} />
                  </div>

                  <div className="AddCatagory__itemText">
                    <h4 className="AddCatagory__itemName" title={cat.name}>
                      {cat.name}
                    </h4>
                    {cat.subtitle && (
                      <p className="AddCatagory__itemSub" title={cat.subtitle}>
                        {cat.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="AddCatagory__itemActions">
                    <button
                      type="button"
                      className="AddCatagory__iconBtn AddCatagory__iconBtn--edit"
                      onClick={() => handleEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      title={`Edit ${cat.name}`}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      type="button"
                      className="AddCatagory__iconBtn AddCatagory__iconBtn--delete"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                      title={`Delete ${cat.name}`}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* ---------- PAGINATION ---------- */}
          {filtered.length > 0 && (
            <footer className="AddCatagory__pagination">
              <span className="AddCatagory__pageInfo">
                Showing <strong>{startIndex}</strong>–<strong>{endIndex}</strong> of{' '}
                <strong>{filtered.length}</strong>
              </span>

              <div className="AddCatagory__pageControls" role="navigation" aria-label="Pagination">
                <button
                  type="button"
                  className="AddCatagory__pageBtn AddCatagory__pageBtn--nav"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                >
                  <FiChevronLeft />
                  <span>Prev</span>
                </button>

                <div className="AddCatagory__pageNums">
                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`AddCatagory__pageBtn ${safePage === page ? 'AddCatagory__pageBtn--active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                      aria-current={safePage === page ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="AddCatagory__pageBtn AddCatagory__pageBtn--nav"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  aria-label="Next page"
                >
                  <span>Next</span>
                  <FiChevronRight />
                </button>
              </div>
            </footer>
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
                className="AddCatagory__btn AddCatagory__btn--secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="AddCatagory__btn AddCatagory__btn--danger"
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