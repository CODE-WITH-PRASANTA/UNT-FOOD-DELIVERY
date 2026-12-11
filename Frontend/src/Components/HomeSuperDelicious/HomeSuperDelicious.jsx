import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useRef,
} from 'react'
import './HomeSuperDelicious.css'

/* ---------- bottom banners ---------- */
import banner1 from '../../assets/image-1.png'
import banner2 from '../../assets/img-2.png'

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const AUTO_DELAY = 2000
const SLIDE_MS = 850
const CLONES = 5
const PAUSE_ON_HOVER = false

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const banners = [
  { id: 1, image: banner1, alt: 'Super delicious pizza menu, limited offer' },
  { id: 2, image: banner2, alt: 'Super delicious burger, this weekend only' },
]

const ChevronIcon = ({ dir = 'right' }) => (
  <svg
    className="HomeSuperDelicious-chevron"
    width="20"
    height="20"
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

const HomeSuperDelicious = () => {
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem('unt_selected_location') || 'Select Location'
  )

  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)

  const trackRef = useRef(null)
  const indexRef = useRef(0)
  indexRef.current = index
  const pausedRef = useRef(false)
  const pendingPrev = useRef(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    const syncLocation = (e) => {
      const next = e?.detail || localStorage.getItem('unt_selected_location') || 'Select Location'
      setSelectedLocation(next)
      setIndex(0)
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

    fetch(`${import.meta.env.VITE_API_URL}/foods`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return
        const list = Array.isArray(json.data) ? json.data : []
        const hasCity =
          selectedLocation &&
          selectedLocation !== 'Select Location' &&
          selectedLocation !== 'All Locations'
        const cityLower = hasCity ? selectedLocation.trim().toLowerCase() : ''

        const mapped = list
          .filter((f) => {
            if (f.status !== 'Active') return false
            if (!hasCity) return true
            const restCity = (f.restaurant?.city || '').trim().toLowerCase()
            return restCity.includes(cityLower)
          })
          .map((f) => {
            const finalPrice =
              f.discount > 0
                ? Math.round(f.price * (1 - f.discount / 100))
                : Number(f.price || 0)
            const catSlug = toSlug(f.category || 'food')
            const foodSlug = toSlug(f.name || f._id)
            return {
              id: f._id,
              name: f.name,
              price: finalPrice,
              discount: Number(f.discount || 0),
              restaurantName: f.restaurant?.restaurantName || '',
              url: `/${catSlug}/${foodSlug}`,
              image: resolveImageUrl((Array.isArray(f.images) && f.images[0]) || f.image),
            }
          })
        setFoods(mapped)
        setIndex(0)
      })
      .catch(() => {
        if (active) setFoods([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedLocation])

  const total = foods.length
  const canLoop = total > CLONES
  const items = canLoop ? [...foods, ...foods.slice(0, CLONES)] : foods

  /* ---------- moving ---------- */
  const next = useCallback(() => {
    if (!canLoop) return
    setAnimate(true)
    setIndex((i) => (i >= total ? i : i + 1))
  }, [canLoop, total])

  const prev = useCallback(() => {
    if (!canLoop) return
    if (indexRef.current === 0) {
      pendingPrev.current = true
      setAnimate(false)
      setIndex(total)
    } else {
      setAnimate(true)
      setIndex(indexRef.current - 1)
    }
  }, [canLoop, total])

  useEffect(() => {
    if (!canLoop) return undefined
    const id = setInterval(() => {
      if (pausedRef.current || document.hidden) return
      next()
    }, AUTO_DELAY)
    return () => clearInterval(id)
  }, [canLoop, next])

  useEffect(() => {
    if (!canLoop || index < total) return undefined
    const timer = setTimeout(() => {
      setAnimate(false)
      setIndex((i) => (i >= total ? i - total : i))
    }, SLIDE_MS + 80)
    return () => clearTimeout(timer)
  }, [canLoop, index, total])

  useLayoutEffect(() => {
    if (animate || !canLoop) return
    if (trackRef.current) trackRef.current.getBoundingClientRect()
    setAnimate(true)
    if (pendingPrev.current) {
      pendingPrev.current = false
      setIndex(total - 1)
    }
  }, [animate, canLoop, total])

  useEffect(() => {
    if (!canLoop) return undefined
    const onVisible = () => {
      if (document.hidden) return
      if (indexRef.current >= total) {
        setAnimate(false)
        setIndex(indexRef.current - total)
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [canLoop, total])

  /* ---------- touch / hover ---------- */
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
    pausedRef.current = true
  }

  const finishTouch = (e) => {
    if (touchStartX.current !== null && e.changedTouches) {
      const diff = e.changedTouches[0].clientX - touchStartX.current
      if (Math.abs(diff) > 40) (diff < 0 ? next : prev)()
    }
    touchStartX.current = null
    pausedRef.current = false
  }

  const handleMouseEnter = () => {
    if (PAUSE_ON_HOVER) pausedRef.current = true
  }

  const handleMouseLeave = () => {
    pausedRef.current = false
  }

  const safeIndex = canLoop ? Math.min(index, total + CLONES - 1) : 0

  return (
    <section className="HomeSuperDelicious" aria-label="Super delicious foods">
      <div className="HomeSuperDelicious-wrapper">
        {/* ---------- header ---------- */}
        <div className="HomeSuperDelicious-header">
          <h2 className="HomeSuperDelicious-title">Super Delicious</h2>

          {canLoop && (
            <div className="HomeSuperDelicious-controls">
              <button
                type="button"
                className="HomeSuperDelicious-nav"
                onClick={prev}
                aria-label="Previous foods"
              >
                <ChevronIcon dir="left" />
              </button>
              <button
                type="button"
                className="HomeSuperDelicious-nav"
                onClick={next}
                aria-label="Next foods"
              >
                <ChevronIcon />
              </button>
            </div>
          )}
        </div>

        {/* ---------- sliding cards ---------- */}
        {!loading && foods.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 16px', color: '#64748b', fontSize: '15px' }}>
            {selectedLocation && selectedLocation !== 'Select Location' && selectedLocation !== 'All Locations'
              ? `No foods available in "${selectedLocation}" yet.`
              : 'No active foods available.'}
          </div>
        ) : (
          <div
            className="HomeSuperDelicious-viewport"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={finishTouch}
            onTouchCancel={finishTouch}
          >
            <ul
              ref={trackRef}
              className={`HomeSuperDelicious-track ${animate ? '' : 'HomeSuperDelicious-track-static'}`}
              style={{
                '--HomeSuperDelicious-index': safeIndex,
                transitionDuration: `${SLIDE_MS}ms`,
              }}
            >
              {items.map((item, i) => {
                const isClone = canLoop && i >= total
                return (
                  <li
                    className="HomeSuperDelicious-slide"
                    key={isClone ? `clone-${item.id}` : item.id}
                    aria-hidden={isClone}
                  >
                    <a
                      className="HomeSuperDelicious-card"
                      href={item.url}
                      tabIndex={isClone ? -1 : 0}
                      draggable="false"
                    >
                      {item.discount > 0 && (
                        <span className="HomeSuperDelicious-offBadge">
                          {item.discount}% OFF
                        </span>
                      )}
                      <span className="HomeSuperDelicious-card-media">
                        {item.image ? (
                          <img
                            className="HomeSuperDelicious-card-img"
                            src={item.image}
                            alt={item.name}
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
                              fontSize: '30px',
                              fontWeight: 700,
                              color: '#ff6b2c',
                              background: '#fff7ed',
                              borderRadius: '14px',
                            }}
                          >
                            {(item.name || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </span>
                      <h3 className="HomeSuperDelicious-card-title">{item.name}</h3>
                      <span className="HomeSuperDelicious-card-badge">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* ---------- bottom banners (static) ---------- */}
        <div className="HomeSuperDelicious-banners">
          {banners.map((b) => (
            <figure className="HomeSuperDelicious-banner" key={b.id}>
              <img
                className="HomeSuperDelicious-banner-img"
                src={b.image}
                alt={b.alt}
                loading="lazy"
              />
              <span className="HomeSuperDelicious-banner-shine" aria-hidden="true" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeSuperDelicious
