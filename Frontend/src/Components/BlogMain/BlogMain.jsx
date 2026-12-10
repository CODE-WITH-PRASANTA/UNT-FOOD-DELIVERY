import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./BlogMain.css";

import fallbackBlogImg from "../../assets/pexels-abhinav-goswami-291528.jpg";
import adImg from "../../assets/sd.png"; // advertisement image (shown as it is, nothing on top)
import sideDonut from "../../assets/side-donut-1.png";

const PAGE_SIZE = 8;
const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveBlogImage = (img) => {
  if (!img) return fallbackBlogImg;
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

/* =====================================================
   HOOKS
===================================================== */

// true once the element enters the viewport (fires once)
const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

// writes CSS variable --py (-1 … 1) while scrolling → parallax in CSS
const useScrollProgress = (ref) => {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = node.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      node.style.setProperty("--py", Math.max(-1, Math.min(1, p)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
};

/* =====================================================
   SMALL PIECES
===================================================== */

const SplitChars = ({ text }) =>
  text.split("").map((c, i) => (
    <span className="ch" style={{ "--i": i }} key={i} aria-hidden="true">
      {c === " " ? "\u00A0" : c}
    </span>
  ));

const Chevron = () => (
  <svg className="blog-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5l7 7-7 7" />
  </svg>
);

// one blog card – reveals itself when it scrolls into view
const BlogCard = ({ post, index }) => {
  const [ref, inView] = useInView(0.12);
  const slugPath = `/blogs/${post.slug || post._id}`;
  return (
    <article
      ref={ref}
      id={post._id}
      className={`blog-card ${inView ? "is-visible" : ""}`}
      style={{ "--i": index % 2 }}
    >
      <Link to={slugPath} className="blog-card-media" aria-label={post.title}>
        <img src={resolveBlogImage(post.image)} alt={post.title} loading="lazy" />
      </Link>

      <div className="blog-card-body">
        <span className="blog-card-cat">{post.category}</span>
        <h3>
          <Link to={slugPath}>{post.title}</Link>
        </h3>
        <p>{post.excerpt || post.metaDescription || ""}</p>
      </div>
    </article>
  );
};

/* =====================================================
   COMPONENT
===================================================== */

const BlogMain = () => {
  const mainRef = useRef(null);
  const listTopRef = useRef(null);
  const [sideRef, sideIn] = useInView(0.1);

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  useScrollProgress(mainRef);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [blogsRes, catsRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/blogs?status=published`),
          fetch(`${import.meta.env.VITE_API_URL}/blog-categories`),
        ]);
        const blogsJson = await blogsRes.json().catch(() => ({}));
        const catsJson = await catsRes.json().catch(() => ({}));

        if (blogsRes.ok && Array.isArray(blogsJson.data)) {
          setPosts(blogsJson.data);
        }
        if (catsRes.ok && Array.isArray(catsJson.data)) {
          setCategories(
            catsJson.data
              .filter((c) => c.status !== "inactive")
              .map((c) => c.name)
          );
        }
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // open page at the top + smooth scrolling while on this page
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = prev;
    };
  }, []);

  /* ----- filter + paginate ----- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const text = (p.excerpt || p.metaDescription || "").toLowerCase();
      return (
        (!category || p.category === category) &&
        (!q || (p.title || "").toLowerCase().includes(q) || text.includes(q))
      );
    });
  }, [posts, query, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goToPage = (n) => {
    setPage(n);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pickCategory = (c) => {
    setCategory((prev) => (prev === c ? "" : c));
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setPage(1);
  };

  const recent = posts.slice(0, 5);
  const hasFilter = query.trim() || category;

  return (
    <div className="blog-wrap">
      {/* ===== HEADING: half on the breadcrumb banner, half on the page ===== */}
      <div className="blog-title">
        <div className="blog-title-card">
          <h1 aria-label="Latest News & Trends">
            <SplitChars text="Latest News & Trends" />
          </h1>
          <span className="blog-title-line" />
        </div>
      </div>

      <section ref={mainRef} className="blog-main">
        <span className="blog-blob blob-a" aria-hidden="true" />
        <span className="blog-blob blob-b" aria-hidden="true" />
        <img src={sideDonut} alt="" className="blog-donut" aria-hidden="true" />

        <div className="blog-layout">
          {/* ================= POSTS ================= */}
          <div className="blog-posts" ref={listTopRef}>
            {hasFilter && (
              <div className="blog-filter-chip">
                <span>
                  {filtered.length} result{filtered.length === 1 ? "" : "s"}
                  {category && <> in <b>{category}</b></>}
                  {query.trim() && <> for “<b>{query.trim()}</b>”</>}
                </span>
                <button type="button" onClick={clearFilters}>Clear ✕</button>
              </div>
            )}

            {loading ? (
              <div className="blog-empty">
                <h3>Loading blogs...</h3>
                <p>Fetching the latest stories for you.</p>
              </div>
            ) : visible.length ? (
              <div className="blog-grid" key={`${current}-${category}-${query}`}>
                {visible.map((p, i) => (
                  <BlogCard key={p._id} post={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="blog-empty">
                <h3>No posts found</h3>
                <p>Try a different keyword or category.</p>
                <button type="button" onClick={clearFilters}>Show all posts</button>
              </div>
            )}

            {/* pagination */}
            {visible.length > 0 && (
              <nav className="blog-pagination" aria-label="Blog pages">
                <span className="blog-page-label">
                  Page {current} of {totalPages}
                </span>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={n === current ? "is-active" : ""}
                    onClick={() => goToPage(n)}
                    aria-current={n === current ? "page" : undefined}
                  >
                    {n}
                  </button>
                ))}
              </nav>
            )}
          </div>

          {/* ================= SIDEBAR ================= */}
          <aside ref={sideRef} className={`blog-sidebar ${sideIn ? "is-visible" : ""}`}>
            {/* search */}
            <div className="blog-widget" style={{ "--w": 0 }}>
              <h4 className="blog-widget-title no-line">Search</h4>
              <form className="blog-search" onSubmit={handleSearch} role="search">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Search blog posts"
                />
                <button type="submit">Search</button>
              </form>
            </div>

            {/* categories */}
            <div className="blog-widget" style={{ "--w": 1 }}>
              <h4 className="blog-widget-title">Blog Categories</h4>
              <ul className="blog-links">
                {categories.map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      className={category === c ? "is-active" : ""}
                      onClick={() => pickCategory(c)}
                    >
                      <Chevron /> {c}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* advertisement – ONLY the image, fully visible */}
            <div className="blog-widget" style={{ "--w": 2 }}>
              <h4 className="blog-widget-title">Advertisement</h4>
              <a href="#order" className="blog-ad" aria-label="Advertisement">
                <img src={adImg} alt="Advertisement" />
              </a>
            </div>

            {/* recent posts */}
            <div className="blog-widget" style={{ "--w": 3 }}>
              <h4 className="blog-widget-title">Recent Posts</h4>
              <ul className="blog-links">
                {recent.map((p) => (
                  <li key={p._id}>
                    <Link to={`/blogs/${p.slug || p._id}`}>
                      <Chevron /> {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default BlogMain;