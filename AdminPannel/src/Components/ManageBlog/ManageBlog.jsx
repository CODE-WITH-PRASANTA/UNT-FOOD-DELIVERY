import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ManageBlog.css'

/* ---------- Inline icons (no extra package needed) ---------- */
const Icon = ({ children, size = 20, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
)

const BookIcon = (p) => (
  <Icon {...p}>
    <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
    <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
  </Icon>
)
const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)
const FileIcon = (p) => (
  <Icon {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h6M9 9h2" />
  </Icon>
)
const EyeIcon = (p) => (
  <Icon {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
)
const CalendarIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="4.5" width="18" height="17" rx="3" />
    <path d="M16 2.5v4M8 2.5v4M3 10h18M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 18h.01M12 18h.01" />
  </Icon>
)
const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
)
const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
)
const EditIcon = (p) => (
  <Icon {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </Icon>
)
const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
  </Icon>
)
const ArrowUpIcon = (p) => (
  <Icon {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Icon>
)
const CheckCircleIcon = (p) => (
  <svg width={p.size || 18} height={p.size || 18} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const HourglassIcon = (p) => (
  <Icon {...p}>
    <path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 2 4l3 2-3 2a5 5 0 0 0-2 4v4M17 2v4a5 5 0 0 1-2 4l-3 2 3 2a5 5 0 0 1 2 4v4" />
  </Icon>
)
const ChevronLeft = (p) => (
  <Icon {...p}>
    <path d="m15 18-6-6 6-6" />
  </Icon>
)
const ChevronRight = (p) => (
  <Icon {...p}>
    <path d="m9 18 6-6-6-6" />
  </Icon>
)
const ForkIcon = (p) => (
  <Icon {...p}>
    <path d="M7 2v8M4 2v6a3 3 0 0 0 6 0V2M7 10v12M18 22V2c-2.5 1.5-4 4.5-4 8 0 2 1.2 3 4 3" />
  </Icon>
)
const ChefIcon = (p) => (
  <Icon {...p}>
    <path d="M6 14a4 4 0 0 1-.5-7.9A5 5 0 0 1 15 4a4.5 4.5 0 0 1 3.5 8.1V20H6z" />
    <path d="M6 17h12" />
  </Icon>
)
const TagIcon = (p) => (
  <Icon {...p}>
    <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" />
  </Icon>
)
const HeartIcon = (p) => (
  <svg width={p.size || 16} height={p.size || 16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 21s-7.5-4.6-10-9.5C.4 8 2.3 4 6 4c2.2 0 3.7 1.2 6 3.5C14.3 5.2 15.8 4 18 4c3.7 0 5.6 4 4 7.5C19.5 16.4 12 21 12 21z" />
  </svg>
)

/* ---------- Static config / mock data ---------- */
const CATEGORY_MAP = {
  'Food Tips': { cls: 'tips', Icon: ForkIcon },
  Recipes: { cls: 'recipes', Icon: ChefIcon },
  Offers: { cls: 'offers', Icon: TagIcon },
  Health: { cls: 'health', Icon: HeartIcon },
}

const STATUS_MAP = {
  Published: { cls: 'published', Icon: CheckCircleIcon },
  Draft: { cls: 'draft', Icon: HourglassIcon },
  Scheduled: { cls: 'scheduled', Icon: ClockIcon },
}

const TABS = ['All Blogs', 'Published', 'Draft', 'Scheduled']
const PAGE_SIZE = 8
const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

const resolveImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=300&q=60'
  if (img.startsWith('http') || img.startsWith('data:') || img.startsWith('blob:')) return img
  return `${API_ORIGIN}${img.startsWith('/') ? '' : '/'}${img}`
}

const formatStatus = (status = 'published') =>
  status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()

/* ---------- Component ---------- */
const ManageBlog = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('All Blogs')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${import.meta.env.VITE_API_URL}/blogs`)
        const data = await res.json().catch(() => ({}))
        if (res.ok && Array.isArray(data.data)) {
          setBlogs(data.data)
        }
      } catch {
        setBlogs([])
      } finally {
        setLoading(false)
      }
    }
    fetchBlogs()
  }, [])

  const stats = useMemo(() => {
    const publishedCount = blogs.filter((b) => (b.status || '').toLowerCase() === 'published').length
    const draftCount = blogs.filter((b) => (b.status || '').toLowerCase() === 'draft').length
    const scheduledCount = blogs.filter((b) => (b.status || '').toLowerCase() === 'scheduled').length
    return [
      { key: 'total', label: 'Total Blogs', value: String(blogs.length), change: 'Live', Icon: FileIcon },
      { key: 'published', label: 'Published', value: String(publishedCount), change: 'Live', Icon: CalendarIcon },
      { key: 'views', label: 'Drafts', value: String(draftCount), change: 'Saved', Icon: EyeIcon },
      { key: 'pending', label: 'Scheduled', value: String(scheduledCount), change: 'Queue', Icon: ClockIcon },
    ]
  }, [blogs])

  const filtered = useMemo(() => {
    return blogs.filter((b) => {
      const statusLabel = formatStatus(b.status)
      const tabOk = activeTab === 'All Blogs' || statusLabel === activeTab
      const q = search.trim().toLowerCase()
      const desc = (b.excerpt || b.metaDescription || '').toLowerCase()
      const searchOk = !q || (b.title || '').toLowerCase().includes(q) || desc.includes(q) || (b.category || '').toLowerCase().includes(q)
      return tabOk && searchOk
    })
  }, [blogs, activeTab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const visible = filtered.slice(start, start + PAGE_SIZE)

  // show a sliding window of 3 page buttons
  const windowStart = Math.max(1, Math.min(currentPage - 1, totalPages - 2))
  const pageNumbers = Array.from({ length: Math.min(3, totalPages) }, (_, i) => windowStart + i)

  const handleTab = (tab) => {
    setActiveTab(tab)
    setPage(1)
  }
  const handleSearch = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }
  const handleToggleStatus = async (blog) => {
    const nextStatus = (blog.status || '').toLowerCase() === 'published' ? 'draft' : 'published'
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/blogs/${blog._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.data) {
        setBlogs((prev) => prev.map((b) => (b._id === blog._id ? data.data : b)))
      }
    } catch {
      // ignore
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog?')) return
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/blogs/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setBlogs((prev) => prev.filter((b) => b._id !== id))
      }
    } catch {
      // ignore
    }
  }

  const handleEdit = (blog) => {
    navigate(`/blogs/add?id=${blog._id}`, { state: { blog } })
  }

  return (
    <div className="ManageBlog">
      {/* Header */}
      <header className="ManageBlog__header">
        <div className="ManageBlog__header-left">
          <div className="ManageBlog__logo">
            <BookIcon size={30} />
          </div>
          <div className="ManageBlog__heading">
            <h1 className="ManageBlog__title">Manage Blog</h1>
            <p className="ManageBlog__subtitle">Create and manage blog posts for your platform</p>
          </div>
        </div>
        <button type="button" className="ManageBlog__add-btn" onClick={() => navigate('/blogs/add')}>
          <PlusIcon size={18} />
          <span>Add Blog</span>
        </button>
      </header>

      {/* Stats */}
      <section className="ManageBlog__stats">
        {stats.map(({ key, label, value, change, Icon: StatIcon }) => (
          <div key={key} className={`ManageBlog__stat ManageBlog__stat--${key}`}>
            <div className="ManageBlog__stat-icon">
              <StatIcon size={26} />
            </div>
            <div className="ManageBlog__stat-info">
              <span className="ManageBlog__stat-label">{label}</span>
              <span className="ManageBlog__stat-value">{value}</span>
            </div>
            <span className="ManageBlog__stat-change">
              <ArrowUpIcon size={12} strokeWidth={2.8} />
              {change}
            </span>
          </div>
        ))}
      </section>

      {/* Table card */}
      <section className="ManageBlog__card">
        <div className="ManageBlog__toolbar">
          <div className="ManageBlog__tabs" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                className={`ManageBlog__tab ${activeTab === tab ? 'ManageBlog__tab--active' : ''}`}
                onClick={() => handleTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <label className="ManageBlog__search">
            <SearchIcon size={18} />
            <input
              type="text"
              className="ManageBlog__search-input"
              placeholder="Search blog..."
              value={search}
              onChange={handleSearch}
            />
          </label>
        </div>

        <div className="ManageBlog__table">
          <div className="ManageBlog__thead">
            <div className="ManageBlog__th ManageBlog__col-num">#</div>
            <div className="ManageBlog__th ManageBlog__col-image">Image</div>
            <div className="ManageBlog__th ManageBlog__col-title">Title</div>
            <div className="ManageBlog__th ManageBlog__col-category">Category</div>
            <div className="ManageBlog__th ManageBlog__col-status">Status</div>
            <div className="ManageBlog__th ManageBlog__col-date">Published On</div>
            <div className="ManageBlog__th ManageBlog__col-actions ManageBlog__th--center">Actions</div>
          </div>

          <div className="ManageBlog__tbody">
            {loading && <div className="ManageBlog__empty">Loading blogs...</div>}
            {!loading && visible.length === 0 && <div className="ManageBlog__empty">No blogs found.</div>}

            {!loading && visible.map((blog, idx) => {
              const statusLabel = formatStatus(blog.status)
              const cat = CATEGORY_MAP[blog.category] || { cls: 'tips', Icon: TagIcon }
              const st = STATUS_MAP[statusLabel] || STATUS_MAP.Published
              const CatIcon = cat.Icon
              const StIcon = st.Icon
              const created = blog.createdAt ? new Date(blog.createdAt) : new Date()
              const dateStr = created.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
              const timeStr = created.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
              return (
                <div className="ManageBlog__row" key={blog._id}>
                  <div className="ManageBlog__cell ManageBlog__col-num ManageBlog__num">{start + idx + 1}</div>

                  <div className="ManageBlog__cell ManageBlog__col-image">
                    <img className="ManageBlog__thumb" src={resolveImageUrl(blog.image)} alt={blog.title} loading="lazy" />
                  </div>

                  <div className="ManageBlog__cell ManageBlog__col-title">
                    <h3 className="ManageBlog__blog-title">{blog.title}</h3>
                    <p className="ManageBlog__blog-desc">{blog.excerpt || blog.metaDescription || ''}</p>
                  </div>

                  <div className="ManageBlog__cell ManageBlog__col-category">
                    <span className={`ManageBlog__badge ManageBlog__badge--${cat.cls}`}>
                      <CatIcon size={15} />
                      {blog.category}
                    </span>
                  </div>

                  <div className="ManageBlog__cell ManageBlog__col-status">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={statusLabel === 'Published'}
                      className={`ManageBlog__toggle ${statusLabel === 'Published' ? 'ManageBlog__toggle--on' : ''}`}
                      onClick={() => handleToggleStatus(blog)}
                      title={`Click to switch to ${statusLabel === 'Published' ? 'Draft' : 'Published'}`}
                    >
                      <span className="ManageBlog__toggleThumb" />
                      <span>{statusLabel}</span>
                    </button>
                  </div>

                  <div className="ManageBlog__cell ManageBlog__col-date">
                    <span className="ManageBlog__date-icon">
                      <CalendarIcon size={16} />
                    </span>
                    <div className="ManageBlog__date">
                      <span className="ManageBlog__date-day">{dateStr}</span>
                      <span className="ManageBlog__date-time">{timeStr}</span>
                    </div>
                  </div>

                  <div className="ManageBlog__cell ManageBlog__col-actions">
                    <button
                      type="button"
                      className="ManageBlog__action ManageBlog__action--edit"
                      aria-label="Edit blog"
                      onClick={() => handleEdit(blog)}
                    >
                      <EditIcon size={18} />
                    </button>
                    <button
                      type="button"
                      className="ManageBlog__action ManageBlog__action--delete"
                      aria-label="Delete blog"
                      onClick={() => handleDelete(blog._id)}
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer / pagination */}
        <footer className="ManageBlog__footer">
          <p className="ManageBlog__showing">
            Showing {filtered.length === 0 ? 0 : start + 1} to {start + visible.length} of {filtered.length} blogs
          </p>

          <nav className="ManageBlog__pagination" aria-label="Pagination">
            <button
              type="button"
              className="ManageBlog__page-btn"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            {pageNumbers.map((n) => (
              <button
                key={n}
                type="button"
                className={`ManageBlog__page-btn ${n === currentPage ? 'ManageBlog__page-btn--active' : ''}`}
                onClick={() => setPage(n)}
                aria-current={n === currentPage ? 'page' : undefined}
              >
                {n}
              </button>
            ))}

            <button
              type="button"
              className="ManageBlog__page-btn"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        </footer>
      </section>
    </div>
  )
}

export default ManageBlog