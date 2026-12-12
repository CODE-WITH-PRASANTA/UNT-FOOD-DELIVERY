import React, { useEffect, useMemo, useRef, useState } from "react";
import "./SupportSystem.css";

/* ---------------- Icons (inline SVG, no extra dependency) ---------------- */
const Icon = ({ name, size = 20 }) => {
  const p = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (name) {
    case "headset":
      return (
        <svg {...p}>
          <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
          <path d="M21 16a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2z" />
          <path d="M3 16a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2z" />
          <path d="M18 18v1a3 3 0 0 1-3 3h-2" />
        </svg>
      );
    case "clock":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "check":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </svg>
      );
    case "star":
      return (
        <svg {...p}>
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
        </svg>
      );
    case "search":
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "filter":
      return (
        <svg {...p}>
          <path d="M3 5h18l-7 8v6l-4-2v-4z" />
        </svg>
      );
    case "eye":
      return (
        <svg {...p}>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "reply":
      return (
        <svg {...p}>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10a6 6 0 0 1 6 6v3" />
        </svg>
      );
    case "trash":
      return (
        <svg {...p}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m6 6 1 14h10l1-14" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...p}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "chevron-left":
      return (
        <svg {...p}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg {...p}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );
    case "arrow-up":
      return (
        <svg {...p}>
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      );
    case "close":
      return (
        <svg {...p}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    case "tick":
      return (
        <svg {...p}>
          <path d="m5 12 5 5 9-10" />
        </svg>
      );
    default:
      return null;
  }
};

/* ---------------- Data ---------------- */
const avatar = (n) => `https://i.pravatar.cc/80?img=${n}`;

const INITIAL_TICKETS = [
  { id: "TCK-1001", name: "Rohit Kumar", email: "rohit@gmail.com", subject: "Order Not Received", message: "My order is not received yet. Please check the status and update me as soon as possible.", priority: "High", status: "Pending", createdAt: "2026-12-04", avatar: avatar(12) },
  { id: "TCK-1002", name: "Priya Sharma", email: "priya@gmail.com", subject: "Payment Issue", message: "Payment deducted but order was not placed. Kindly look into this matter.", priority: "Medium", status: "Resolved", createdAt: "2026-12-03", avatar: avatar(47) },
  { id: "TCK-1003", name: "Amit Das", email: "amit@gmail.com", subject: "Track Order", message: "Please share tracking details for my recent order.", priority: "Low", status: "In Progress", createdAt: "2026-12-03", avatar: avatar(15) },
  { id: "TCK-1004", name: "Sneha Patel", email: "sneha@gmail.com", subject: "Refund Request", message: "I want a refund for this order because the product was damaged.", priority: "Medium", status: "Resolved", createdAt: "2026-12-02", avatar: avatar(32) },
  { id: "TCK-1005", name: "Deepak Sahu", email: "deepak@gmail.com", subject: "Delivery Delay", message: "My order is delayed for 2 days. Please expedite the delivery.", priority: "High", status: "Pending", createdAt: "2026-12-01", avatar: avatar(52) },
  { id: "TCK-1006", name: "Neha Gupta", email: "neha@gmail.com", subject: "General Query", message: "Can you tell me delivery time for my area?", priority: "Low", status: "In Progress", createdAt: "2026-12-01", avatar: avatar(45) },
];

const STATS = [
  { key: "total", label: "Total Tickets", value: "248", trend: "+12%", icon: "headset", tone: "orange" },
  { key: "pending", label: "Pending Tickets", value: "86", trend: "+8%", icon: "clock", tone: "blue" },
  { key: "resolved", label: "Resolved Tickets", value: "142", trend: "+15%", icon: "check", tone: "green" },
  { key: "response", label: "Average Response", value: "2.5 hrs", trend: "+10%", icon: "star", tone: "purple" },
];

const PRIORITY_ORDER = { High: 3, Medium: 2, Low: 1 };
const STATUS_ORDER = { Pending: 1, "In Progress": 2, Resolved: 3 };
const PAGE_SIZE = 6;

const formatDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");

/* ---------------- Premium Dropdown ---------------- */
const SupportSystemDropdown = ({
  label,
  value,
  options,
  onChange,
  variant = "header",
  align = "left",
  icon,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const active = value !== "All";

  return (
    <div
      className={`SupportSystem-dropdown SupportSystem-dropdown--${variant} ${
        open ? "SupportSystem-dropdown--open" : ""
      }`}
      ref={ref}
    >
      <button
        type="button"
        className={`SupportSystem-dropdownTrigger ${
          active ? "SupportSystem-dropdownTrigger--active" : ""
        }`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {icon && <Icon name={icon} size={16} />}
        <span>{label}</span>
        {active && <span className="SupportSystem-dropdownDot" />}
        <span className="SupportSystem-dropdownChevron">
          <Icon name="chevron-down" size={14} />
        </span>
      </button>

      <ul
        className={`SupportSystem-dropdownMenu SupportSystem-dropdownMenu--${align}`}
        role="listbox"
      >
        {options.map((opt) => (
          <li key={opt.value} role="option" aria-selected={value === opt.value}>
            <button
              type="button"
              className={`SupportSystem-dropdownItem ${
                value === opt.value ? "SupportSystem-dropdownItem--selected" : ""
              }`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.dot && (
                <span
                  className={`SupportSystem-dropdownItemDot SupportSystem-dropdownItemDot--${slug(
                    opt.value
                  )}`}
                />
              )}
              <span className="SupportSystem-dropdownItemLabel">{opt.label}</span>
              {value === opt.value && (
                <span className="SupportSystem-dropdownItemTick">
                  <Icon name="tick" size={15} />
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ---------------- Main Component ---------------- */
const SupportSystem = () => {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.VITE_API_URL}/contacts`, { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return;
        const list = (Array.isArray(json.data) ? json.data : []).map((c, idx) => ({
          id: c._id || `TKT-${idx + 1}`,
          subject: c.subject || "Customer Inquiry",
          customer: c.name || "User",
          email: c.email || "",
          message: c.message || "",
          priority: "Medium",
          status: c.status === "Resolved" ? "Resolved" : "Open",
          date: c.createdAt ? new Date(c.createdAt).toISOString().slice(0, 10) : "",
        }));
        setTickets(list);
      })
      .catch(() => {
        if (active) setTickets([]);
      });
    return () => { active = false; };
  }, []);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [filterPanel, setFilterPanel] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target))
        setFilterPanel(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => setPage(1), [search, priority, status, sort]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = tickets.filter((t) => {
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      const matchP = priority === "All" || t.priority === priority;
      const matchS = status === "All" || t.status === status;
      return matchQ && matchP && matchS;
    });

    const [key, dir] = sort.split("-");
    const mul = dir === "asc" ? 1 : -1;
    list = [...list].sort((a, b) => {
      if (key === "priority")
        return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * mul;
      if (key === "status")
        return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) * mul;
      return (new Date(a.createdAt) - new Date(b.createdAt)) * mul;
    });
    return list;
  }, [tickets, search, priority, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);
  const showingFrom = filtered.length ? start + 1 : 0;
  const showingTo = start + pageItems.length;

  const handleDelete = (id) => {
    if (window.confirm("Delete this ticket?")) {
      setTickets((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const clearFilters = () => {
    setPriority("All");
    setStatus("All");
    setSearch("");
    setSort("date-desc");
  };

  const priorityOptions = [
    { value: "All", label: "All Priorities" },
    { value: "High", label: "High", dot: true },
    { value: "Medium", label: "Medium", dot: true },
    { value: "Low", label: "Low", dot: true },
  ];
  const statusOptions = [
    { value: "All", label: "All Status" },
    { value: "Pending", label: "Pending", dot: true },
    { value: "In Progress", label: "In Progress", dot: true },
    { value: "Resolved", label: "Resolved", dot: true },
  ];
  const dateOptions = [
    { value: "date-desc", label: "Newest First" },
    { value: "date-asc", label: "Oldest First" },
  ];
  const prioritySortOptions = [
    ...priorityOptions,
  ];

  const activeFilterCount =
    (priority !== "All" ? 1 : 0) + (status !== "All" ? 1 : 0);

  return (
    <section className="SupportSystem">
      {/* ---------- Stats ---------- */}
      <div className="SupportSystem-stats">
        {STATS.map((s) => (
          <article
            key={s.key}
            className={`SupportSystem-statCard SupportSystem-statCard--${s.tone}`}
          >
            <div className={`SupportSystem-statIcon SupportSystem-statIcon--${s.tone}`}>
              <Icon name={s.icon} size={28} />
            </div>
            <div className="SupportSystem-statInfo">
              <p className="SupportSystem-statLabel">{s.label}</p>
              <h3 className="SupportSystem-statValue">{s.value}</h3>
            </div>
            <span className="SupportSystem-statTrend">
              <Icon name="arrow-up" size={12} />
              {s.trend}
            </span>
          </article>
        ))}
      </div>

      {/* ---------- Table Card ---------- */}
      <div className="SupportSystem-card">
        <header className="SupportSystem-toolbar">
          <div className="SupportSystem-title">
            <span className="SupportSystem-titleIcon">
              <Icon name="headset" size={26} />
            </span>
            <h2 className="SupportSystem-titleText">Support Tickets</h2>
          </div>

          <div className="SupportSystem-tools">
            <label className="SupportSystem-search">
              <Icon name="search" size={18} />
              <input
                type="text"
                className="SupportSystem-searchInput"
                placeholder="Search by name, email or ticket ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="SupportSystem-searchClear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </label>

            <div className="SupportSystem-filterWrap" ref={filterRef}>
              <button
                type="button"
                className={`SupportSystem-filterBtn ${
                  filterPanel ? "SupportSystem-filterBtn--open" : ""
                }`}
                onClick={() => setFilterPanel((o) => !o)}
              >
                <Icon name="filter" size={17} />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="SupportSystem-filterBadge">{activeFilterCount}</span>
                )}
              </button>

              {filterPanel && (
                <div className="SupportSystem-filterPanel">
                  <div className="SupportSystem-filterRow">
                    <span className="SupportSystem-filterLabel">Priority</span>
                    <SupportSystemDropdown
                      variant="field"
                      align="right"
                      label={priority === "All" ? "All Priorities" : priority}
                      value={priority}
                      options={priorityOptions}
                      onChange={setPriority}
                    />
                  </div>
                  <div className="SupportSystem-filterRow">
                    <span className="SupportSystem-filterLabel">Status</span>
                    <SupportSystemDropdown
                      variant="field"
                      align="right"
                      label={status === "All" ? "All Status" : status}
                      value={status}
                      options={statusOptions}
                      onChange={setStatus}
                    />
                  </div>
                  <div className="SupportSystem-filterRow">
                    <span className="SupportSystem-filterLabel">Sort by date</span>
                    <SupportSystemDropdown
                      variant="field"
                      align="right"
                      label={sort === "date-asc" ? "Oldest First" : "Newest First"}
                      value={sort.startsWith("date") ? sort : "date-desc"}
                      options={dateOptions}
                      onChange={setSort}
                    />
                  </div>
                  <button
                    type="button"
                    className="SupportSystem-filterReset"
                    onClick={clearFilters}
                  >
                    Reset all
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ---------- Table ---------- */}
        <div className="SupportSystem-tableWrap">
          <table className="SupportSystem-table">
            <thead className="SupportSystem-thead">
              <tr className="SupportSystem-headRow">
                <th className="SupportSystem-th SupportSystem-th--index">#</th>
                <th className="SupportSystem-th">Customer Name</th>
                <th className="SupportSystem-th">Email</th>
                <th className="SupportSystem-th">Subject</th>
                <th className="SupportSystem-th">Message</th>
                <th className="SupportSystem-th">
                  <SupportSystemDropdown
                    label="Priority"
                    value={priority}
                    options={priorityOptions}
                    onChange={setPriority}
                  />
                </th>
                <th className="SupportSystem-th">
                  <SupportSystemDropdown
                    label="Status"
                    value={status}
                    options={statusOptions}
                    onChange={setStatus}
                  />
                </th>
                <th className="SupportSystem-th">
                  <SupportSystemDropdown
                    label="Created At"
                    value={sort.startsWith("date") ? "date" : "All"}
                    options={dateOptions}
                    onChange={setSort}
                    align="right"
                  />
                </th>
                <th className="SupportSystem-th SupportSystem-th--action">Action</th>
              </tr>
            </thead>

            <tbody className="SupportSystem-tbody">
              {pageItems.length === 0 && (
                <tr className="SupportSystem-row SupportSystem-row--empty">
                  <td className="SupportSystem-empty" colSpan={9}>
                    <div className="SupportSystem-emptyBox">
                      <Icon name="search" size={30} />
                      <p className="SupportSystem-emptyTitle">No tickets found</p>
                      <p className="SupportSystem-emptyText">
                        Try changing your search or filters.
                      </p>
                      <button
                        type="button"
                        className="SupportSystem-emptyBtn"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {pageItems.map((t, i) => (
                <tr className="SupportSystem-row" key={t.id}>
                  <td className="SupportSystem-td SupportSystem-td--index" data-label="#">
                    {start + i + 1}
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--customer" data-label="Customer">
                    <div className="SupportSystem-customer">
                      <img
                        className="SupportSystem-avatar"
                        src={t.avatar}
                        alt={t.name}
                        loading="lazy"
                      />
                      <span className="SupportSystem-customerName">{t.name}</span>
                    </div>
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--email" data-label="Email">
                    {t.email}
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--subject" data-label="Subject">
                    {t.subject}
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--message" data-label="Message">
                    <span className="SupportSystem-messageText" title={t.message}>
                      {t.message}
                    </span>
                  </td>
                  <td className="SupportSystem-td" data-label="Priority">
                    <span className={`SupportSystem-badge SupportSystem-priority--${slug(t.priority)}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="SupportSystem-td" data-label="Status">
                    <span className={`SupportSystem-badge SupportSystem-status--${slug(t.status)}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--date" data-label="Created At">
                    {formatDate(t.createdAt)}
                  </td>
                  <td className="SupportSystem-td SupportSystem-td--action" data-label="Action">
                    <div className="SupportSystem-actions">
                      <button
                        type="button"
                        className="SupportSystem-actionBtn SupportSystem-actionBtn--view"
                        onClick={() => setViewing(t)}
                        aria-label="View ticket"
                        title="View"
                      >
                        <Icon name="eye" size={16} />
                      </button>
                      <a
                        className="SupportSystem-actionBtn SupportSystem-actionBtn--reply"
                        href={`mailto:${t.email}?subject=Re: ${encodeURIComponent(t.subject)}`}
                        aria-label="Reply to ticket"
                        title="Reply"
                      >
                        <Icon name="reply" size={16} />
                      </a>
                      <button
                        type="button"
                        className="SupportSystem-actionBtn SupportSystem-actionBtn--delete"
                        onClick={() => handleDelete(t.id)}
                        aria-label="Delete ticket"
                        title="Delete"
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ---------- Footer ---------- */}
        <footer className="SupportSystem-footer">
          <p className="SupportSystem-showing">
            Showing {showingFrom} to {showingTo} of {filtered.length} entries
          </p>

          <div className="SupportSystem-pagination">
            <button
              type="button"
              className="SupportSystem-pageBtn"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label="Previous page"
            >
              <Icon name="chevron-left" size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`SupportSystem-pageBtn ${
                  n === page ? "SupportSystem-pageBtn--active" : ""
                }`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}

            <button
              type="button"
              className="SupportSystem-pageBtn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </div>
        </footer>
      </div>

      {/* ---------- View Modal ---------- */}
      {viewing && (
        <div className="SupportSystem-overlay" onClick={() => setViewing(null)}>
          <div
            className="SupportSystem-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              className="SupportSystem-modalClose"
              onClick={() => setViewing(null)}
              aria-label="Close"
            >
              <Icon name="close" size={18} />
            </button>

            <div className="SupportSystem-modalHead">
              <img className="SupportSystem-modalAvatar" src={viewing.avatar} alt={viewing.name} />
              <div className="SupportSystem-modalWho">
                <h3 className="SupportSystem-modalName">{viewing.name}</h3>
                <p className="SupportSystem-modalEmail">{viewing.email}</p>
              </div>
            </div>

            <div className="SupportSystem-modalMeta">
              <span className="SupportSystem-modalId">{viewing.id}</span>
              <span className={`SupportSystem-badge SupportSystem-priority--${slug(viewing.priority)}`}>
                {viewing.priority}
              </span>
              <span className={`SupportSystem-badge SupportSystem-status--${slug(viewing.status)}`}>
                {viewing.status}
              </span>
            </div>

            <h4 className="SupportSystem-modalSubject">{viewing.subject}</h4>
            <p className="SupportSystem-modalMessage">{viewing.message}</p>
            <p className="SupportSystem-modalDate">Created on {formatDate(viewing.createdAt)}</p>

            <div className="SupportSystem-modalFoot">
              <button
                type="button"
                className="SupportSystem-modalBtn SupportSystem-modalBtn--ghost"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
              <a
                className="SupportSystem-modalBtn SupportSystem-modalBtn--primary"
                href={`mailto:${viewing.email}?subject=Re: ${encodeURIComponent(viewing.subject)}`}
              >
                <Icon name="reply" size={16} /> Reply
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SupportSystem;