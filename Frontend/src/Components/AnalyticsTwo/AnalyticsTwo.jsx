import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./AnalyticsTwo.css";

/* ------------------------------------------------------------------ */
/*  Static data (replace with API data when you are ready)            */
/* ------------------------------------------------------------------ */

const fmtDate = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const rangeText = (span) => {
  const end = new Date();
  if (span === 0) return fmtDate(end);
  const start = new Date(end);
  start.setDate(end.getDate() - span);
  return `${fmtDate(start)} - ${fmtDate(end)}`;
};

const RANGE_OPTIONS = [
  { value: "7D", short: "7D", label: "Last 7 days", span: 6, hint: rangeText(6) },
  { value: "30D", short: "30D", label: "Last 30 days", span: 29, hint: rangeText(29) },
  { value: "90D", short: "90D", label: "Last 90 days", span: 89, hint: rangeText(89) },
  { value: "1Y", short: "1Y", label: "Last 12 months", span: 365, hint: rangeText(365) },
];

const ORDERS_DATA = {
  "7D": [396, 500, 352, 620, 530, 750, 892],
  "30D": [420, 510, 468, 590, 640, 572, 700, 688, 790, 892],
  "90D": [310, 380, 355, 420, 470, 445, 520, 610, 575, 690, 760, 892],
  "1Y": [210, 260, 300, 340, 320, 410, 450, 520, 610, 700, 780, 892],
};

const REVENUE_DATA = {
  "7D": [96000, 118000, 102000, 152000, 137000, 196000, 248750],
  "30D": [88000, 104000, 97000, 132000, 150000, 141000, 172000, 190000, 214000, 248750],
  "90D": [62000, 70000, 75000, 92000, 101000, 98000, 126000, 141000, 160000, 188000, 215000, 248750],
  "1Y": [38000, 52000, 61000, 78000, 70000, 96000, 118000, 134000, 160000, 190000, 222000, 248750],
};

const STATUS_OPTIONS = [
  { value: "today", short: "Today", label: "Today", hint: rangeText(0) },
  { value: "7D", short: "7 Days", label: "Last 7 days", hint: rangeText(6) },
  { value: "30D", short: "30 Days", label: "Last 30 days", hint: rangeText(29) },
  { value: "90D", short: "90 Days", label: "Last 90 days", hint: rangeText(89) },
];

const STATUS_META = [
  { key: "pending", label: "Pending", color: "#ff7a00" },
  { key: "preparing", label: "Preparing", color: "#2f80ed" },
  { key: "onTheWay", label: "On The Way", color: "#22c55e" },
  { key: "delivered", label: "Delivered", color: "#4f46e5" },
];

// Each percentage list adds up to exactly 100
const STATUS_DATA = {
  today: { total: 186, values: [31.2, 22.6, 28.0, 18.2] },
  "7D": { total: 1248, values: [24.5, 18.8, 32.4, 24.3] },
  "30D": { total: 5326, values: [12.4, 6.9, 9.8, 70.9] },
  "90D": { total: 15870, values: [8.1, 4.2, 5.7, 82.0] },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

const inrFormatter = new Intl.NumberFormat("en-IN");
const formatRupee = (v) => `₹${inrFormatter.format(Math.round(v))}`;
const formatCount = (v) => inrFormatter.format(Math.round(v));

const formatCompact = (v) => {
  if (v === 0) return "0";
  if (v >= 1e7) return `${+(v / 1e7).toFixed(1)}Cr`;
  if (v >= 1e5) return `${+(v / 1e5).toFixed(1)}L`;
  if (v >= 1e3) return `${+(v / 1e3).toFixed(1)}K`;
  return `${v}`;
};

const randomId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

const buildSeries = (range, values) => {
  const n = values.length;
  const today = new Date();
  const span = RANGE_OPTIONS.find((r) => r.value === range).span;

  return values.map((value, i) => {
    if (range === "1Y") {
      const d = new Date(today.getFullYear(), today.getMonth() - (n - 1 - i), 1);
      return {
        value,
        label: d.toLocaleDateString("en-US", { month: "short" }),
        full: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      };
    }
    const offset = Math.round(((n - 1 - i) * span) / (n - 1));
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    return {
      value,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      full: d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
  });
};

// Rounds the top of the y-axis to a clean value and returns the ticks
const niceScale = (max, target = 4) => {
  const rough = max / target;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const nice = [1, 2, 2.5, 5, 10].find((f) => frac <= f);
  const step = nice * pow;
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { top, ticks };
};

// Smooth monotone curve (no overshoot between points)
const buildSmoothPath = (pts) => {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${pts[0].x},${pts[0].y}`;

  const dx = [];
  const m = [];
  const t = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    m[i] = (pts[i + 1].y - pts[i].y) / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }

  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const x1 = pts[i].x + dx[i] / 3;
    const y1 = pts[i].y + (t[i] * dx[i]) / 3;
    const x2 = pts[i + 1].x - dx[i] / 3;
    const y2 = pts[i + 1].y - (t[i + 1] * dx[i]) / 3;
    d += ` C${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${pts[i + 1].x.toFixed(2)},${pts[i + 1].y.toFixed(2)}`;
  }
  return d;
};

/* ------------------------------------------------------------------ */
/*  Dropdown                                                          */
/* ------------------------------------------------------------------ */

const AnalyticsTwoDropdown = ({ value, options, onChange, ariaLabel, className = "" }) => {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [placement, setPlacement] = useState("bottom");
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const listId = useRef(randomId("AnalyticsTwoList")).current;

  const selectedIdx = Math.max(0, options.findIndex((o) => o.value === value));
  const selected = options[selectedIdx];

  useEffect(() => {
    if (!open) return undefined;
    setHi(selectedIdx);
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, selectedIdx]);

  // Open upwards when there is not enough room below the button
  useLayoutEffect(() => {
    if (!open || !menuRef.current || !rootRef.current) {
      setPlacement("bottom");
      return;
    }
    const menu = menuRef.current.getBoundingClientRect();
    const btn = rootRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - btn.bottom - 12;
    const spaceAbove = btn.top - 12;
    setPlacement(menu.height > spaceBelow && spaceAbove > spaceBelow ? "top" : "bottom");
  }, [open]);

  const choose = (v) => {
    onChange(v);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "ArrowDown":
        e.preventDefault();
        setHi((i) => (i + 1) % options.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setHi((i) => (i - 1 + options.length) % options.length);
        break;
      case "Home":
        e.preventDefault();
        setHi(0);
        break;
      case "End":
        e.preventDefault();
        setHi(options.length - 1);
        break;
      case "Enter":
        e.preventDefault();
        choose(options[hi].value);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div
      className={`AnalyticsTwoDropdown ${className}`.trim()}
      ref={rootRef}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className={`AnalyticsTwoDropdown__trigger${open ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${ariaLabel}: ${selected.label}`}
        aria-activedescendant={open ? `${listId}-${hi}` : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <svg
          className="AnalyticsTwoDropdown__calendar"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="7" y="13" width="3" height="3" rx=".8" fill="currentColor" />
        </svg>
        <span className="AnalyticsTwoDropdown__value">{selected.short || selected.label}</span>
        <svg
          className="AnalyticsTwoDropdown__chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          ref={menuRef}
          role="listbox"
          className={`AnalyticsTwoDropdown__menu${placement === "top" ? " is-top" : ""}`}
          tabIndex={-1}
        >
          <li className="AnalyticsTwoDropdown__menuHead" role="presentation">
            Select period
          </li>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={`AnalyticsTwoDropdown__option${i === hi ? " is-highlighted" : ""}${
                o.value === value ? " is-selected" : ""
              }`}
              onMouseEnter={() => setHi(i)}
              onClick={() => choose(o.value)}
            >
              <span className="AnalyticsTwoDropdown__optionBody">
                <span className="AnalyticsTwoDropdown__optionLabel">{o.label}</span>
                {o.hint && <span className="AnalyticsTwoDropdown__optionHint">{o.hint}</span>}
              </span>
              {o.value === value && (
                <span className="AnalyticsTwoDropdown__optionCheck">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Range switcher (pills on desktop, dropdown on small screens)      */
/* ------------------------------------------------------------------ */

const AnalyticsTwoRange = ({ value, onChange, label }) => (
  <div className="AnalyticsTwoRange">
    <div className="AnalyticsTwoRange__pills" role="group" aria-label={label}>
      {RANGE_OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`AnalyticsTwoRange__btn${o.value === value ? " is-active" : ""}`}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.short}
        </button>
      ))}
    </div>
    <AnalyticsTwoDropdown
      className="AnalyticsTwoRange__dropdown"
      value={value}
      options={RANGE_OPTIONS}
      onChange={onChange}
      ariaLabel={label}
    />
  </div>
);

/* ------------------------------------------------------------------ */
/*  Area chart (pure SVG, no chart library needed)                    */
/* ------------------------------------------------------------------ */

const AnalyticsTwoChart = ({
  data,
  color,
  variant,
  animKey,
  formatTooltip,
  ariaLabel,
}) => {
  const wrapRef = useRef(null);
  const gradientId = useRef(randomId("AnalyticsTwoGradient")).current;
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const update = () => setWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset hover when the data set changes
  useEffect(() => setHover(null), [animKey]);

  const compact = width > 0 && width < 400;
  const height = compact ? 204 : 228;
  const pad = { top: 48, right: 16, bottom: 32, left: compact ? 38 : 46 };
  const inset = 14;
  const lastIdx = data.length - 1;

  let model = null;
  if (width > 0) {
    const max = Math.max(...data.map((d) => d.value));
    const { top, ticks } = niceScale(max * 1.04);
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const baseY = pad.top + innerH;
    const yOf = (v) => baseY - (v / top) * innerH;
    const points = data.map((d, i) => ({
      ...d,
      x:
        data.length === 1
          ? pad.left + innerW / 2
          : pad.left + inset + (i * (innerW - inset * 2)) / (data.length - 1),
      y: yOf(d.value),
    }));
    const line = buildSmoothPath(points);
    const area = `${line} L${points[lastIdx].x.toFixed(2)},${baseY} L${points[0].x.toFixed(2)},${baseY} Z`;
    const maxLabels = Math.max(2, Math.floor(innerW / 62));
    const labelStep = Math.ceil(data.length / maxLabels);
    model = { ticks, points, line, area, baseY, yOf, labelStep };
  }

  const shown = hover === null ? lastIdx : hover;
  const hovering = hover !== null;

  const handlePointer = (e) => {
    if (!model || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    model.points.forEach((p, i) => {
      const dist = Math.abs(p.x - x);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setHover(best);
  };

  const handleKey = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHover((h) => Math.max(0, (h === null ? lastIdx : h) - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHover((h) => Math.min(lastIdx, (h === null ? lastIdx : h) + 1));
    } else if (e.key === "Escape") {
      setHover(null);
    }
  };

  let tooltip = null;
  if (model) {
    const p = model.points[shown];
    const half = hovering ? 62 : 50;
    const left = Math.min(Math.max(p.x, half), width - half);
    tooltip = (
      <div
        className="AnalyticsTwoChart__tooltip"
        style={{ left, top: p.y, "--shift": `${p.x - left}px` }}
      >
        <span className="AnalyticsTwoChart__tooltipValue">{formatTooltip(p.value)}</span>
        {hovering && <span className="AnalyticsTwoChart__tooltipDate">{p.full}</span>}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`AnalyticsTwoChart AnalyticsTwoChart--${variant}`}
      style={{ height }}
      tabIndex={0}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={() => setHover(null)}
      onKeyDown={handleKey}
      onBlur={() => setHover(null)}
    >
      {model && (
        <>
          <svg
            className="AnalyticsTwoChart__svg"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={ariaLabel}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.34" />
                <stop offset="100%" stopColor={color} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* grid + y axis */}
            {model.ticks.map((t) => {
              const y = model.yOf(t);
              return (
                <g key={t}>
                  <line
                    className="AnalyticsTwoChart__grid"
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={y}
                    y2={y}
                  />
                  <text
                    className="AnalyticsTwoChart__axis"
                    x={pad.left - 10}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="middle"
                  >
                    {formatCompact(t)}
                  </text>
                </g>
              );
            })}

            {/* hover guide */}
            {hovering && (
              <line
                className="AnalyticsTwoChart__guide"
                x1={model.points[shown].x}
                x2={model.points[shown].x}
                y1={pad.top - 6}
                y2={model.baseY}
                stroke={color}
              />
            )}

            {/* animated series (re-plays on range change) */}
            <g key={animKey}>
              <path className="AnalyticsTwoChart__area" d={model.area} fill={`url(#${gradientId})`} />
              <path
                className="AnalyticsTwoChart__line"
                d={model.line}
                stroke={color}
                pathLength="1"
              />
              {model.points.map((p, i) =>
                data.length <= 14 || i === shown ? (
                  <g key={i}>
                    {i === shown && (
                      <circle
                        className="AnalyticsTwoChart__halo"
                        cx={p.x}
                        cy={p.y}
                        r="11"
                        fill={color}
                      />
                    )}
                    <circle
                      className="AnalyticsTwoChart__dot"
                      cx={p.x}
                      cy={p.y}
                      r={i === shown ? 6 : 4.5}
                      fill={color}
                      style={{ animationDelay: `${0.45 + i * 0.05}s` }}
                    />
                  </g>
                ) : null
              )}
            </g>

            {/* x axis */}
            {model.points.map((p, i) =>
              (lastIdx - i) % model.labelStep === 0 ? (
                <text
                  key={i}
                  className={`AnalyticsTwoChart__axis AnalyticsTwoChart__axis--x${
                    i === shown ? " is-active" : ""
                  }`}
                  x={p.x}
                  y={model.baseY + 20}
                  textAnchor="middle"
                >
                  {p.label}
                </text>
              ) : null
            )}
          </svg>
          {tooltip}
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Donut                                                             */
/* ------------------------------------------------------------------ */

const AnalyticsTwoDonut = ({ total, values }) => {
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const R = 74;
  const STROKE = 26;
  const C = 2 * Math.PI * R;
  const GAP = 3.5;

  const items = STATUS_META.map((meta, i) => ({
    ...meta,
    percent: values[i],
    count: Math.round((total * values[i]) / 100),
  }));

  let cursor = 0;
  const segments = items.map((item) => {
    const length = Math.max(0, (item.percent / 100) * C - GAP);
    const offset = (cursor / 100) * C + GAP / 2;
    cursor += item.percent;
    return { ...item, length, offset };
  });

  const active = hover === null ? null : items[hover];

  return (
    <div className="AnalyticsTwoDonut">
      <div className="AnalyticsTwoDonut__chart">
        <svg
          className="AnalyticsTwoDonut__svg"
          viewBox="0 0 200 200"
          role="img"
          aria-label={`Order status breakdown of ${formatCount(total)} total orders`}
        >
          <circle
            className="AnalyticsTwoDonut__track"
            cx="100"
            cy="100"
            r={R}
            fill="none"
            strokeWidth={STROKE}
          />
          {segments.map((s, i) => (
            <circle
              key={s.key}
              className={`AnalyticsTwoDonut__segment${
                hover !== null && hover !== i ? " is-dim" : ""
              }`}
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={hover === i ? STROKE + 5 : STROKE}
              strokeDasharray={`${ready ? s.length : 0} ${C}`}
              strokeDashoffset={-s.offset}
              transform="rotate(-90 100 100)"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>

        <div className="AnalyticsTwoDonut__center" aria-live="polite">
          <span className="AnalyticsTwoDonut__total">
            {formatCount(active ? active.count : total)}
          </span>
          <span className="AnalyticsTwoDonut__caption">
            {active ? active.label : "Total Orders"}
          </span>
        </div>
      </div>

      <ul className="AnalyticsTwoDonut__legend">
        {items.map((item, i) => (
          <li
            key={item.key}
            className={`AnalyticsTwoDonut__legendItem${hover === i ? " is-active" : ""}`}
            tabIndex={0}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          >
            <span className="AnalyticsTwoDonut__dot" style={{ background: item.color }} />
            <span className="AnalyticsTwoDonut__name">{item.label}</span>
            <span className="AnalyticsTwoDonut__percent">{item.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

const AnalyticsTwo = () => {
  const [ordersRange, setOrdersRange] = useState("30D");
  const [revenueRange, setRevenueRange] = useState("30D");
  const [statusRange, setStatusRange] = useState("7D");

  const ordersSeries = useMemo(
    () => buildSeries(ordersRange, ORDERS_DATA[ordersRange]),
    [ordersRange]
  );
  const revenueSeries = useMemo(
    () => buildSeries(revenueRange, REVENUE_DATA[revenueRange]),
    [revenueRange]
  );
  const status = STATUS_DATA[statusRange];

  return (
    <section className="AnalyticsTwo" aria-label="Analytics overview">
      <div className="AnalyticsTwo__grid">
        {/* Orders trend */}
        <article className="AnalyticsTwo__card AnalyticsTwo__card--orders">
          <header className="AnalyticsTwo__header">
            <div className="AnalyticsTwo__heading">
              <span className="AnalyticsTwo__icon AnalyticsTwo__icon--orders" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="16" rx="3" />
                  <path d="M7 15l3-3.2 3 2.2 4-5" />
                </svg>
              </span>
              <h3 className="AnalyticsTwo__title">Orders Trend</h3>
            </div>
            <AnalyticsTwoRange
              value={ordersRange}
              onChange={setOrdersRange}
              label="Orders trend range"
            />
          </header>
          <AnalyticsTwoChart
            data={ordersSeries}
            color="#ff7a00"
            variant="orders"
            animKey={`orders-${ordersRange}`}
            formatTooltip={(v) => `${formatCount(v)} Orders`}
            ariaLabel={`Orders trend for ${
              RANGE_OPTIONS.find((r) => r.value === ordersRange).label
            }`}
          />
        </article>

        {/* Revenue overview */}
        <article className="AnalyticsTwo__card AnalyticsTwo__card--revenue">
          <header className="AnalyticsTwo__header">
            <div className="AnalyticsTwo__heading">
              <span className="AnalyticsTwo__icon AnalyticsTwo__icon--revenue" aria-hidden="true">
                ₹
              </span>
              <h3 className="AnalyticsTwo__title">Revenue Overview</h3>
            </div>
            <AnalyticsTwoRange
              value={revenueRange}
              onChange={setRevenueRange}
              label="Revenue overview range"
            />
          </header>
          <AnalyticsTwoChart
            data={revenueSeries}
            color="#22c55e"
            variant="revenue"
            animKey={`revenue-${revenueRange}`}
            formatTooltip={formatRupee}
            ariaLabel={`Revenue overview for ${
              RANGE_OPTIONS.find((r) => r.value === revenueRange).label
            }`}
          />
        </article>

        {/* Order status */}
        <article className="AnalyticsTwo__card AnalyticsTwo__card--status">
          <header className="AnalyticsTwo__header">
            <div className="AnalyticsTwo__heading">
              <h3 className="AnalyticsTwo__title">Order Status</h3>
            </div>
            <AnalyticsTwoDropdown
              value={statusRange}
              options={STATUS_OPTIONS}
              onChange={setStatusRange}
              ariaLabel="Order status period"
            />
          </header>
          <AnalyticsTwoDonut total={status.total} values={status.values} />
        </article>
      </div>
    </section>
  );
};

export default AnalyticsTwo;