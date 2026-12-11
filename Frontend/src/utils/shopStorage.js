const WISHLIST_KEY = 'unt_wishlist_ids'
const CART_KEY = 'unt_cart'

export const getWishlistIds = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

export const setWishlistIds = (ids) => {
  const unique = Array.from(new Set((Array.isArray(ids) ? ids : []).filter(Boolean)))
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(unique))
    window.dispatchEvent(new CustomEvent('unt-wishlist-changed', { detail: unique }))
  } catch {
    // ignore storage errors
  }
  return unique
}

export const toggleWishlistId = (id) => {
  if (!id) return { ids: getWishlistIds(), added: false }
  const current = getWishlistIds()
  const exists = current.includes(id)
  const next = exists ? current.filter((item) => item !== id) : [...current, id]
  return { ids: setWishlistIds(next), added: !exists }
}

export const removeWishlistId = (id) => {
  const next = getWishlistIds().filter((item) => item !== id)
  return setWishlistIds(next)
}

export const clearWishlistIds = () => setWishlistIds([])

export const getCartMap = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const clean = {}
    for (const [key, val] of Object.entries(parsed)) {
      const qty = Number(val)
      if (key && Number.isFinite(qty) && qty > 0) clean[key] = Math.floor(qty)
    }
    return clean
  } catch {
    return {}
  }
}

export const setCartMap = (map) => {
  const clean = {}
  if (map && typeof map === 'object') {
    for (const [key, val] of Object.entries(map)) {
      const qty = Number(val)
      if (key && Number.isFinite(qty) && qty > 0) clean[key] = Math.floor(qty)
    }
  }
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(clean))
    window.dispatchEvent(new CustomEvent('unt-cart-changed', { detail: clean }))
  } catch {
    // ignore storage errors
  }
  return clean
}

export const addToCartStorage = (id, delta = 1) => {
  if (!id) return getCartMap()
  const current = getCartMap()
  const nextQty = (current[id] || 0) + delta
  if (nextQty <= 0) {
    delete current[id]
  } else {
    current[id] = Math.min(20, nextQty)
  }
  return setCartMap(current)
}

export const clearCartStorage = () => setCartMap({})

export const getCartTotalCount = (map = getCartMap()) =>
  Object.values(map).reduce((sum, qty) => sum + (Number(qty) || 0), 0)
