import React, { useEffect, useMemo, useRef, useState } from 'react'
import './HomePopularResturant.css'

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const LOGO_BGS = ['#ffedd5', '#fee2e2', '#dcfce7', '#e0f2fe', '#fef3c7', '#f3e8ff']

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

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
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [depsKey])

  return [ref, inView]
}

/* ---------- icons ---------- */
const ClockIcon = () => (
  <svg className="HomePopularResturant-icon-clock" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path d="M12 6v6.2l4 2.3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PlaneIcon = () => (
  <svg className="HomePopularResturant-icon-plane" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M2.2 21.3 23 12 2.2 2.7 2.2 10l14.9 2-14.9 2z" />
  </svg>
)

const StarIcon = () => (
  <svg className="HomePopularResturant-star-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/* ---------- single restaurant card ---------- */
const RestaurantCard = ({ data, index }) => (
  <div
    className="HomePopularResturant-item"
    style={{ '--HomePopularResturant-delay': `${index * 0.1}s` }}
  >
    <a className="HomePopularResturant-card" href={`/${data.slug}`} draggable="false">
      <div className="HomePopularResturant-card-media">
        {data.image ? (
          <img
            className="HomePopularResturant-card-img"
            src={data.image}
            alt={data.name}
            loading="lazy"
            draggable="false"
          />
        ) : (
          <div
            className="HomePopularResturant-card-img"
            style={{
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, #fff7ed, #ffedd5)',
              color: '#ea580c',
              fontSize: '42px',
              fontWeight: 800,
            }}
          >
            {(data.name || 'R').charAt(0).toUpperCase()}
          </div>
        )}
        <span className="HomePopularResturant-card-edge" aria-hidden="true" />
        <span className="HomePopularResturant-card-cta">
          View Menu <ArrowIcon />
        </span>
      </div>

      <div className="HomePopularResturant-card-body">
        <p className="HomePopularResturant-card-time">
          <ClockIcon />
          <span>{data.time}</span>
        </p>

        <h3 className="HomePopularResturant-card-title" title={data.name}>
          {data.name}
        </h3>

        <div className="HomePopularResturant-card-stars" aria-label={`Rated ${data.rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`HomePopularResturant-star ${n <= data.rating ? 'HomePopularResturant-star-filled' : ''}`}
              style={{ '--HomePopularResturant-star-delay': `${n * 0.06}s` }}
            >
              <StarIcon />
            </span>
          ))}
        </div>
      </div>

      <div className="HomePopularResturant-card-footer">
        <PlaneIcon />
        <span className="HomePopularResturant-card-address" title={data.address}>
          {data.address}
        </span>
      </div>

      <span className="HomePopularResturant-card-logo" style={{ background: data.logoBg }}>
        <img
          className="HomePopularResturant-card-logo-img"
          src={data.logo}
          alt={`${data.name} logo`}
          loading="lazy"
          draggable="false"
        />
      </span>
    </a>
  </div>
)

const HomePopularResturant = () => {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem('unt_selected_location') || 'Select Location'
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((res) => res.json()),
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((res) => res.json()),
    ])
      .then(([restJson, foodJson]) => {
        if (!active) return
        const list = Array.isArray(restJson.data) ? restJson.data : []
        const foodsList = (Array.isArray(foodJson.data) ? foodJson.data : []).filter(
          (f) => f.status === 'Active'
        )
        const foodImgByRest = new Map()
        for (const f of foodsList) {
          const rId = typeof f.restaurant === 'object' ? f.restaurant?._id : f.restaurant
          if (rId && !foodImgByRest.has(rId)) {
            const raw = (Array.isArray(f.images) && f.images[0]) || f.image || ''
            if (raw) foodImgByRest.set(rId, resolveImageUrl(raw))
          }
        }

        const approved = list.filter((r) => r.status === 'Approved')
        const mapped = approved.map((r, idx) => ({
          id: r._id,
          slug: toSlug(r.restaurantName || r.restaurantRef || r._id),
          name: r.restaurantName || 'Restaurant',
          city: r.city || '',
          time: '9:00 am - 11:00 pm',
          address: [r.address, r.city].filter(Boolean).join(', ') || r.city || 'India',
          rating: 5,
          image: foodImgByRest.get(r._id) || '',
          logoBg: LOGO_BGS[idx % LOGO_BGS.length],
        }))
        setRestaurants(mapped)
      })
      .catch(() => {
        if (active) setRestaurants([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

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

  const filteredRestaurants = useMemo(() => {
    if (!selectedLocation || selectedLocation === 'Select Location' || selectedLocation === 'All Locations') {
      return restaurants
    }
    const q = selectedLocation.trim().toLowerCase()
    return restaurants.filter(
      (r) =>
        (r.city || '').toLowerCase().includes(q) ||
        (r.address || '').toLowerCase().includes(q)
    )
  }, [restaurants, selectedLocation])

  const firstRow = filteredRestaurants.slice(0, 4)
  const secondRow = filteredRestaurants.slice(4, 8)

  const [topRef, topInView] = useInView(filteredRestaurants.length)
  const [bannerRef, bannerInView] = useInView(filteredRestaurants.length)
  const [bottomRef, bottomInView] = useInView(filteredRestaurants.length)
  const [headRef, headInView] = useInView(filteredRestaurants.length)

  const clearLocationFilter = () => {
    localStorage.removeItem('unt_selected_location')
    setSelectedLocation('Select Location')
    window.dispatchEvent(new CustomEvent('unt-location-changed', { detail: 'Select Location' }))
  }

  return (
    <section className="HomePopularResturant" aria-label="Popular restaurants">
      <div className="HomePopularResturant-container">
        {/* ---------- heading ---------- */}
        <div
          ref={headRef}
          className={`HomePopularResturant-heading ${headInView ? 'HomePopularResturant-inview' : ''}`}
        >
          <span className="HomePopularResturant-eyebrow">
            {selectedLocation && selectedLocation !== 'Select Location'
              ? `Top Restaurants in ${selectedLocation}`
              : 'Top Restaurants'}
          </span>
          <h2 className="HomePopularResturant-title">Popular Restaurant</h2>
          <span className="HomePopularResturant-divider" aria-hidden="true" />
        </div>

        {!loading && filteredRestaurants.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
            <p style={{ margin: '0 0 14px', fontSize: '15px' }}>
              {selectedLocation && selectedLocation !== 'Select Location'
                ? `No approved restaurants found in "${selectedLocation}".`
                : 'No restaurants available right now.'}
            </p>
            {selectedLocation && selectedLocation !== 'Select Location' && (
              <button
                type="button"
                onClick={clearLocationFilter}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#ff6b2c',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Show All Locations
              </button>
            )}
          </div>
        ) : (
          <>
            {/* ---------- first 4 cards ---------- */}
            <div
              ref={topRef}
              className={`HomePopularResturant-grid ${topInView ? 'HomePopularResturant-inview' : ''}`}
            >
              {firstRow.map((r, i) => (
                <RestaurantCard key={r.id} data={r} index={i} />
              ))}
            </div>

            {/* ---------- last 4 cards ---------- */}
            {secondRow.length > 0 && (
              <div
                ref={bottomRef}
                className={`HomePopularResturant-grid ${bottomInView ? 'HomePopularResturant-inview' : ''}`}
              >
                {secondRow.map((r, i) => (
                  <RestaurantCard key={r.id} data={r} index={i} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default HomePopularResturant
