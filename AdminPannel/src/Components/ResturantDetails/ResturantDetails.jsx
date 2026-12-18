import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiEdit2,
  FiMail,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiSearch,
  FiShield,
  FiStar,
  FiTag,
  FiUser,
  FiCreditCard,
} from "react-icons/fi";
import "./ResturantDetails.css";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

const resolveImg = (src) => {
  if (!src) return "";
  if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) return src;
  return `${API_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;
};

const stripHtml = (html = "") =>
  String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

const maskAccount = (acc) => {
  const s = String(acc || "").trim();
  if (!s) return "—";
  if (s.length <= 4) return s;
  return `${"•".repeat(Math.max(4, s.length - 4))}${s.slice(-4)}`;
};

const ResturantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialStateRestaurant = location.state?.restaurant || null;

  const [restaurant, setRestaurant] = useState(initialStateRestaurant);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [togglingFoodId, setTogglingFoodId] = useState("");
  const [togglingSponsoredId, setTogglingSponsoredId] = useState("");

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const [restRes, foodRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/restaurants/${id}`),
          fetch(`${import.meta.env.VITE_API_URL}/foods?restaurant=${encodeURIComponent(id)}`),
        ]);
        const restJson = await restRes.json().catch(() => ({}));
        const foodJson = await foodRes.json().catch(() => ({}));

        if (!active) return;

        if (!restRes.ok || !restJson.success) {
          throw new Error(restJson.message || "Failed to load restaurant details");
        }

        setRestaurant(restJson.data);
        setFoods(Array.isArray(foodJson.data) ? foodJson.data : []);
      } catch (err) {
        if (active) setError(err.message || "Failed to load restaurant");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [id]);

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods.filter((f) => {
      if (selectedCat !== "All" && f.category !== selectedCat) return false;
      if (statusFilter !== "All" && f.status !== statusFilter) return false;
      if (q) {
        const hay = `${f.name || ""} ${f.category || ""} ${f.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [foods, search, selectedCat, statusFilter]);

  const activeFoodCount = useMemo(() => foods.filter((f) => f.status === "Active").length, [foods]);

  const handleToggleFoodStatus = async (food) => {
    if (!food?._id || togglingFoodId) return;
    try {
      setTogglingFoodId(food._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/foods/${food._id}/status`, {
        method: "PATCH",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.data) {
        setFoods((prev) => prev.map((item) => (item._id === food._id ? { ...item, status: json.data.status } : item)));
      }
    } finally {
      setTogglingFoodId("");
    }
  };

  const handleToggleSponsored = async (food) => {
    if (!food?._id || togglingSponsoredId) return;
    try {
      setTogglingSponsoredId(food._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/foods/${food._id}/sponsored`, {
        method: "PATCH",
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.data) {
        setFoods((prev) =>
          prev.map((item) => (item._id === food._id ? { ...item, sponsored: Boolean(json.data.sponsored) } : item))
        );
      }
    } finally {
      setTogglingSponsoredId("");
    }
  };

  if (loading && !restaurant) {
    return (
      <section className="ResturantDetails">
        <div className="ResturantDetails-loading">Loading restaurant details &amp; menu...</div>
      </section>
    );
  }

  if (error && !restaurant) {
    return (
      <section className="ResturantDetails">
        <div className="ResturantDetails-errorBox">
          <p>{error}</p>
          <button type="button" className="ResturantDetails-backBtn" onClick={() => navigate("/restaurants")}>
            <FiArrowLeft /> Back to Restaurants
          </button>
        </div>
      </section>
    );
  }

  const r = restaurant || {};
  const coverUrl = resolveImg(r.restaurantImage);
  const plainDesc = stripHtml(r.description);

  return (
    <section className="ResturantDetails">
      {/* Top Action Bar */}
      <div className="ResturantDetails-topBar">
        <button type="button" className="ResturantDetails-backBtn" onClick={() => navigate("/restaurants")}>
          <FiArrowLeft /> Back to Restaurants
        </button>
        <div className="ResturantDetails-topActions">
          <span
            className={`ResturantDetails-statusPill ResturantDetails-statusPill--${(r.status || "Pending").toLowerCase()}`}
          >
            {r.status || "Pending"}
          </span>
          <button
            type="button"
            className="ResturantDetails-editBtn"
            onClick={() => navigate(`/restaurants/hire?id=${r._id || id}`, { state: { restaurant: r } })}
          >
            <FiEdit2 /> Edit Restaurant
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <article className="ResturantDetails-hero">
        <div className="ResturantDetails-heroMedia">
          {coverUrl ? (
            <img src={coverUrl} alt={r.restaurantName || "Restaurant"} className="ResturantDetails-heroImg" />
          ) : (
            <div className="ResturantDetails-heroFallback">
              {(r.restaurantName || "R").charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="ResturantDetails-heroBody">
          <div className="ResturantDetails-heroHead">
            <div>
              <div className="ResturantDetails-badges">
                {r.category && (
                  <span className="ResturantDetails-catBadge">
                    <FiTag size={12} /> {r.category}
                  </span>
                )}
                {r.restaurantRef && <span className="ResturantDetails-refBadge">{r.restaurantRef}</span>}
                {r.loginId && <span className="ResturantDetails-loginBadge">ID: {r.loginId}</span>}
              </div>
              <h1 className="ResturantDetails-title">{r.restaurantName || "Restaurant"}</h1>
            </div>
          </div>

          {plainDesc && <p className="ResturantDetails-desc">{plainDesc}</p>}

          <div className="ResturantDetails-metaGrid">
            <div className="ResturantDetails-metaItem">
              <FiUser className="ResturantDetails-metaIcon" />
              <span>Owner: <strong>{r.ownerName || "—"}</strong></span>
            </div>
            <div className="ResturantDetails-metaItem">
              <FiPhone className="ResturantDetails-metaIcon" />
              <span>{`${r.countryCode || ""} ${r.supportNumber || "—"}`.trim()}</span>
            </div>
            <div className="ResturantDetails-metaItem">
              <FiMail className="ResturantDetails-metaIcon" />
              <span>{r.email || "—"}</span>
            </div>
            <div className="ResturantDetails-metaItem">
              <FiMapPin className="ResturantDetails-metaIcon" />
              <span>{[r.address, r.city, r.pinCode].filter(Boolean).join(", ") || "—"}</span>
            </div>
          </div>
        </div>
      </article>

      {/* KPI Strip */}
      <div className="ResturantDetails-kpis">
        <div className="ResturantDetails-kpi">
          <span className="ResturantDetails-kpiLabel">Total Foods Added</span>
          <strong className="ResturantDetails-kpiVal">{foods.length}</strong>
          <small className="ResturantDetails-kpiSub">{activeFoodCount} Active on menu</small>
        </div>
        <div className="ResturantDetails-kpi">
          <span className="ResturantDetails-kpiLabel">UNT Commission</span>
          <strong className="ResturantDetails-kpiVal">{r.commissionPercent ?? 10}%</strong>
          <small className="ResturantDetails-kpiSub">Online order split</small>
        </div>
        <div className="ResturantDetails-kpi">
          <span className="ResturantDetails-kpiLabel">Total Online Sales</span>
          <strong className="ResturantDetails-kpiVal">{formatCurrency(r.totalOnlineSales)}</strong>
          <small className="ResturantDetails-kpiSub">Gross order volume</small>
        </div>
        <div className="ResturantDetails-kpi">
          <span className="ResturantDetails-kpiLabel">Wallet Balance</span>
          <strong className="ResturantDetails-kpiVal">{formatCurrency(r.walletBalance)}</strong>
          <small className="ResturantDetails-kpiSub">Commission paid: {formatCurrency(r.totalCommissionPaid)}</small>
        </div>
      </div>

      {/* Foods Added Section */}
      <section className="ResturantDetails-section">
        <div className="ResturantDetails-sectionHead">
          <div>
            <h2 className="ResturantDetails-sectionTitle">
              <FiPackage /> Foods Added by {r.restaurantName || "Restaurant"} ({foods.length})
            </h2>
            <p className="ResturantDetails-sectionSub">
              All menu items posted by this restaurant account
            </p>
          </div>

          <div className="ResturantDetails-filters">
            <div className="ResturantDetails-searchBox">
              <FiSearch />
              <input
                type="text"
                placeholder="Search food name or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="ResturantDetails-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by food status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="ResturantDetails-catTabs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`ResturantDetails-catTab ${selectedCat === cat ? "is-active" : ""}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredFoods.length === 0 ? (
          <div className="ResturantDetails-empty">
            <p>
              {foods.length === 0
                ? "This restaurant has not added any food items yet."
                : "No food items match your current filter."}
            </p>
          </div>
        ) : (
          <div className="ResturantDetails-foodGrid">
            {filteredFoods.map((food) => {
              const imgUrl = resolveImg((Array.isArray(food.images) && food.images[0]) || food.image);
              const isInactive = food.status !== "Active";
              return (
                <article
                  key={food._id}
                  className={`ResturantDetails-foodCard ${isInactive ? "is-inactive" : ""}`}
                >
                  <div className="ResturantDetails-foodMedia">
                    {imgUrl ? (
                      <img src={imgUrl} alt={food.name} className="ResturantDetails-foodImg" loading="lazy" />
                    ) : (
                      <div className="ResturantDetails-foodFallback">{food.emoji || "🍽️"}</div>
                    )}
                    <span className={`ResturantDetails-vegMark ${food.isVeg === false ? "is-nonveg" : "is-veg"}`} title={food.isVeg === false ? "Non-Veg" : "Veg"}>
                      <span />
                    </span>
                    {food.discount > 0 && (
                      <span className="ResturantDetails-discountBadge">{food.discount}% OFF</span>
                    )}
                    {food.featured && (
                      <span className="ResturantDetails-featuredBadge">Featured</span>
                    )}
                    {food.sponsored && (
                      <span className="ResturantDetails-sponsoredBadge">Sponsored</span>
                    )}
                  </div>

                  <div className="ResturantDetails-foodBody">
                    <div className="ResturantDetails-foodTop">
                      <span className="ResturantDetails-foodCat">{food.category || "General"}</span>
                      <span className="ResturantDetails-foodRating">
                        <FiStar size={12} /> {Number(food.rating || 0) > 0 ? Number(food.rating).toFixed(1) : "New"}
                      </span>
                    </div>

                    <h3 className="ResturantDetails-foodName" title={food.name}>
                      {food.name}
                    </h3>

                    {food.description && (
                      <p className="ResturantDetails-foodDesc">{food.description}</p>
                    )}

                    <div className="ResturantDetails-foodMeta">
                      <div className="ResturantDetails-foodPriceWrap">
                        <strong className="ResturantDetails-foodPrice">{formatCurrency(food.price)}</strong>
                        {food.mrp && food.mrp > food.price && (
                          <span className="ResturantDetails-foodMrp">{formatCurrency(food.mrp)}</span>
                        )}
                      </div>
                      <span className="ResturantDetails-foodStock">Stock: {food.stock ?? 0}</span>
                    </div>

                    <div className="ResturantDetails-foodFooter">
                      <label className="ResturantDetails-switchRow">
                        <span className="ResturantDetails-switchLabel">Active</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!isInactive}
                          aria-label={`Toggle active status for ${food.name}`}
                          disabled={togglingFoodId === food._id}
                          className={`ResturantDetails-switch ResturantDetails-switch--green ${!isInactive ? "is-on" : ""}`}
                          onClick={() => handleToggleFoodStatus(food)}
                        >
                          <span className="ResturantDetails-switchThumb" />
                        </button>
                      </label>

                      <label className="ResturantDetails-switchRow">
                        <span className="ResturantDetails-switchLabel">Sponsored</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(food.sponsored)}
                          aria-label={`Toggle sponsored for ${food.name}`}
                          disabled={togglingSponsoredId === food._id}
                          className={`ResturantDetails-switch ResturantDetails-switch--orange ${food.sponsored ? "is-on" : ""}`}
                          onClick={() => handleToggleSponsored(food)}
                        >
                          <span className="ResturantDetails-switchThumb" />
                        </button>
                      </label>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* KYC & Bank Info */}
      <div className="ResturantDetails-infoGrid">
        <section className="ResturantDetails-infoCard">
          <h3 className="ResturantDetails-infoTitle">
            <FiShield /> Verification &amp; Tax Details
          </h3>
          <dl className="ResturantDetails-dl">
            <div>
              <dt>FSSAI Licence</dt>
              <dd>{r.fssaiNumber || "—"}</dd>
            </div>
            <div>
              <dt>GST Number</dt>
              <dd>{r.gstNumber || "—"}</dd>
            </div>
            <div>
              <dt>PAN Number</dt>
              <dd>{r.panNumber || "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="ResturantDetails-infoCard">
          <h3 className="ResturantDetails-infoTitle">
            <FiCreditCard /> Bank Account Details
          </h3>
          <dl className="ResturantDetails-dl">
            <div>
              <dt>Account Holder</dt>
              <dd>{r.accountHolder || "—"}</dd>
            </div>
            <div>
              <dt>Bank Account No.</dt>
              <dd>{maskAccount(r.bankDetails)}</dd>
            </div>
            <div>
              <dt>IFSC Code</dt>
              <dd>{r.ifscCode || "—"}</dd>
            </div>
          </dl>
        </section>
      </div>
    </section>
  );
};

export default ResturantDetails;
