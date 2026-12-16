import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiCoffee, FiUploadCloud, FiCheck, FiRotateCw, FiX } from "react-icons/fi";
import "./FoodAdd.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const EMPTY_FORM = {
  name: "",
  category: "",
  price: "",
  discount: "",
  stock: "",
  description: "",
  existingImages: [],
  newFiles: [],
  status: "Active",
  featured: false,
  isVeg: true,
};

const FoodAdd = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editFromState = location.state?.food || null;
  const editIdFromQuery = searchParams.get("id");
  const editingId = editFromState?._id || editIdFromQuery || null;
  const isEdit = Boolean(editingId);

  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  // Fetch active categories from /food-categories
  useEffect(() => {
    let active = true;
    setLoadingCats(true);
    fetch(`${import.meta.env.VITE_API_URL}/food-categories`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const list = Array.isArray(json.data) ? json.data : [];
        const activeCats = list.filter((c) => c.status === "Active");
        setCategories(activeCats);
        if (!isEdit && activeCats.length > 0) {
          setForm((f) => (f.category ? f : { ...f, category: activeCats[0].name }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCats(false);
      });
    return () => {
      active = false;
    };
  }, [isEdit]);

  // Populate form when editing
  useEffect(() => {
    const populate = (food) => {
      if (!food) return;
      const existing =
        Array.isArray(food.images) && food.images.length > 0
          ? food.images
          : food.image
            ? [food.image]
            : [];
      setForm({
        name: food.name || "",
        category: food.category || "",
        price: food.price !== undefined && food.price !== null ? String(food.price) : "",
        discount: food.discount !== undefined && food.discount !== null ? String(food.discount) : "",
        stock: food.stock !== undefined && food.stock !== null ? String(food.stock) : "0",
        description: food.description || "",
        existingImages: existing,
        newFiles: [],
        status: food.status || "Active",
        featured: Boolean(food.featured),
        isVeg: food.isVeg !== undefined ? Boolean(food.isVeg) : true,
      });
    };

    if (editFromState) {
      populate(editFromState);
      return;
    }
    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/foods/${editIdFromQuery}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) populate(json.data);
        })
        .catch(() => {});
    }
  }, [editFromState, editIdFromQuery]);

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;

    const valid = [];
    for (const file of picked) {
      if (!file.type.startsWith("image/")) {
        setErrors((er) => ({ ...er, image: "Only image files are allowed." }));
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrors((er) => ({ ...er, image: "Each image must be smaller than 2 MB." }));
        continue;
      }
      valid.push({ file, preview: URL.createObjectURL(file) });
    }

    if (valid.length) {
      setForm((f) => ({
        ...f,
        newFiles: [...f.newFiles, ...valid].slice(0, 10),
      }));
      setErrors((er) => ({ ...er, image: "" }));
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
      navigate("/food-management");
      return;
    }
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || "",
    });
    setErrors({});
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Food name is required.";
    else if (form.name.trim().length < 2) er.name = "Name must be at least 2 characters.";

    if (!form.category.trim()) er.category = "Please select an active category.";

    const price = Number(form.price);
    if (form.price === "") er.price = "Price is required.";
    else if (!Number.isFinite(price) || price <= 0) er.price = "Price must be greater than 0.";
    else if (price > 100000) er.price = "Price looks too high.";

    if (form.discount !== "") {
      const discount = Number(form.discount);
      if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
        er.discount = "Discount must be between 0 and 100%.";
      }
    }

    const stock = Number(form.stock);
    if (form.stock === "") er.stock = "Stock count is required.";
    else if (!Number.isInteger(stock) || stock < 0) er.stock = "Stock must be a whole number (0 or more).";

    if (form.description.trim().length > 300) er.description = "Keep description under 300 characters.";

    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("category", form.category.trim());
    fd.append("price", String(Number(form.price)));
    fd.append("discount", String(form.discount === "" ? 0 : Number(form.discount)));
    fd.append("stock", String(Number(form.stock)));
    fd.append("description", form.description.trim());
    fd.append("status", form.status);
    fd.append("featured", String(form.featured));
    fd.append("isVeg", String(form.isVeg));

    try {
      const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed?.restaurant) {
        fd.append("restaurant", parsed.restaurant);
      }
    } catch {
      /* ignore */
    }

    if (isEdit) {
      fd.append("existingImages", JSON.stringify(form.existingImages));
    }
    form.newFiles.forEach(({ file }) => {
      fd.append("images", file);
    });

    try {
      setSubmitting(true);
      const url = isEdit
        ? `${import.meta.env.VITE_API_URL}/foods/${editingId}`
        : `${import.meta.env.VITE_API_URL}/foods`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd, credentials: "include" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not save food");

      showToast(
        isEdit
          ? `"${json.data.name}" updated successfully`
          : `"${json.data.name}" added successfully`
      );
      setTimeout(() => navigate("/food-management"), 700);
    } catch (err) {
      showToast(err.message || "Could not save food", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const totalImages = form.existingImages.length + form.newFiles.length;
  const originalPrice = Number(form.price) || 0;
  const discountPct = Math.min(100, Math.max(0, Number(form.discount) || 0));
  const discountedPrice =
    originalPrice > 0 ? Math.round(originalPrice * (1 - discountPct / 100)) : 0;
  const savings = Math.max(0, originalPrice - discountedPrice);

  return (
    <div className="FoodAdd">
      {toast && (
        <div className={`FoodAdd__toast FoodAdd__toast--${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="FoodAdd__header">
        <div className="FoodAdd__headerLeft">
          <div className="FoodAdd__icon">
            <FiCoffee />
          </div>
          <div>
            <h1 className="FoodAdd__title">{isEdit ? "Edit Food" : "Add New Food"}</h1>
            <p className="FoodAdd__subtitle">
              {isEdit ? "Update dish details and save changes" : "Add a new dish to your restaurant menu"}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="FoodAdd__listBtn"
          onClick={() => navigate("/food-management")}
        >
          View All Foods
        </button>
      </header>

      <form className="FoodAdd__card" onSubmit={handleSubmit} noValidate>
        <div className="FoodAdd__grid">
          {/* Multiple Image Upload */}
          <div className="FoodAdd__uploadBox">
            <label className="FoodAdd__label">
              Food Images ({totalImages}/10)
            </label>
            <div
              className="FoodAdd__dropzone"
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
              <div className="FoodAdd__dropPlaceholder">
                <FiUploadCloud size={36} />
                <span>Click to upload multiple images</span>
                <small>Any image format &bull; Max 2MB each</small>
              </div>
            </div>

            {totalImages > 0 && (
              <div className="FoodAdd__gallery">
                {form.existingImages.map((imgPath, idx) => (
                  <div className="FoodAdd__thumbItem" key={`ex-${idx}`}>
                    <img src={resolveImageUrl(imgPath)} alt={`Food ${idx + 1}`} />
                    <button
                      type="button"
                      className="FoodAdd__removeImg"
                      onClick={() => removeExistingImage(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
                {form.newFiles.map((item, idx) => (
                  <div className="FoodAdd__thumbItem" key={`new-${idx}`}>
                    <img src={item.preview} alt={`Preview ${idx + 1}`} />
                    <button
                      type="button"
                      className="FoodAdd__removeImg"
                      onClick={() => removeNewFile(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {errors.image && <span className="FoodAdd__error">{errors.image}</span>}
          </div>

          {/* Form Fields */}
          <div className="FoodAdd__fields">
            <div className="FoodAdd__row">
              <div className="FoodAdd__field">
                <label className="FoodAdd__label" htmlFor="food-add-name">
                  Food Name <span>*</span>
                </label>
                <input
                  id="food-add-name"
                  type="text"
                  className="FoodAdd__input"
                  placeholder="e.g. Margherita Pizza"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    if (errors.name) setErrors((er) => ({ ...er, name: "" }));
                  }}
                />
                {errors.name && <span className="FoodAdd__error">{errors.name}</span>}
              </div>

              <div className="FoodAdd__field">
                <label className="FoodAdd__label" htmlFor="food-add-category">
                  Category <span>*</span>
                </label>
                <select
                  id="food-add-category"
                  className="FoodAdd__input"
                  value={form.category}
                  disabled={loadingCats}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, category: e.target.value }));
                    if (errors.category) setErrors((er) => ({ ...er, category: "" }));
                  }}
                >
                  <option value="">
                    {loadingCats
                      ? "Loading active categories..."
                      : categories.length === 0
                        ? "No active categories available"
                        : "Select Category"}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  {isEdit &&
                    form.category &&
                    !categories.some((c) => c.name === form.category) && (
                      <option value={form.category}>{form.category}</option>
                    )}
                </select>
                {errors.category && <span className="FoodAdd__error">{errors.category}</span>}
              </div>
            </div>

            <div className="FoodAdd__row FoodAdd__row--3">
              <div className="FoodAdd__field">
                <label className="FoodAdd__label" htmlFor="food-add-price">
                  Price (₹) <span>*</span>
                </label>
                <input
                  id="food-add-price"
                  type="number"
                  min="1"
                  step="1"
                  className="FoodAdd__input"
                  placeholder="e.g. 249"
                  value={form.price}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, price: e.target.value }));
                    if (errors.price) setErrors((er) => ({ ...er, price: "" }));
                  }}
                />
                {errors.price && <span className="FoodAdd__error">{errors.price}</span>}
              </div>

              <div className="FoodAdd__field">
                <label className="FoodAdd__label" htmlFor="food-add-discount">
                  Discount (%)
                </label>
                <input
                  id="food-add-discount"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  className="FoodAdd__input"
                  placeholder="e.g. 15"
                  value={form.discount}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, discount: e.target.value }));
                    if (errors.discount) setErrors((er) => ({ ...er, discount: "" }));
                  }}
                />
                {errors.discount && <span className="FoodAdd__error">{errors.discount}</span>}
              </div>

              <div className="FoodAdd__field">
                <label className="FoodAdd__label" htmlFor="food-add-stock">
                  Stock <span>*</span>
                </label>
                <input
                  id="food-add-stock"
                  type="number"
                  min="0"
                  step="1"
                  className="FoodAdd__input"
                  placeholder="e.g. 50"
                  value={form.stock}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, stock: e.target.value }));
                    if (errors.stock) setErrors((er) => ({ ...er, stock: "" }));
                  }}
                />
                {errors.stock && <span className="FoodAdd__error">{errors.stock}</span>}
              </div>
            </div>

            {originalPrice > 0 && (
              <div className={`FoodAdd__pricePreview ${discountPct > 0 ? "has-discount" : ""}`}>
                <div className="FoodAdd__priceMeta">
                  <span className="FoodAdd__priceLabel">Selling Price</span>
                  <div className="FoodAdd__priceValues">
                    <strong className="FoodAdd__priceFinal">₹{discountedPrice.toLocaleString("en-IN")}</strong>
                    {discountPct > 0 && (
                      <>
                        <s className="FoodAdd__priceOriginal">₹{originalPrice.toLocaleString("en-IN")}</s>
                        <span className="FoodAdd__discountBadge">{discountPct}% OFF</span>
                      </>
                    )}
                  </div>
                </div>
                {discountPct > 0 && (
                  <span className="FoodAdd__priceSave">
                    Customer saves ₹{savings.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            )}

            <div className="FoodAdd__field">
              <label className="FoodAdd__label" htmlFor="food-add-desc">
                Description
              </label>
              <textarea
                id="food-add-desc"
                rows={3}
                className="FoodAdd__input"
                placeholder="Optional short description (max 300 chars)"
                value={form.description}
                onChange={(e) => {
                  setForm((f) => ({ ...f, description: e.target.value }));
                  if (errors.description) setErrors((er) => ({ ...er, description: "" }));
                }}
              />
              {errors.description && <span className="FoodAdd__error">{errors.description}</span>}
            </div>

            <div className="FoodAdd__row FoodAdd__row--3">
              <div className="FoodAdd__field">
                <label className="FoodAdd__label">Status</label>
                <div className="FoodAdd__toggleBox">
                  <span>{form.status}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.status === "Active"}
                    className={`FoodAdd__switch ${form.status === "Active" ? "is-on" : ""}`}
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

              <div className="FoodAdd__field">
                <label className="FoodAdd__label">Featured</label>
                <div className="FoodAdd__toggleBox">
                  <span>{form.featured ? "Featured" : "Not Featured"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.featured}
                    className={`FoodAdd__switch ${form.featured ? "is-on" : ""}`}
                    onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
                  >
                    <span />
                  </button>
                </div>
              </div>

              <div className="FoodAdd__field">
                <label className="FoodAdd__label">Food Type</label>
                <div className="FoodAdd__toggleBox">
                  <span>{form.isVeg ? "Veg" : "Non-Veg"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.isVeg}
                    className={`FoodAdd__switch ${form.isVeg ? "is-on" : ""}`}
                    onClick={() => setForm((f) => ({ ...f, isVeg: !f.isVeg }))}
                  >
                    <span />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="FoodAdd__actions">
          <button
            type="button"
            className="FoodAdd__btn FoodAdd__btn--secondary"
            onClick={handleReset}
          >
            <FiRotateCw />
            <span>{isEdit ? "Cancel" : "Reset Form"}</span>
          </button>
          <button
            type="submit"
            className="FoodAdd__btn FoodAdd__btn--primary"
            disabled={submitting}
          >
            <FiCheck />
            <span>
              {submitting
                ? isEdit
                  ? "Updating..."
                  : "Saving..."
                : isEdit
                  ? "Update Food"
                  : "Add Food"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default FoodAdd;
