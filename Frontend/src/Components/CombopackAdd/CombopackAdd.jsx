import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiPackage, FiUploadCloud, FiCheck, FiRotateCw, FiX, FiSearch } from "react-icons/fi";
import "./CombopackAdd.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const EMPTY_FORM = {
  name: "",
  includedFoods: [], // [{ food, name, image, price }]
  original: "",
  offer: "",
  existingImages: [],
  newFiles: [],
  status: "Active",
  featured: false,
};

const CombopackAdd = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editFromState = location.state?.combo || null;
  const editIdFromQuery = searchParams.get("id");
  const editingId = editFromState?._id || editIdFromQuery || null;
  const isEdit = Boolean(editingId);

  const [availableFoods, setAvailableFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [foodQuery, setFoodQuery] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  // Fetch available foods dynamically
  useEffect(() => {
    let active = true;
    setLoadingFoods(true);
    fetch(`${import.meta.env.VITE_API_URL}/foods`, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const list = Array.isArray(json.data) ? json.data : [];
        setAvailableFoods(list.filter((f) => f.status === "Active"));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingFoods(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Populate form in edit mode
  useEffect(() => {
    const populate = (combo) => {
      if (!combo) return;
      setForm({
        name: combo.name || "",
        includedFoods: Array.isArray(combo.includedFoods) ? combo.includedFoods : [],
        original: combo.original !== undefined ? String(combo.original) : "",
        offer: combo.offer !== undefined ? String(combo.offer) : "",
        existingImages: Array.isArray(combo.images) ? combo.images : [],
        newFiles: [],
        status: combo.status || "Active",
        featured: Boolean(combo.featured),
      });
    };

    if (editFromState) {
      populate(editFromState);
      return;
    }
    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/combopacks/${editIdFromQuery}`, {
        credentials: "include",
      })
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) populate(json.data);
        })
        .catch(() => {});
    }
  }, [editFromState, editIdFromQuery]);

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    if (!q) return availableFoods;
    return availableFoods.filter(
      (f) =>
        (f.name || "").toLowerCase().includes(q) ||
        (f.category || "").toLowerCase().includes(q)
    );
  }, [availableFoods, foodQuery]);

  const isFoodSelected = (foodId) =>
    form.includedFoods.some((item) => (item.food || item._id) === foodId);

  const toggleFoodInclude = (food) => {
    const foodImgs =
      Array.isArray(food.images) && food.images.length > 0
        ? food.images
        : food.image
          ? [food.image]
          : [];
    const foodImg = foodImgs[0] || "";
    const unitPrice = Number(food.price || 0);

    setForm((prev) => {
      const exists = prev.includedFoods.some((item) => (item.food || item._id) === food._id);
      const nextFoods = exists
        ? prev.includedFoods.filter((item) => (item.food || item._id) !== food._id)
        : [
            ...prev.includedFoods,
            {
              food: food._id,
              name: food.name,
              image: foodImg,
              images: foodImgs,
              price: unitPrice,
            },
          ];

      const sum = nextFoods.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
      return {
        ...prev,
        includedFoods: nextFoods,
        original: !isEdit && sum > 0 ? String(sum) : !isEdit ? "" : prev.original,
      };
    });

    if (errors.includedFoods) {
      setErrors((er) => ({ ...er, includedFoods: "" }));
    }
  };

  const removeIncludedFood = (idx) => {
    setForm((prev) => {
      const nextFoods = prev.includedFoods.filter((_, i) => i !== idx);
      const sum = nextFoods.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
      return {
        ...prev,
        includedFoods: nextFoods,
        original: !isEdit && sum > 0 ? String(sum) : !isEdit ? "" : prev.original,
      };
    });
  };

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;

    const valid = [];
    for (const file of picked) {
      if (!file.type.startsWith("image/")) {
        setErrors((er) => ({ ...er, images: "Only image files are allowed." }));
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrors((er) => ({ ...er, images: "Each image must be smaller than 2 MB." }));
        continue;
      }
      valid.push({ file, preview: URL.createObjectURL(file) });
    }

    if (valid.length) {
      setForm((f) => ({
        ...f,
        newFiles: [...f.newFiles, ...valid].slice(0, 10),
      }));
      setErrors((er) => ({ ...er, images: "" }));
    }
    e.target.value = "";
  };

  const removeExistingImage = (idx) => {
    setForm((f) => ({
      ...f,
      existingImages: f.existingImages.filter((_, i) => i !== idx),
    }));
  };

  const removeNewFile = (idx) => {
    setForm((f) => ({
      ...f,
      newFiles: f.newFiles.filter((_, i) => i !== idx),
    }));
  };

  const handleReset = () => {
    if (isEdit) {
      navigate("/combopack-management");
      return;
    }
    setForm(EMPTY_FORM);
    setFoodQuery("");
    setErrors({});
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Combo pack name is required.";
    else if (form.name.trim().length < 2) er.name = "Name must be at least 2 characters.";

    if (form.includedFoods.length === 0) {
      er.includedFoods = "Select at least one available food item.";
    }

    const original = Number(form.original);
    if (form.original === "") er.original = "Original price is required.";
    else if (!Number.isFinite(original) || original <= 0) er.original = "Original price must be greater than 0.";

    const offer = Number(form.offer);
    if (form.offer === "") er.offer = "Offer price is required.";
    else if (!Number.isFinite(offer) || offer <= 0) er.offer = "Offer price must be greater than 0.";
    else if (original > 0 && offer >= original) er.offer = "Offer price must be less than original price.";

    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const selectedFoodImages = useMemo(() => {
    const all = form.includedFoods.flatMap((f) =>
      Array.isArray(f.images) && f.images.length > 0 ? f.images : f.image ? [f.image] : []
    );
    return Array.from(new Set(all.filter(Boolean)));
  }, [form.includedFoods]);

  const includedSum = useMemo(
    () => form.includedFoods.reduce((acc, it) => acc + (Number(it.price) || 0), 0),
    [form.includedFoods]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const description = form.includedFoods.map((f) => f.name).filter(Boolean).join(" + ");
    const foodImages = selectedFoodImages;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("description", description);
    fd.append("includedFoods", JSON.stringify(form.includedFoods));
    fd.append("foodImages", JSON.stringify(foodImages));
    fd.append("original", String(Number(form.original)));
    fd.append("offer", String(Number(form.offer)));
    fd.append("status", form.status);
    fd.append("featured", String(form.featured));

    if (isEdit) {
      fd.append("existingImages", JSON.stringify(form.existingImages));
    }
    form.newFiles.forEach(({ file }) => {
      fd.append("images", file);
    });

    try {
      setSubmitting(true);
      const url = isEdit
        ? `${import.meta.env.VITE_API_URL}/combopacks/${editingId}`
        : `${import.meta.env.VITE_API_URL}/combopacks`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd, credentials: "include" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not save combo pack");

      showToast(
        isEdit
          ? `"${json.data.name}" updated successfully`
          : `"${json.data.name}" added successfully`
      );
      setTimeout(() => navigate("/combopack-management"), 700);
    } catch (err) {
      showToast(err.message || "Could not save combo pack", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const originalNum = Number(form.original) || 0;
  const offerNum = Number(form.offer) || 0;
  const discountPct =
    originalNum > 0 && offerNum > 0 && offerNum < originalNum
      ? Math.round(((originalNum - offerNum) / originalNum) * 100)
      : 0;
  const savings = discountPct > 0 ? originalNum - offerNum : 0;

  const totalUploaded = form.existingImages.length + form.newFiles.length;

  return (
    <div className="ComboAdd">
      {toast && (
        <div className={`ComboAdd__toast ComboAdd__toast--${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="ComboAdd__header">
        <div className="ComboAdd__headerLeft">
          <div className="ComboAdd__icon">
            <FiPackage />
          </div>
          <div>
            <h1 className="ComboAdd__title">{isEdit ? "Edit Combo Pack" : "Add Combo Pack"}</h1>
            <p className="ComboAdd__subtitle">
              {isEdit
                ? "Update included foods, pricing, and combo details"
                : "Bundle available foods together with a special offer price"}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="ComboAdd__listBtn"
          onClick={() => navigate("/combopack-management")}
        >
          View All Combo Packs
        </button>
      </header>

      <form className="ComboAdd__card" onSubmit={handleSubmit} noValidate>
        <div className="ComboAdd__grid">
          {/* Left column: Images */}
          <div className="ComboAdd__uploadBox">
            <label className="ComboAdd__label">
              Combo Images ({totalUploaded}/10)
            </label>
            <div
              className="ComboAdd__dropzone"
              onClick={() => fileRef.current && fileRef.current.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handleFiles}
              />
              <div className="ComboAdd__dropPlaceholder">
                <FiUploadCloud size={34} />
                <span>Click to upload combo images</span>
                <small>Optional — or auto-uses selected food images</small>
              </div>
            </div>

            {totalUploaded > 0 ? (
              <div className="ComboAdd__gallery">
                {form.existingImages.map((imgPath, idx) => (
                  <div className="ComboAdd__thumbItem" key={`ex-${idx}`}>
                    <img src={resolveImageUrl(imgPath)} alt={`Combo ${idx + 1}`} />
                    <button
                      type="button"
                      className="ComboAdd__removeImg"
                      onClick={() => removeExistingImage(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
                {form.newFiles.map((item, idx) => (
                  <div className="ComboAdd__thumbItem" key={`new-${idx}`}>
                    <img src={item.preview} alt={`Preview ${idx + 1}`} />
                    <button
                      type="button"
                      className="ComboAdd__removeImg"
                      onClick={() => removeNewFile(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              selectedFoodImages.length > 0 && (
                <div className="ComboAdd__autoPreview">
                  <span className="ComboAdd__autoLabel">Auto-fetched from selected foods:</span>
                  <div className="ComboAdd__gallery">
                    {selectedFoodImages.slice(0, 9).map((imgPath, idx) => (
                      <div className="ComboAdd__thumbItem" key={`auto-${idx}`}>
                        <img src={resolveImageUrl(imgPath)} alt={`Food ${idx + 1}`} />
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {errors.images && <span className="ComboAdd__error">{errors.images}</span>}
          </div>

          {/* Right column: Details & Included Foods */}
          <div className="ComboAdd__fields">
            <div className="ComboAdd__field">
              <label className="ComboAdd__label" htmlFor="combo-add-name">
                Combo Pack Name <span>*</span>
              </label>
              <input
                id="combo-add-name"
                type="text"
                className={`ComboAdd__input ${errors.name ? "has-error" : ""}`}
                placeholder="e.g. Pizza & Coke Feast"
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, name: e.target.value }));
                  if (errors.name) setErrors((er) => ({ ...er, name: "" }));
                }}
              />
              {errors.name && <span className="ComboAdd__error">{errors.name}</span>}
            </div>

            {/* What's included * — Dynamic Available Food Selector with Images */}
            <div className="ComboAdd__field">
              <label className="ComboAdd__label" htmlFor="combo-food-search">
                What's included <span>*</span>
              </label>

              {form.includedFoods.length > 0 && (
                <div className="ComboAdd__selectedChips">
                  {form.includedFoods.map((item, idx) => (
                    <div className="ComboAdd__chip" key={`${item.food || item.name}-${idx}`}>
                      {item.image ? (
                        <img src={resolveImageUrl(item.image)} alt={item.name} />
                      ) : (
                        <span className="ComboAdd__chipFallback">
                          {(item.name || "?").charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="ComboAdd__chipName">{item.name}</span>
                      <button
                        type="button"
                        className="ComboAdd__chipRemove"
                        onClick={() => removeIncludedFood(idx)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <FiX size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className={`ComboAdd__foodPicker ${errors.includedFoods ? "has-error" : ""}`}>
                <div className="ComboAdd__foodSearchWrap">
                  <FiSearch size={16} />
                  <input
                    id="combo-food-search"
                    type="text"
                    className="ComboAdd__foodSearchInput"
                    placeholder="Search available foods to include..."
                    value={foodQuery}
                    onChange={(e) => setFoodQuery(e.target.value)}
                  />
                </div>

                <div className="ComboAdd__foodList">
                  {loadingFoods ? (
                    <div className="ComboAdd__foodEmpty">Loading available foods...</div>
                  ) : filteredFoods.length === 0 ? (
                    <div className="ComboAdd__foodEmpty">
                      {availableFoods.length === 0
                        ? "No active foods found. Add foods first."
                        : "No matching foods found."}
                    </div>
                  ) : (
                    filteredFoods.map((food) => {
                      const img = (Array.isArray(food.images) && food.images[0]) || food.image;
                      const selected = isFoodSelected(food._id);
                      return (
                        <button
                          type="button"
                          key={food._id}
                          className={`ComboAdd__foodOption ${selected ? "is-selected" : ""}`}
                          onClick={() => toggleFoodInclude(food)}
                        >
                          <div className="ComboAdd__foodThumb">
                            {img ? (
                              <img src={resolveImageUrl(img)} alt={food.name} />
                            ) : (
                              <span>{(food.name || "?").charAt(0).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="ComboAdd__foodMeta">
                            <strong>{food.name}</strong>
                            <small>
                              {food.category} &bull; ₹{food.price}
                            </small>
                          </div>
                          <span className="ComboAdd__foodCheck">
                            {selected && <FiCheck size={14} />}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
              {errors.includedFoods && (
                <span className="ComboAdd__error">{errors.includedFoods}</span>
              )}
            </div>

            {/* Pricing */}
            <div className="ComboAdd__row">
              <div className="ComboAdd__field">
                <label className="ComboAdd__label" htmlFor="combo-add-original">
                  Original Price (₹) <span>*</span>
                </label>
                <input
                  id="combo-add-original"
                  type="number"
                  min="1"
                  step="1"
                  className={`ComboAdd__input ${errors.original ? "has-error" : ""}`}
                  placeholder="e.g. 499"
                  value={form.original}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, original: e.target.value }));
                    if (errors.original) setErrors((er) => ({ ...er, original: "" }));
                  }}
                />
                {errors.original && <span className="ComboAdd__error">{errors.original}</span>}
                {form.includedFoods.length > 0 && (
                  <small className="ComboAdd__priceBreakdown">
                    Items total:{" "}
                    {form.includedFoods
                      .map((it) => `${it.name} (₹${Number(it.price || 0)})`)
                      .join(" + ")}{" "}
                    = <strong>₹{includedSum.toLocaleString("en-IN")}</strong>
                  </small>
                )}
              </div>

              <div className="ComboAdd__field">
                <label className="ComboAdd__label" htmlFor="combo-add-offer">
                  Offer Price (₹) <span>*</span>
                </label>
                <input
                  id="combo-add-offer"
                  type="number"
                  min="1"
                  step="1"
                  className={`ComboAdd__input ${errors.offer ? "has-error" : ""}`}
                  placeholder="e.g. 349"
                  value={form.offer}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, offer: e.target.value }));
                    if (errors.offer) setErrors((er) => ({ ...er, offer: "" }));
                  }}
                />
                {errors.offer && <span className="ComboAdd__error">{errors.offer}</span>}
              </div>
            </div>

            {originalNum > 0 && offerNum > 0 && (
              <div className={`ComboAdd__pricePreview ${discountPct > 0 ? "has-discount" : ""}`}>
                <div className="ComboAdd__priceMeta">
                  <span className="ComboAdd__priceLabel">Combo Offer</span>
                  <div className="ComboAdd__priceValues">
                    <strong className="ComboAdd__priceFinal">
                      ₹{offerNum.toLocaleString("en-IN")}
                    </strong>
                    <s className="ComboAdd__priceOriginal">
                      ₹{originalNum.toLocaleString("en-IN")}
                    </s>
                    {discountPct > 0 && (
                      <span className="ComboAdd__discountBadge">{discountPct}% OFF</span>
                    )}
                  </div>
                </div>
                {savings > 0 && (
                  <span className="ComboAdd__priceSave">
                    Customer saves ₹{savings.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            )}

            {/* Status & Featured Toggles */}
            <div className="ComboAdd__row">
              <div className="ComboAdd__field">
                <label className="ComboAdd__label">Status</label>
                <div className="ComboAdd__toggleBox">
                  <span>{form.status}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.status === "Active"}
                    className={`ComboAdd__switch ${form.status === "Active" ? "is-on" : ""}`}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        status: f.status === "Active" ? "Inactive" : "Active",
                      }))
                    }
                  >
                    <span />
                  </button>
                </div>
              </div>

              <div className="ComboAdd__field">
                <label className="ComboAdd__label">Featured</label>
                <div className="ComboAdd__toggleBox">
                  <span>{form.featured ? "Featured" : "Not Featured"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.featured}
                    className={`ComboAdd__switch ${form.featured ? "is-on" : ""}`}
                    onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
                  >
                    <span />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ComboAdd__actions">
          <button
            type="button"
            className="ComboAdd__btn ComboAdd__btn--secondary"
            onClick={handleReset}
          >
            <FiRotateCw />
            <span>{isEdit ? "Cancel" : "Reset Form"}</span>
          </button>
          <button
            type="submit"
            className="ComboAdd__btn ComboAdd__btn--primary"
            disabled={submitting}
          >
            <FiCheck />
            <span>
              {submitting
                ? isEdit
                  ? "Updating..."
                  : "Saving..."
                : isEdit
                  ? "Update Combo Pack"
                  : "Add Combo Pack"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CombopackAdd;
