import React, { useEffect, useMemo, useState } from "react";
import {
  FiCalendar,
  FiCheckCircle,
  FiCopy,
  FiPauseCircle,
  FiPercent,
  FiPlusCircle,
  FiTag,
  FiTrash2,
} from "react-icons/fi";
import "./PromoCodes.css";

const EMPTY_FORM = {
  code: "",
  title: "",
  discountType: "percentage",
  discountValue: "",
  maxDiscount: "",
  minOrderAmount: "",
  expiryDate: "",
  usageLimit: "",
  isPublished: true,
};

const PromoCodes = () => {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/promo-codes/my`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setPromos(Array.isArray(json.data) ? json.data : []);
      })
      .catch(() => {
        if (active) setPromos([]);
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
    const total = promos.length;
    const published = promos.filter((p) => p.isPublished).length;
    const paused = total - published;
    const totalUses = promos.reduce((s, p) => s + Number(p.usedCount || 0), 0);
    return { total, published, paused, totalUses };
  }, [promos]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormError("");
    if (type === "checkbox") {
      setForm((p) => ({ ...p, [name]: checked }));
      return;
    }
    if (name === "code") {
      setForm((p) => ({ ...p, code: value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 20) }));
      return;
    }
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.code || form.code.trim().length < 3) {
      setFormError("Promo code must be at least 3 characters.");
      return;
    }
    if (form.discountType !== "free_delivery" && (!form.discountValue || Number(form.discountValue) <= 0)) {
      setFormError("Enter a valid discount value greater than 0.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/promo-codes`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.trim(),
          title: form.title.trim(),
          discountType: form.discountType,
          discountValue: form.discountType === "free_delivery" ? 0 : Number(form.discountValue || 0),
          maxDiscount: form.discountType === "percentage" ? Number(form.maxDiscount || 0) : 0,
          minOrderAmount: Number(form.minOrderAmount || 0),
          expiryDate: form.expiryDate || null,
          usageLimit: Number(form.usageLimit || 0),
          isPublished: form.isPublished,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Could not create promo code");

      setPromos((prev) => [json.data, ...prev]);
      setForm(EMPTY_FORM);
      setToast(
        json.data.isPublished
          ? `Promo code ${json.data.code} published!`
          : `Promo code ${json.data.code} saved as draft.`
      );
    } catch (err) {
      setFormError(err.message || "Failed to create promo code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (promo) => {
    if (!promo?._id || busyId) return;
    try {
      setBusyId(promo._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/promo-codes/${promo._id}/publish`, {
        method: "PATCH",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Update failed");
      setPromos((prev) =>
        prev.map((p) => (p._id === promo._id ? { ...p, isPublished: json.data.isPublished } : p))
      );
      setToast(json.data.isPublished ? `${promo.code} is now live!` : `${promo.code} paused.`);
    } catch (err) {
      setToast(err.message || "Failed to update status");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (promo) => {
    if (!promo?._id || busyId) return;
    try {
      setBusyId(promo._id);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/promo-codes/${promo._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Delete failed");
      setPromos((prev) => prev.filter((p) => p._id !== promo._id));
      setToast(`${promo.code} deleted.`);
    } catch (err) {
      setToast(err.message || "Failed to delete promo code");
    } finally {
      setBusyId("");
    }
  };

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setToast(`Copied "${code}"`);
  };

  const describeOffer = (p) => {
    if (p.discountType === "free_delivery") return "Free Delivery";
    if (p.discountType === "percentage") {
      return `${p.discountValue}% OFF${p.maxDiscount > 0 ? ` (Max ₹${p.maxDiscount})` : ""}`;
    }
    return `Flat ₹${p.discountValue} OFF`;
  };

  return (
    <section className="PromoCodes">
      <header className="PromoCodes-banner">
        <div className="PromoCodes-bannerLeft">
          <span className="PromoCodes-bannerIcon">
            <FiTag size={22} />
          </span>
          <div>
            <h1 className="PromoCodes-title">Promo Codes &amp; Offers</h1>
            <p className="PromoCodes-sub">
              Create and publish discount promo codes for your customers in the Cart
            </p>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="PromoCodes-stats">
        <article className="PromoCodes-statCard">
          <span className="PromoCodes-statLabel">Total Promos</span>
          <strong className="PromoCodes-statVal">{stats.total}</strong>
        </article>
        <article className="PromoCodes-statCard is-green">
          <span className="PromoCodes-statLabel">Published Live</span>
          <strong className="PromoCodes-statVal">{stats.published}</strong>
        </article>
        <article className="PromoCodes-statCard is-amber">
          <span className="PromoCodes-statLabel">Paused</span>
          <strong className="PromoCodes-statVal">{stats.paused}</strong>
        </article>
        <article className="PromoCodes-statCard">
          <span className="PromoCodes-statLabel">Total Uses</span>
          <strong className="PromoCodes-statVal">{stats.totalUses}</strong>
        </article>
      </div>

      <div className="PromoCodes-grid">
        {/* Create Form */}
        <form className="PromoCodes-form" onSubmit={handleSubmit}>
          <div className="PromoCodes-formHead">
            <FiPlusCircle size={18} />
            <h2>Create &amp; Publish Promo Code</h2>
          </div>

          <label className="PromoCodes-label" htmlFor="pc-code">
            Promo Code *
          </label>
          <input
            id="pc-code"
            name="code"
            type="text"
            className="PromoCodes-input PromoCodes-input--code"
            placeholder="e.g. WELCOME20"
            value={form.code}
            onChange={handleChange}
          />

          <label className="PromoCodes-label" htmlFor="pc-title">
            Offer Title / Description
          </label>
          <input
            id="pc-title"
            name="title"
            type="text"
            className="PromoCodes-input"
            placeholder="e.g. 20% off on orders above ₹299"
            value={form.title}
            onChange={handleChange}
          />

          <div className="PromoCodes-row2">
            <div>
              <label className="PromoCodes-label" htmlFor="pc-type">
                Discount Type
              </label>
              <select
                id="pc-type"
                name="discountType"
                className="PromoCodes-input"
                value={form.discountType}
                onChange={handleChange}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
                <option value="free_delivery">Free Delivery</option>
              </select>
            </div>

            {form.discountType !== "free_delivery" && (
              <div>
                <label className="PromoCodes-label" htmlFor="pc-val">
                  {form.discountType === "percentage" ? "Discount (%) *" : "Discount (₹) *"}
                </label>
                <input
                  id="pc-val"
                  name="discountValue"
                  type="number"
                  min="1"
                  max={form.discountType === "percentage" ? 100 : undefined}
                  className="PromoCodes-input"
                  placeholder={form.discountType === "percentage" ? "e.g. 15" : "e.g. 50"}
                  value={form.discountValue}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>

          <div className="PromoCodes-row2">
            {form.discountType === "percentage" && (
              <div>
                <label className="PromoCodes-label" htmlFor="pc-max">
                  Max Discount (₹)
                </label>
                <input
                  id="pc-max"
                  name="maxDiscount"
                  type="number"
                  min="0"
                  className="PromoCodes-input"
                  placeholder="0 = no cap"
                  value={form.maxDiscount}
                  onChange={handleChange}
                />
              </div>
            )}

            <div>
              <label className="PromoCodes-label" htmlFor="pc-min">
                Min Order Amount (₹)
              </label>
              <input
                id="pc-min"
                name="minOrderAmount"
                type="number"
                min="0"
                className="PromoCodes-input"
                placeholder="0 = no minimum"
                value={form.minOrderAmount}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="PromoCodes-row2">
            <div>
              <label className="PromoCodes-label" htmlFor="pc-exp">
                Expiry Date
              </label>
              <input
                id="pc-exp"
                name="expiryDate"
                type="date"
                className="PromoCodes-input"
                value={form.expiryDate}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="PromoCodes-label" htmlFor="pc-limit">
                Usage Limit
              </label>
              <input
                id="pc-limit"
                name="usageLimit"
                type="number"
                min="0"
                className="PromoCodes-input"
                placeholder="0 = unlimited"
                value={form.usageLimit}
                onChange={handleChange}
              />
            </div>
          </div>

          <label className="PromoCodes-checkRow">
            <input
              type="checkbox"
              name="isPublished"
              checked={form.isPublished}
              onChange={handleChange}
            />
            <span>Publish immediately to customers</span>
          </label>

          {formError && <p className="PromoCodes-error">{formError}</p>}

          <button type="submit" className="PromoCodes-submitBtn" disabled={submitting}>
            {submitting ? "Saving..." : form.isPublished ? "Publish Promo Code" : "Save Draft"}
          </button>
        </form>

        {/* Promo List */}
        <div className="PromoCodes-listWrap">
          <div className="PromoCodes-listHead">
            <h2>Your Promo Codes ({promos.length})</h2>
          </div>

          {loading ? (
            <div className="PromoCodes-empty">Loading promo codes...</div>
          ) : promos.length === 0 ? (
            <div className="PromoCodes-empty">
              <FiPercent size={28} />
              <p>No promo codes created yet. Create your first offer on the left!</p>
            </div>
          ) : (
            <div className="PromoCodes-list">
              {promos.map((p) => {
                const expired = p.expiryDate && new Date(p.expiryDate) < new Date();
                return (
                  <article
                    className={`PromoCodes-card ${p.isPublished ? "is-live" : "is-paused"}`}
                    key={p._id}
                  >
                    <div className="PromoCodes-cardTop">
                      <button
                        type="button"
                        className="PromoCodes-codePill"
                        onClick={() => copyCode(p.code)}
                        title="Click to copy code"
                      >
                        <span>{p.code}</span>
                        <FiCopy size={13} />
                      </button>

                      <span className="PromoCodes-offerBadge">{describeOffer(p)}</span>

                      <span className={`PromoCodes-status ${p.isPublished ? "is-live" : "is-paused"}`}>
                        {p.isPublished ? <FiCheckCircle size={12} /> : <FiPauseCircle size={12} />}
                        {expired ? "Expired" : p.isPublished ? "Published" : "Paused"}
                      </span>
                    </div>

                    {p.title && <p className="PromoCodes-cardTitle">{p.title}</p>}

                    <div className="PromoCodes-cardMeta">
                      <span>
                        Min Order: <strong>{p.minOrderAmount > 0 ? `₹${p.minOrderAmount}` : "None"}</strong>
                      </span>
                      <span>
                        Used: <strong>{p.usedCount || 0}{p.usageLimit > 0 ? ` / ${p.usageLimit}` : ""}</strong>
                      </span>
                      <span>
                        <FiCalendar size={12} />{" "}
                        {p.expiryDate
                          ? new Date(p.expiryDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "No expiry"}
                      </span>
                    </div>

                    <div className="PromoCodes-cardFoot">
                      <label className="PromoCodes-switchWrap">
                        <span>{p.isPublished ? "Published" : "Publish"}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(p.isPublished)}
                          disabled={busyId === p._id}
                          className={`PromoCodes-switch ${p.isPublished ? "is-on" : ""}`}
                          onClick={() => handleTogglePublish(p)}
                        >
                          <span className="PromoCodes-switchThumb" />
                        </button>
                      </label>

                      <button
                        type="button"
                        className="PromoCodes-delBtn"
                        disabled={busyId === p._id}
                        onClick={() => handleDelete(p)}
                        aria-label={`Delete ${p.code}`}
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {toast && <div className="PromoCodes-toast">{toast}</div>}
    </section>
  );
};

export default PromoCodes;
