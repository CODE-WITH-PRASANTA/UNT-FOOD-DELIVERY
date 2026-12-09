import React, { useState, useRef, useEffect, useMemo } from "react";
import "./AnalyticsOne.css";

const fmtDate = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

/* Replace the `stats` of each preset with data from your API. */
const buildPresets = () => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
  return [
    {
      id: "today", label: "Today", start: today, end: today,
      stats: { orders: 186, revenue: 36890, customers: 142, aov: 198, t: [4.2, 6.1, 3.5, -1.8] },
    },
    {
      id: "yesterday", label: "Yesterday", start: addDays(today, -1), end: addDays(today, -1),
      stats: { orders: 172, revenue: 33410, customers: 131, aov: 194, t: [-2.4, 3.3, 1.9, 5.2] },
    },
    {
      id: "week", label: "This Week", start: today, end: addDays(today, 6),
      stats: { orders: 1248, revenue: 248750, customers: 892, aov: 198, t: [12.5, 18.7, 10.3, 6.9] },
    },
    {
      id: "last30", label: "Last 30 Days", start: addDays(today, -29), end: today,
      stats: { orders: 5320, revenue: 1052400, customers: 3610, aov: 198, t: [9.8, 14.2, 8.1, 4.4] },
    },
    {
      id: "month", label: "This Month", start: startOfMonth, end: today,
      stats: { orders: 1980, revenue: 392600, customers: 1380, aov: 198, t: [7.4, 11.9, 6.3, 3.8] },
    },
    {
      id: "lastMonth", label: "Last Month", start: lastMonthStart, end: lastMonthEnd,
      stats: { orders: 5710, revenue: 1148300, customers: 3920, aov: 201, t: [5.1, 8.6, 4.9, -1.2] },
    },
  ];
};

const SPARK = {
  orders: [10, 12, 9, 14, 12, 17, 15, 20, 18, 24, 22, 30],
  revenue: [8, 11, 10, 15, 13, 18, 17, 22, 20, 27, 25, 33],
  customers: [9, 11, 10, 13, 12, 16, 15, 19, 18, 23, 22, 29],
  aov: [14, 10, 13, 11, 16, 12, 20, 15, 23, 18, 26, 31],
};

const Sparkline = ({ data, color, id }) => {
  const w = 130;
  const h = 52;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => [i * step, h - 4 - ((v - min) / (max - min || 1)) * (h - 10)]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg className="AnalyticsOne__spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`AnalyticsOne-grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#AnalyticsOne-grad-${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const BarsIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="12" width="5" height="9" rx="1.4" fill="#f97316" />
    <rect x="9.5" y="4" width="5" height="17" rx="1.4" fill="#fb923c" />
    <rect x="16" y="8" width="5" height="13" rx="1.4" fill="#f97316" />
  </svg>
);

const CartIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M2.5 4h2.7l2.4 11.2h10.6l2-8H6.3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 8h11M8.8 11.6h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="9.5" cy="19.5" r="1.7" fill="currentColor" />
    <circle cx="17" cy="19.5" r="1.7" fill="currentColor" />
  </svg>
);

const RupeeIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 5.5h10M7 10h10M7 5.5h2.5a3.8 3.8 0 0 1 0 8H7l7.5 6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UsersIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="8" r="3.4" fill="currentColor" />
    <path d="M5.5 19c0-3.2 2.9-5.4 6.5-5.4s6.5 2.2 6.5 5.4v.5h-13V19Z" fill="currentColor" />
    <circle cx="5.2" cy="9.6" r="2.4" fill="currentColor" opacity=".75" />
    <circle cx="18.8" cy="9.6" r="2.4" fill="currentColor" opacity=".75" />
    <path d="M1 18.2c0-2.2 1.7-3.8 4.2-3.8.7 0 1.3.1 1.8.3-1 .9-1.6 2-1.8 3.3H1Zm22 0c0-2.2-1.7-3.8-4.2-3.8-.7 0-1.3.1-1.8.3 1 .9 1.6 2 1.8 3.3H23Z" fill="currentColor" opacity=".75" />
  </svg>
);

const ClocheIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="4.6" r="1.5" fill="currentColor" />
    <path d="M3.5 16.5a8.5 8.5 0 0 1 17 0h-17Z" fill="currentColor" />
    <rect x="2" y="17.6" width="20" height="2.8" rx="1.4" fill="currentColor" />
    <path d="M7.2 14a5 5 0 0 1 3.2-3.5" stroke="#e9dcff" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="7" y="13" width="3" height="3" rx=".8" fill="currentColor" />
  </svg>
);

const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TrendArrow = ({ up }) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ transform: up ? "none" : "rotate(180deg)" }}>
    <path d="M12 20V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const rangeLabel = (p) =>
  p.start.toDateString() === p.end.toDateString() ? fmtDate(p.start) : `${fmtDate(p.start)} - ${fmtDate(p.end)}`;

const AnalyticsOne = () => {
  const presets = useMemo(buildPresets, []);
  const [selected, setSelected] = useState("week");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const current = presets.find((p) => p.id === selected);
  const s = current.stats;

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const cards = [
    { id: "orders", tone: "orange", color: "#f97316", label: "Total Orders", value: s.orders.toLocaleString("en-IN"), trend: s.t[0], icon: <CartIcon /> },
    { id: "revenue", tone: "green", color: "#22c55e", label: "Total Revenue", value: inr(s.revenue), trend: s.t[1], icon: <RupeeIcon /> },
    { id: "customers", tone: "blue", color: "#2fa4f6", label: "Total Customers", value: s.customers.toLocaleString("en-IN"), trend: s.t[2], icon: <UsersIcon /> },
    { id: "aov", tone: "purple", color: "#9b5cf6", label: "Avg. Order Value", value: inr(s.aov), trend: s.t[3], icon: <ClocheIcon /> },
  ];

  return (
    <div className="AnalyticsOne">
      <div className="AnalyticsOne__header">
        <div className="AnalyticsOne__heading">
          <h1 className="AnalyticsOne__title">
            <span className="AnalyticsOne__titleIcon">
              <BarsIcon />
            </span>
            Analytics
          </h1>
          <p className="AnalyticsOne__subtitle">Track your business performance and get valuable insights</p>
        </div>

        <div className="AnalyticsOne__dropdown" ref={wrapRef}>
          <button
            type="button"
            className={`AnalyticsOne__dropdownBtn ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span className="AnalyticsOne__dropdownCal">
              <CalendarIcon />
            </span>
            <span className="AnalyticsOne__dropdownText">{rangeLabel(current)}</span>
            <span className="AnalyticsOne__dropdownChevron">
              <ChevronIcon />
            </span>
          </button>

          <div className={`AnalyticsOne__menu ${open ? "is-open" : ""}`} role="listbox">
            <div className="AnalyticsOne__menuHead">Select period</div>
            {presets.map((p) => (
              <button
                type="button"
                key={p.id}
                role="option"
                aria-selected={p.id === selected}
                className={`AnalyticsOne__option ${p.id === selected ? "is-active" : ""}`}
                onClick={() => {
                  setSelected(p.id);
                  setOpen(false);
                }}
              >
                <span className="AnalyticsOne__optionBody">
                  <span className="AnalyticsOne__optionLabel">{p.label}</span>
                  <span className="AnalyticsOne__optionRange">{rangeLabel(p)}</span>
                </span>
                {p.id === selected && (
                  <span className="AnalyticsOne__optionCheck">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="AnalyticsOne__cards">
        {cards.map((c) => {
          const up = c.trend >= 0;
          return (
            <div key={c.id} className={`AnalyticsOne__card AnalyticsOne__card--${c.tone}`}>
              <div className="AnalyticsOne__cardIcon">{c.icon}</div>
              <div className="AnalyticsOne__cardInfo">
                <span className="AnalyticsOne__cardValue">{c.value}</span>
                <span className="AnalyticsOne__cardLabel">{c.label}</span>
                <span className={`AnalyticsOne__cardTrend ${up ? "is-up" : "is-down"}`}>
                  <TrendArrow up={up} /> {up ? "+" : ""}
                  {c.trend.toFixed(1)}%
                </span>
              </div>
              <Sparkline data={SPARK[c.id]} color={c.color} id={c.id} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalyticsOne;