import React, { useEffect, useMemo, useState } from "react";
import {
  FiAward,
  FiCheckCircle,
  FiClock,
  FiMessageSquare,
  FiSearch,
  FiStar,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import "./FoodReviews.css";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

const resolveImg = (src) => {
  if (!src) return "";
  if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) return src;
  return `${API_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;
};

const renderStars = (rating) => {
  const r = Math.round(Number(rating || 0));
  return [1, 2, 3, 4, 5].map((n) => (
    <span key={n} className={`FoodReviews-star ${n <= r ? "is-filled" : ""}`}>
      ★
    </span>
  ));
};

const FoodReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/food-reviews/my`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (!json.success) throw new Error(json.message || "Failed to load reviews");
        setReviews(Array.isArray(json.data) ? json.data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load reviews");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const pubList = reviews.filter((r) => r.isPublished);
    const published = pubList.length;
    const pending = total - published;
    const avgRating =
      published > 0
        ? Math.round(
            (pubList.reduce((sum, r) => sum + Number(r.rating || 0), 0) / published) * 10
          ) / 10
        : 0;
    return { total, published, pending, avgRating };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (filter === "Published" && !r.isPublished) return false;
      if (filter === "Pending" && r.isPublished) return false;
      if (ratingFilter !== "All" && Math.round(Number(r.rating || 0)) !== Number(ratingFilter)) {
        return false;
      }
      if (q) {
        const hay = `${r.food?.name || ""} ${r.food?.category || ""} ${r.customerName || ""} ${
          r.comment || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reviews, filter, ratingFilter, search]);

  const handleTogglePublish = async (rev) => {
    if (!rev?._id || busyId) return;
    try {
      setBusyId(rev._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-reviews/${rev._id}/publish`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to update");
      const nextPub = Boolean(json.data?.isPublished);
      setReviews((prev) =>
        prev.map((item) => {
          if (item._id === rev._id) {
            return {
              ...item,
              isPublished: nextPub,
              food: item.food ? { ...item.food, rating: json.foodRating ?? item.food.rating } : item.food,
            };
          }
          if (item.food?._id && item.food._id === rev.food?._id && json.foodRating !== undefined) {
            return { ...item, food: { ...item.food, rating: json.foodRating } };
          }
          return item;
        })
      );
      setToast(nextPub ? "Review published on food page!" : "Review moved back to pending.");
    } catch (err) {
      setToast(err.message || "Could not update review");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (rev) => {
    if (!rev?._id || busyId) return;
    try {
      setBusyId(rev._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/food-reviews/${rev._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to delete");
      setReviews((prev) => {
        const remaining = prev.filter((item) => item._id !== rev._id);
        return remaining.map((item) =>
          item.food?._id && item.food._id === rev.food?._id && json.foodRating !== undefined
            ? { ...item, food: { ...item.food, rating: json.foodRating } }
            : item
        );
      });
      setToast("Review removed.");
    } catch (err) {
      setToast(err.message || "Could not delete review");
    } finally {
      setBusyId("");
    }
  };

  const tabs = [
    { key: "All", label: "All", count: stats.total },
    { key: "Pending", label: "Pending", count: stats.pending },
    { key: "Published", label: "Published", count: stats.published },
  ];

  return (
    <section className="FoodReviews">
      {/* Header Banner */}
      <header className="FoodReviews-banner">
        <div className="FoodReviews-bannerLeft">
          <span className="FoodReviews-bannerIcon">
            <FiMessageSquare size={22} />
          </span>
          <div>
            <h1 className="FoodReviews-title">Food Reviews</h1>
            <p className="FoodReviews-sub">
              Moderate customer feedback and publish verified reviews to your menu pages
            </p>
          </div>
        </div>

        <div className="FoodReviews-bannerBadge">
          <FiAward size={18} />
          <div>
            <span className="FoodReviews-bannerBadgeLabel">Storefront Rating</span>
            <strong className="FoodReviews-bannerBadgeVal">
              {stats.avgRating > 0 ? `★ ${stats.avgRating.toFixed(1)} / 5.0` : "No ratings yet"}
            </strong>
          </div>
        </div>
      </header>

      {/* KPI Strip */}
      <div className="FoodReviews-stats">
        <article className="FoodReviews-statCard">
          <div className="FoodReviews-statIcon is-slate">
            <FiMessageSquare size={18} />
          </div>
          <div>
            <span className="FoodReviews-statLabel">Total Reviews</span>
            <strong className="FoodReviews-statVal">{stats.total}</strong>
          </div>
        </article>

        <article className="FoodReviews-statCard">
          <div className="FoodReviews-statIcon is-green">
            <FiCheckCircle size={18} />
          </div>
          <div>
            <span className="FoodReviews-statLabel">Published</span>
            <strong className="FoodReviews-statVal">{stats.published}</strong>
          </div>
        </article>

        <article className="FoodReviews-statCard">
          <div className="FoodReviews-statIcon is-amber">
            <FiClock size={18} />
          </div>
          <div>
            <span className="FoodReviews-statLabel">Pending Approval</span>
            <strong className="FoodReviews-statVal">{stats.pending}</strong>
          </div>
        </article>

        <article className="FoodReviews-statCard">
          <div className="FoodReviews-statIcon is-orange">
            <FiStar size={18} />
          </div>
          <div>
            <span className="FoodReviews-statLabel">Avg. Published</span>
            <strong className="FoodReviews-statVal">
              {stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "—"}
            </strong>
          </div>
        </article>
      </div>

      {/* Filter Toolbar */}
      <div className="FoodReviews-toolbar">
        <div className="FoodReviews-tabs" role="tablist" aria-label="Review status filter">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={filter === t.key}
              className={`FoodReviews-tab ${filter === t.key ? "is-active" : ""}`}
              onClick={() => setFilter(t.key)}
            >
              <span>{t.label}</span>
              <span className="FoodReviews-tabCount">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="FoodReviews-controls">
          <select
            className="FoodReviews-select"
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            aria-label="Filter by star rating"
          >
            <option value="All">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          <div className="FoodReviews-search">
            <FiSearch size={15} />
            <input
              type="text"
              placeholder="Search food, customer, or comment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="FoodReviews-searchClear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <FiX size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Review List */}
      {loading ? (
        <div className="FoodReviews-empty">Loading customer reviews...</div>
      ) : error ? (
        <div className="FoodReviews-empty is-error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="FoodReviews-empty">
          <FiMessageSquare size={32} className="FoodReviews-emptyIcon" />
          <p>
            {reviews.length === 0
              ? "No customer reviews received yet. Published reviews will appear on your food pages."
              : "No reviews match your current filter."}
          </p>
        </div>
      ) : (
        <div className="FoodReviews-list">
          {filtered.map((rev) => {
            const foodImg = resolveImg(
              (Array.isArray(rev.food?.images) && rev.food.images[0]) || rev.food?.image
            );
            const isPub = Boolean(rev.isPublished);
            return (
              <article
                className={`FoodReviews-card ${isPub ? "is-published" : "is-pending"}`}
                key={rev._id}
              >
                {/* Left: Customer & Review Content */}
                <div className="FoodReviews-main">
                  <div className="FoodReviews-customerHead">
                    <div className="FoodReviews-customer">
                      <span className="FoodReviews-avatar">
                        {(rev.customerName || "U").charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong className="FoodReviews-customerName">{rev.customerName}</strong>
                        <span className="FoodReviews-date">
                          {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="FoodReviews-ratingWrap">
                      <div className="FoodReviews-stars" aria-label={`${rev.rating} out of 5 stars`}>
                        {renderStars(rev.rating)}
                      </div>
                      <span className="FoodReviews-ratingBadge">{Number(rev.rating).toFixed(1)}</span>
                    </div>
                  </div>

                  <p className="FoodReviews-comment">“{rev.comment}”</p>
                </div>

                {/* Right: Food Chip + Moderation Actions */}
                <div className="FoodReviews-side">
                  <div className="FoodReviews-foodChip">
                    <div className="FoodReviews-foodThumb">
                      {foodImg ? (
                        <img src={foodImg} alt={rev.food?.name || "Food"} />
                      ) : (
                        <span>🍽️</span>
                      )}
                    </div>
                    <div className="FoodReviews-foodMeta">
                      <span className="FoodReviews-foodCat">{rev.food?.category || "Food"}</span>
                      <h3 className="FoodReviews-foodName" title={rev.food?.name}>
                        {rev.food?.name || "Deleted Food"}
                      </h3>
                      <span className="FoodReviews-foodLiveRating">
                        ★{" "}
                        {Number(rev.food?.rating || 0) > 0
                          ? `${Number(rev.food.rating).toFixed(1)} avg`
                          : "No rating yet"}
                      </span>
                    </div>
                  </div>

                  <div className="FoodReviews-actions">
                    <span className={`FoodReviews-status ${isPub ? "is-pub" : "is-pend"}`}>
                      {isPub ? <FiCheckCircle size={13} /> : <FiClock size={13} />}
                      {isPub ? "Published" : "Pending"}
                    </span>

                    <div className="FoodReviews-actionBtns">
                      <label className="FoodReviews-switchWrap">
                        <span>{isPub ? "Live" : "Publish"}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPub}
                          aria-label={`Toggle publish status for ${rev.customerName}'s review`}
                          disabled={busyId === rev._id}
                          className={`FoodReviews-switch ${isPub ? "is-on" : ""}`}
                          onClick={() => handleTogglePublish(rev)}
                        >
                          <span className="FoodReviews-switchThumb" />
                        </button>
                      </label>

                      <button
                        type="button"
                        className="FoodReviews-delBtn"
                        disabled={busyId === rev._id}
                        onClick={() => handleDelete(rev)}
                        title="Delete review"
                        aria-label="Delete review"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {toast && (
        <div className="FoodReviews-toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
};

export default FoodReviews;
