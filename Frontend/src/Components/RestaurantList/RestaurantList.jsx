import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './RestaurantList.css'

/* ------------------------------------------------------------------
   Add your own food photos in the `image` field, for example:
   import biryani1 from '../../assets/biryani-1.jpg'  ->  image: biryani1
   Cards without an image (or with a broken one) show a styled fallback.
------------------------------------------------------------------- */
export const restaurants = [
  { id: 'wow-chicken-by-wow-momo', name: 'Wow! Chicken By Wow! Momo', ad: true, rating: 4.1, min: 35, max: 40, cuisines: 'Burger, Biryani, American, Fastfood', area: 'Jagmohan Nagar', veg: false, cost: 300, image: '' },
  { id: 'afiya-delight', name: 'Afiya Delight', ad: false, rating: 3.9, min: 35, max: 45, cuisines: 'Indian, Chinese, Tandoor', area: 'Kharabela Nagar', veg: false, cost: 400, image: '' },
  { id: 'barbeque-nation', name: 'Barbeque Nation', ad: true, rating: 4.1, min: 30, max: 35, cuisines: 'North Indian, Barbecue, Kebabs, Desserts', area: 'Chandrasekharpur', veg: false, cost: 1200, image: '' },
  { id: 'oberai-bakers-and-cafe', name: 'Oberai Bakers & Cafe', ad: false, rating: 4.4, min: 30, max: 35, cuisines: 'Biryani, Chinese, North Indian, Bakery', area: 'Lakshmi Sagar', veg: false, cost: 500, image: '' },
  { id: 'grilled-burgers', name: 'Grilled Burgers', ad: false, rating: 4.2, min: 25, max: 30, cuisines: 'Burger, Fast Food, Beverages', area: 'Saheed Nagar', veg: false, cost: 250, image: '' },
  { id: 'red-bucket-chicken', name: 'Red Bucket Chicken', ad: true, rating: 4.3, min: 25, max: 30, cuisines: 'Fried Chicken, Burger, Biryani', area: 'Patia', veg: false, cost: 350, image: '' },
  { id: 'royal-thali-house', name: 'Royal Thali House', ad: false, rating: 4.0, min: 35, max: 40, cuisines: 'North Indian, Thali, Biryani', area: 'Jaydev Vihar', veg: false, cost: 450, image: '' },
  { id: 'mushroom-dum-biryani', name: 'Mushroom Dum Biryani', ad: false, rating: 4.1, min: 40, max: 45, cuisines: 'Biryani, Hyderabadi, Mughlai', area: 'Rasulgarh', veg: false, cost: 420, image: '' },
  { id: 'biryani-by-kilo', name: 'Biryani By Kilo', ad: true, rating: 4.2, min: 50, max: 60, cuisines: 'Biryani, Hyderabadi, North Indian, Kebabs', area: 'Chandrasekharpur', veg: false, cost: 500, image: '' },
  { id: 'mirum', name: 'Mirum', ad: false, rating: 3.9, min: 50, max: 60, cuisines: 'Biryani, Continental, Indian', area: 'Khandagiri', veg: false, cost: 650, image: '' },
  { id: 'goila-butter-chicken', name: 'Goila Butter Chicken', ad: true, rating: 4.2, min: 40, max: 45, cuisines: 'North Indian, Biryani, Kebabs, Desserts', area: 'Prachi Enclave Rd', veg: false, cost: 450, image: '' },
  { id: 'greenchillyz', name: 'GreenChillyz', ad: false, rating: 4.3, min: 15, max: 20, cuisines: 'Indian, Chinese, Tandoor, Biryani', area: 'Ashok Nagar', veg: false, cost: 400, image: '' },
  { id: 'veg-meals-by-lunchbox', name: 'Veg Meals By Lunchbox', ad: true, rating: 4.3, min: 30, max: 35, cuisines: 'Biryani, Desserts, Beverages', area: 'Nayapalli', veg: true, cost: 250, image: '' },
  { id: 'bikkgane-biryani', name: 'Bikkgane Biryani', ad: false, rating: 4.3, min: 25, max: 35, cuisines: 'Biryani, Hyderabadi, Andhra, Kebabs', area: 'Cuttack Road, Bhubaneswar', veg: false, cost: 500, image: '' },
  { id: 'behrouz-biryani', name: 'Behrouz Biryani', ad: true, rating: 4.2, min: 35, max: 45, cuisines: 'Biryani, Mughlai, Lucknowi, Kebabs', area: 'Laxmisagar', veg: false, cost: 600, image: '' },
  { id: 'the-99-pizza', name: 'The 99 Pizza', ad: false, rating: 4.3, min: 25, max: 30, cuisines: 'Biryani, Mughlai, Lucknowi, Pizza', area: 'Laxmisagar', veg: false, cost: 300, image: '' },
  { id: 'hyderabad-house', name: 'Hyderabad House', ad: false, rating: 4.4, min: 30, max: 40, cuisines: 'Biryani, Hyderabadi, Kebabs', area: 'Unit 4', veg: false, cost: 550, image: '' },
  { id: 'kolkata-biryani-co', name: 'Kolkata Biryani Co.', ad: false, rating: 4.0, min: 35, max: 40, cuisines: 'Biryani, Bengali, Rolls', area: 'Old Town', veg: false, cost: 380, image: '' },
  { id: 'dum-pukht-express', name: 'Dum Pukht Express', ad: true, rating: 4.5, min: 40, max: 50, cuisines: 'Biryani, Awadhi, Mughlai', area: 'Saheed Nagar', veg: false, cost: 700, image: '' },
  { id: 'green-leaf-veg-biryani', name: 'Green Leaf Veg Biryani', ad: false, rating: 4.1, min: 20, max: 30, cuisines: 'Biryani, Veg, South Indian', area: 'Patia', veg: true, cost: 280, image: '' },
]

/* ---------- filter options (first option of each list = default) ---------- */
const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Rating: High to Low' },
  { value: 'time', label: 'Delivery Time: Low to High' },
  { value: 'cost', label: 'Cost: Low to High' },
]
const VEG_OPTIONS = [
  { value: 'all', label: 'Veg/Non-Veg' },
  { value: 'veg', label: 'Pure Veg' },
  { value: 'nonveg', label: 'Non-Veg' },
]
const RATING_OPTIONS = [
  { value: 0, label: 'Ratings' },
  { value: 4, label: 'Rating 4.0+' },
  { value: 4.3, label: 'Rating 4.3+' },
]
const TIME_OPTIONS = [
  { value: 0, label: 'Delivery Time' },
  { value: 30, label: 'Under 30 mins' },
  { value: 45, label: 'Under 45 mins' },
]
const COST_OPTIONS = [
  { value: 'any', label: 'Cost For Two' },
  { value: 'low', label: 'Less than ₹300' },
  { value: 'mid', label: '₹300 – ₹600' },
  { value: 'high', label: 'Greater than ₹600' },
]

const FIRST_BATCH = 12 // cards shown before the "View All" button
const DETAILS_PATH = '/food-details'

const defaultFilters = { sort: 'relevance', fast: false, veg: 'all', rating: 0, time: 0, cost: 'any' }

/* ---------- icons ---------- */
const ChevronIcon = () => (
  <svg className="RestaurantList-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const FilterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
)

const StarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z" />
  </svg>
)

const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/* ---------- dropdown chip (always mounted => smooth open / close) ---------- */
const FilterMenu = ({ id, options, value, onChange, openMenu, setOpenMenu }) => {
  const isOpen = openMenu === id
  const selected = options.find((o) => o.value === value) || options[0]
  const isActive = value !== options[0].value

  // arrow keys move between the options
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

/* ---------- one restaurant card ---------- */
const RestaurantCard = ({ item, index }) => {
  const [imgFailed, setImgFailed] = useState(false)
  const showImage = item.image && !imgFailed

  return (
    <li className="RestaurantList-item" style={{ '--RestaurantList-delay': `${(index % FIRST_BATCH) * 50}ms` }}>
      {/* the full restaurant is sent along, so the details page always has it */}
      <Link to={DETAILS_PATH} state={{ restaurant: item }} className="RestaurantList-card" aria-label={`Open ${item.name}`}>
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
            <span
              className="RestaurantList-fallback"
              style={{ '--RestaurantList-hue': (index * 37 + 18) % 360 }}
              aria-hidden="true"
            >
              <span className="RestaurantList-fallback-emoji">🍛</span>
            </span>
          )}

          <span className="RestaurantList-shade" aria-hidden="true" />
          {item.min <= 15 && <span className="RestaurantList-fast">⚡ Super fast</span>}
          <span className="RestaurantList-view">
            View menu <ArrowIcon />
          </span>
        </div>

        <div className="RestaurantList-info">
          <h3 className="RestaurantList-name">
            {item.ad && <span className="RestaurantList-ad">Ad</span>}
            <span className="RestaurantList-name-text">{item.name}</span>
          </h3>

          <p className="RestaurantList-meta">
            <span className="RestaurantList-rating">
              <StarIcon />
            </span>
            <b className="RestaurantList-rating-num">{item.rating}</b>
            <span className="RestaurantList-dot">•</span>
            <span className="RestaurantList-time">
              {item.min}-{item.max} mins
            </span>
          </p>

          <p className="RestaurantList-cuisines">{item.cuisines}</p>
          <p className="RestaurantList-area">{item.area}</p>
        </div>
      </Link>
    </li>
  )
}

/* ======================= main component ======================= */
// stickyTop = height (px) of your fixed website header. Use 0 if the header scrolls away.
const RestaurantList = ({
  title = 'Biryani',
  subtitle = 'Taste these delectable classics, delectable biryanis to make your day.',
  data = restaurants,
  stickyTop = 0,
}) => {
  const [filters, setFilters] = useState(defaultFilters)
  const [query, setQuery] = useState('')
  const [openMenu, setOpenMenu] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [stuck, setStuck] = useState(false)
  const barRef = useRef(null)
  const sentinelRef = useRef(null)

  const setFilter = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))

  // close dropdown on outside click / Escape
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

  // know when the filter bar is "stuck" to the top (shows the search box + shadow)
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
    filters.fast +
    (filters.veg !== 'all') +
    (filters.rating !== 0) +
    (filters.time !== 0) +
    (filters.cost !== 'any')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const out = data.filter((r) => {
      if (q && !`${r.name} ${r.cuisines} ${r.area}`.toLowerCase().includes(q)) return false
      if (filters.fast && r.min > 15) return false
      if (filters.veg === 'veg' && !r.veg) return false
      if (filters.veg === 'nonveg' && r.veg) return false
      if (r.rating < filters.rating) return false
      if (filters.time && r.max > filters.time) return false
      if (filters.cost === 'low' && r.cost >= 300) return false
      if (filters.cost === 'mid' && (r.cost < 300 || r.cost > 600)) return false
      if (filters.cost === 'high' && r.cost <= 600) return false
      return true
    })
    if (filters.sort === 'rating') out.sort((a, b) => b.rating - a.rating)
    if (filters.sort === 'time') out.sort((a, b) => a.min - b.min)
    if (filters.sort === 'cost') out.sort((a, b) => a.cost - b.cost)
    return out
  }, [data, filters, query])

  const visible = showAll ? list : list.slice(0, FIRST_BATCH)
  const hiddenCount = list.length - FIRST_BATCH

  const resetFilters = () => {
    setFilters(defaultFilters)
    setQuery('')
    setOpenMenu(null)
  }

  return (
    <section className="RestaurantList" aria-label={`${title} restaurants`}>
      <div className="RestaurantList-container">
        {/* ---------- heading ---------- */}
        <header className="RestaurantList-header">
          <h1 className="RestaurantList-title">{title}</h1>
          <p className="RestaurantList-subtitle">{subtitle}</p>
        </header>

        {/* ---------- sticky filter bar ---------- */}
        <div ref={sentinelRef} className="RestaurantList-sentinel" aria-hidden="true" />

        <div
          ref={barRef}
          className={`RestaurantList-bar ${stuck ? 'RestaurantList-bar-stuck' : ''}`}
          style={{ '--RestaurantList-sticky-top': `${stickyTop}px` }}
        >
          <div className="RestaurantList-filters">
            <button
              type="button"
              className={`RestaurantList-chip ${activeCount ? 'RestaurantList-chip-active' : ''}`}
              onClick={resetFilters}
              title="Reset all filters"
            >
              <span>Filter</span>
              <FilterIcon />
              {activeCount > 0 && <span className="RestaurantList-count">{activeCount}</span>}
            </button>

            <FilterMenu id="sort" options={SORT_OPTIONS} value={filters.sort} onChange={setFilter('sort')} openMenu={openMenu} setOpenMenu={setOpenMenu} />

            <button
              type="button"
              className={`RestaurantList-chip ${filters.fast ? 'RestaurantList-chip-active' : ''}`}
              aria-pressed={filters.fast}
              onClick={() => setFilters((f) => ({ ...f, fast: !f.fast }))}
            >
              <span className="RestaurantList-new">NEW</span>
              <span>10 Mins Delivery</span>
            </button>

            <FilterMenu id="veg" options={VEG_OPTIONS} value={filters.veg} onChange={setFilter('veg')} openMenu={openMenu} setOpenMenu={setOpenMenu} />
            <FilterMenu id="rating" options={RATING_OPTIONS} value={filters.rating} onChange={setFilter('rating')} openMenu={openMenu} setOpenMenu={setOpenMenu} />
            <FilterMenu id="time" options={TIME_OPTIONS} value={filters.time} onChange={setFilter('time')} openMenu={openMenu} setOpenMenu={setOpenMenu} />
            <FilterMenu id="cost" options={COST_OPTIONS} value={filters.cost} onChange={setFilter('cost')} openMenu={openMenu} setOpenMenu={setOpenMenu} />

            <label className="RestaurantList-search">
              <input
                className="RestaurantList-search-input"
                type="search"
                placeholder="Search for restaurant and food"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search for restaurant and food"
              />
              <SearchIcon />
            </label>
          </div>

          {/* dark backdrop used by the phone bottom-sheet dropdowns */}
          <div
            className="RestaurantList-backdrop"
            data-open={!!openMenu}
            onClick={() => setOpenMenu(null)}
            aria-hidden="true"
          />
        </div>

        <h2 className="RestaurantList-heading">
          {list.length} Restaurant{list.length === 1 ? '' : 's'} to explore
        </h2>

        {/* ---------- cards ---------- */}
        {list.length > 0 ? (
          <ul className="RestaurantList-grid">
            {visible.map((item, i) => (
              <RestaurantCard key={item.id} item={item} index={i} />
            ))}
          </ul>
        ) : (
          <div className="RestaurantList-empty">
            <span className="RestaurantList-empty-emoji" aria-hidden="true">🍽️</span>
            <h3 className="RestaurantList-empty-title">No restaurants match your search</h3>
            <p className="RestaurantList-empty-text">Try another word or remove a filter.</p>
            <button type="button" className="RestaurantList-btn" onClick={resetFilters}>
              Clear all filters
            </button>
          </div>
        )}

        {/* ---------- view all ---------- */}
        {hiddenCount > 0 && (
          <div className="RestaurantList-more">
            <button
              type="button"
              className="RestaurantList-btn"
              aria-expanded={showAll}
              onClick={() => setShowAll((s) => !s)}
            >
              <span>{showAll ? 'Show Less' : `View All (${hiddenCount} more)`}</span>
              <span className={`RestaurantList-btn-icon ${showAll ? 'RestaurantList-btn-icon-up' : ''}`}>
                <ChevronIcon />
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default RestaurantList