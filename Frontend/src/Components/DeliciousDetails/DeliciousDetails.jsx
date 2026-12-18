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

  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [revName, setRevName] = useState(() => {
    try {
      const raw = localStorage.getItem('account_session') || sessionStorage.getItem('account_session')
      return raw ? JSON.parse(raw)?.name || '' : ''
    } catch {
      return ''
    }
  })
  const [revRating, setRevRating] = useState(5)
  const [revHover, setRevHover] = useState(0)
  const [revComment, setRevComment] = useState('')
  const [revSubmitting, setRevSubmitting] = useState(false)
  const [revFeedback, setRevFeedback] = useState({ type: '', text: '' })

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

  useEffect(() => {
    if (!food?._id) {
      setReviews([])
      return undefined
    }
    let active = true
    setReviewsLoading(true)
    fetch(`${import.meta.env.VITE_API_URL}/food-reviews?food=${encodeURIComponent(food._id)}&publishedOnly=true`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return
        setReviews(Array.isArray(json.data) ? json.data : [])
      })
      .catch(() => {
        if (active) setReviews([])
      })
      .finally(() => {
        if (active) setReviewsLoading(false)
      })
    return () => {
      active = false
    }
  }, [food?._id])

  const submitReview = async (e) => {
    e.preventDefault()
    if (!food?._id || revSubmitting) return
    if (!revName.trim()) {
      setRevFeedback({ type: 'error', text: 'Please enter your name.' })
      return
    }
    if (revComment.trim().length < 3) {
      setRevFeedback({ type: 'error', text: 'Please write at least 3 characters.' })
      return
    }
    try {
      setRevSubmitting(true)
      setRevFeedback({ type: '', text: '' })
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-reviews`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodId: food._id,
          rating: revRating,
          customerName: revName.trim(),
          comment: revComment.trim(),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Could not submit review')
      }
      setRevComment('')
      setRevRating(5)
      setRevFeedback({
        type: 'success',
        text: json.message || 'Thank you for your review! We truly appreciate your feedback.',
      })
    } catch (err) {
      setRevFeedback({ type: 'error', text: err.message || 'Failed to submit review' })
    } finally {
      setRevSubmitting(false)
    }
  }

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
  const restAddress = food.restaurant?.address || ''
  const restCategory = food.restaurant?.category || ''
  const restPin = food.restaurant?.pinCode || ''
  const restSlug = toSlug(restName)
  const catName = food.category || 'Food'
  const mainImg = images[activeImageIdx] || images[0] || ''

  const tabs = [
    {
      label: 'Description',
      text: food.description?.trim() || 'No description provided for this dish.',
    },
    {
      label: 'Restaurant & Location',
      text: '',
    },
    {
      label: 'Offers & Savings',
      text:
        discountPct > 0
          ? `${discountPct}% OFF applied on ${food.name}. You save ${money(savings)} per serving (${money(savings * quantity)} on ${quantity} ${quantity === 1 ? 'item' : 'items'}).`
          : `Standard menu price: ${money(basePrice)} per serving.`,
    },
  ]

  const liveRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length) * 10) / 10
      : reviewsLoading
        ? Number(food.rating || 0)
        : 0
  const ratingDisplay = liveRating > 0 ? liveRating.toFixed(1) : 'New'

  const highlights = [
    { title: 'Prepared By', text: restCity ? `${restName} • ${restCity}` : restName },
    { title: 'Category', text: catName },
    { title: 'Dietary Preference', text: food.isVeg !== false ? 'Pure Vegetarian' : 'Non-Vegetarian' },
    { title: 'Rating & Availability', text: `★ ${ratingDisplay} • ${food.stock > 0 ? `${food.stock} servings ready` : 'Made fresh to order'}` },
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
              <span className="DeliciousDetails-ratingPill">
                ★ {ratingDisplay}{reviews.length > 0 ? ` (${reviews.length})` : ''}
              </span>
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
            {tabs[activeTab].text && (
              <p className="DeliciousDetails-text">{tabs[activeTab].text}</p>
            )}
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
            {activeTab === 1 && (
              <div className="DeliciousDetails-restTabBody">
                <div className="DeliciousDetails-highlights">
                  <div className="DeliciousDetails-highlight">
                    <h3 className="DeliciousDetails-highlightTitle">Restaurant</h3>
                    <p className="DeliciousDetails-highlightText">{restName}</p>
                  </div>
                  <div className="DeliciousDetails-highlight">
                    <h3 className="DeliciousDetails-highlightTitle">Hotel Type</h3>
                    <p className="DeliciousDetails-highlightText">{restCategory || '—'}</p>
                  </div>
                  <div className="DeliciousDetails-highlight">
                    <h3 className="DeliciousDetails-highlightTitle">Address</h3>
                    <p className="DeliciousDetails-highlightText">{restAddress || '—'}</p>
                  </div>
                  <div className="DeliciousDetails-highlight">
                    <h3 className="DeliciousDetails-highlightTitle">City &amp; Pin Code</h3>
                    <p className="DeliciousDetails-highlightText">
                      {[restCity, restPin].filter(Boolean).join(' • ') || '—'}
                    </p>
                  </div>
                </div>
                <Link to={`/${restSlug}`} className="DeliciousDetails-restVisitBtn">
                  Visit {restName} Menu →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews & Write Review */}
        <section className="DeliciousDetails-reviewsSection" aria-label="Customer Reviews">
          <div className="DeliciousDetails-reviewsGrid">
            <form className="DeliciousDetails-reviewForm" onSubmit={submitReview}>
              <div className="DeliciousDetails-reviewFormHead">
                <span className="DeliciousDetails-reviewBadgeIcon" aria-hidden="true">★</span>
                <div>
                  <h2 className="DeliciousDetails-heading" style={{ marginBottom: 2 }}>Write a Review</h2>
                  <p className="DeliciousDetails-reviewSub" style={{ marginBottom: 0 }}>
                    Rate your experience with <strong>{food.name}</strong>
                  </p>
                </div>
              </div>

              <div className="DeliciousDetails-starBox">
                <span className="DeliciousDetails-starBoxLabel">Your Rating</span>
                <div className="DeliciousDetails-starPicker" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={revRating === n}
                      className={`DeliciousDetails-starBtn ${n <= (revHover || revRating) ? 'is-active' : ''}`}
                      onMouseEnter={() => setRevHover(n)}
                      onMouseLeave={() => setRevHover(0)}
                      onClick={() => setRevRating(n)}
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="DeliciousDetails-starText">
                    {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][revHover || revRating]}
                  </span>
                </div>
              </div>

              <label className="DeliciousDetails-reviewLabel" htmlFor="dd-rev-name">
                Your Name
              </label>
              <input
                id="dd-rev-name"
                type="text"
                className="DeliciousDetails-reviewInput"
                placeholder="Enter your name"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
              />

              <div className="DeliciousDetails-fieldHead">
                <label className="DeliciousDetails-reviewLabel" htmlFor="dd-rev-comment" style={{ margin: 0 }}>
                  Your Review
                </label>
                <span className="DeliciousDetails-charCount">{revComment.length} chars</span>
              </div>
              <textarea
                id="dd-rev-comment"
                rows={4}
                className="DeliciousDetails-reviewTextarea"
                placeholder="How was the taste, portion, and packaging?"
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
              />

              {revFeedback.text && (
                <p className={`DeliciousDetails-reviewMsg is-${revFeedback.type}`}>
                  {revFeedback.text}
                </p>
              )}

              <button
                type="submit"
                className="DeliciousDetails-reviewSubmit"
                disabled={revSubmitting}
              >
                {revSubmitting ? 'Submitting...' : 'Post Your Review →'}
              </button>
            </form>

            <div className="DeliciousDetails-reviewsListWrap">
              <div className="DeliciousDetails-reviewsHead">
                <h2 className="DeliciousDetails-heading">
                  Customer Reviews ({reviews.length})
                </h2>
                <span className="DeliciousDetails-ratingSummary">
                  ★ {ratingDisplay} {reviews.length > 0 ? `from ${reviews.length} review${reviews.length > 1 ? 's' : ''}` : '• No reviews yet'}
                </span>
              </div>

              {reviewsLoading ? (
                <p className="DeliciousDetails-text">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <div className="DeliciousDetails-noReviews">
                  No published reviews yet for {food.name}. Be the first to share your feedback!
                </div>
              ) : (
                <div className="DeliciousDetails-reviewsList">
                  {reviews.map((rev) => (
                    <article className="DeliciousDetails-reviewCard" key={rev._id}>
                      <div className="DeliciousDetails-reviewCardHead">
                        <div className="DeliciousDetails-reviewUser">
                          <span className="DeliciousDetails-reviewAvatar">
                            {(rev.customerName || 'U').charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <strong className="DeliciousDetails-reviewAuthor">{rev.customerName}</strong>
                            <span className="DeliciousDetails-reviewDate">
                              {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                        <span className="DeliciousDetails-reviewStars">★ {Number(rev.rating).toFixed(1)}</span>
                      </div>
                      <p className="DeliciousDetails-reviewComment">{rev.comment}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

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
