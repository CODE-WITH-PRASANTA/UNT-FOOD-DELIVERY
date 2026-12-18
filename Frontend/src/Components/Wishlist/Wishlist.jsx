import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiShoppingCart,
  FiTrash2,
  FiHeart,
  FiTag,
} from "react-icons/fi";
import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaLeaf,
} from "react-icons/fa";
import {
  getWishlistIds,
  removeWishlistId,
  clearWishlistIds,
  addToCartStorage,
} from "../../utils/shopStorage";
import "./Wishlist.css";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) {
    return img;
  }
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const toSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='#fff1e6'/><text x='50%' y='52%' text-anchor='middle' font-family='Arial' font-size='20' fill='#f26a1b'>UNT Food</text></svg>"
  );

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const renderStars = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i += 1) {
    if (rating >= i) {
      stars.push(<FaStar key={i} />);
    } else if (rating >= i - 0.5) {
      stars.push(<FaStarHalfAlt key={i} />);
    } else {
      stars.push(<FaRegStar key={i} />);
    }
  }
  return stars;
};

const Wishlist = () => {
  const [wishlistIds, setWishlistIds] = useState(() => getWishlistIds());
  const [allFoods, setAllFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/foods`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const list = (Array.isArray(json.data) ? json.data : []).filter(
          (f) => f.status === "Active"
        );
        setAllFoods(list);
      })
      .catch(() => {
        if (active) setAllFoods([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const sync = () => setWishlistIds(getWishlistIds());
    window.addEventListener("unt-wishlist-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("unt-wishlist-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const items = useMemo(() => {
    if (!wishlistIds.length || !allFoods.length) return [];
    const byId = new Map(allFoods.map((f) => [f._id, f]));
    return wishlistIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((f) => {
        const basePrice = Number(f.price || 0);
        const disc = Number(f.discount || 0);
        const finalPrice =
          disc > 0 ? Math.round(basePrice * (1 - disc / 100)) : basePrice;
        const rawImg =
          (Array.isArray(f.images) && f.images[0]) || f.image || "";
        const restName = f.restaurant?.restaurantName || "";
        const restCity = f.restaurant?.city || "";
        const catSlug = toSlug(f.category || "food");
        const foodSlug = toSlug(f.name || f._id);

        return {
          id: f._id,
          name: f.name,
          category: f.category || "Special",
          restaurantLabel: [restName, restCity].filter(Boolean).join(" • "),
          description:
            f.description?.trim() ||
            `${f.category || "Dish"}${restName ? ` from ${restName}` : ""}`,
          rating: Number(f.rating || 0),
          reviews: f.reviews || "100+",
          price: finalPrice,
          oldPrice: disc > 0 ? basePrice : null,
          discount: disc > 0 ? `${disc}% OFF` : null,
          available: f.isAvailable !== false && (f.stock === undefined || f.stock > 0),
          image: resolveImageUrl(rawImg) || FALLBACK_IMAGE,
          url: `/${catSlug}/${foodSlug}`,
        };
      });
  }, [wishlistIds, allFoods]);

  const totalItems = items.length;
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  );

  const removeItem = (id, name) => {
    const next = removeWishlistId(id);
    setWishlistIds(next);
    if (name) setToast(`${name} removed from wishlist`);
  };

  const moveToCart = (item) => {
    addToCartStorage(item.id, 1);
    const next = removeWishlistId(item.id);
    setWishlistIds(next);
    setToast(`${item.name} moved to cart`);
  };

  const clearWishlist = () => {
    clearWishlistIds();
    setWishlistIds([]);
    setToast("Wishlist cleared");
  };

  return (
    <section className="wishlist">
      <div className="wishlist-container">
        {/* ================= LIST CARD ================= */}
        <div className="wishlist-list-card">
          <div className="wishlist-header">
            <h2 className="wishlist-title">
              <FiHeart className="wishlist-title-icon" />
              My Wishlist ({totalItems} {totalItems === 1 ? "Item" : "Items"})
            </h2>

            <button
              type="button"
              className="wishlist-clear-link"
              onClick={clearWishlist}
              disabled={totalItems === 0}
            >
              <FiTrash2 />
              <span>Clear All</span>
            </button>
          </div>

          {loading ? (
            <div className="wishlist-empty">
              <p className="wishlist-empty-text">Loading your wishlist...</p>
            </div>
          ) : totalItems === 0 ? (
            <div className="wishlist-empty">
              <div className="wishlist-empty-icon">
                <FiHeart />
              </div>
              <h3 className="wishlist-empty-title">Your wishlist is empty</h3>
              <p className="wishlist-empty-text">
                Tap the heart icon on any dish you love and it will show up here.
              </p>
              <Link to="/" className="wishlist-empty-btn">
                Browse Menu
              </Link>
            </div>
          ) : (
            <ul className="wishlist-items">
              {items.map((item) => (
                <li className="wishlist-item" key={item.id}>
                  {/* Image */}
                  <Link to={item.url} className="wishlist-item-image-wrap">
                    {item.discount && (
                      <span className="wishlist-discount-badge">
                        {item.discount}
                      </span>
                    )}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="wishlist-item-image"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  </Link>

                  {/* Info */}
                  <div className="wishlist-item-info">
                    <Link to={item.url} className="wishlist-item-nameLink">
                      <h3 className="wishlist-item-name">{item.name}</h3>
                    </Link>

                    <div className="wishlist-item-rating">
                      <span
                        className="wishlist-stars"
                        aria-label={`Rated ${item.rating} out of 5`}
                      >
                        {renderStars(item.rating)}
                      </span>
                      <span className="wishlist-rating-value">
                        {item.rating > 0 ? item.rating.toFixed(1) : 'New'}
                      </span>
                      {item.restaurantLabel && (
                        <span className="wishlist-rating-count">
                          • {item.restaurantLabel}
                        </span>
                      )}
                    </div>

                    <p className="wishlist-item-desc">{item.description}</p>
                  </div>

                  {/* Price */}
                  <div className="wishlist-item-price-box">
                    <div className="wishlist-item-price-row">
                      <span className="wishlist-item-price">
                        {formatPrice(item.price)}
                      </span>
                      {item.oldPrice && (
                        <span className="wishlist-item-old-price">
                          {formatPrice(item.oldPrice)}
                        </span>
                      )}
                    </div>

                    <span
                      className={`wishlist-status ${
                        item.available
                          ? "wishlist-status-available"
                          : "wishlist-status-out"
                      }`}
                    >
                      <FaLeaf className="wishlist-status-icon" />
                      {item.available ? "Available" : "Out of Stock"}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="wishlist-item-actions">
                    <button
                      type="button"
                      className="wishlist-move-btn"
                      onClick={() => moveToCart(item)}
                      disabled={!item.available}
                    >
                      <FiShoppingCart />
                      <span>Move to Cart</span>
                    </button>

                    <button
                      type="button"
                      className="wishlist-delete-btn"
                      onClick={() => removeItem(item.id, item.name)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      title="Remove from wishlist"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ================= SUMMARY CARD ================= */}
        <aside className="wishlist-summary-card">
          <div className="wishlist-summary-head">
            <span className="wishlist-summary-icon">
              <FiTag />
            </span>
            <h2 className="wishlist-summary-title">Wishlist Summary</h2>
          </div>

          <div className="wishlist-summary-row">
            <span className="wishlist-summary-label">Total Items</span>
            <span className="wishlist-summary-value">
              {totalItems} {totalItems === 1 ? "Item" : "Items"}
            </span>
          </div>

          <div className="wishlist-summary-row wishlist-summary-row-total">
            <span className="wishlist-summary-label">Total Price</span>
            <span className="wishlist-summary-total">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <Link to="/cart" className="wishlist-summary-cart-btn">
            <FiShoppingCart />
            <span>View Cart</span>
          </Link>

          <button
            type="button"
            className="wishlist-summary-clear-btn"
            onClick={clearWishlist}
            disabled={totalItems === 0}
          >
            <FiTrash2 />
            <span>Clear Wishlist</span>
          </button>

          <div className="wishlist-note">
            <span className="wishlist-note-icon">
              <FiTag />
            </span>
            <div className="wishlist-note-text">
              <strong className="wishlist-note-title">Save for later!</strong>
              <span className="wishlist-note-desc">
                Move any dish to your cart whenever you are ready to order.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {toast && (
        <div className="wishlist-toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
};

export default Wishlist;
