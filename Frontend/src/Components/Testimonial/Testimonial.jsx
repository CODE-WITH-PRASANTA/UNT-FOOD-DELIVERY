import React, { useState, useEffect, useCallback, useRef } from 'react'
import './Testimonial.css'

/* ---------- customer photos ---------- */
import testimonial1 from '../../assets/testimonial-1.png'
import testimonial2 from '../../assets/testimonial-2.png'
import testimonial3 from '../../assets/testimonial-1.png'
import testimonial4 from '../../assets/testimonial-2.png'
import testimonial5 from '../../assets/testimonial-1.png'
import testimonial6 from '../../assets/testimonial-2.png'

const AUTO_DELAY = 2000 // one card every 2 seconds
const CLONES = 3 // = max cards visible at once (desktop)
const STORAGE_KEY = 'testimonial_user_reviews'
const MIN_REVIEW = 20 // minimum characters in the review
const MAX_REVIEW = 400 // maximum characters in the review
const MAX_DOTS = 10 // above this the dots turn into a "3 / 12" counter

const testimonials = [
  {
    id: 1,
    name: 'Rahul Sharma',
    role: 'Burger Lover',
    image: testimonial1,
    rating: 5,
    text: '"The burger was an explosion of flavor—juicy, cheesy, and perfectly grilled. Delivery was quick, packaging neat, and honestly, Ordered out of curiosity, but wow! Every bite was fresh and delicious. "',
  },
  {
    id: 2,
    name: 'Priya Das',
    role: 'Pizza Fan',
    image: testimonial2,
    rating: 5,
    text: '"Pizza crust was crisp yet airy, toppings generously loaded, and the blend of herbs felt like magic. Didn’t expect much, but I’m low-key obsessed after the first slice.Next level! Honestly felt "',
  },
  {
    id: 3,
    name: 'Amit Patra',
    role: 'Pasta Addict',
    image: testimonial3,
    rating: 5,
    text: '"Didn’t expect the pasta to arrive this hot and fresh—sauce was creamy, herbs vibrant, and the garlic bread? Toasted perfection. I cleaned the plate before I even blinked."',
  },
  {
    id: 4,
    name: 'Sneha Mohanty',
    role: 'Regular Customer',
    image: testimonial4,
    rating: 5,
    text: '"I order every weekend now. The food always arrives piping hot, the portions are generous and the taste is consistent every single time. Easily my favorite delivery app."',
  },
  {
    id: 5,
    name: 'Arjun Nayak',
    role: 'Foodie Blogger',
    image: testimonial5,
    rating: 5,
    text: '"As a food blogger I’ve tried them all, and this one stands out. Fresh ingredients, beautiful packaging and delivery well within the promised time. Highly recommended!"',
  },
  {
    id: 6,
    name: 'Ananya Rath',
    role: 'Weekend Diner',
    image: testimonial6,
    rating: 5,
    text: '"Ordered for a family get-together and everyone loved it. Hot, fresh and so easy to track from kitchen to doorstep. Customer support was lovely too."',
  },
]

/* ---------- rich text: keep only safe formatting tags ---------- */
const ALLOWED_TAGS = ['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'P', 'BR', 'DIV']

const sanitizeHtml = (html) => {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = doc.body.firstChild

  const clean = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) return // text
      if (child.nodeType !== 1) {
        child.remove()
        return
      }
      clean(child)
      if (!ALLOWED_TAGS.includes(child.tagName)) {
        while (child.firstChild) node.insertBefore(child.firstChild, child)
        child.remove()
      } else {
        Array.from(child.attributes).forEach((a) => child.removeAttribute(a.name))
      }
    })
  }

  clean(root)
  return root.innerHTML
}

/* ---------- storage helpers ---------- */
const loadUserReviews = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(raw)) return []
    return raw.map((r) => ({ ...r, html: sanitizeHtml(r.html), isUser: true }))
  } catch {
    return []
  }
}

/* ---------- image: crop to a square and shrink so it fits in storage ---------- */
const processImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const size = 200
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        const min = Math.min(img.width, img.height)
        const sx = (img.width - min) / 2
        const sy = (img.height - min) / 2
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })

/* ---------- reveal-on-scroll hook ---------- */
const useInView = () => {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, inView]
}

/* ---------- icons ---------- */
const QuoteIcon = () => (
  <svg
    className="Testimonial-quote-svg"
    viewBox="0 0 60 48"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M0 48V30C0 14 9 4 24 0V9C17 12 14 17 14 23H24V48Z M36 48V30C36 14 45 4 60 0V9C53 12 50 17 50 23H60V48Z"
    />
  </svg>
)

const StarIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z" />
  </svg>
)

const ChevronIcon = ({ dir = 'right' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={dir === 'left' ? { transform: 'rotate(180deg)' } : undefined}
  >
    <path d="M9 5l7 7-7 7" />
  </svg>
)

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
)

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </svg>
)

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
  </svg>
)

/* toolbar icons for the rich text editor */
const ToolIcon = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const TOOLS = [
  { cmd: 'bold', label: 'Bold', icon: <ToolIcon><path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" /></ToolIcon> },
  { cmd: 'italic', label: 'Italic', icon: <ToolIcon><path d="M19 4h-9M14 20H5M15 4 9 20" /></ToolIcon> },
  { cmd: 'underline', label: 'Underline', icon: <ToolIcon><path d="M6 4v7a6 6 0 0 0 12 0V4M4 21h16" /></ToolIcon> },
  { sep: true },
  { cmd: 'insertUnorderedList', label: 'Bullet list', icon: <ToolIcon><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></ToolIcon> },
  { cmd: 'insertOrderedList', label: 'Numbered list', icon: <ToolIcon><path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1V9M4 14.5c1-1 2.5-.8 2.5.3 0 1-2.5 2-2.5 3.2h2.7" /></ToolIcon> },
]

/* ---------- hand-drawn food doodles ---------- */
const OnionDoodle = () => (
  <svg viewBox="0 0 160 180" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="80" cy="92" rx="68" ry="78" />
    <ellipse cx="80" cy="92" rx="55" ry="64" />
    <ellipse cx="80" cy="92" rx="41" ry="48" />
    <ellipse cx="80" cy="92" rx="27" ry="32" />
    <ellipse cx="80" cy="92" rx="13" ry="16" />
    <path d="M132 36l9-8M146 78l11-3M142 124l10 5M118 160l7 9M44 160l-7 9M16 118l-11 5M14 70l-11-3M40 30l-6-9" />
  </svg>
)

const TomatoDoodle = () => (
  <svg viewBox="0 0 140 180" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M30 60C10 40 40 5 90 15c40 7 50 65 30 105-15 30-50 40-70 30C20 135 10 95 30 60Z" />
    <path d="M62 148c-7 17-2 30 8 32M72 148c3 18 10 26 18 28M82 146c10 12 20 16 28 14" />
    <path d="M118 56c5 15 3 30-4 42" />
  </svg>
)

const ChiliDoodle = () => (
  <svg viewBox="0 0 150 150" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 20C20 10 40 25 50 50c12 30 40 60 90 72l2 18c-52 2-92-22-112-58C20 62 10 45 5 20Z" />
    <path d="M30 40c8 24 22 46 40 62" />
  </svg>
)

const emptyForm = { name: '', location: '', rating: 5, image: '' }

const Testimonial = () => {
  /* ======================= reviews data ======================= */
  const [userReviews, setUserReviews] = useState(loadUserReviews)
  const reviews = [...userReviews, ...testimonials] // newest first
  const total = reviews.length

  /* ======================= slider state ======================= */
  // a copy of the first cards is added at the end => endless loop
  const items = [...reviews, ...reviews.slice(0, CLONES)]

  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const pendingPrev = useRef(false)
  const touchStartX = useRef(null)

  const [headRef, headInView] = useInView()
  const [formRef, formInView] = useInView()
  const [sliderRef, sliderInView] = useInView()

  const activeDot = index % total

  /* ======================= form state ======================= */
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null) // { type: 'success' | 'error' | 'warning', text }
  const [hoverRating, setHoverRating] = useState(0)
  const [imageBusy, setImageBusy] = useState(false)
  const [reviewLen, setReviewLen] = useState(0)
  const [activeTools, setActiveTools] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef(null)
  const editorRef = useRef(null)

  /* ------------------------ slider logic ------------------------ */
  const next = useCallback(() => {
    setAnimate(true)
    setIndex((i) => i + 1)
  }, [])

  const prev = useCallback(() => {
    if (index === 0) {
      // jump (invisibly) to the copied cards, then slide back one step
      pendingPrev.current = true
      setAnimate(false)
      setIndex(total)
    } else {
      setAnimate(true)
      setIndex((i) => i - 1)
    }
  }, [index, total])

  const goTo = (i) => {
    setAnimate(true)
    setIndex(i)
  }

  // when the copied cards are reached, silently reset to the real ones
  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return
    if (index >= total) {
      setAnimate(false)
      setIndex(index - total)
    }
  }

  // switch the transition back on after an invisible jump
  useEffect(() => {
    if (animate) return undefined
    let r1
    let r2
    r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        setAnimate(true)
        if (pendingPrev.current) {
          pendingPrev.current = false
          setIndex(total - 1)
        }
      })
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
    }
  }, [animate, total])

  // auto slide: one card every 2 seconds (pauses on hover / touch)
  useEffect(() => {
    if (paused || !animate) return undefined
    const timer = setTimeout(next, AUTO_DELAY)
    return () => clearTimeout(timer)
  }, [index, paused, animate, next])

  // swipe support for phones / tablets
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
    setPaused(true)
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null) {
      const diff = e.changedTouches[0].clientX - touchStartX.current
      if (Math.abs(diff) > 40) (diff < 0 ? next : prev)()
    }
    touchStartX.current = null
    setPaused(false)
  }

  // jump back to the first card without animation (used after add / delete)
  const resetSlider = () => {
    pendingPrev.current = false
    setAnimate(false)
    setIndex(0)
  }

  /* ------------------------ form logic ------------------------ */
  const handleField = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
    if (status) setStatus(null)
  }

  const handleImage = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((er) => ({ ...er, image: 'Please choose an image file (JPG, PNG or WebP).' }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: 'Image is too large. Maximum size is 5 MB.' }))
      return
    }
    try {
      setImageBusy(true)
      const dataUrl = await processImage(file)
      setForm((f) => ({ ...f, image: dataUrl }))
      setErrors((er) => ({ ...er, image: '' }))
    } catch {
      setErrors((er) => ({ ...er, image: 'Could not read this image. Try another one.' }))
    } finally {
      setImageBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removeImage = () => {
    setForm((f) => ({ ...f, image: '' }))
    if (fileRef.current) fileRef.current.value = ''
  }

  /* ---- rich text editor ---- */
  const refreshEditorState = () => {
    const el = editorRef.current
    if (!el) return
    setReviewLen((el.innerText || '').trim().length)
    try {
      setActiveTools({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
      })
    } catch {
      /* ignore */
    }
  }

  const handleEditorInput = () => {
    refreshEditorState()
    if (errors.review) setErrors((er) => ({ ...er, review: '' }))
    if (status) setStatus(null)
  }

  const runCommand = (cmd) => {
    if (!editorRef.current) return
    editorRef.current.focus()
    document.execCommand(cmd, false, null)
    refreshEditorState()
  }

  // paste as plain text so no outside styles sneak in
  const handlePaste = (e) => {
    e.preventDefault()
    const text = (e.clipboardData || window.clipboardData).getData('text/plain')
    document.execCommand('insertText', false, text)
  }

  const validate = () => {
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Please enter your full name.'
    if (form.location.trim().length < 2) er.location = 'Please enter your city or location.'
    if (reviewLen < MIN_REVIEW) er.review = `Please write at least ${MIN_REVIEW} characters.`
    else if (reviewLen > MAX_REVIEW) er.review = `Review is too long. Keep it under ${MAX_REVIEW} characters.`
    setErrors(er)
    return Object.keys(er).length === 0
  }

  const persist = (list) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
      return true
    } catch {
      return false
    }
  }

  const resetForm = () => {
    setForm(emptyForm)
    setErrors({})
    setReviewLen(0)
    setActiveTools({})
    setHoverRating(0)
    if (editorRef.current) editorRef.current.innerHTML = ''
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (submitting || imageBusy) return
    if (!validate()) {
      setStatus({ type: 'error', text: 'Please fix the highlighted fields and try again.' })
      return
    }

    setSubmitting(true)
    const html = sanitizeHtml(editorRef.current ? editorRef.current.innerHTML : '')
    const newReview = {
      id: `user-${Date.now()}`,
      name: form.name.trim(),
      location: form.location.trim(),
      image: form.image,
      rating: form.rating,
      html,
      isUser: true,
    }

    const nextList = [newReview, ...userReviews]
    const saved = persist(nextList)
    setUserReviews(nextList)
    resetSlider()
    resetForm()
    setStatus(
      saved
        ? { type: 'success', text: 'Thank you! Your review has been added below.' }
        : { type: 'warning', text: 'Your review is added, but could not be saved for your next visit (storage is full).' }
    )
    setSubmitting(false)

    // bring the new review into view
    setTimeout(() => {
      if (sliderRef.current) sliderRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 120)
  }

  const handleDelete = (id) => {
    if (!window.confirm('Remove this review?')) return
    const nextList = userReviews.filter((r) => r.id !== id)
    persist(nextList)
    setUserReviews(nextList)
    resetSlider()
  }

  const ratingShown = hoverRating || form.rating
  const reviewTooLong = reviewLen > MAX_REVIEW

  /* ======================= render ======================= */
  return (
    <section className="Testimonial" aria-label="Customer testimonials">
      {/* decorative doodles */}
      <span className="Testimonial-doodle Testimonial-doodle-onion" aria-hidden="true">
        <OnionDoodle />
      </span>
      <span className="Testimonial-doodle Testimonial-doodle-tomato" aria-hidden="true">
        <TomatoDoodle />
      </span>
      <span className="Testimonial-doodle Testimonial-doodle-chili" aria-hidden="true">
        <ChiliDoodle />
      </span>

      <div className="Testimonial-container">
        {/* ---------- heading ---------- */}
        <div
          ref={headRef}
          className={`Testimonial-heading ${headInView ? 'Testimonial-inview' : ''}`}
        >
          <span className="Testimonial-eyebrow">Our Testimonial</span>
          <h2 className="Testimonial-title">Customers are Saying Something Foodie</h2>
        </div>

        {/* ---------- add review (wide, short form) ---------- */}
        <div
          ref={formRef}
          className={`Testimonial-form-wrap ${formInView ? 'Testimonial-inview' : ''}`}
        >
          <form className="Testimonial-form" onSubmit={handleSubmit} noValidate>
            <div className="Testimonial-form-head">
              <h3 className="Testimonial-form-title">Share Your Experience</h3>
              <p className="Testimonial-form-sub">Your review will appear right below.</p>
            </div>

            <div className="Testimonial-form-body">
              {/* ===== row 1: photo | name | location | rating ===== */}
              <div className="Testimonial-row-top">
                {/* ----- photo ----- */}
                <div className="Testimonial-field Testimonial-field-photo">
                  <span className="Testimonial-label">
                    Photo <span className="Testimonial-hint">(optional, up to 5 MB)</span>
                  </span>
                  <div className="Testimonial-upload">
                    <span className={`Testimonial-upload-preview ${form.image ? 'Testimonial-upload-has' : ''}`}>
                      {form.image ? (
                        <img className="Testimonial-upload-img" src={form.image} alt="Your preview" />
                      ) : (
                        <span className="Testimonial-upload-letter">
                          {form.name.trim() ? form.name.trim().charAt(0).toUpperCase() : <CameraIcon />}
                        </span>
                      )}
                    </span>

                    <input
                      ref={fileRef}
                      id="Testimonial-file"
                      className="Testimonial-file"
                      type="file"
                      accept="image/*"
                      onChange={handleImage}
                    />
                    <label htmlFor="Testimonial-file" className="Testimonial-btn Testimonial-btn-outline">
                      <CameraIcon />
                      <span>{imageBusy ? 'Processing...' : form.image ? 'Change' : 'Add Photo'}</span>
                    </label>
                    {form.image && (
                      <button type="button" className="Testimonial-btn Testimonial-btn-text" onClick={removeImage}>
                        Remove
                      </button>
                    )}
                  </div>
                  {errors.image && <p className="Testimonial-error">{errors.image}</p>}
                </div>

                {/* ----- name ----- */}
                <div className="Testimonial-field">
                  <label className="Testimonial-label" htmlFor="Testimonial-name">
                    Full Name <b className="Testimonial-req">*</b>
                  </label>
                  <input
                    id="Testimonial-name"
                    className={`Testimonial-input ${errors.name ? 'Testimonial-input-error' : ''}`}
                    type="text"
                    name="name"
                    placeholder="Rohit Kumar"
                    maxLength={40}
                    autoComplete="name"
                    value={form.name}
                    onChange={handleField}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <p className="Testimonial-error">{errors.name}</p>}
                </div>

                {/* ----- location ----- */}
                <div className="Testimonial-field">
                  <label className="Testimonial-label" htmlFor="Testimonial-location">
                    Location <b className="Testimonial-req">*</b>
                  </label>
                  <input
                    id="Testimonial-location"
                    className={`Testimonial-input ${errors.location ? 'Testimonial-input-error' : ''}`}
                    type="text"
                    name="location"
                    placeholder="Bhubaneswar, Odisha"
                    maxLength={50}
                    autoComplete="address-level2"
                    value={form.location}
                    onChange={handleField}
                    aria-invalid={!!errors.location}
                  />
                  {errors.location && <p className="Testimonial-error">{errors.location}</p>}
                </div>

                {/* ----- rating ----- */}
                <div className="Testimonial-field Testimonial-field-rate">
                  <span className="Testimonial-label">Rating</span>
                  <div
                    className="Testimonial-rate"
                    role="radiogroup"
                    aria-label="Rating"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        role="radio"
                        aria-checked={form.rating === n}
                        aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        className={`Testimonial-rate-star ${n <= ratingShown ? 'Testimonial-rate-on' : ''}`}
                        onMouseEnter={() => setHoverRating(n)}
                        onClick={() => setForm((f) => ({ ...f, rating: n }))}
                      >
                        <StarIcon size={24} />
                      </button>
                    ))}
                    <span className="Testimonial-rate-text">
                      {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][ratingShown]}
                    </span>
                  </div>
                </div>
              </div>

              {/* ===== row 2: review editor (full width) ===== */}
              <div className="Testimonial-field">
                <span className="Testimonial-label" id="Testimonial-review-label">
                  Your Review <b className="Testimonial-req">*</b>
                </span>
                <div className={`Testimonial-editor-box ${errors.review ? 'Testimonial-input-error' : ''}`}>
                  <div className="Testimonial-toolbar" role="toolbar" aria-label="Text formatting">
                    {TOOLS.map((t, i) =>
                      t.sep ? (
                        <span className="Testimonial-tool-sep" key={`sep-${i}`} aria-hidden="true" />
                      ) : (
                        <button
                          type="button"
                          key={t.cmd}
                          className={`Testimonial-tool ${activeTools[t.cmd] ? 'Testimonial-tool-active' : ''}`}
                          title={t.label}
                          aria-label={t.label}
                          aria-pressed={!!activeTools[t.cmd]}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => runCommand(t.cmd)}
                        >
                          {t.icon}
                        </button>
                      )
                    )}
                    <span className={`Testimonial-counter ${reviewTooLong ? 'Testimonial-counter-over' : ''}`}>
                      {reviewLen} / {MAX_REVIEW}
                    </span>
                  </div>

                  <div
                    ref={editorRef}
                    className="Testimonial-editor"
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-multiline="true"
                    aria-labelledby="Testimonial-review-label"
                    data-placeholder="Write about the food, delivery and your experience..."
                    data-empty={reviewLen === 0 ? 'true' : 'false'}
                    onInput={handleEditorInput}
                    onKeyUp={refreshEditorState}
                    onMouseUp={refreshEditorState}
                    onPaste={handlePaste}
                  />
                </div>
                {errors.review && <p className="Testimonial-error">{errors.review}</p>}
              </div>

              {/* ===== row 3: status message + submit ===== */}
              <div className="Testimonial-row-bottom">
                {status ? (
                  <p
                    className={`Testimonial-status Testimonial-status-${status.type}`}
                    role={status.type === 'error' ? 'alert' : 'status'}
                  >
                    {status.text}
                  </p>
                ) : (
                  <span className="Testimonial-row-spacer" />
                )}

                <button
                  type="submit"
                  className="Testimonial-btn Testimonial-btn-primary Testimonial-btn-submit"
                  disabled={submitting || imageBusy}
                >
                  <SendIcon />
                  <span>Submit Review</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* ---------- list heading ---------- */}
        <div className="Testimonial-list-head">
          <span className="Testimonial-list-line" />
          <h3 className="Testimonial-list-title">
            What Our Customers Say
            <span className="Testimonial-list-count">{total} reviews</span>
          </h3>
          <span className="Testimonial-list-line" />
        </div>

        {/* ---------- sliding testimonial cards ---------- */}
        <div
          ref={sliderRef}
          className={`Testimonial-slider ${sliderInView ? 'Testimonial-inview' : ''}`}
        >
          <div
            className="Testimonial-viewport"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <ul
              className={`Testimonial-track ${animate ? '' : 'Testimonial-track-static'}`}
              style={{ '--Testimonial-index': index }}
              onTransitionEnd={handleTransitionEnd}
            >
              {items.map((item, i) => {
                const isClone = i >= total
                return (
                  <li
                    className="Testimonial-slide"
                    key={isClone ? `clone-${item.id}` : item.id}
                    aria-hidden={isClone}
                  >
                    <article className="Testimonial-card">
                      <div className="Testimonial-bubble">
                        <span className="Testimonial-quote Testimonial-quote-open" aria-hidden="true">
                          <QuoteIcon />
                        </span>

                        {item.html ? (
                          <div
                            className="Testimonial-text Testimonial-rich"
                            dangerouslySetInnerHTML={{ __html: item.html }}
                          />
                        ) : (
                          <p className="Testimonial-text">{item.text}</p>
                        )}

                        <span className="Testimonial-quote Testimonial-quote-close" aria-hidden="true">
                          <QuoteIcon />
                        </span>
                      </div>

                      <div className="Testimonial-author">
                        <span className="Testimonial-avatar">
                          {item.image ? (
                            <img
                              className="Testimonial-avatar-img"
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              draggable="false"
                            />
                          ) : (
                            <span className="Testimonial-avatar-letter">
                              {item.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </span>

                        <div className="Testimonial-author-info">
                          <h3 className="Testimonial-name">{item.name}</h3>
                          {item.location ? (
                            <span className="Testimonial-role Testimonial-location">
                              <PinIcon />
                              <span className="Testimonial-location-text">{item.location}</span>
                            </span>
                          ) : (
                            <span className="Testimonial-role">{item.role}</span>
                          )}
                          <div className="Testimonial-stars" aria-label={`Rated ${item.rating} out of 5`}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <span
                                key={n}
                                className={`Testimonial-star ${n <= item.rating ? 'Testimonial-star-filled' : ''}`}
                                style={{ '--Testimonial-star-delay': `${n * 0.06}s` }}
                              >
                                <StarIcon />
                              </span>
                            ))}
                          </div>
                        </div>

                        {item.isUser && !isClone && (
                          <button
                            type="button"
                            className="Testimonial-delete"
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Delete review by ${item.name}`}
                            title="Delete my review"
                          >
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* ---------- controls ---------- */}
          <div className="Testimonial-controls">
            <button
              type="button"
              className="Testimonial-nav"
              onClick={prev}
              aria-label="Previous testimonial"
            >
              <ChevronIcon dir="left" />
            </button>

            {total <= MAX_DOTS ? (
              <div className="Testimonial-dots" role="tablist">
                {reviews.map((t, i) => (
                  <button
                    type="button"
                    key={t.id}
                    role="tab"
                    aria-selected={i === activeDot}
                    aria-label={`Go to testimonial ${i + 1}`}
                    className={`Testimonial-dot ${i === activeDot ? 'Testimonial-dot-active' : ''}`}
                    onClick={() => goTo(i)}
                  >
                    {i === activeDot && (
                      <span
                        key={`${index}-${paused}`}
                        className="Testimonial-dot-fill"
                        style={{
                          animationDuration: `${AUTO_DELAY}ms`,
                          animationPlayState: paused ? 'paused' : 'running',
                        }}
                      />
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <span className="Testimonial-page" aria-live="polite">
                {activeDot + 1} / {total}
              </span>
            )}

            <button
              type="button"
              className="Testimonial-nav"
              onClick={next}
              aria-label="Next testimonial"
            >
              <ChevronIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Testimonial