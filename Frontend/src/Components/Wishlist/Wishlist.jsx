import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";

import {
  FiShoppingCart,
  FiTrash2,
  FiHeart,
  FiTag,
  FiArrowRight,
} from "react-icons/fi";

import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaLeaf,
  FaGift,
} from "react-icons/fa";

import "./Wishlist.css";

/* Replace the image URLs with your own local assets, e.g.
   import pizza from "../../assets/pizza.jpg"  ->  image: pizza */
const INITIAL_ITEMS = [
  {
    id: 1,
    name: "Margherita Pizza",
    description: "Classic cheese pizza with fresh basil.",
    rating: 4.6,
    reviews: "1.2k",
    price: 239,
    oldPrice: 299,
    discount: "20% OFF",
    available: true,
    liked: true,
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=300&q=70",
  },
  {
    id: 2,
    name: "Cheese Burger",
    description: "Juicy burger with melted cheese.",
    rating: 4.5,
    reviews: "980",
    price: 169,
    oldPrice: 199,
    discount: "15% OFF",
    available: true,
    liked: false,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=70",
  },
  {
    id: 3,
    name: "French Fries",
    description: "Crispy golden fries.",
    rating: 4.4,
    reviews: "720",
    price: 99,
    oldPrice: null,
    discount: null,
    available: true,
    liked: true,
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=300&q=70",
  },
  {
    id: 4,
    name: "Pasta Alfredo",
    description: "Creamy white sauce pasta.",
    rating: 4.6,
    reviews: "850",
    price: 249,
    oldPrice: null,
    discount: null,
    available: true,
    liked: false,
    image:
      "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=300&q=70",
  },
  {
    id: 5,
    name: "Cold Coffee",
    description: "Chilled & refreshing coffee.",
    rating: 4.5,
    reviews: "671",
    price: 99,
    oldPrice: null,
    discount: null,
    available: true,
    liked: true,
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=300&q=70",
  },
];

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='#fff1e6'/><text x='50%' y='52%' text-anchor='middle' font-family='Arial' font-size='20' fill='#f26a1b'>UNT Food</text></svg>"
  );

const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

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
  const [items, setItems] = useState(INITIAL_ITEMS);

  const totalItems = items.length;

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  );

  const toggleLike = (id) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, liked: !item.liked } : item
      )
    );
  };

  const removeItem = (id) => {
    setItems((previous) => previous.filter((item) => item.id !== id));
  };

  const clearWishlist = () => {
    setItems([]);
  };

  return (
    <section className="wishlist">
      <div className="wishlist-container">
        {/* ================= LIST CARD ================= */}
        <div className="wishlist-list-card">
          <div className="wishlist-header">
            <h2 className="wishlist-title">
              <FiShoppingCart className="wishlist-title-icon" />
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

          {totalItems === 0 ? (
            <div className="wishlist-empty">
              <div className="wishlist-empty-icon">
                <FiHeart />
              </div>
              <h3 className="wishlist-empty-title">Your wishlist is empty</h3>
              <p className="wishlist-empty-text">
                Save the dishes you love and they will show up here.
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
                  <div className="wishlist-item-image-wrap">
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
                  </div>

                  {/* Info */}
                  <div className="wishlist-item-info">
                    <h3 className="wishlist-item-name">{item.name}</h3>

                    <div className="wishlist-item-rating">
                      <span
                        className="wishlist-stars"
                        aria-label={`Rated ${item.rating} out of 5`}
                      >
                        {renderStars(item.rating)}
                      </span>
                      <span className="wishlist-rating-value">
                        {item.rating}
                      </span>
                      <span className="wishlist-rating-count">
                        ({item.reviews} Reviews)
                      </span>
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
                      className={`wishlist-heart-btn ${
                        item.liked ? "wishlist-heart-btn-active" : ""
                      }`}
                      onClick={() => toggleLike(item.id)}
                      aria-pressed={item.liked}
                      aria-label={
                        item.liked
                          ? `Unlike ${item.name}`
                          : `Like ${item.name}`
                      }
                    >
                      <FiHeart />
                    </button>

                    <button
                      type="button"
                      className="wishlist-delete-btn"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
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
                Your favourite items are safe here.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* ================= BANNER ================= */}
      <div className="wishlist-banner">
        <div className="wishlist-banner-gift">
          <FaGift />
        </div>

        <div className="wishlist-banner-text">
          <h3 className="wishlist-banner-title">Don&apos;t Miss Out!</h3>
          <p className="wishlist-banner-desc">
            Turn your wishlist into happiness. Shop now and enjoy great deals!
          </p>
        </div>

        <Link to="/" className="wishlist-banner-btn">
          <span>Continue Shopping</span>
          <FiArrowRight />
        </Link>
      </div>
    </section>
  );
};

export default Wishlist;