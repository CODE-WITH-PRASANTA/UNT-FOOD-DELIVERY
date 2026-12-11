import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getWishlistIds, toggleWishlistId, addToCartStorage } from '../../utils/shopStorage'
import './DeliciousDetails.css'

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

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

const DeliciousDetails = () => {
  const { categorySlug, foodSlug } = useParams()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''

  const [allFoods, setAllFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState(0)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [wishlistIds, setWishlistIds] = useState(() => getWishlistIds())
  const [message, setMessage] = useState('')
  const [addedCount, setAddedCount] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setActiveImageIdx(0)
    setQuantity(1)
    setMessage('')
    setAddedCount(0)

    fetch(`${import.meta.env.VITE_API_URL}/foods`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return
        const list = (Array.isArray(json.data) ? json.data : []).filter(
          (f) => f.status === 'Active'
        )
        setAllFoods(list)
      })
      .catch(() => {
        if (active) setAllFoods([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [categorySlug, foodSlug, idParam])

  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => setMessage(''), 2800)
    return () => clearTimeout(timer)
  }, [message])

  const food = useMemo(() => {
    if (!allFoods.length) return null
    if (idParam) {
      const byId = allFoods.find((f) => f._id === idParam)
      if (byId) return byId
    }
    if (foodSlug) {
      const exact = allFoods.find(
        (f) =>
          toSlug(f.name) === foodSlug &&
          (!categorySlug || toSlug(f.category || 'food') === categorySlug)
      )
      if (exact) return exact
      const byName = allFoods.find((f) => toSlug(f.name) === foodSlug)
      if (byName) return byName
    }
    return allFoods[0]
  }, [allFoods, categorySlug, foodSlug, idParam])

  const wishlisted = Boolean(food?._id && wishlistIds.includes(food._id))

  const toggleWishlistItem = (targetFood) => {
    const id = targetFood?._id || targetFood?.id
    const name = targetFood?.name || 'Item'
    if (!id) return
    const { ids, added } = toggleWishlistId(id)
    setWishlistIds(ids)
    setMessage(added ? `${name} added to wishlist` : `${name} removed from wishlist`)
  }

  const images = useMemo(() => {
    if (!food) return []
    const rawList =
      Array.isArray(food.images) && food.images.length > 0
        ? food.images
        : food.image
        ? [food.image]
        : []
    return rawList.map(resolveImageUrl).filter(Boolean)
  }, [food])

  const related = useMemo(() => {
    if (!food) return []
    const others = allFoods.filter((f) => f._id !== food._id)
    const sameCat = others.filter(
      (f) => toSlug(f.category || '') === toSlug(food.category || '')
    )
    const diffCat = others.filter(
      (f) => toSlug(f.category || '') !== toSlug(food.category || '')
    )
    return [...sameCat, ...diffCat].slice(0, 4).map((f) => {
      const finalPrice =
        f.discount > 0
          ? Math.round(f.price * (1 - f.discount / 100))
          : Number(f.price || 0)
      const cSlug = toSlug(f.category || 'food')
      const fSlug = toSlug(f.name || f._id)
      return {
        id: f._id,
        name: f.name,
        category: f.category || 'Special',
        price: finalPrice,
        discount: Number(f.discount || 0),
        isVeg: f.isVeg !== false,
        restaurantName: f.restaurant?.restaurantName || '',
        image: resolveImageUrl((Array.isArray(f.images) && f.images[0]) || f.image),
        url: `/${cSlug}/${fSlug}`,
      }
    })
  }, [allFoods, food])

  const changeQuantity = (step) => setQuantity((q) => Math.max(1, q + step))

  const addToCart = (name, count) => {
    if (food?._id) addToCartStorage(food._id, count)
    setAddedCount((c) => c + count)
    setMessage(`${count} × ${name} added to cart`)
  }

  if (loading) {
    return (
      <section className="DeliciousDetails">
        <div className="DeliciousDetails-container">
          <div className="DeliciousDetails-skeletonHero">
            <div className="DeliciousDetails-skeletonBox is-media" />
            <div className="DeliciousDetails-skeletonInfo">
              <div className="DeliciousDetails-skeletonLine is-sm" />
              <div className="DeliciousDetails-skeletonLine is-lg" />
              <div className="DeliciousDetails-skeletonLine is-md" />
              <div className="DeliciousDetails-skeletonLine is-btn" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!food) {
    return (
      <section className="DeliciousDetails">
        <div className="DeliciousDetails-container">
          <div className="DeliciousDetails-empty">
            <h2>Dish Not Found</h2>
            <p>This dish may no longer be available or has been moved.</p>
            <Link to="/" className="DeliciousDetails-cart DeliciousDetails-emptyBtn">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const basePrice = Number(food.price || 0)
  const discountPct = Number(food.discount || 0)
  const finalPrice = discountPct > 0 ? Math.round(basePrice * (1 - discountPct / 100)) : basePrice
  const savings = Math.max(0, basePrice - finalPrice)
  const restName = food.restaurant?.restaurantName || 'Partner Kitchen'
  const restCity = food.restaurant?.city || ''
  const restSlug = toSlug(restName)
  const catName = food.category || 'Food'
  const mainImg = images[activeImageIdx] || images[0] || ''

  const tabs = [
    {
      label: 'Description',
      text:
        food.description?.trim() ||
        `${food.name} is freshly prepared to order by ${restName}${restCity ? ` in ${restCity}` : ''}, crafted with authentic spices and quality ingredients for maximum flavour.`,
    },
    {
      label: 'Restaurant & Location',
      text: `Prepared fresh at ${restName}${restCity ? ` (${restCity})` : ''}. Carefully packed to stay hot and fresh until doorstep delivery.`,
    },
    {
      label: 'Offers & Savings',
      text:
        discountPct > 0
          ? `Special ${discountPct}% OFF applied on ${food.name}! You save ${money(savings)} per serving (${money(savings * quantity)} on ${quantity} ${quantity === 1 ? 'item' : 'items'}).`
          : `Freshly priced directly from ${restName} with zero hidden markups.`,
    },
  ]

  const highlights = [
    { title: 'Prepared By', text: restCity ? `${restName} • ${restCity}` : restName },
    { title: 'Category', text: catName },
    { title: 'Dietary Preference', text: food.isVeg !== false ? 'Pure Vegetarian' : 'Non-Vegetarian' },
    { title: 'Rating & Availability', text: `★ ${food.rating || 4.5} • ${food.stock > 0 ? `${food.stock} servings ready` : 'Made fresh to order'}` },
  ]

  return (
    <section className="DeliciousDetails">
      <div className="DeliciousDetails-container">
        <nav className="DeliciousDetails-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/restaurant-list?category=${encodeURIComponent(catName)}`}>{catName}</Link>
          <span aria-hidden="true">/</span>
          <span>{food.name}</span>
        </nav>

        <div className="DeliciousDetails-top">
          {/* Left: Gallery */}
          <div className="DeliciousDetails-media">
            {discountPct > 0 && (
              <span className="DeliciousDetails-sale">{discountPct}% OFF</span>
            )}
            <button
              type="button"
              className={`DeliciousDetails-wishlist ${wishlisted ? 'is-active' : ''}`}
              onClick={() => toggleWishlistItem(food)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wishlisted}
              title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            <div className="DeliciousDetails-frame">
              {mainImg ? (
                <img
                  src={mainImg}
                  alt={food.name}
                  className="DeliciousDetails-image"
                />
              ) : (
                <div className="DeliciousDetails-fallback">
                  {(food.name || 'F').charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="DeliciousDetails-thumbs">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`DeliciousDetails-thumb ${idx === activeImageIdx ? 'is-active' : ''}`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={img} alt={`${food.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Order Panel */}
          <div className="DeliciousDetails-info">
            <div className="DeliciousDetails-tags">
              <span className={`DeliciousDetails-vegBadge ${food.isVeg !== false ? 'is-veg' : 'is-nonveg'}`}>
                <span className="DeliciousDetails-vegDot" />
                {food.isVeg !== false ? 'Pure Veg' : 'Non-Veg'}
              </span>
              <Link
                to={`/restaurant-list?category=${encodeURIComponent(catName)}`}
                className="DeliciousDetails-catPill"
              >
                {catName}
              </Link>
              <span className="DeliciousDetails-ratingPill">★ {food.rating || 4.5}</span>
            </div>

            <h1 className="DeliciousDetails-title">{food.name}</h1>

            <p className="DeliciousDetails-restaurantLine">
              Prepared by{' '}
              <Link to={`/${restSlug}`} className="DeliciousDetails-restLink">
                {restName}
              </Link>
              {restCity && <span className="DeliciousDetails-city"> • {restCity}</span>}
            </p>

            <div className="DeliciousDetails-priceBox">
              <div className="DeliciousDetails-prices">
                <span className="DeliciousDetails-price">{money(finalPrice)}</span>
                {savings > 0 && (
                  <del className="DeliciousDetails-oldPrice">{money(basePrice)}</del>
                )}
              </div>
              {savings > 0 && (
                <span className="DeliciousDetails-saving">
                  You save {money(savings)} ({discountPct}% OFF)
                </span>
              )}
            </div>

            <p className="DeliciousDetails-summary">
              {food.description?.trim() ||
                `Freshly prepared ${food.name} from ${restName}${restCity ? `, ${restCity}` : ''}.`}
            </p>

            <div className="DeliciousDetails-actions">
              <div className="DeliciousDetails-quantity">
                <button
                  type="button"
                  className="DeliciousDetails-step"
                  onClick={() => changeQuantity(-1)}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="DeliciousDetails-count">{quantity}</span>
                <button
                  type="button"
                  className="DeliciousDetails-step"
                  onClick={() => changeQuantity(1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="DeliciousDetails-cart"
                onClick={() => addToCart(food.name, quantity)}
              >
                Add to Cart • {money(finalPrice * quantity)}
              </button>

              {addedCount > 0 && (
                <Link to="/cart" className="DeliciousDetails-viewCartBtn">
                  View Cart ({addedCount})
                </Link>
              )}
            </div>

            <div className="DeliciousDetails-quickFacts">
              <div className="DeliciousDetails-fact">
                <span className="DeliciousDetails-factLabel">Delivery</span>
                <strong className="DeliciousDetails-factVal">25–35 mins</strong>
              </div>
              <div className="DeliciousDetails-fact">
                <span className="DeliciousDetails-factLabel">Availability</span>
                <strong className="DeliciousDetails-factVal">
                  {food.stock > 0 ? `${food.stock} in stock` : 'Freshly made'}
                </strong>
              </div>
              <div className="DeliciousDetails-fact">
                <span className="DeliciousDetails-factLabel">Kitchen</span>
                <strong className="DeliciousDetails-factVal">{restName}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="DeliciousDetails-tabsSection">
          <div className="DeliciousDetails-tabs" role="tablist">
            {tabs.map((tab, index) => (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={activeTab === index}
                className={`DeliciousDetails-tab ${activeTab === index ? 'DeliciousDetails-tabActive' : ''}`}
                onClick={() => setActiveTab(index)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="DeliciousDetails-panel" role="tabpanel">
            <h2 className="DeliciousDetails-heading">{tabs[activeTab].label}</h2>
            <p className="DeliciousDetails-text">{tabs[activeTab].text}</p>
            {activeTab === 0 && (
              <div className="DeliciousDetails-highlights">
                {highlights.map((item) => (
                  <div className="DeliciousDetails-highlight" key={item.title}>
                    <h3 className="DeliciousDetails-highlightTitle">{item.title}</h3>
                    <p className="DeliciousDetails-highlightText">{item.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Dishes */}
        {related.length > 0 && (
          <div className="DeliciousDetails-relatedSection">
            <div className="DeliciousDetails-relatedHead">
              <h2 className="DeliciousDetails-heading">You May Also Like</h2>
              <Link
                to={`/restaurant-list?category=${encodeURIComponent(catName)}`}
                className="DeliciousDetails-seeAll"
              >
                Explore {catName} →
              </Link>
            </div>

            <div className="DeliciousDetails-grid">
              {related.map((item) => {
                const isCardWishlisted = wishlistIds.includes(item.id)
                return (
                <article className="DeliciousDetails-card" key={item.id}>
                  <button
                    type="button"
                    className={`DeliciousDetails-cardCart ${isCardWishlisted ? 'is-active' : ''}`}
                    onClick={() => toggleWishlistItem(item)}
                    aria-label={isCardWishlisted ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
                    aria-pressed={isCardWishlisted}
                    title={isCardWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill={isCardWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>

                  <Link to={item.url} className="DeliciousDetails-cardLink">
                    <div className="DeliciousDetails-cardMedia">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="DeliciousDetails-cardImage" />
                      ) : (
                        <div className="DeliciousDetails-cardFallback">
                          {(item.name || 'F').charAt(0).toUpperCase()}
                        </div>
                      )}
                      {item.discount > 0 && (
                        <span className="DeliciousDetails-cardOff">{item.discount}% OFF</span>
                      )}
                    </div>
                    <div className="DeliciousDetails-cardBody">
                      <span className="DeliciousDetails-cardCategory">{item.category}</span>
                      <h3 className="DeliciousDetails-cardName">{item.name}</h3>
                      {item.restaurantName && (
                        <p className="DeliciousDetails-cardRest">{item.restaurantName}</p>
                      )}
                      <span className="DeliciousDetails-cardPrice">{money(item.price)}</span>
                    </div>
                  </Link>
                </article>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {message && (
        <div className="DeliciousDetails-toast" role="status">
          {message}
        </div>
      )}
    </section>
  )
}

export default DeliciousDetails
