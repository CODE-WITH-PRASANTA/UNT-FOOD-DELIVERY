import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './HomePopularResturant.css'

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const useInView = (depsKey) => {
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
      { threshold: 0.08 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [depsKey])

  return [ref, inView]
}

/* ---------- icons ---------- */
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
)

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

const StarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const stripHtml = (html) => {
  if (!html) return ''
  return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

/* ---------- single restaurant card ---------- */
const RestaurantCard = ({ data, index }) => (
  <div
    className="HomePopularResturant-item"
    style={{ '--HomePopularResturant-delay': `${index * 0.08}s` }}
  >
    <Link className="HomePopularResturant-card" to={`/${data.slug}`} draggable="false">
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
          <div className="HomePopularResturant-card-fallback">
            <span>{(data.name || 'R').charAt(0).toUpperCase()}</span>
          </div>
        )}

        <span className="HomePopularResturant-card-shade" aria-hidden="true" />

        {data.category && (
          <span className="HomePopularResturant-card-catPill">{data.category}</span>
        )}

        <span className="HomePopularResturant-card-ratingPill">
          <StarIcon /> {data.rating > 0 ? data.rating.toFixed(1) : 'New'}
        </span>

        <span className="HomePopularResturant-card-cta">
          View Menu <ArrowIcon />
        </span>
      </div>

      <div className="HomePopularResturant-card-body">
        <div className="HomePopularResturant-card-headRow">
          <h3 className="HomePopularResturant-card-title" title={data.name}>
            {data.name}
          </h3>
          {data.dishCount > 0 && (
            <span className="HomePopularResturant-card-dishes">
              {data.dishCount} {data.dishCount === 1 ? 'Dish' : 'Dishes'}
            </span>
          )}
        </div>

        {data.description && (
          <p className="HomePopularResturant-card-desc">{data.description}</p>
        )}

        <p className="HomePopularResturant-card-time">
          <ClockIcon />
          <span>{data.time}</span>
        </p>

        <div className="HomePopularResturant-card-footer">
          <div className="HomePopularResturant-card-loc">
            <span className="HomePopularResturant-card-pin">
              <PinIcon />
            </span>
            <span className="HomePopularResturant-card-address" title={data.address}>
              {data.address}
            </span>
          </div>
          <span className="HomePopularResturant-card-go" aria-hidden="true">
            <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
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
        const dishCountByRest = new Map()
        const ratingSumByRest = new Map()
        const ratingCountByRest = new Map()
        for (const f of foodsList) {
          const rId = typeof f.restaurant === 'object' ? f.restaurant?._id : f.restaurant
          if (!rId) continue
          dishCountByRest.set(rId, (dishCountByRest.get(rId) || 0) + 1)
          const fRating = Number(f.rating || 0)
          if (fRating > 0) {
            ratingSumByRest.set(rId, (ratingSumByRest.get(rId) || 0) + fRating)
            ratingCountByRest.set(rId, (ratingCountByRest.get(rId) || 0) + 1)
          }
          if (!foodImgByRest.has(rId)) {
            const raw = (Array.isArray(f.images) && f.images[0]) || f.image || ''
            if (raw) foodImgByRest.set(rId, resolveImageUrl(raw))
          }
        }

        const approved = list.filter((r) => r.status === 'Approved')
        const mapped = approved.map((r) => {
          const rSum = ratingSumByRest.get(r._id) || 0
          const rCnt = ratingCountByRest.get(r._id) || 0
          const avgRating = rCnt > 0 ? Math.round((rSum / rCnt) * 10) / 10 : 0
          return {
            id: r._id,
            slug: toSlug(r.restaurantName || r.restaurantRef || r._id),
            name: r.restaurantName || 'Restaurant',
            category: r.category || '',
            description: stripHtml(r.description),
            city: r.city || '',
            time: '9:00 am - 11:00 pm',
            address: [r.address, r.city].filter(Boolean).join(', ') || r.city || 'India',
            rating: avgRating,
            dishCount: dishCountByRest.get(r._id) || 0,
            image: resolveImageUrl(r.restaurantImage) || foodImgByRest.get(r._id) || '',
          }
        })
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
    const target = selectedLocation.trim().toLowerCase()
    return restaurants.filter((r) => {
      const c = (r.city || '').trim().toLowerCase()
      const addr = (r.address || '').trim().toLowerCase()
      return c === target || c.includes(target) || target.includes(c) || addr.includes(target)
    })
  }, [restaurants, selectedLocation])

  const clearLocationFilter = () => {
    localStorage.setItem('unt_selected_location', 'All Locations')
    setSelectedLocation('All Locations')
    window.dispatchEvent(new CustomEvent('unt-location-changed', { detail: 'All Locations' }))
  }

  const [topRef, topInView] = useInView(filteredRestaurants.length)

  return (
    <section className="HomePopularResturant" aria-label="Popular restaurants">
      <div className="HomePopularResturant-container">
        <div className="HomePopularResturant-header">
          <span className="HomePopularResturant-eyebrow">
            {selectedLocation && selectedLocation !== 'Select Location' && selectedLocation !== 'All Locations'
              ? `Top Restaurants in ${selectedLocation}`
              : 'Top Restaurants'}
          </span>
          <h2 className="HomePopularResturant-title">Popular Restaurant</h2>
          <span className="HomePopularResturant-divider" aria-hidden="true" />
        </div>

        {!loading && filteredRestaurants.length === 0 ? (
          <div className="HomePopularResturant-empty">
            <p>
              {selectedLocation && selectedLocation !== 'Select Location'
                ? `No approved restaurants found in "${selectedLocation}".`
                : 'No restaurants available right now.'}
            </p>
            {selectedLocation && selectedLocation !== 'Select Location' && (
              <button
                type="button"
                className="HomePopularResturant-emptyBtn"
                onClick={clearLocationFilter}
              >
                Show All Locations
              </button>
            )}
          </div>
        ) : (
          <div
            ref={topRef}
            className={`HomePopularResturant-grid ${topInView ? 'HomePopularResturant-inview' : ''}`}
          >
            {filteredRestaurants.map((r, i) => (
              <RestaurantCard key={r.id} data={r} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default HomePopularResturant
