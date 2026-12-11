import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiMapPin, FiSearch, FiArrowRight } from "react-icons/fi";
import "./CategoryRestaurants.css";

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

const CategoryRestaurants = () => {
  const { categorySlug } = useParams();

  const [categoryInfo, setCategoryInfo] = useState(null);
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedCity, setSelectedCity] = useState(
    () => localStorage.getItem("unt_selected_location") || "Select Location"
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncLocation = (e) => {
      const next = e?.detail || localStorage.getItem("unt_selected_location") || "Select Location";
      setSelectedCity(next);
    };
    window.addEventListener("unt-location-changed", syncLocation);
    window.addEventListener("storage", syncLocation);
    return () => {
      window.removeEventListener("unt-location-changed", syncLocation);
      window.removeEventListener("storage", syncLocation);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/food-categories`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((r) => r.json()),
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((r) => r.json()),
    ])
      .then(([catJson, foodJson, restJson]) => {
        if (!active) return;

        const catList = Array.isArray(catJson.data) ? catJson.data : [];
        const matchedCat = catList.find(
          (c) =>
            (c.slug && c.slug.toLowerCase() === (categorySlug || "").toLowerCase()) ||
            toSlug(c.name) === (categorySlug || "").toLowerCase()
        );
        setCategoryInfo(matchedCat || null);

        const foodList = Array.isArray(foodJson.data) ? foodJson.data : [];
        const catFoods = foodList.filter(
          (f) =>
            f.status === "Active" &&
            toSlug(f.category || "") === (categorySlug || "").toLowerCase()
        );
        setFoods(catFoods);

        const restList = Array.isArray(restJson.data) ? restJson.data : [];
        setRestaurants(restList.filter((r) => r.status === "Approved"));
      })
      .catch(() => {
        if (active) {
          setFoods([]);
          setRestaurants([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug]);

  const handleCitySelect = (city) => {
    if (!city || city === "All Locations" || city === "Select Location") {
      localStorage.removeItem("unt_selected_location");
      setSelectedCity("Select Location");
      window.dispatchEvent(new CustomEvent("unt-location-changed", { detail: "Select Location" }));
    } else {
      localStorage.setItem("unt_selected_location", city);
      setSelectedCity(city);
      window.dispatchEvent(new CustomEvent("unt-location-changed", { detail: city }));
    }
  };

  // Group category foods by their restaurant
  const restaurantCards = useMemo(() => {
    const restMap = new Map();
    for (const r of restaurants) {
      restMap.set(r._id, r);
    }

    const grouped = new Map();
    for (const f of foods) {
      const restId = typeof f.restaurant === "object" ? f.restaurant?._id : f.restaurant;
      if (!restId) continue;
      const restDoc = restMap.get(restId) || (typeof f.restaurant === "object" ? f.restaurant : null);
      if (!restDoc) continue;

      if (!grouped.has(restId)) {
        grouped.set(restId, {
          restaurant: restDoc,
          dishes: [],
        });
      }
      grouped.get(restId).dishes.push(f);
    }

    const hasCity =
      selectedCity &&
      selectedCity !== "Select Location" &&
      selectedCity !== "All Locations";
    const cityLower = hasCity ? selectedCity.trim().toLowerCase() : "";
    const q = search.trim().toLowerCase();

    return Array.from(grouped.values()).filter(({ restaurant, dishes }) => {
      if (hasCity) {
        const rCity = (restaurant.city || "").toLowerCase();
        const rAddr = (restaurant.address || "").toLowerCase();
        if (!rCity.includes(cityLower) && !rAddr.includes(cityLower)) return false;
      }
      if (q) {
        const matchRest = (restaurant.restaurantName || "").toLowerCase().includes(q);
        const matchDish = dishes.some((d) => (d.name || "").toLowerCase().includes(q));
        return matchRest || matchDish;
      }
      return true;
    });
  }, [foods, restaurants, selectedCity, search]);

  const displayCategoryName =
    categoryInfo?.name ||
    (categorySlug || "Category")
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  const catImage = resolveImageUrl(
    (Array.isArray(categoryInfo?.images) && categoryInfo.images[0]) || categoryInfo?.image
  );

  return (
    <div className="CategoryPage">
      {/* Hero Banner */}
      <section className="CategoryPage__hero">
        <div className="CategoryPage__heroInner">
          <div className="CategoryPage__heroText">
            <nav className="CategoryPage__breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link> / <span>{displayCategoryName}</span>
            </nav>
            <h1 className="CategoryPage__title">{displayCategoryName}</h1>
            <p className="CategoryPage__subtitle">
              {loading
                ? "Finding restaurants..."
                : `${restaurantCards.length} ${restaurantCards.length === 1 ? "restaurant" : "restaurants"} serving ${displayCategoryName}${
                    selectedCity && selectedCity !== "Select Location" && selectedCity !== "All Locations"
                      ? ` in ${selectedCity}`
                      : ""
                  }`}
            </p>
          </div>
          {catImage && (
            <div className="CategoryPage__heroMedia">
              <img src={catImage} alt={displayCategoryName} />
            </div>
          )}
        </div>
      </section>

      {/* Search Bar */}
      <section className="CategoryPage__controls">
        <div className="CategoryPage__searchBox">
          <FiSearch size={18} />
          <input
            type="search"
            placeholder={`Search restaurants or ${displayCategoryName} dishes...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Restaurant Cards */}
      <section className="CategoryPage__content">
        {loading ? (
          <div className="CategoryPage__empty">Loading restaurants...</div>
        ) : restaurantCards.length === 0 ? (
          <div className="CategoryPage__empty">
            <h3>No restaurants found for {displayCategoryName}</h3>
            <p>
              {selectedCity && selectedCity !== "Select Location" && selectedCity !== "All Locations"
                ? `No approved restaurants serve ${displayCategoryName} in ${selectedCity} yet.`
                : `No approved restaurants currently have ${displayCategoryName} dishes.`}
            </p>
            {selectedCity && selectedCity !== "Select Location" && selectedCity !== "All Locations" && (
              <button
                type="button"
                className="CategoryPage__resetBtn"
                onClick={() => handleCitySelect("All Locations")}
              >
                Show All Locations
              </button>
            )}
          </div>
        ) : (
          <div className="CategoryPage__grid">
            {restaurantCards.map(({ restaurant, dishes }) => (
              <article className="CategoryPage__card" key={restaurant._id}>
                <div className="CategoryPage__cardHead">
                  <div>
                    <h2 className="CategoryPage__restName">{restaurant.restaurantName}</h2>
                    <p className="CategoryPage__restLoc">
                      <FiMapPin size={14} />
                      <span>
                        {[restaurant.address, restaurant.city].filter(Boolean).join(", ") ||
                          restaurant.city ||
                          "India"}
                      </span>
                    </p>
                  </div>
                  <span className="CategoryPage__dishCount">
                    {dishes.length} {dishes.length === 1 ? "dish" : "dishes"}
                  </span>
                </div>

                <div className="CategoryPage__dishList">
                  {dishes.map((dish) => {
                    const img = resolveImageUrl(
                      (Array.isArray(dish.images) && dish.images[0]) || dish.image
                    );
                    const finalPrice =
                      dish.discount > 0
                        ? Math.round(dish.price * (1 - dish.discount / 100))
                        : Number(dish.price || 0);
                    const dishUrl = `/${toSlug(dish.category || categorySlug)}/${toSlug(dish.name || dish._id)}`;

                    return (
                      <Link to={dishUrl} className="CategoryPage__dishItem" key={dish._id}>
                        <div className="CategoryPage__dishThumb">
                          {img ? (
                            <img src={img} alt={dish.name} />
                          ) : (
                            <span>{(dish.name || "?").charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="CategoryPage__dishInfo">
                          <strong>{dish.name}</strong>
                          <div className="CategoryPage__dishPriceRow">
                            <span className="CategoryPage__dishPrice">
                              ₹{finalPrice.toLocaleString("en-IN")}
                            </span>
                            {dish.discount > 0 && (
                              <>
                                <s className="CategoryPage__dishOrig">
                                  ₹{Number(dish.price).toLocaleString("en-IN")}
                                </s>
                                <span className="CategoryPage__dishOff">{dish.discount}% OFF</span>
                              </>
                            )}
                          </div>
                        </div>
                        <FiArrowRight className="CategoryPage__dishArrow" size={16} />
                      </Link>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryRestaurants;
