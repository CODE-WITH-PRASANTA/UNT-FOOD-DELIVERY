import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './FoodDetailsMain.css'

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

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

const INITIAL_COUNT = 6

const filters = [
  { id: 'all', label: 'All' },
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' },
  { id: 'best', label: 'Featured' },
]

const FoodDetailsMain = ({ food, allFoods = [], loading }) => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [cart, setCart] = useState({})
  const [showMore, setShowMore] = useState(false)
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  useEffect(() => {
    setActiveImageIdx(0)
  }, [food?._id])

  const foodImages = useMemo(() => {
    if (!food) return []
    const list =
      Array.isArray(food.images) && food.images.length > 0
        ? food.images
        : food.image
          ? [food.image]
          : []
    return list.map(resolveImageUrl).filter(Boolean)
  }, [food])

  const relatedDishes = useMemo(() => {
    if (!food) return []
    const restId = typeof food.restaurant === 'object' ? food.restaurant?._id : food.restaurant
    return allFoods.filter((d) => {
      const dRestId = typeof d.restaurant === 'object' ? d.restaurant?._id : d.restaurant
      if (restId && dRestId) return dRestId === restId
      return (d.category || '').toLowerCase() === (food.category || '').toLowerCase()
    })
  }, [food, allFoods])

  const visible = relatedDishes.filter((dish) => {
    const matches = (dish.name || '').toLowerCase().includes(search.trim().toLowerCase())
    if (filter === 'veg') return matches && dish.isVeg !== false
    if (filter === 'nonveg') return matches && dish.isVeg === false
    if (filter === 'best') return matches && Boolean(dish.featured)
    return matches
  })

  const shown = showMore ? visible : visible.slice(0, INITIAL_COUNT)

  const update = (id, step) =>
    setCart((old) => ({ ...old, [id]: Math.max(0, (old[id] || 0) + step) }))

  const finalPriceOf = (d) =>
    d.discount > 0 ? Math.round(d.price * (1 - d.discount / 100)) : Number(d.price || 0)

  const itemCount = relatedDishes.reduce((sum, d) => sum + (cart[d._id] || 0), 0)
  const total = relatedDishes.reduce((sum, d) => sum + (cart[d._id] || 0) * finalPriceOf(d), 0)

  if (loading) {
    return (
      <div className="FoodDetailsMain">
        <p style={{ padding: '48px 0', textAlign: 'center', color: '#64748b' }}>
          Loading food details...
        </p>
      </div>
    )
  }

  if (!food) {
    return (
      <div className="FoodDetailsMain">
        <div style={{ padding: '56px 16px', textAlign: 'center', color: '#64748b' }}>
          <h2 style={{ margin: '0 0 10px', color: '#0f172a' }}>Food not found</h2>
          <p style={{ margin: '0 0 18px' }}>This dish may no longer be available.</p>
          <Link
            to="/"
            style={{
              display: 'inline-block',
              padding: '10px 22px',
              borderRadius: '10px',
              background: '#ff6b2c',
              color: '#fff',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const finalPrice = finalPriceOf(food)
  const restName = food.restaurant?.restaurantName || 'UNT Partner Kitchen'
  const restCity = food.restaurant?.city || 'Menu'
  const mainImage = foodImages[activeImageIdx] || foodImages[0] || ''

  return (
    <div className="FoodDetailsMain">
      <nav className="FoodDetailsMain-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / {food.category} / <strong>{food.name}</strong>
      </nav>

      <header className="FoodDetailsMain-hero">
        <div className="FoodDetailsMain-heroGallery">
          {mainImage ? (
            <img src={mainImage} alt={food.name} className="FoodDetailsMain-heroImage" />
          ) : (
            <div className="FoodDetailsMain-heroFallback">
              {(food.name || '?').charAt(0).toUpperCase()}
            </div>
          )}
          {foodImages.length > 1 && (
            <div className="FoodDetailsMain-heroThumbs">
              {foodImages.map((src, idx) => (
                <button
                  type="button"
                  key={`${src}-${idx}`}
                  className={`FoodDetailsMain-heroThumb ${idx === activeImageIdx ? 'is-active' : ''}`}
                  onClick={() => setActiveImageIdx(idx)}
                >
                  <img src={src} alt={`${food.name} ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="FoodDetailsMain-heroInfo">
          <div className="FoodDetailsMain-topTags">
            <span
              className={`FoodDetailsMain-mark ${food.isVeg !== false ? 'FoodDetailsMain-veg' : 'FoodDetailsMain-nonveg'}`}
              role="img"
              aria-label={food.isVeg !== false ? 'Vegetarian' : 'Non-vegetarian'}
            />
            <span className="FoodDetailsMain-catPill">{food.category}</span>
            {food.discount > 0 && (
              <span className="FoodDetailsMain-offPill">{food.discount}% OFF</span>
            )}
            {food.featured && <span className="FoodDetailsMain-badge">Featured</span>}
          </div>

          <h1 className="FoodDetailsMain-title">{food.name}</h1>
          <p className="FoodDetailsMain-cuisine">Prepared by <strong>{restName}</strong> &bull; {restCity}</p>

          <div className="FoodDetailsMain-priceRow">
            <strong className="FoodDetailsMain-heroPrice">₹{finalPrice.toLocaleString('en-IN')}</strong>
            {food.discount > 0 && (
              <s className="FoodDetailsMain-heroOriginal">₹{Number(food.price).toLocaleString('en-IN')}</s>
            )}
          </div>

          <div className="FoodDetailsMain-stats">
            <span className="FoodDetailsMain-rating">
              ★ {Number(food.rating || 0) > 0 ? Number(food.rating).toFixed(1) : 'New'}
            </span>
            <span className="FoodDetailsMain-stat">
              {(food.stock ?? 0) > 0 ? `In Stock (${food.stock} left)` : 'Out of Stock'}
            </span>
            <span className="FoodDetailsMain-stat">{food.isVeg !== false ? 'Pure Veg' : 'Non-Veg'}</span>
          </div>

          {food.description && (
            <p className="FoodDetailsMain-about">{food.description}</p>
          )}

          <div className="FoodDetailsMain-heroCart">
            {cart[food._id] ? (
              <div className="FoodDetailsMain-counter">
                <button type="button" className="FoodDetailsMain-step" onClick={() => update(food._id, -1)}>−</button>
                <span>{cart[food._id]}</span>
                <button type="button" className="FoodDetailsMain-step" onClick={() => update(food._id, 1)}>+</button>
              </div>
            ) : (
              <button
                type="button"
                className="FoodDetailsMain-heroAddBtn"
                onClick={() => update(food._id, 1)}
              >
                ADD TO CART
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="FoodDetailsMain-toolbar">
        <input
          type="search"
          className="FoodDetailsMain-search"
          placeholder="Search for dishes"
          aria-label="Search for dishes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="FoodDetailsMain-filters">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              className={`FoodDetailsMain-filter ${filter === item.id ? 'FoodDetailsMain-filterActive' : ''}`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <h2 className="FoodDetailsMain-heading">
        More from {restName} ({visible.length})
      </h2>
      {visible.length === 0 && (
        <p className="FoodDetailsMain-empty">No dishes match. Try another name or choose All.</p>
      )}

      <div className="FoodDetailsMain-grid">
        {shown.map((dish) => {
          const dishImg = resolveImageUrl((Array.isArray(dish.images) && dish.images[0]) || dish.image)
          const dishFinal = finalPriceOf(dish)
          const dishUrl = `/${toSlug(dish.category || 'food')}/${toSlug(dish.name || dish._id)}`
          return (
            <article className="FoodDetailsMain-card" key={dish._id}>
              <div className="FoodDetailsMain-content">
                <span
                  className={`FoodDetailsMain-mark ${dish.isVeg !== false ? 'FoodDetailsMain-veg' : 'FoodDetailsMain-nonveg'}`}
                  role="img"
                  aria-label={dish.isVeg !== false ? 'Vegetarian' : 'Non-vegetarian'}
                />
                {dish.featured && <span className="FoodDetailsMain-badge">Featured</span>}
                <Link to={dishUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 className="FoodDetailsMain-name">{dish.name}</h3>
                </Link>
                <p className="FoodDetailsMain-price">
                  ₹{dishFinal.toLocaleString('en-IN')}
                  {dish.discount > 0 && (
                    <s style={{ marginLeft: '8px', color: '#9ca3af', fontWeight: 400 }}>
                      ₹{Number(dish.price).toLocaleString('en-IN')}
                    </s>
                  )}
                </p>
                <p className="FoodDetailsMain-text">{dish.description || dish.category}</p>
              </div>
              <div className="FoodDetailsMain-media">
                {dishImg && (
                  <img src={dishImg} alt={dish.name} className="FoodDetailsMain-image" />
                )}
                {cart[dish._id] ? (
                  <div className="FoodDetailsMain-counter">
                    <button type="button" className="FoodDetailsMain-step" onClick={() => update(dish._id, -1)} aria-label={`Remove one ${dish.name}`}>−</button>
                    <span>{cart[dish._id]}</span>
                    <button type="button" className="FoodDetailsMain-step" onClick={() => update(dish._id, 1)} aria-label={`Add one ${dish.name}`}>+</button>
                  </div>
                ) : (
                  <button type="button" className="FoodDetailsMain-add" onClick={() => update(dish._id, 1)}>ADD</button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {visible.length > INITIAL_COUNT && (
        <div className="FoodDetailsMain-moreWrap">
          <button
            type="button"
            className="FoodDetailsMain-viewMore"
            onClick={() => setShowMore(!showMore)}
            aria-expanded={showMore}
          >
            {showMore ? 'View less' : `View more (${visible.length - INITIAL_COUNT})`}
          </button>
        </div>
      )}

      {itemCount > 0 && (
        <div className="FoodDetailsMain-cartBar" role="status">
          <span>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} &bull; ₹{total.toLocaleString('en-IN')}
          </span>
          <Link to="/cart" className="FoodDetailsMain-cartBtn">View Cart</Link>
        </div>
      )}
    </div>
  )
}

export default FoodDetailsMain
