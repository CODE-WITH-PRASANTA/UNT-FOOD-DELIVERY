import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  getCartMap,
  setCartMap,
  addToCartStorage,
  clearCartStorage,
} from '../../utils/shopStorage'
import './CartMain.css'

/* ---------- Tiny inline icon set (no extra dependency needed) ---------- */
const ICONS = {
  cart: (<><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></>),
  trash: (<><path d="M3 6h18" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6M14 11v6" /></>),
  tag: (<><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><circle cx="7" cy="7" r="1.5" /></>),
  lock: (<><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>),
  shield: (<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>),
  gift: (<><path d="M20 12v10H4V12" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></>),
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
  clock: (<><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>),
  truck: (<><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>),
  check: <path d="M20 6L9 17l-5-5" />,
  close: <path d="M18 6L6 18M6 6l12 12" />,
  leaf: (<><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>),
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
}

const Icon = ({ name, size = 18, filled = false, className = '' }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke={filled ? 'none' : 'currentColor'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICONS[name]}
  </svg>
)

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const computePromoDiscount = (promo, subtotal) => {
  if (!promo || promo.discountType === 'free_delivery') return 0
  if (promo.discountType === 'percentage') {
    const raw = Math.round((subtotal * Number(promo.discountValue || 0)) / 100)
    return promo.maxDiscount > 0 ? Math.min(raw, Number(promo.maxDiscount)) : raw
  }
  return Math.min(Number(promo.discountValue || 0), subtotal)
}

const DELIVERY_FEE = 49
const TAX_RATE = 0.08
const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`

const fallbackImage = (emoji) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#fff1e6"/><text x="50%" y="55%" font-size="90" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`
  )}`

const Stars = ({ rating }) => (
  <span className="CartMain-stars" aria-label={`${rating} out of 5`}>
    <span className="CartMain-stars-base">
      {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={13} filled />)}
    </span>
    <span className="CartMain-stars-fill" style={{ width: `${(rating / 5) * 100}%` }}>
      {[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" size={13} filled />)}
    </span>
  </span>
)

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(true))
      existing.addEventListener('error', () => resolve(false))
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

/* ---------- Component ---------- */
const CartMain = ({ onCheckout }) => {
  const navigate = useNavigate()
  const [cartMap, setLocalCartMap] = useState(() => getCartMap())
  const [allFoods, setAllFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem('unt_selected_location') || 'Select Location'
  )
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [editingAddress, setEditingAddress] = useState(false)
  const [addressSavedMsg, setAddressSavedMsg] = useState('')
  const [addressRoleError, setAddressRoleError] = useState('')
  const [savedAddresses, setSavedAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState(null) // { code, ...promo }
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' })
  const [couponBusy, setCouponBusy] = useState(false)
  const [activePromos, setActivePromos] = useState([])
  const [step, setStep] = useState(null) // null | 'processing' | 'success'
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    payment: 'upi',
  })
  const [orderInfo, setOrderInfo] = useState(null)
  const timerRef = useRef(null)
  const topRef = useRef(null)

  useEffect(() => {
    let active = true
    setLoading(true)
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
  }, [])

  useEffect(() => {
    const sync = () => setLocalCartMap(getCartMap())
    window.addEventListener('unt-cart-changed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('unt-cart-changed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    let active = true
    const hasSession = Boolean(
      localStorage.getItem('account_session') ||
        sessionStorage.getItem('account_session') ||
        localStorage.getItem('unt_user_token') ||
        sessionStorage.getItem('unt_user_token')
    )
    if (!hasSession) {
      localStorage.removeItem('unt_delivery_address')
      setSavedAddresses([])
      setSelectedAddressId('')
      setDeliveryAddress('')
      return undefined
    }

    fetch(`${import.meta.env.VITE_API_URL}/saved-addresses`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success) return
        const list = Array.isArray(json.data) ? json.data : []
        setSavedAddresses(list)
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0]
          const fullText = [def.address, def.city, def.pinCode].filter(Boolean).join(', ')
          setSelectedAddressId(def._id)
          setDeliveryAddress(fullText)
          localStorage.setItem('unt_delivery_address', fullText)
          setForm((prev) => ({
            ...prev,
            address: fullText,
            name: prev.name || def.fullName || '',
            phone: prev.phone || def.phone || '',
          }))
          setEditingAddress(false)
        } else {
          localStorage.removeItem('unt_delivery_address')
          setSelectedAddressId('')
          setDeliveryAddress('')
          setForm((prev) => ({ ...prev, address: '' }))
        }
      })
      .catch(() => {
        if (active) {
          setSavedAddresses([])
          setSelectedAddressId('')
          setDeliveryAddress('')
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const syncLoc = (e) => {
      const next = e?.detail || localStorage.getItem('unt_selected_location') || 'Select Location'
      setSelectedLocation(next)
    }
    window.addEventListener('unt-location-changed', syncLoc)
    window.addEventListener('storage', syncLoc)
    return () => {
      window.removeEventListener('unt-location-changed', syncLoc)
      window.removeEventListener('storage', syncLoc)
    }
  }, [])

  const selectSavedAddress = (addr) => {
    const fullText = [addr.address, addr.city, addr.pinCode].filter(Boolean).join(', ')
    setSelectedAddressId(addr._id)
    setDeliveryAddress(fullText)
    localStorage.setItem('unt_delivery_address', fullText)
    setForm((prev) => ({
      ...prev,
      address: fullText,
      name: addr.fullName || prev.name,
      phone: addr.phone || prev.phone,
    }))
    setEditingAddress(false)
    setAddressSavedMsg('')
  }

  const items = useMemo(() => {
    if (!allFoods.length) return []
    const byId = new Map(allFoods.map((f) => [f._id, f]))
    return Object.entries(cartMap)
      .map(([id, qty]) => {
        const f = byId.get(id)
        if (!f || qty <= 0) return null
        const basePrice = Number(f.price || 0)
        const disc = Number(f.discount || 0)
        const finalPrice = disc > 0 ? Math.round(basePrice * (1 - disc / 100)) : basePrice
        const rawImg = (Array.isArray(f.images) && f.images[0]) || f.image || ''
        const restName = f.restaurant?.restaurantName || ''
        const restaurantId = typeof f.restaurant === 'object' ? f.restaurant?._id || '' : f.restaurant || ''
        return {
          id: f._id,
          restaurantId,
          name: f.name,
          rating: Number(f.rating || 0),
          reviews: f.reviews || '100+',
          desc: f.description?.trim() || `${f.category || 'Dish'}${restName ? ` • ${restName}` : ''}`,
          price: finalPrice,
          mrp: disc > 0 ? basePrice : null,
          badge: disc > 0 ? `${disc}% OFF` : null,
          qty,
          emoji: f.emoji || '🍽️',
          img: resolveImageUrl(rawImg) || fallbackImage(f.emoji || '🍽️'),
        }
      })
      .filter(Boolean)
  }, [cartMap, allFoods])

  const cartRestaurantIds = useMemo(
    () => Array.from(new Set(items.map((i) => i.restaurantId).filter(Boolean))),
    [items]
  )

  useEffect(() => {
    if (cartRestaurantIds.length === 0) {
      setActivePromos([])
      return undefined
    }
    let active = true
    fetch(
      `${import.meta.env.VITE_API_URL}/promo-codes/active?restaurantIds=${encodeURIComponent(
        cartRestaurantIds.join(',')
      )}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (active) setActivePromos(Array.isArray(json.data) ? json.data : [])
      })
      .catch(() => {
        if (active) setActivePromos([])
      })
    return () => {
      active = false
    }
  }, [cartRestaurantIds])

  /* ----- totals ----- */
  const totals = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0)
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
    const discount = coupon ? Math.min(computePromoDiscount(coupon, subtotal), subtotal) : 0
    const delivery = items.length === 0 || coupon?.freeDelivery ? 0 : DELIVERY_FEE
    const taxes = Math.round((subtotal - discount) * TAX_RATE)
    const total = subtotal - discount + delivery + taxes
    return { count, subtotal, discount, delivery, taxes, total }
  }, [items, coupon])

  /* ----- keep coupon valid when cart changes ----- */
  useEffect(() => {
    if (coupon?.minOrderAmount && totals.subtotal < coupon.minOrderAmount) {
      setCoupon(null)
      setCouponMsg({
        type: 'error',
        text: `Coupon removed: minimum order is ${money(coupon.minOrderAmount)}.`,
      })
    }
  }, [totals.subtotal, coupon])

  /* ----- modal: scroll lock + Esc ----- */
  useEffect(() => {
    if (!step) return undefined
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape' && step !== 'processing') setStep(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [step])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  /* ----- handlers ----- */
  const changeQty = (id, delta) => {
    const currentQty = cartMap[id] || 0
    if (currentQty + delta < 1) return
    setLocalCartMap(addToCartStorage(id, delta))
  }

  const removeItem = (id) => {
    const next = { ...cartMap }
    delete next[id]
    setLocalCartMap(setCartMap(next))
  }

  const clearAll = () => {
    setLocalCartMap(clearCartStorage())
    setCoupon(null)
    setCouponMsg({ type: '', text: '' })
  }

  const applyCoupon = async (overrideCode) => {
    const code = (typeof overrideCode === 'string' ? overrideCode : couponInput).trim().toUpperCase()
    if (!code) return setCouponMsg({ type: 'error', text: 'Please enter a promo code.' })
    if (couponBusy) return
    try {
      setCouponBusy(true)
      const res = await fetch(`${import.meta.env.VITE_API_URL}/promo-codes/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          subtotal: totals.subtotal,
          restaurantIds: cartRestaurantIds,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success || !json.data) {
        setCouponMsg({ type: 'error', text: json.message || 'Invalid promo code.' })
        return
      }
      setCoupon(json.data)
      setCouponInput('')
      setCouponMsg({ type: 'success', text: `${json.data.code} applied: ${json.data.label}.` })
    } catch {
      setCouponMsg({ type: 'error', text: 'Could not verify promo code.' })
    } finally {
      setCouponBusy(false)
    }
  }

  const handleManageAddresses = () => {
    setAddressRoleError('')
    let currentUser = null
    try {
      const rawUser =
        localStorage.getItem('account_session') || sessionStorage.getItem('account_session')
      currentUser = rawUser ? JSON.parse(rawUser) : null
    } catch {
      currentUser = null
    }
    const token =
      localStorage.getItem('unt_user_token') || sessionStorage.getItem('unt_user_token')

    if (!currentUser && !token) {
      navigate('/login')
      return
    }
    const role = String(currentUser?.role || '').toLowerCase()
    if (role === 'restaurant' || role === 'partner' || role === 'admin') {
      setAddressRoleError(
        'Restaurant accounts cannot add delivery addresses or place food orders. Please login with a customer account.'
      )
      return
    }
    navigate('/saved-address?from=cart', { state: { from: '/cart' } })
  }

  const removeCoupon = () => { setCoupon(null); setCouponMsg({ type: '', text: '' }) }

  const openCheckout = async () => {
    if (!items.length || checkoutLoading) return
    setCheckoutError('')

    let currentUser = null
    try {
      const rawUser =
        localStorage.getItem('account_session') || sessionStorage.getItem('account_session')
      currentUser = rawUser ? JSON.parse(rawUser) : null
    } catch {
      currentUser = null
    }
    const token =
      localStorage.getItem('unt_user_token') || sessionStorage.getItem('unt_user_token')

    if (!currentUser && !token) {
      navigate('/login')
      return
    }

    const role = String(currentUser?.role || '').toLowerCase()
    if (role === 'restaurant' || role === 'partner' || role === 'admin') {
      setCheckoutError('Restaurant accounts cannot place food orders. Please login with a customer account to checkout.')
      return
    }

    const finalAddress = (deliveryAddress || form.address || '').trim()
    if (!finalAddress) {
      setCheckoutError('Please add or select a delivery address before proceeding to checkout.')
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    setCheckoutLoading(true)
    try {
      const loaded = await loadRazorpayScript()
      if (!loaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay payment gateway. Please check your internet connection.')
      }

      const createRes = await fetch(`${import.meta.env.VITE_API_URL}/orders/razorpay/create-order`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ amount: totals.total }),
      })
      const createData = await createRes.json().catch(() => ({}))
      if (!createRes.ok || !createData.success || !createData.razorpayOrder?.id) {
        throw new Error(createData.message || 'Could not initiate Razorpay order.')
      }

      const customerName =
        (selectedSavedObj?.fullName || form.name || currentUser?.name || 'Customer').trim()
      const customerPhone =
        (selectedSavedObj?.phone || form.phone || currentUser?.phone || '').trim()
      const customerEmail = (currentUser?.email || '').trim()

      const options = {
        key: createData.keyId,
        amount: createData.razorpayOrder.amount,
        currency: createData.razorpayOrder.currency || 'INR',
        name: 'UNT Food Delivery',
        description: `Order payment (${totals.count} ${totals.count === 1 ? 'item' : 'items'})`,
        order_id: createData.razorpayOrder.id,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: '#ff6a00',
        },
        modal: {
          ondismiss: () => {
            setCheckoutLoading(false)
            setCheckoutError('Payment was cancelled. You can try again anytime.')
          },
        },
        handler: async (rzpResponse) => {
          setStep('processing')
          setCheckoutError('')
          try {
            const verifyRes = await fetch(`${import.meta.env.VITE_API_URL}/orders/razorpay/verify`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
                customerName,
                customerEmail,
                customerPhone,
                deliveryAddress: finalAddress,
                items: items.map(({ id, name, qty, price, img }) => ({
                  foodId: String(id),
                  name,
                  qty,
                  price,
                  image: img || '',
                })),
                subtotal: totals.subtotal,
                discount: totals.discount,
                deliveryFee: totals.delivery,
                tax: totals.taxes,
                totalAmount: totals.total,
                couponCode: coupon?.code || '',
              }),
            })
            const verifyData = await verifyRes.json().catch(() => ({}))
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || 'Payment verification failed.')
            }

            const order = {
              id: verifyData.data?.orderNumber || verifyData.data?._id,
              paymentId: rzpResponse.razorpay_payment_id,
              totals,
            }
            setLocalCartMap(clearCartStorage())
            setCoupon(null)
            setCouponMsg({ type: '', text: '' })
            setOrderInfo(order)
            setStep('success')
            if (typeof onCheckout === 'function') onCheckout(order)
          } catch (verifyErr) {
            setStep(null)
            setCheckoutError(verifyErr.message || 'Payment verification failed. Please contact support.')
          } finally {
            setCheckoutLoading(false)
          }
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', async (resp) => {
        setCheckoutLoading(false)
        setStep(null)
        setCheckoutError(resp?.error?.description || 'Payment failed. You can retry payment from My Orders.')
        try {
          await fetch(`${import.meta.env.VITE_API_URL}/orders/razorpay/failed`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              razorpay_order_id: createData.razorpayOrder.id,
              customerName,
              customerEmail,
              customerPhone,
              deliveryAddress: finalAddress,
              items: items.map(({ id, name, qty, price, img }) => ({
                foodId: String(id),
                name,
                qty,
                price,
                image: img || '',
              })),
              subtotal: totals.subtotal,
              discount: totals.discount,
              deliveryFee: totals.delivery,
              tax: totals.taxes,
              totalAmount: totals.total,
              couponCode: coupon?.code || '',
            }),
          })
        } catch {
          // ignore logging error
        }
      })
      rzp.open()
    } catch (err) {
      setCheckoutLoading(false)
      setCheckoutError(err.message || 'Could not start checkout. Please try again.')
    }
  }

  const finish = () => {
    setStep(null)
    navigate('/my-orders')
  }

  const selectedSavedObj = useMemo(
    () => savedAddresses.find((a) => a._id === selectedAddressId) || null,
    [savedAddresses, selectedAddressId]
  )

  /* ---------- render ---------- */
  return (
    <section className="CartMain" ref={topRef}>
      <div className="CartMain-layout">
        {/* ===== Cart list ===== */}
        <div className="CartMain-cart">
          <div className="CartMain-addressBox">
            <div className="CartMain-addressHeader">
              <div className="CartMain-addressTitleWrap">
                <span className="CartMain-addressTitle">Delivery Address</span>
                {selectedSavedObj && !editingAddress && (
                  <span className="CartMain-addressBadge">{selectedSavedObj.label || 'Home'}</span>
                )}
              </div>
              <div className="CartMain-addressHeadActions">
                {editingAddress && (
                  <button type="button" onClick={handleManageAddresses} className="CartMain-addrManageLink" style={{ background: 'transparent', border: 0, cursor: 'pointer', font: 'inherit' }}>
                    + Add or Manage Saved Addresses
                  </button>
                )}
                {editingAddress && deliveryAddress && (
                  <button
                    type="button"
                    className="CartMain-addressCancelBtn"
                    onClick={() => setEditingAddress(false)}
                  >
                    Cancel
                  </button>
                )}
                {!editingAddress && savedAddresses.length > 0 && (
                  <button
                    type="button"
                    className="CartMain-addressChangeBtn"
                    onClick={() => {
                      setEditingAddress(true)
                      setAddressSavedMsg('')
                    }}
                  >
                    Change
                  </button>
                )}
                {!editingAddress && savedAddresses.length === 0 && (
                  <button type="button" onClick={handleManageAddresses} className="CartMain-addrManageLink" style={{ background: 'transparent', border: 0, cursor: 'pointer', font: 'inherit' }}>
                    + Add Saved Address
                  </button>
                )}
              </div>
            </div>

            {addressRoleError && (
              <p className="CartMain-promo-msg CartMain-promo-msg-error" role="alert" style={{ marginBottom: '10px' }}>
                {addressRoleError}
              </p>
            )}

            {editingAddress ? (
              <div className="CartMain-addressPicker">
                {savedAddresses.length > 0 ? (
                  <div className="CartMain-addrList">
                    {savedAddresses.map((addr) => {
                      const isSelected = addr._id === selectedAddressId
                      return (
                        <button
                          key={addr._id}
                          type="button"
                          className={`CartMain-addrCard ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => selectSavedAddress(addr)}
                        >
                          <div className="CartMain-addrTop">
                            <span className="CartMain-addrLabel">{addr.label || 'Home'}</span>
                            {addr.isDefault && <span className="CartMain-addrDef">Default</span>}
                          </div>
                          {addr.fullName && <strong className="CartMain-addrName">{addr.fullName}</strong>}
                          <p className="CartMain-addrText">
                            {[addr.address, addr.city, addr.pinCode].filter(Boolean).join(', ')}
                          </p>
                          {addr.phone && <span className="CartMain-addrPhone">{addr.phone}</span>}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className="CartMain-addressMeta">No saved addresses found yet.</p>
                )}
              </div>
            ) : deliveryAddress ? (
              <div>
                <p className="CartMain-addressSaved">{deliveryAddress}</p>
                {selectedSavedObj?.phone && (
                  <p className="CartMain-addressMeta">
                    {selectedSavedObj.fullName ? `${selectedSavedObj.fullName} • ` : ''}
                    {selectedSavedObj.phone}
                  </p>
                )}
              </div>
            ) : (
              <p className="CartMain-addressMeta">No saved address added yet.</p>
            )}

            {addressSavedMsg && (
              <p className="CartMain-addressMsg">{addressSavedMsg}</p>
            )}
          </div>

          <header className="CartMain-cart-header">
            <h2 className="CartMain-title">
              <Icon name="cart" size={26} className="CartMain-title-icon" />
              Your Cart ({totals.count} {totals.count === 1 ? 'Item' : 'Items'})
            </h2>
            {items.length > 0 && (
              <button type="button" className="CartMain-clear" onClick={clearAll}>
                <Icon name="trash" size={16} /> Clear All
              </button>
            )}
          </header>

          {loading ? (
            <div className="CartMain-empty">
              <h3>Loading your cart...</h3>
            </div>
          ) : items.length === 0 ? (
            <div className="CartMain-empty">
              <div className="CartMain-empty-emoji">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Add some delicious food from our menu or wishlist to get started.</p>
              <Link to="/" className="CartMain-btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                Browse Menu
              </Link>
            </div>
          ) : (
            <ul className="CartMain-list">
              {items.map((item) => (
                <li className="CartMain-item" key={item.id}>
                  <div className="CartMain-item-media">
                    {item.badge && <span className="CartMain-badge">{item.badge}</span>}
                    <img
                      className="CartMain-item-img"
                      src={item.img}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImage(item.emoji) }}
                    />
                  </div>

                  <div className="CartMain-item-info">
                    <h3 className="CartMain-item-name">{item.name}</h3>
                    <div className="CartMain-rating">
                      <Stars rating={item.rating} />
                      <strong>{item.rating > 0 ? item.rating.toFixed(1) : 'New'}</strong>
                      <span className="CartMain-reviews">({item.reviews} Reviews)</span>
                    </div>
                    <p className="CartMain-item-desc">{item.desc}</p>
                  </div>

                  <div className="CartMain-item-price">
                    <div className="CartMain-price-row">
                      <span className="CartMain-price">{money(item.price)}</span>
                      {item.mrp && <span className="CartMain-mrp">{money(item.mrp)}</span>}
                    </div>
                    <span className="CartMain-available">
                      <Icon name="leaf" size={13} /> Available
                    </span>
                  </div>

                  <div className="CartMain-item-actions">
                    <div className="CartMain-qty" role="group" aria-label={`Quantity of ${item.name}`}>
                      <button type="button" className="CartMain-qty-btn" onClick={() => changeQty(item.id, -1)} disabled={item.qty <= 1} aria-label="Decrease quantity">
                        <Icon name="minus" size={14} />
                      </button>
                      <span className="CartMain-qty-value">{item.qty}</span>
                      <button type="button" className="CartMain-qty-btn" onClick={() => changeQty(item.id, 1)} disabled={item.qty >= 10} aria-label="Increase quantity">
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                    <button type="button" className="CartMain-remove" onClick={() => removeItem(item.id)}>
                      <Icon name="trash" size={15} /> Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ===== Sidebar ===== */}
        <aside className="CartMain-side">
          <div className="CartMain-summary">
            <h2 className="CartMain-summary-title">
              <span className="CartMain-summary-icon"><Icon name="tag" size={22} /></span>
              Order Summary
            </h2>

            <dl className="CartMain-summary-rows">
              <div className="CartMain-row"><dt>Items ({totals.count})</dt><dd>{money(totals.subtotal)}</dd></div>
              {totals.discount > 0 && (
                <div className="CartMain-row CartMain-row-discount"><dt>Discount ({coupon.code})</dt><dd>- {money(totals.discount)}</dd></div>
              )}
              <div className="CartMain-row">
                <dt>Delivery Fee</dt>
                <dd>{totals.delivery === 0 && items.length ? 'FREE' : money(totals.delivery)}</dd>
              </div>
              <div className="CartMain-row"><dt>Taxes &amp; Charges</dt><dd>{money(totals.taxes)}</dd></div>
            </dl>

            <div className="CartMain-total">
              <span>Total Amount</span>
              <strong>{money(totals.total)}</strong>
            </div>

            <button type="button" className="CartMain-checkout" onClick={openCheckout} disabled={!items.length || checkoutLoading}>
              <Icon name="lock" size={18} /> {checkoutLoading ? 'Opening Razorpay...' : 'Proceed to Checkout'} <Icon name="arrow" size={18} />
            </button>

            {checkoutError && (
              <p className="CartMain-promo-msg CartMain-promo-msg-error" role="alert" style={{ marginTop: '10px' }}>
                {checkoutError}
              </p>
            )}

            <div className="CartMain-secure">
              <span className="CartMain-secure-icon"><Icon name="shield" size={26} /></span>
              <div>
                <strong>100% Secure Checkout</strong>
                <small>Your information is safe with us</small>
              </div>
            </div>
          </div>

          <div className="CartMain-promo">
            <div className="CartMain-promo-head">
              <span className="CartMain-promo-icon"><Icon name="gift" size={24} /></span>
              <strong>Apply Promo Code</strong>
            </div>
            {coupon ? (
              <div className="CartMain-promo-applied">
                <span><Icon name="check" size={16} /> {coupon.code} applied</span>
                <button type="button" onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <form className="CartMain-promo-form" onSubmit={(e) => { e.preventDefault(); applyCoupon() }}>
                <input
                  className="CartMain-promo-input"
                  type="text"
                  placeholder="Enter Coupon Code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  aria-label="Coupon code"
                />
                <button type="submit" className="CartMain-promo-btn" disabled={couponBusy}>
                  {couponBusy ? 'Checking...' : 'Apply'}
                </button>
              </form>
            )}
            {couponMsg.text && <p className={`CartMain-promo-msg CartMain-promo-msg-${couponMsg.type}`}>{couponMsg.text}</p>}
            {!coupon && activePromos.length > 0 && (
              <div className="CartMain-promo-chips">
                <span className="CartMain-promo-chipsLabel">Available Offers:</span>
                <div className="CartMain-promo-chipsList">
                  {activePromos.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      className="CartMain-promo-chip"
                      onClick={() => applyCoupon(p.code)}
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ===== Payment Processing / Success modal ===== */}
      {step && (
        <div className="CartMain-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && step !== 'processing') setStep(null) }}>
          <div className="CartMain-modal" role="dialog" aria-modal="true" aria-label="Order status">
            {step === 'processing' && (
              <div className="CartMain-state">
                <div className="CartMain-spinner" />
                <h3>Verifying your payment…</h3>
                <p>Please don&apos;t close this window.</p>
              </div>
            )}

            {step === 'success' && orderInfo && (
              <div className="CartMain-state">
                <div className="CartMain-success-icon"><Icon name="check" size={38} /></div>
                <h3>Order placed successfully!</h3>
                <p>Order ID <strong>{orderInfo.id}</strong></p>
                {orderInfo.paymentId && <p>Payment ID <strong>{orderInfo.paymentId}</strong></p>}
                <p>Amount paid <strong>{money(orderInfo.totals.total)}</strong></p>
                <p>Estimated delivery in <strong>30-45 min</strong></p>
                <button type="button" className="CartMain-btn-primary CartMain-btn-block" onClick={finish}>
                  View My Orders
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default CartMain