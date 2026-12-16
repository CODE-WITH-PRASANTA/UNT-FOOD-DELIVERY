import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "./BlogAdd.css";
import {
  FiEdit2,
  FiHome,
  FiUploadCloud,
  FiImage,
  FiFileText,
  FiFolder,
  FiSliders,
  FiCheck,
  FiClock,
  FiCalendar,
  FiChevronDown,
  FiBold,
  FiItalic,
  FiUnderline,
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiList,
  FiLink,
  FiVideo,
  FiCode,
  FiMaximize,
  FiMinimize,
  FiSend,
  FiRotateCw,
  FiX,
} from "react-icons/fi";
import { AiOutlineStrikethrough, AiOutlineOrderedList } from "react-icons/ai";

const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32].map((f) => ({ value: f, label: String(f) }));
const MAX_SIZE = 5 * 1024 * 1024;
const CONFETTI = Array.from({ length: 16 }, (_, i) => i);
const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const SUCCESS_TEXT = {
  published: "Your blog is now live and visible to your readers.",
  draft: "Your blog has been saved as a draft. You can publish it anytime.",
  scheduled: "Your blog has been scheduled and will go live automatically.",
};

/* =========================================================
   Custom Dropdown (premium + responsive)
   ========================================================= */
const BlogAddDropdown = ({ id, options, value, onChange, placeholder = "Select", compact = false }) => {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  const openList = () => {
    if (wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < 270 && rect.top > spaceBelow);
    }
    setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const closeList = () => setOpen(false);

  const selectOption = (opt) => {
    onChange(opt.value);
    closeList();
  };

  // close on outside click / touch
  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) closeList();
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  // keep active option visible
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.children[activeIndex];
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const handleKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[activeIndex]) selectOption(options[activeIndex]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      closeList();
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`BlogAdd-dd ${compact ? "BlogAdd-dd-compact" : ""} ${open ? "BlogAdd-dd-open" : ""} ${
        dropUp ? "BlogAdd-dd-up" : ""
      }`}
    >
      <button
        id={id}
        type="button"
        className="BlogAdd-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKeyDown}
      >
        <span className={`BlogAdd-dd-value ${selected ? "" : "BlogAdd-dd-placeholder"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown className="BlogAdd-dd-arrow" />
      </button>

      {open && (
        <ul ref={listRef} className="BlogAdd-dd-list" role="listbox">
          {options.map((opt, i) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`BlogAdd-dd-option ${opt.value === value ? "BlogAdd-dd-option-selected" : ""} ${
                i === activeIndex ? "BlogAdd-dd-option-active" : ""
              }`}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={() => selectOption(opt)}
            >
              <span className="BlogAdd-dd-option-label">{opt.label}</span>
              {opt.value === value && <FiCheck className="BlogAdd-dd-option-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* =========================================================
   BlogAdd
   ========================================================= */
const BlogAdd = () => {
  const editorRef = useRef(null);
  const fileRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editBlogFromState = location.state?.blog || null;
  const editIdFromQuery = searchParams.get("id");
  const editingId = editBlogFromState?._id || editIdFromQuery || null;

  const [categoryOptions, setCategoryOptions] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("published");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [removedExistingImage, setRemovedExistingImage] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [textColor, setTextColor] = useState("#0b1f5c");
  const [fullscreen, setFullscreen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/blog-categories`);
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.data)) {
          setCategoryOptions(
            data.data
              .filter((c) => c.status !== "inactive")
              .map((c) => ({ value: c.name, label: c.name }))
          );
        }
      } catch {
        setCategoryOptions([]);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const populateBlog = (blog) => {
      if (!blog) return;
      setTitle(blog.title || "");
      setCategory(blog.category || "");
      setStatus((blog.status || "published").toLowerCase());
      setMetaTitle(blog.metaTitle || "");
      setMetaDescription(blog.metaDescription || "");
      setMetaKeywords(blog.metaKeywords || "");
      setImage(null);
      setRemovedExistingImage(false);
      setPreview(resolveImageUrl(blog.image));
      if (editorRef.current) {
        editorRef.current.innerHTML = blog.content || "";
        const text = editorRef.current.innerText.trim();
        setWordCount(text ? text.split(/\s+/).filter(Boolean).length : 0);
      }
    };

    if (editBlogFromState) {
      populateBlog(editBlogFromState);
      return;
    }

    if (editIdFromQuery) {
      fetch(`${import.meta.env.VITE_API_URL}/blogs/${editIdFromQuery}`)
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) populateBlog(res.data);
        })
        .catch(() => {});
    }
  }, [editBlogFromState, editIdFromQuery]);

  const isImageFile = (file) =>
    Boolean(
      file &&
        ((file.type && file.type.startsWith("image/")) ||
          /\.(jpe?g|png|gif|webp|avif|svg|bmp|ico|tiff?|heic|heif|jfif|apng)$/i.test(file.name || ""))
    );

  /* ---------- Image upload ---------- */
  const handleFile = (file) => {
    if (!file) return;
    if (!isImageFile(file)) {
      setError("Only image files are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Image size must be 5MB or less.");
      return;
    }
    setError("");
    setImage(file);
    setRemovedExistingImage(false);
    setPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const removeImage = () => {
    setImage(null);
    setPreview("");
    setRemovedExistingImage(true);
    if (fileRef.current) fileRef.current.value = "";
  };

  /* ---------- Editor ---------- */
  const exec = (cmd, value = null) => {
    editorRef.current && editorRef.current.focus();
    document.execCommand(cmd, false, value);
    updateCount();
  };

  const updateCount = () => {
    const text = editorRef.current ? editorRef.current.innerText.trim() : "";
    setWordCount(text ? text.split(/\s+/).filter(Boolean).length : 0);
  };

  const addLink = () => {
    const url = window.prompt("Enter link URL");
    if (url) exec("createLink", url);
  };

  const addImage = () => {
    const url = window.prompt("Enter image URL");
    if (url) exec("insertImage", url);
  };

  const addVideo = () => {
    const url = window.prompt("Enter YouTube video URL");
    if (!url) return;
    let embed = url;
    if (url.includes("watch?v=")) embed = url.replace("watch?v=", "embed/");
    else if (url.includes("youtu.be/")) embed = url.replace("youtu.be/", "www.youtube.com/embed/");
    exec(
      "insertHTML",
      `<iframe width="100%" height="315" src="${embed}" frameborder="0" allowfullscreen></iframe><p><br/></p>`
    );
  };

  const addCode = () => {
    const sel = window.getSelection().toString() || "code";
    exec("insertHTML", `<code>${sel}</code>&nbsp;`);
  };

  // keep editor selection when clicking toolbar buttons
  const keepFocus = (e) => e.preventDefault();

  /* ---------- Form ---------- */
  const handleReset = () => {
    setTitle("");
    setCategory("");
    setStatus("published");
    setMetaTitle("");
    setMetaDescription("");
    setMetaKeywords("");
    removeImage();
    setError("");
    setFontSize(16);
    setTextColor("#0b1f5c");
    if (editorRef.current) editorRef.current.innerHTML = "";
    setWordCount(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const content = editorRef.current ? editorRef.current.innerHTML : "";
    if (!title.trim() || !category || wordCount === 0) {
      setError("Please fill the title, category and description.");
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("status", status);
      formData.append("content", content);
      formData.append("metaTitle", metaTitle.trim());
      formData.append("metaDescription", metaDescription.trim());
      formData.append("metaKeywords", metaKeywords.trim());
      if (image) {
        formData.append("image", image);
      } else if (editingId && removedExistingImage) {
        formData.append("removeImage", "true");
      }

      const url = editingId
        ? `${import.meta.env.VITE_API_URL}/blogs/${editingId}`
        : `${import.meta.env.VITE_API_URL}/blogs`;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        body: formData,
      });
      const res = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(res.message || "Failed to save blog.");

      setShowSuccess(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAnother = () => {
    setShowSuccess(false);
    handleReset();
  };

  return (
    <div className="BlogAdd">
      {/* Header */}
      <div className="BlogAdd-header">
        <div className="BlogAdd-header-left">
          <div className="BlogAdd-header-icon">
            <FiEdit2 />
          </div>
          <div className="BlogAdd-header-text">
            <h1 className="BlogAdd-title">Add Blog</h1>
            <p className="BlogAdd-subtitle">Create a new blog post for your platform</p>
          </div>
        </div>

        <div className="BlogAdd-breadcrumb">
          <FiHome className="BlogAdd-breadcrumb-home" />
          <span className="BlogAdd-breadcrumb-sep">/</span>
          <span>Blog Management</span>
          <span className="BlogAdd-breadcrumb-sep">/</span>
          <span>Add Blog</span>
        </div>
      </div>

      {/* Form */}
      <form className="BlogAdd-form" onSubmit={handleSubmit}>
        <div className="BlogAdd-card">
          {/* Left: image */}
          <div className="BlogAdd-left">
            <div className="BlogAdd-label">
              <FiImage className="BlogAdd-label-icon" />
              <span>Upload Featured Image</span>
            </div>
            <p className="BlogAdd-hint">Choose an attractive image for your blog</p>

            <div
              className={`BlogAdd-dropzone ${dragging ? "BlogAdd-dropzone-active" : ""}`}
              onClick={() => fileRef.current && fileRef.current.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <FiUploadCloud className="BlogAdd-dropzone-icon" />
              <p className="BlogAdd-dropzone-text">
                <span className="BlogAdd-dropzone-link">Click to upload</span> or drag and drop
              </p>
              <p className="BlogAdd-dropzone-sub">Supports: Any image format | Max Size: 5MB</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="BlogAdd-file-input"
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>

            {preview && (
              <div className="BlogAdd-preview">
                <div className="BlogAdd-preview-img-wrap">
                  <img src={preview} alt="Featured preview" className="BlogAdd-preview-img" />
                  <button
                    type="button"
                    className="BlogAdd-preview-remove"
                    onClick={removeImage}
                    aria-label="Remove image"
                  >
                    <FiX />
                  </button>
                </div>
                <p className="BlogAdd-preview-name">{image && image.name}</p>
              </div>
            )}
          </div>

          {/* Right: fields */}
          <div className="BlogAdd-right">
            <div className="BlogAdd-field">
              <label className="BlogAdd-label" htmlFor="BlogAdd-title-input">
                <FiFileText className="BlogAdd-label-icon" />
                <span>
                  Blog Title <b className="BlogAdd-required">*</b>
                </span>
              </label>
              <input
                id="BlogAdd-title-input"
                type="text"
                className="BlogAdd-input"
                placeholder="Enter blog title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="BlogAdd-field BlogAdd-field-category">
              <label className="BlogAdd-label" htmlFor="BlogAdd-category-select">
                <FiFolder className="BlogAdd-label-icon" />
                <span>
                  Category <b className="BlogAdd-required">*</b>
                </span>
              </label>
              <BlogAddDropdown
                id="BlogAdd-category-select"
                options={categoryOptions}
                value={category}
                onChange={setCategory}
                placeholder={categoryOptions.length ? "Select Category" : "No categories found"}
              />
            </div>

            <div className="BlogAdd-field BlogAdd-field-editor">
              <div className="BlogAdd-label">
                <FiEdit2 className="BlogAdd-label-icon" />
                <span>
                  Blog Description <b className="BlogAdd-required">*</b>
                </span>
              </div>

              <div className={`BlogAdd-editor ${fullscreen ? "BlogAdd-editor-fullscreen" : ""}`}>
                <div className="BlogAdd-toolbar">
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("bold")} title="Bold">
                    <FiBold />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("italic")} title="Italic">
                    <FiItalic />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("underline")} title="Underline">
                    <FiUnderline />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("strikeThrough")} title="Strikethrough">
                    <AiOutlineStrikethrough />
                  </button>

                  <span className="BlogAdd-divider" />

                  <BlogAddDropdown
                    compact
                    options={FONT_SIZES}
                    value={fontSize}
                    onChange={setFontSize}
                    placeholder="16"
                  />

                  <label className="BlogAdd-color-wrap" title="Text color">
                    <span className="BlogAdd-color-letter">A</span>
                    <span className="BlogAdd-color-bar" style={{ background: textColor }} />
                    <FiChevronDown className="BlogAdd-color-arrow" />
                    <input
                      type="color"
                      className="BlogAdd-color-input"
                      value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value);
                        exec("foreColor", e.target.value);
                      }}
                    />
                  </label>

                  <span className="BlogAdd-divider" />

                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("justifyLeft")} title="Align left">
                    <FiAlignLeft />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("justifyCenter")} title="Align center">
                    <FiAlignCenter />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("justifyRight")} title="Align right">
                    <FiAlignRight />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("insertUnorderedList")} title="Bullet list">
                    <FiList />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={() => exec("insertOrderedList")} title="Numbered list">
                    <AiOutlineOrderedList />
                  </button>

                  <span className="BlogAdd-divider" />

                  <button type="button" className="BlogAdd-tool" onClick={addLink} title="Insert link">
                    <FiLink />
                  </button>
                  <button type="button" className="BlogAdd-tool" onClick={addImage} title="Insert image">
                    <FiImage />
                  </button>
                  <button type="button" className="BlogAdd-tool" onClick={addVideo} title="Insert video">
                    <FiVideo />
                  </button>
                  <button type="button" className="BlogAdd-tool" onMouseDown={keepFocus} onClick={addCode} title="Code">
                    <FiCode />
                  </button>
                  <button
                    type="button"
                    className="BlogAdd-tool"
                    onClick={() => setFullscreen((f) => !f)}
                    title="Fullscreen"
                  >
                    {fullscreen ? <FiMinimize /> : <FiMaximize />}
                  </button>
                </div>

                <div
                  ref={editorRef}
                  className="BlogAdd-editor-area"
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Write your blog content here..."
                  style={{ fontSize: `${fontSize}px` }}
                  onInput={updateCount}
                />

                <div className="BlogAdd-editor-footer">
                  {wordCount} {wordCount === 1 ? "word" : "words"}
                </div>
              </div>
            </div>

            <div className="BlogAdd-field">
              <label className="BlogAdd-label" htmlFor="BlogAdd-meta-title">
                <FiFileText className="BlogAdd-label-icon" />
                <span>Meta Title</span>
              </label>
              <input
                id="BlogAdd-meta-title"
                type="text"
                className="BlogAdd-input"
                placeholder="Enter SEO meta title..."
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
              />
            </div>

            <div className="BlogAdd-field">
              <label className="BlogAdd-label" htmlFor="BlogAdd-meta-keywords">
                <FiFolder className="BlogAdd-label-icon" />
                <span>Meta Keywords</span>
              </label>
              <input
                id="BlogAdd-meta-keywords"
                type="text"
                className="BlogAdd-input"
                placeholder="e.g. food delivery, recipes, biryani"
                value={metaKeywords}
                onChange={(e) => setMetaKeywords(e.target.value)}
              />
            </div>

            <div className="BlogAdd-field">
              <label className="BlogAdd-label" htmlFor="BlogAdd-meta-desc">
                <FiFileText className="BlogAdd-label-icon" />
                <span>Meta Description</span>
              </label>
              <textarea
                id="BlogAdd-meta-desc"
                rows={3}
                className="BlogAdd-input"
                placeholder="Enter SEO meta description..."
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
              />
            </div>

            {error && <p className="BlogAdd-error">{error}</p>}
          </div>
        </div>

        {/* Actions */}
        <div className="BlogAdd-actions">
          <button type="button" className="BlogAdd-reset-btn" onClick={handleReset}>
            <FiRotateCw />
            <span>Reset Form</span>
          </button>
          <button type="submit" className="BlogAdd-submit-btn" disabled={submitting}>
            {submitting ? <span className="BlogAdd-spinner" /> : <FiSend />}
            <span>
              {submitting
                ? editingId
                  ? "Updating..."
                  : "Publishing..."
                : editingId
                  ? "Update Blog"
                  : "Publish Blog"}
            </span>
          </button>
        </div>
      </form>

      {/* Success popup */}
      {showSuccess && (
        <div className="BlogAdd-modal-overlay" onClick={() => setShowSuccess(false)}>
          <div
            className="BlogAdd-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="BlogAdd-confetti">
              {CONFETTI.map((i) => (
                <span
                  key={i}
                  className={`BlogAdd-confetti-piece BlogAdd-confetti-${i % 4}`}
                  style={{ "--i": i }}
                />
              ))}
            </div>

            <button
              type="button"
              className="BlogAdd-modal-close"
              onClick={() => setShowSuccess(false)}
              aria-label="Close"
            >
              <FiX />
            </button>

            <div className="BlogAdd-success-icon">
              <span className="BlogAdd-success-ring" />
              <svg viewBox="0 0 52 52" className="BlogAdd-success-svg">
                <circle className="BlogAdd-success-circle" cx="26" cy="26" r="24" fill="none" />
                <path className="BlogAdd-success-check" fill="none" d="M14 27l8 8 16-17" />
              </svg>
            </div>

            <h2 className="BlogAdd-modal-title">
              {editingId ? "Blog Updated!" : "Successfully Submitted!"}
            </h2>
            <p className="BlogAdd-modal-text">{SUCCESS_TEXT[status]}</p>

            <div className="BlogAdd-modal-summary">
              <div className="BlogAdd-modal-summary-row">
                <span className="BlogAdd-modal-summary-label">Title</span>
                <span className="BlogAdd-modal-summary-value">{title}</span>
              </div>
              <div className="BlogAdd-modal-summary-row">
                <span className="BlogAdd-modal-summary-label">Category</span>
                <span className="BlogAdd-modal-summary-value">{category}</span>
              </div>
              <div className="BlogAdd-modal-summary-row">
                <span className="BlogAdd-modal-summary-label">Status</span>
                <span className={`BlogAdd-modal-badge BlogAdd-modal-badge-${status}`}>{status}</span>
              </div>
            </div>

            <div className="BlogAdd-modal-actions">
              <button
                type="button"
                className="BlogAdd-modal-btn-outline"
                onClick={() => setShowSuccess(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="BlogAdd-modal-btn-primary"
                onClick={() => (editingId ? navigate("/blogs") : handleAddAnother())}
              >
                <FiEdit2 />
                <span>{editingId ? "Manage Blogs" : "Add Another Blog"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogAdd;