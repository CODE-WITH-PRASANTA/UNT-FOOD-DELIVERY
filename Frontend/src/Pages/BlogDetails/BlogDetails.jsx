import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import fallbackBlogImg from "../../assets/pexels-abhinav-goswami-291528.jpg";
import "./BlogDetails.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveBlogImage = (img) => {
  if (!img) return fallbackBlogImg;
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const estimateReadTime = (html = "") => {
  const words = html.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const setMetaTag = (name, content) => {
  if (!content) return;
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute("name", name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
};

const BlogDetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setNotFound(false);

        const [blogRes, recentRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/blogs/slug/${encodeURIComponent(slug)}`),
          fetch(`${import.meta.env.VITE_API_URL}/blogs?status=published`),
        ]);

        const blogJson = await blogRes.json().catch(() => ({}));
        if (!blogRes.ok || !blogJson.data) {
          setNotFound(true);
          setBlog(null);
        } else {
          const doc = blogJson.data;
          setBlog(doc);
          document.title = doc.metaTitle || doc.title || "Blog Details";
          setMetaTag("description", doc.metaDescription || doc.excerpt || "");
          setMetaTag("keywords", doc.metaKeywords || "");
        }

        const recentJson = await recentRes.json().catch(() => ({}));
        if (recentRes.ok && Array.isArray(recentJson.data)) {
          setRecentBlogs(recentJson.data.slice(0, 5));
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug]);

  const keywords = (blog?.metaKeywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return (
    <div className="blog-details-page">
      <Breadcrumb />

      <section className="blog-details-wrap">
        <div className="blog-details-topbar">
          <Link to="/blog" className="blog-details-back">
            ← Back to All Blogs
          </Link>
        </div>

        {loading ? (
          <div className="blog-details-state">
            <h2>Loading article...</h2>
            <p>Please wait while we fetch this blog post.</p>
          </div>
        ) : notFound || !blog ? (
          <div className="blog-details-state">
            <h2>Blog Not Found</h2>
            <p>The article you are looking for may have been moved or removed.</p>
            <Link to="/blog" className="blog-details-btn">
              Explore All Blogs
            </Link>
          </div>
        ) : (
          <div className="blog-details-layout">
            <article className="blog-details-article">
              <div className="blog-details-meta">
                <span className="blog-details-cat">{blog.category}</span>
                <span className="blog-details-dot">•</span>
                <span>
                  {new Date(blog.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="blog-details-dot">•</span>
                <span>{estimateReadTime(blog.content)} min read</span>
              </div>

              <h1 className="blog-details-title">{blog.title}</h1>

              {blog.image && (
                <div className="blog-details-hero">
                  <img src={resolveBlogImage(blog.image)} alt={blog.title} />
                </div>
              )}

              <div
                className="blog-details-content"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {keywords.length > 0 && (
                <div className="blog-details-tags">
                  <span className="blog-details-tags-label">Tags:</span>
                  {keywords.map((kw, i) => (
                    <span key={i} className="blog-details-tag">
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </article>

            <aside className="blog-details-sidebar">
              <div className="blog-details-widget">
                <h3>Recent Posts</h3>
                <ul>
                  {recentBlogs
                    .filter((r) => r._id !== blog._id)
                    .slice(0, 4)
                    .map((r) => (
                      <li key={r._id}>
                        <Link to={`/blogs/${r.slug || r._id}`} className="blog-details-recent-item">
                          <img src={resolveBlogImage(r.image)} alt={r.title} />
                          <div>
                            <span className="blog-details-recent-cat">{r.category}</span>
                            <h4>{r.title}</h4>
                          </div>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
};

export default BlogDetails;
