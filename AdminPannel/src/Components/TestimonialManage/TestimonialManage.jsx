import React, { useEffect, useMemo, useState } from "react";
import { FiMessageSquare, FiSearch, FiStar, FiTrash2, FiMapPin } from "react-icons/fi";
import "./TestimonialManage.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const TestimonialManage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${import.meta.env.VITE_API_URL}/testimonials`);
        const json = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(json.data)) {
          setItems(json.data);
        }
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/testimonials/${item._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update status");
      setItems((prev) => prev.map((t) => (t._id === item._id ? json.data : t)));
      showToast(`Review ${nextStatus === "published" ? "published to Frontend" : "moved to Draft"}`);
    } catch (err) {
      showToast(err.message || "Could not update status", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this testimonial?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/testimonials/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete testimonial");
      setItems((prev) => prev.filter((t) => t._id !== id));
      showToast("Testimonial deleted", "danger");
    } catch (err) {
      showToast(err.message || "Could not delete testimonial", "danger");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((t) => {
      const tabOk = tab === "all" || t.status === tab;
      const text = (t.html || "").replace(/<[^>]*>/g, " ").toLowerCase();
      const searchOk =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.location || "").toLowerCase().includes(q) ||
        text.includes(q);
      return tabOk && searchOk;
    });
  }, [items, tab, search]);

  const counts = useMemo(
    () => ({
      all: items.length,
      draft: items.filter((t) => t.status === "draft").length,
      published: items.filter((t) => t.status === "published").length,
    }),
    [items]
  );

  return (
    <div className="TestimonialManage">
      {toast && (
        <div className={`TestimonialManage__toast TestimonialManage__toast--${toast.type}`}>
          {toast.message}
        </div>
      )}

      <header className="TestimonialManage__header">
        <div className="TestimonialManage__headerLeft">
          <div className="TestimonialManage__icon">
            <FiMessageSquare />
          </div>
          <div>
            <h1 className="TestimonialManage__title">Testimonials</h1>
            <p className="TestimonialManage__subtitle">
              Review customer experiences and publish approved testimonials to the website
            </p>
          </div>
        </div>
      </header>

      <div className="TestimonialManage__card">
        <div className="TestimonialManage__toolbar">
          <div className="TestimonialManage__tabs">
            {[
              { key: "all", label: `All (${counts.all})` },
              { key: "draft", label: `Draft (${counts.draft})` },
              { key: "published", label: `Published (${counts.published})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={`TestimonialManage__tab ${
                  tab === t.key ? "TestimonialManage__tab--active" : ""
                }`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="TestimonialManage__search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search name, location or review..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="TestimonialManage__empty">Loading testimonials...</p>
        ) : filtered.length === 0 ? (
          <p className="TestimonialManage__empty">No testimonials found.</p>
        ) : (
          <div className="TestimonialManage__tableWrap">
            <table className="TestimonialManage__table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => {
                  const imgUrl = resolveImageUrl(item.image);
                  const isPublished = item.status === "published";
                  return (
                    <tr key={item._id}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="TestimonialManage__customer">
                          {imgUrl ? (
                            <img src={imgUrl} alt={item.name} className="TestimonialManage__avatar" />
                          ) : (
                            <span className="TestimonialManage__avatarFallback">
                              {(item.name || "?").charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <strong>{item.name}</strong>
                            <div className="TestimonialManage__loc">
                              <FiMapPin size={12} /> {item.location}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="TestimonialManage__stars">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <FiStar
                              key={n}
                              size={14}
                              className={n <= item.rating ? "TestimonialManage__star--on" : ""}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="TestimonialManage__reviewCell">
                        <div
                          className="TestimonialManage__reviewText"
                          dangerouslySetInnerHTML={{ __html: item.html }}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublished}
                          className={`TestimonialManage__toggle ${
                            isPublished ? "TestimonialManage__toggle--on" : ""
                          }`}
                          onClick={() => handleToggleStatus(item)}
                          title={`Click to mark ${isPublished ? "draft" : "published"}`}
                        >
                          <span className="TestimonialManage__toggleThumb" />
                          <span>{isPublished ? "Published" : "Draft"}</span>
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="TestimonialManage__deleteBtn"
                          onClick={() => handleDelete(item._id)}
                          title="Delete testimonial"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestimonialManage;
