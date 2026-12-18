import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiMapPin, FiPhone, FiSearch, FiArrowLeft } from "react-icons/fi";
import {
  getWishlistIds,
  toggleWishlistId,
  getCartMap,
  addToCartStorage,
} from "../../utils/shopStorage";
import "./RestaurantDetails.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const toSlug = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const RestaurantDetails = () => {
  const { restaurantSlug } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [vegFilter, setVegFilter] = useState("all"); // 'all' | 'veg' | 'nonveg'
  const [cart, setCart] = useState(() => getCartMap());
  const [wishlistIds, setWishlistIds] = useState(() => getWishlistIds());
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((r) => r.json()),
    ])
      .then(([restJson, foodJson]) => {
        if (!active) return;
        const restList = (Array.isArray(restJson.data) ? restJson.data : []).filter(
          (r) => r.status === "Approved"
        );
        const matched = restList.find(
          (r) =>
            toSlug(r.restaurantName || "") === (restaurantSlug || "").toLowerCase() ||
            r._id === restaurantSlug
        );
        setRestaurant(matched || null);

        const foodList = (Array.isArray(foodJson.data) ? foodJson.data : []).filter(
          (f) => f.status === "Active"
        );
        if (matched) {
          const restFoods = foodList.filter((f) => {
            const rId = typeof f.restaurant === "object" ? f.restaurant?._id : f.restaurant;
            return rId === matched._id;
          });
          setFoods(restFoods);
        } else {
          setFoods([]);
        }
      })
      .catch(() => {
        if (active) {
          setRestaurant(null);
          setFoods([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [restaurantSlug]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(foods.map((f) => f.category).filter(Boolean)));
    return ["All", ...unique];
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods
      .filter((f) => {
        if (selectedCategory !== "All" && f.category !== selectedCategory) return false;
        if (vegFilter === "veg" && f.isVeg === false) return false;
        if (vegFilter === "nonveg" && f.isVeg !== false) return false;
        if (q && !(f.name || "").toLowerCase().includes(q) && !(f.description || "").toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }, [foods, selectedCategory, vegFilter, search]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleWishlist = (food) => {
    if (!food?._id) return;
    const { ids, added } = toggleWishlistId(food._id);
    setWishlistIds(ids);
    setToast(added ? `${food.name} added to wishlist` : `${food.name} removed from wishlist`);
  };

  const updateCart = (id, delta) => {
    const next = addToCartStorage(id, delta);
    setCart(next);
  };

  const finalPriceOf = (f) =>
    f.discount > 0 ? Math.round(f.price * (1 - f.discount / 100)) : Number(f.price || 0);

  if (loading) {
    return (
      <div className="RestPage">
        <div className="RestPage__state">Loading restaurant menu...</div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="RestPage">
        <div className="RestPage__state">
          <h2>Restaurant not found</h2>
          <p>This restaurant may not be approved or available right now.</p>
          <Link to="/restaurant-list" className="RestPage__backBtn">
            <FiArrowLeft /> Browse All Restaurants
          </Link>
        </div>
      </div>
    );
  }

  const heroImg = resolveImageUrl(
    restaurant.restaurantImage ||
      (foods[0] && ((Array.isArray(foods[0].images) && foods[0].images[0]) || foods[0].image)) ||
      ""
  );

  return (
    <div className="RestPage">
      <nav className="RestPage__breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to="/restaurant-list">Restaurants</Link> /{" "}
        <strong>{restaurant.restaurantName}</strong>
      </nav>

      {/* Premium Restaurant Header */}
      <header className="RestPage__hero">
        <div className="RestPage__heroMedia">
          {heroImg ? (
            <img src={heroImg} alt={restaurant.restaurantName} />
          ) : (
            <span className="RestPage__heroFallback">
              {(restaurant.restaurantName || "R").charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="RestPage__heroBody">
          <div className="RestPage__heroTop">
            {restaurant.category && (
              <span className="RestPage__catBadge">{restaurant.category}</span>
            )}
            <span className="RestPage__countBadge">
              {foods.length} {foods.length === 1 ? "Dish" : "Dishes"} Available
            </span>
          </div>

          <h1 className="RestPage__title">{restaurant.restaurantName}</h1>

          <div className="RestPage__meta">
            <span className="RestPage__metaItem">
              <FiMapPin size={15} />
              {[restaurant.address, restaurant.city, restaurant.pinCode].filter(Boolean).join(", ") ||
                restaurant.city ||
                "India"}
            </span>
            {restaurant.supportNumber && (
              <span className="RestPage__metaItem">
                <FiPhone size={15} />
                {restaurant.supportNumber}
              </span>
            )}
          </div>

          {restaurant.description && (
            <div
              className="RestPage__desc"
              dangerouslySetInnerHTML={{ __html: restaurant.description }}
            />
          )}
        </div>
      </header>

      {/* Menu Controls */}
      <section className="RestPage__controls">
        <div className="RestPage__search">
          <FiSearch size={18} />
          <input
            type="search"
            placeholder={`Search dishes at ${restaurant.restaurantName}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="RestPage__filterRow">
          <div className="RestPage__tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`RestPage__tab ${selectedCategory === cat ? "is-active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="RestPage__vegGroup">
            {[
              { id: "all", label: "All" },
              { id: "veg", label: "Pure Veg" },
              { id: "nonveg", label: "Non-Veg" },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                className={`RestPage__vegBtn ${vegFilter === v.id ? "is-active" : ""}`}
                onClick={() => setVegFilter(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Foods Grid */}
      <section className="RestPage__menu">
        <h2 className="RestPage__sectionTitle">
          Full Menu <span>({filteredFoods.length})</span>
        </h2>

        {filteredFoods.length === 0 ? (
          <div className="RestPage__empty">
            <p>No dishes match your filter.</p>
          </div>
        ) : (
          <div className="RestPage__grid">
            {filteredFoods.map((food) => {
              const img = resolveImageUrl(
                (Array.isArray(food.images) && food.images[0]) || food.image
              );
              const finalPrice = finalPriceOf(food);
              const dishUrl = `/${toSlug(food.category || "food")}/${toSlug(food.name || food._id)}`;
              const qty = cart[food._id] || 0;
              const isWishlisted = wishlistIds.includes(food._id);

              return (
                <article
                  className={`RestPage__dishCard ${food.featured ? "is-featured" : ""}`}
                  key={food._id}
                >
                  <div className="RestPage__dishMediaWrap">
                    <Link to={dishUrl} className="RestPage__dishMedia">
                      {img ? (
                        <img src={img} alt={food.name} loading="lazy" />
                      ) : (
                        <span className="RestPage__dishFallback">
                          {(food.name || "?").charAt(0).toUpperCase()}
                        </span>
                      )}
                      {food.discount > 0 && (
                        <span className="RestPage__offBadge">{food.discount}% OFF</span>
                      )}
                    </Link>

                    <button
                      type="button"
                      className={`RestPage__wishBtn ${isWishlisted ? "is-active" : ""}`}
                      onClick={() => toggleWishlist(food)}
                      aria-label={
                        isWishlisted
                          ? `Remove ${food.name} from wishlist`
                          : `Add ${food.name} to wishlist`
                      }
                      aria-pressed={isWishlisted}
                      title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="17"
                        height="17"
                        fill={isWishlisted ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                  </div>

                  <div className="RestPage__dishBody">
                    <div className="RestPage__dishTop">
                      <span
                        className={`RestPage__vegDot ${food.isVeg !== false ? "is-veg" : "is-nonveg"}`}
                        title={food.isVeg !== false ? "Veg" : "Non-Veg"}
                      />
                      <span className="RestPage__dishCat">{food.category}</span>
                      {food.featured && <span className="RestPage__featBadge">★ Featured</span>}
                      <span className="RestPage__dishRating">
                        ★ {Number(food.rating || 0) > 0 ? Number(food.rating).toFixed(1) : "New"}
                      </span>
                    </div>

                    <Link to={dishUrl} className="RestPage__dishTitleLink">
                      <h3 className="RestPage__dishName">{food.name}</h3>
                    </Link>

                    {food.description && (
                      <p className="RestPage__dishDesc">{food.description}</p>
                    )}

                    <div className="RestPage__dishFooter">
                      <div className="RestPage__priceWrap">
                        <strong className="RestPage__price">
                          ₹{finalPrice.toLocaleString("en-IN")}
                        </strong>
                        {food.discount > 0 && (
                          <s className="RestPage__orig">
                            ₹{Number(food.price).toLocaleString("en-IN")}
                          </s>
                        )}
                      </div>

                      {qty > 0 ? (
                        <div className="RestPage__counter">
                          <button type="button" onClick={() => updateCart(food._id, -1)}>
                            −
                          </button>
                          <span>{qty}</span>
                          <button type="button" onClick={() => updateCart(food._id, 1)}>
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="RestPage__addBtn"
                          onClick={() => updateCart(food._id, 1)}
                        >
                          ADD
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {toast && (
        <div className="RestPage__toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
};

export default RestaurantDetails;
