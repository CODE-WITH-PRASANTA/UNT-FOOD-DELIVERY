import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import './RestaurantList.css'

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const toSlug = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'cost_asc', label: 'Price: Low to High' },
  { value: 'cost_desc', label: 'Price: High to Low' },
]

const VEG_OPTIONS = [
  { value: 'all', label: 'Veg / Non-Veg' },
  { value: 'veg', label: 'Pure Veg' },
  { value: 'nonveg', label: 'Non-Veg' },
]

const COST_OPTIONS = [
  { value: 'any', label: 'Price Range' },
  { value: 'low', label: 'Under ₹200' },
  { value: 'mid', label: '₹200 – ₹400' },
  { value: 'high', label: 'Above ₹400' },
]

const FIRST_BATCH = 12
const defaultFilters = { sort: 'relevance', veg: 'all', cost: 'any' }

/* ---------- icons ---------- */
const ChevronIcon = () => (
  <svg className="RestaurantList-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

const CheckIcon = () => (
  <svg className="RestaurantList-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

const FilterMenu = ({ id, options, value, onChange, openMenu, setOpenMenu }) => {
  const isOpen = openMenu === id
  const selected = options.find((o) => o.value === value) || options[0]
  const isActive = value !== options[0].value

  const handleKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const buttons = Array.from(e.currentTarget.querySelectorAll('button'))
    const at = buttons.indexOf(document.activeElement)
    const nextAt = e.key === 'ArrowDown' ? (at + 1) % buttons.length : (at - 1 + buttons.length) % buttons.length
    buttons[nextAt] && buttons[nextAt].focus()
  }

  return (
    <div className="RestaurantList-menu">
      <button
        type="button"
        className={`RestaurantList-chip ${isActive ? 'RestaurantList-chip-active' : ''} ${isOpen ? 'RestaurantList-chip-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setOpenMenu(isOpen ? null : id)}
      >
        <span>{selected.label}</span>
        <ChevronIcon />
      </button>

      <div
        className="RestaurantList-dropdown"
        data-open={isOpen}
        aria-hidden={!isOpen}
        onKeyDown={handleKeyDown}
      >
        <span className="RestaurantList-grip" aria-hidden="true" />
        <p className="RestaurantList-dropdown-title">{options[0].label}</p>

        <ul className="RestaurantList-options" role="listbox">
          {options.map((o, i) => (
            <li key={String(o.value)} role="presentation">
              <button
                type="button"
                role="option"
                tabIndex={isOpen ? 0 : -1}
                aria-selected={o.value === value}
                className={`RestaurantList-option ${o.value === value ? 'RestaurantList-option-selected' : ''}`}
                style={{ '--RestaurantList-i': i }}
                onClick={() => {
                  onChange(o.value)
                  setOpenMenu(null)
                }}
              >
                <span>{o.label}</span>
                <CheckIcon />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const RestaurantCard = ({ item, index }) => {
  const [imgFailed, setImgFailed] = useState(false)
  const showImage = item.image && !imgFailed

  return (
    <li className="RestaurantList-item" style={{ '--RestaurantList-delay': `${(index % FIRST_BATCH) * 45}ms` }}>
      <Link to={item.link} className="RestaurantList-card" aria-label={`Open ${item.name}`}>
        <div className="RestaurantList-media">
          {showImage ? (
            <img
              className="RestaurantList-img"
              src={item.image}
              alt={item.name}
              loading="lazy"
              draggable="false"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="RestaurantList-fallback"
              style={{ '--RestaurantList-hue': (index * 37 + 18) % 360 }}
              aria-hidden="true"
            >
              <span className="RestaurantList-fallback-initial">
                {(item.name || 'R').charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          <span className="RestaurantList-shade" aria-hidden="true" />

          <span className="RestaurantList-dishBadge">
            {item.dishCount} {item.dishCount === 1 ? 'Dish' : 'Dishes'}
          </span>

          {item.city && (
            <span className="RestaurantList-cityBadge">
              <PinIcon /> {item.city}
            </span>
          )}

          <span className="RestaurantList-view">
            View menu <ArrowIcon />
          </span>
        </div>

        <div className="RestaurantList-info">
          <div className="RestaurantList-nameRow">
            <h3 className="RestaurantList-name">{item.name}</h3>
            <span className={`RestaurantList-vegDot ${item.veg ? 'is-veg' : 'is-mixed'}`} title={item.veg ? 'Pure Veg' : 'Veg & Non-Veg'} />
          </div>

          <div className="RestaurantList-meta">
            <span className="RestaurantList-priceTag">
              {item.minPrice > 0 ? `Starts at ₹${item.minPrice}` : 'Explore Menu'}
            </span>
            <span className="RestaurantList-dot">&bull;</span>
            <span className="RestaurantList-vegTag">{item.veg ? 'Pure Veg' : 'Veg & Non-Veg'}</span>
          </div>

          <p className="RestaurantList-cuisines">{item.cuisines}</p>
          <p className="RestaurantList-area">{item.area}</p>
        </div>
      </Link>
    </li>
  )
}

const RestaurantList = ({ stickyTop = 78 }) => {
  const [searchParams] = useSearchParams()
  const categoryQuery = (searchParams.get('category') || '').trim()

  const [fetchedRestaurants, setFetchedRestaurants] = useState([])
  const [categoryInfo, setCategoryInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState(
    () => localStorage.getItem('unt_selected_location') || 'Select Location'
  )

  const [filters, setFilters] = useState(defaultFilters)
  const [query, setQuery] = useState('')
  const [openMenu, setOpenMenu] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [stuck, setStuck] = useState(false)
  const barRef = useRef(null)
  const sentinelRef = useRef(null)

  const setFilter = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    const syncLocation = (e) => {
      const next = e?.detail || localStorage.getItem('unt_selected_location') || 'Select Location'
      setSelectedCity(next)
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
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/food-categories`).then((r) => r.json()),
    ])
      .then(([restJson, foodJson, catJson]) => {
        if (!active) return
        const restList = (Array.isArray(restJson.data) ? restJson.data : []).filter(
          (r) => r.status === 'Approved'
        )
        const foodList = (Array.isArray(foodJson.data) ? foodJson.data : []).filter(
          (f) => f.status === 'Active'
        )
        const catList = Array.isArray(catJson.data) ? catJson.data : []

        if (categoryQuery) {
          const matchedCat = catList.find(
            (c) =>
              (c.name || '').toLowerCase() === categoryQuery.toLowerCase() ||
              toSlug(c.name) === toSlug(categoryQuery)
          )
          setCategoryInfo(matchedCat || null)
        } else {
          setCategoryInfo(null)
        }

        const catSlugLower = toSlug(categoryQuery)
        const foodsByRest = new Map()
        for (const f of foodList) {
          if (categoryQuery && toSlug(f.category || '') !== catSlugLower) continue
          const rId = typeof f.restaurant === 'object' ? f.restaurant?._id : f.restaurant
          if (!rId) continue
          if (!foodsByRest.has(rId)) foodsByRest.set(rId, [])
          foodsByRest.get(rId).push(f)
        }

        const built = restList
          .filter((r) => !categoryQuery || (foodsByRest.get(r._id) || []).length > 0)
          .map((r) => {
            const restFoods = foodsByRest.get(r._id) || []
            const firstFood = restFoods[0] || null
            const cuisines =
              Array.from(new Set(restFoods.map((f) => f.category).filter(Boolean))).join(', ') ||
              r.category ||
              'Restaurant'
            const prices = restFoods.map((f) =>
              f.discount > 0 ? Math.round(f.price * (1 - f.discount / 100)) : Number(f.price || 0)
            )
            const minPrice = prices.length > 0 ? Math.min(...prices) : 0
            const isPureVeg =
              restFoods.length > 0 ? restFoods.every((f) => f.isVeg !== false) : true
            const rawImg =
              r.restaurantImage ||
              (firstFood
                ? (Array.isArray(firstFood.images) && firstFood.images[0]) || firstFood.image
                : '')
            const restSlug = toSlug(r.restaurantName || r._id)

            return {
              id: r._id,
              name: r.restaurantName || 'Restaurant',
              cuisines,
              area: [r.address, r.city].filter(Boolean).join(', ') || r.city || 'India',
              city: r.city || '',
              veg: isPureVeg,
              minPrice,
              dishCount: restFoods.length,
              image: resolveImageUrl(rawImg),
              link: `/${restSlug}`,
            }
          })

        setFetchedRestaurants(built)
      })
      .catch(() => {
        if (active) setFetchedRestaurants([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [categoryQuery])

  useEffect(() => {
    if (!openMenu) return undefined
    const onDown = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) setOpenMenu(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openMenu])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < stickyTop + 1),
      { rootMargin: `-${stickyTop}px 0px 0px 0px`, threshold: 0 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [stickyTop])

  const activeCount =
    (filters.sort !== 'relevance') +
    (filters.veg !== 'all') +
    (filters.cost !== 'any')

  const hasCityFilter =
    selectedCity &&
    selectedCity !== 'Select Location' &&
    selectedCity !== 'All Locations'

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const cityLower = hasCityFilter ? selectedCity.trim().toLowerCase() : ''

    const out = fetchedRestaurants.filter((r) => {
      if (hasCityFilter) {
        const matchCity =
          (r.city || '').toLowerCase().includes(cityLower) ||
          (r.area || '').toLowerCase().includes(cityLower)
        if (!matchCity) return false
      }
      if (q && !`${r.name} ${r.cuisines} ${r.area}`.toLowerCase().includes(q)) return false
      if (filters.veg === 'veg' && !r.veg) return false
      if (filters.veg === 'nonveg' && r.veg) return false
      if (filters.cost === 'low' && r.minPrice >= 200) return false
      if (filters.cost === 'mid' && (r.minPrice < 200 || r.minPrice > 400)) return false
      if (filters.cost === 'high' && r.minPrice <= 400) return false
      return true
    })

    if (filters.sort === 'cost_asc') out.sort((a, b) => a.minPrice - b.minPrice)
    else if (filters.sort === 'cost_desc') out.sort((a, b) => b.minPrice - a.minPrice)
    return out
  }, [fetchedRestaurants, selectedCity, hasCityFilter, filters, query])

  const title = categoryInfo?.name || categoryQuery || 'All Restaurants'
  const subtitle =
    categoryInfo?.description ||
    (categoryQuery
      ? `Discover top partner restaurants serving fresh ${title}${hasCityFilter ? ` in ${selectedCity}` : ''}.`
      : 'Browse approved partner restaurants and explore their full menus.')

  const catImage = resolveImageUrl(
    (Array.isArray(categoryInfo?.images) && categoryInfo.images[0]) || categoryInfo?.image
  )

  const visible = showAll ? list : list.slice(0, FIRST_BATCH)
  const clear = () => {
    setFilters(defaultFilters)
    setQuery('')
    setOpenMenu(null)
  }

  const showAllCities = () => {
    localStorage.setItem('unt_selected_location', 'All Locations')
    setSelectedCity('All Locations')
    window.dispatchEvent(new CustomEvent('unt-location-changed', { detail: 'All Locations' }))
  }

  return (
    <section className="RestaurantList" aria-label={`${title} restaurants`}>
      <div className="RestaurantList-container">
        {/* Premium Hero Banner */}
        <header className="RestaurantList-heroBanner">
          <div className="RestaurantList-heroText">
            <nav className="RestaurantList-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>{title}</span>
            </nav>

            <div className="RestaurantList-heroBadges">
              <span className="RestaurantList-eyebrow">Curated Partners</span>
              {hasCityFilter && (
                <span className="RestaurantList-locationPill">
                  <PinIcon /> {selectedCity}
                </span>
              )}
            </div>

            <h1 className="RestaurantList-title">{title}</h1>
            <p className="RestaurantList-subtitle">{subtitle}</p>
          </div>

          {catImage && (
            <div className="RestaurantList-heroThumb">
              <img src={catImage} alt={title} />
            </div>
          )}
        </header>

        <div ref={sentinelRef} className="RestaurantList-sentinel" aria-hidden="true" />

        {/* Sticky Filter & Search Bar */}
        <div
          ref={barRef}
          className={`RestaurantList-bar ${stuck ? 'RestaurantList-bar-stuck' : ''}`}
          style={{ top: stickyTop }}
        >
          <div className="RestaurantList-filters">
            <FilterMenu
              id="sort"
              options={SORT_OPTIONS}
              value={filters.sort}
              onChange={setFilter('sort')}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            />
            <FilterMenu
              id="veg"
              options={VEG_OPTIONS}
              value={filters.veg}
              onChange={setFilter('veg')}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            />
            <FilterMenu
              id="cost"
              options={COST_OPTIONS}
              value={filters.cost}
              onChange={setFilter('cost')}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            />

            {(activeCount > 0 || query) && (
              <button type="button" className="RestaurantList-clear" onClick={clear}>
                Clear {activeCount > 0 ? `(${activeCount})` : ''}
              </button>
            )}
          </div>

          <div className="RestaurantList-search">
            <SearchIcon />
            <input
              type="search"
              className="RestaurantList-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants or areas..."
              aria-label="Search for restaurants"
            />
          </div>
        </div>

        <div className="RestaurantList-sectionHead">
          <h2 className="RestaurantList-heading">
            {loading
              ? 'Loading restaurants...'
              : `${list.length} ${list.length === 1 ? 'Restaurant' : 'Restaurants'} to explore`}
          </h2>
          {hasCityFilter && !loading && (
            <button type="button" className="RestaurantList-cityResetLink" onClick={showAllCities}>
              View all cities
            </button>
          )}
        </div>

        {loading ? (
          <ul className="RestaurantList-grid" aria-hidden="true">
            {[0, 1, 2, 3].map((n) => (
              <li key={n} className="RestaurantList-skeletonCard">
                <div className="RestaurantList-skeletonMedia" />
                <div className="RestaurantList-skeletonLine is-title" />
                <div className="RestaurantList-skeletonLine is-sub" />
              </li>
            ))}
          </ul>
        ) : list.length === 0 ? (
          <div className="RestaurantList-empty">
            <p className="RestaurantList-empty-title">No matching restaurants found</p>
            <p className="RestaurantList-empty-text">
              {hasCityFilter
                ? `No restaurants found in ${selectedCity} for "${title}". Try switching to all cities or clearing filters.`
                : 'Try adjusting your search or clearing your active filters.'}
            </p>
            <div className="RestaurantList-emptyActions">
              {(activeCount > 0 || query) && (
                <button type="button" className="RestaurantList-btn" onClick={clear}>
                  Reset filters
                </button>
              )}
              {hasCityFilter && (
                <button type="button" className="RestaurantList-btnSecondary" onClick={showAllCities}>
                  Show all cities
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <ul className="RestaurantList-grid">
              {visible.map((item, i) => (
                <RestaurantCard key={item.id} item={item} index={i} />
              ))}
            </ul>

            {list.length > FIRST_BATCH && (
              <div className="RestaurantList-more">
                <button type="button" className="RestaurantList-btn" onClick={() => setShowAll((s) => !s)}>
                  <span>{showAll ? 'Show less' : `View all ${list.length} restaurants`}</span>
                  <span className={`RestaurantList-btn-icon ${showAll ? 'RestaurantList-btn-icon-up' : ''}`}>
                    <ChevronIcon />
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div
        className="RestaurantList-backdrop"
        data-open={Boolean(openMenu)}
        onClick={() => setOpenMenu(null)}
        aria-hidden="true"
      />
    </section>
  )
}

export default RestaurantList
