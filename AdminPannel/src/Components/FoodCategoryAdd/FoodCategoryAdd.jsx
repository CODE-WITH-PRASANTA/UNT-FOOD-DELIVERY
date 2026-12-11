import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiTag, FiUploadCloud, FiCheck, FiRotateCw, FiX } from "react-icons/fi";
import "./FoodCategoryAdd.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const EMPTY_FORM = {
  name: "",
  description: "",
  existingImages: [],
  newFiles: [], // [{ file, preview }]
  status: "Active",
  featured: false,
};

const FoodCategoryAdd = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editFromState = location.state?.category || null;
  const editIdFromQuery = searchParams.get("id");
  const editingId = editFromState?._id || editIdFromQuery || null;
  const isEdit = Boolean(editingId);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    const populate = (cat) => {
      if (!cat) return;
      const existing =
        Array.isArray(cat.images) && cat.images.length > 0
          ? cat.images
          : cat.image
            ? [cat.image]
            : [];
      setForm({
        name: cat.name || "",
        description: cat.description || "",
        existingImages: existing,
        newFiles: [],
        status: cat.status || "Active",
        featured: Boolean(cat.featured),
      });
    };

    if (editFromState) {
      populate(editFromState);
      return;
    }
    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/food-categories/${editIdFromQuery}`)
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
      navigate("/category-manage");
      return;
    }
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Category name is required.";
    else if (form.name.trim().length < 2) er.name = "Name must be at least 2 characters.";
    if (form.description.trim().length > 120) er.description = "Keep it under 120 characters.";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("description", form.description.trim());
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
        ? `${import.meta.env.VITE_API_URL}/food-categories/${editingId}`
        : `${import.meta.env.VITE_API_URL}/food-categories`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, { method, body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not save category");

      showToast(
        isEdit
          ? `"${json.data.name}" updated successfully`
          : `"${json.data.name}" added successfully`
      );
      setTimeout(() => navigate("/category-manage"), 700);
    } catch (err) {
      showToast(err.message || "Could not save category", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const totalImages = form.existingImages.length + form.newFiles.length;

  return (
    <div className="FoodCatAdd">
      {toast && (
        <div className={`FoodCatAdd__toast FoodCatAdd__toast--${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="FoodCatAdd__header">
        <div className="FoodCatAdd__headerLeft">
          <div className="FoodCatAdd__icon">
            <FiTag />
          </div>
          <div>
            <h1 className="FoodCatAdd__title">{isEdit ? "Edit Category" : "Add Category"}</h1>
            <p className="FoodCatAdd__subtitle">
              {isEdit ? "Update category details and save changes" : "Add a new category under Hotel Type Management"}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="FoodCatAdd__listBtn"
          onClick={() => navigate("/category-manage")}
        >
          View All Categories
        </button>
      </header>

      <form className="FoodCatAdd__card" onSubmit={handleSubmit} noValidate>
        <div className="FoodCatAdd__grid">
          <div className="FoodCatAdd__uploadBox">
            <label className="FoodCatAdd__label">
              Category Images ({totalImages}/10)
            </label>
            <div
              className="FoodCatAdd__dropzone"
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
              <div className="FoodCatAdd__dropPlaceholder">
                <FiUploadCloud size={36} />
                <span>Click to upload multiple images</span>
                <small>JPG, PNG, WEBP &bull; Max 2MB each</small>
              </div>
            </div>

            {totalImages > 0 && (
              <div className="FoodCatAdd__gallery">
                {form.existingImages.map((imgPath, idx) => (
                  <div className="FoodCatAdd__thumbItem" key={`ex-${idx}`}>
                    <img src={resolveImageUrl(imgPath)} alt={`Category ${idx + 1}`} />
                    <button
                      type="button"
                      className="FoodCatAdd__removeImg"
                      onClick={() => removeExistingImage(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
                {form.newFiles.map((item, idx) => (
                  <div className="FoodCatAdd__thumbItem" key={`new-${idx}`}>
                    <img src={item.preview} alt={`Preview ${idx + 1}`} />
                    <button
                      type="button"
                      className="FoodCatAdd__removeImg"
                      onClick={() => removeNewFile(idx)}
                      title="Remove image"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {errors.image && <span className="FoodCatAdd__error">{errors.image}</span>}
          </div>

          <div className="FoodCatAdd__fields">
            <div className="FoodCatAdd__field">
              <label className="FoodCatAdd__label" htmlFor="food-cat-add-name">
                Category Name <span>*</span>
              </label>
              <input
                id="food-cat-add-name"
                type="text"
                className="FoodCatAdd__input"
                placeholder="e.g. Pizza, Starters, Biryani"
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, name: e.target.value }));
                  if (errors.name) setErrors((er) => ({ ...er, name: "" }));
                }}
              />
              {errors.name && <span className="FoodCatAdd__error">{errors.name}</span>}
            </div>

            <div className="FoodCatAdd__field">
              <label className="FoodCatAdd__label" htmlFor="food-cat-add-desc">
                Description
              </label>
              <textarea
                id="food-cat-add-desc"
                rows={3}
                className="FoodCatAdd__input"
                placeholder="Short description (max 120 chars)"
                value={form.description}
                onChange={(e) => {
                  setForm((f) => ({ ...f, description: e.target.value }));
                  if (errors.description) setErrors((er) => ({ ...er, description: "" }));
                }}
              />
              {errors.description && <span className="FoodCatAdd__error">{errors.description}</span>}
            </div>

            <div className="FoodCatAdd__row">
              <div className="FoodCatAdd__field">
                <label className="FoodCatAdd__label">Status</label>
                <div className="FoodCatAdd__toggleBox">
                  <span>{form.status}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.status === "Active"}
                    className={`FoodCatAdd__switch ${form.status === "Active" ? "is-on" : ""}`}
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

              <div className="FoodCatAdd__field">
                <label className="FoodCatAdd__label">Featured</label>
                <div className="FoodCatAdd__toggleBox">
                  <span>{form.featured ? "Featured" : "Not Featured"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.featured}
                    className={`FoodCatAdd__switch ${form.featured ? "is-on" : ""}`}
                    onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
                  >
                    <span />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="FoodCatAdd__actions">
          <button
            type="button"
            className="FoodCatAdd__btn FoodCatAdd__btn--secondary"
            onClick={handleReset}
          >
            <FiRotateCw />
            <span>{isEdit ? "Cancel" : "Reset Form"}</span>
          </button>
          <button
            type="submit"
            className="FoodCatAdd__btn FoodCatAdd__btn--primary"
            disabled={submitting}
          >
            <FiCheck />
            <span>
              {submitting
                ? isEdit
                  ? "Updating..."
                  : "Saving..."
                : isEdit
                  ? "Update Category"
                  : "Add Category"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default FoodCategoryAdd;
