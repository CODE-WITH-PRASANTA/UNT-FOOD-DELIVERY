import React, { useState, useEffect, useCallback, useRef } from 'react'
import './HeroOurBestOrder.css'

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

/* ---------- reveal-on-scroll hook ---------- */
const useInView = (depsKey = 0) => {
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
      { threshold: 0.05 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [depsKey])

  return [ref, inView]
}

const ArrowIcon = ({ dir = 'right' }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={dir === 'left' ? { transform: 'rotate(180deg)' } : undefined}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const HeroOurBestOrder = () => {
  const scrollerRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, startLeft: 0, moved: 0 })
  const [edges, setEdges] = useState({ start: true, end: false })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem('unt_selected_location') || 'Select Location'
  )

  const [sectionRef, setInViewRef] = useState(null)
  const inView = true

  useEffect(() => {
    const syncLocation = (e) => {
      const next = e?.detail || localStorage.getItem('unt_selected_location') || 'Select Location'
      setSelectedLocation(next)
    }
    window.addEventListener('unt-location-changed', syncLocation)
    window.addEventListener('storage', syncLocation)
    return () => {
      window.removeEventListener('unt-location-changed', syncLocation)
      window.removeEventListener('storage', syncLocation)
    }
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    const hasCity =
      selectedLocation &&
      selectedLocation !== 'Select Location' &&
      selectedLocation !== 'All Locations'

    const url = hasCity
      ? `${import.meta.env.VITE_API_URL}/food-categories?city=${encodeURIComponent(selectedLocation)}`
      : `${import.meta.env.VITE_API_URL}/food-categories`

    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return
        const list = Array.isArray(json.data) ? json.data : []
        const activeList = list
          .filter((c) => c.status === 'Active')
          .map((c) => {
            const slug =
              c.slug ||
              (c.name || '')
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
            return {
              id: c._id,
              name: c.name,
              slug,
              image: resolveImageUrl((Array.isArray(c.images) && c.images[0]) || c.image),
              to: `/restaurant-list?category=${encodeURIComponent(c.name)}`,
            }
          })
        setCategories(activeList)
      })
      .catch(() => {
        if (active) setCategories([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedLocation])

  /* ---------- are we at the left / right end? ---------- */
  const updateEdges = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges({
      start: el.scrollLeft <= 2,
      end: max <= 2 || el.scrollLeft >= max - 2,
    })
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return undefined

    updateEdges()
    el.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)

    let observer
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateEdges)
      observer.observe(el)
    }

    return () => {
      el.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
      if (observer) observer.disconnect()
    }
  }, [updateEdges, categories.length])

  /* ---------- arrow buttons ---------- */
  const scrollByDir = (dir) => {
    const el = scrollerRef.current
    if (!el) return
    const reduce =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({
      left: dir * el.clientWidth * 0.85,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  /* ---------- mouse drag to scroll ---------- */
  const handleMouseDown = (e) => {
    const el = scrollerRef.current
    if (!el || e.button !== 0) return

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startLeft: el.scrollLeft,
      moved: 0,
    }

    const onMove = (ev) => {
      const d = dragRef.current
      if (!d.active) return
      const dx = ev.clientX - d.startX
      d.moved = Math.max(d.moved, Math.abs(dx))
      if (d.moved > 6) el.classList.add('HeroOurBestOrder-scroller-dragging')
      el.scrollLeft = d.startLeft - dx
    }

    const onUp = () => {
      dragRef.current.active = false
      el.classList.remove('HeroOurBestOrder-scroller-dragging')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const handleClickCapture = (e) => {
    if (dragRef.current.moved > 6) {
      e.preventDefault()
      e.stopPropagation()
      dragRef.current.moved = 0
    }
  }

  return (
    <section
      ref={sectionRef}
      className={`HeroOurBestOrder ${inView ? 'HeroOurBestOrder-inview' : ''}`}
      aria-label="Our best food options"
    >
      <div className="HeroOurBestOrder-container">
        {/* ---------- header ---------- */}
        <div className="HeroOurBestOrder-header">
          <h2 className="HeroOurBestOrder-title">Order our best food options</h2>

          <div className="HeroOurBestOrder-controls">
            <button
              type="button"
              className="HeroOurBestOrder-nav"
              onClick={() => scrollByDir(-1)}
              disabled={edges.start}
              aria-label="Scroll left"
            >
              <ArrowIcon dir="left" />
            </button>
            <button
              type="button"
              className="HeroOurBestOrder-nav"
              onClick={() => scrollByDir(1)}
              disabled={edges.end}
              aria-label="Scroll right"
            >
              <ArrowIcon />
            </button>
          </div>
        </div>

        {/* ---------- scrollable 2-row list ---------- */}
        {!loading && categories.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748b', fontSize: '15px' }}>
            {selectedLocation && selectedLocation !== 'Select Location' && selectedLocation !== 'All Locations'
              ? `No food categories available in "${selectedLocation}" yet.`
              : 'No active food categories available.'}
          </div>
        ) : (
          <ul
            ref={scrollerRef}
            className={`HeroOurBestOrder-scroller ${edges.start ? '' : 'HeroOurBestOrder-fade-left'} ${edges.end ? '' : 'HeroOurBestOrder-fade-right'}`}
            onMouseDown={handleMouseDown}
            onClickCapture={handleClickCapture}
          >
            {categories.map((cat, i) => (
              <li
                className="HeroOurBestOrder-item"
                key={cat.id}
                style={{ '--HeroOurBestOrder-delay': `${Math.floor(i / 2) * 0.06}s` }}
              >
                <a
                  className="HeroOurBestOrder-card"
                  href={cat.to}
                  draggable="false"
                  aria-label={`Order ${cat.name}`}
                  title={cat.name}
                >
                  <span className="HeroOurBestOrder-card-media">
                    {cat.image ? (
                      <img
                        className="HeroOurBestOrder-card-img"
                        src={cat.image}
                        alt={cat.name}
                        decoding="async"
                        draggable="false"
                      />
                    ) : (
                      <span
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '28px',
                          fontWeight: 700,
                          color: '#ff6b2c',
                          background: '#fff7ed',
                          borderRadius: '50%',
                        }}
                      >
                        {(cat.name || '?').charAt(0).toUpperCase()}
                      </span>
                    )}
                  </span>
                  <span className="HeroOurBestOrder-card-name">{cat.name}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default HeroOurBestOrder
