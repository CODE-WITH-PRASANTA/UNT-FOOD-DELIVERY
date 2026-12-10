import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./AnalyticsThree.css";

/* ------------------------------------------------------------------ */
/*  Sample data - replace with your API data                          */
/* ------------------------------------------------------------------ */

// `image` is optional. Add a URL there and it replaces the emoji avatar.
const RESTAURANTS = [
  { id: 1, name: "Pizza Paradise", orders: 428, growth: 14, emoji: "🍕", image: "" },
  { id: 2, name: "Burger Hub", orders: 342, growth: 11, emoji: "🍔", image: "" },
  { id: 3, name: "Snacks Corner", orders: 278, growth: 8, emoji: "🍟", image: "" },
  { id: 4, name: "Biryani House", orders: 251, growth: 6, emoji: "🍛", image: "" },
  { id: 5, name: "Wok Express", orders: 214, growth: -2, emoji: "🍜", image: "" },
  { id: 6, name: "Sweet Tooth", orders: 187, growth: 4, emoji: "🧁", image: "" },
];

const ACTIVITIES = [
  { id: 1, type: "order", time: "11:45 AM", parts: [{ t: "New order " }, { b: "#ORD-1258" }, { t: " placed" }] },
  { id: 2, type: "wallet", time: "11:20 AM", parts: [{ t: "Wallet credited " }, { b: "₹500" }, { t: " to Rahul Sharma" }] },
  { id: 3, type: "refund", time: "10:50 AM", parts: [{ t: "Refund processed for order " }, { b: "#ORD-1257" }] },
  { id: 4, type: "delivered", time: "10:35 AM", parts: [{ t: "Order " }, { b: "#ORD-1256" }, { t: " delivered" }] },
  { id: 5, type: "wallet", time: "10:15 AM", parts: [{ t: "Payment of " }, { b: "₹1,240" }, { t: " received for #ORD-1255" }] },
  { id: 6, type: "order", time: "09:55 AM", parts: [{ t: "New order " }, { b: "#ORD-1254" }, { t: " placed" }] },
  { id: 7, type: "delivered", time: "09:30 AM", parts: [{ t: "Order " }, { b: "#ORD-1253" }, { t: " delivered" }] },
  { id: 8, type: "refund", time: "09:10 AM", parts: [{ t: "Refund processed for order " }, { b: "#ORD-1252" }] },
];

const CATEGORY_META = [
  { key: "pizzas", label: "Pizzas", color: "#ff7a00" },
  { key: "burgers", label: "Burgers", color: "#2f80ed" },
  { key: "snacks", label: "Snacks", color: "#22c55e" },
  { key: "beverages", label: "Beverages", color: "#5b4bff" },
];

const CATEGORY_DATA = {
  today: [31.4, 30.2, 22.6, 15.8],
  "7D": [35.2, 28.7, 20.1, 15.9],
  "30D": [33.8, 27.5, 21.9, 16.8],
  "90D": [36.1, 26.4, 19.8, 17.7],
};

const fmtDate = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const rangeText = (span) => {
  const end = new Date();
  if (span === 0) return fmtDate(end);
  const start = new Date(end);
  start.setDate(end.getDate() - span);
  return `${fmtDate(start)} - ${fmtDate(end)}`;
};

const PERIOD_OPTIONS = [
  { value: "today", short: "Today", label: "Today", hint: rangeText(0) },
  { value: "7D", short: "7 Days", label: "Last 7 days", hint: rangeText(6) },
  { value: "30D", short: "30 Days", label: "Last 30 days", hint: rangeText(29) },
  { value: "90D", short: "90 Days", label: "Last 90 days", hint: rangeText(89) },
];

const COLLAPSED_RESTAURANTS = 3;
const COLLAPSED_ACTIVITIES = 4;

// Bars are drawn relative to the best seller, scaled so they never fill the whole track
const BAR_SCALE = 0.6;

/* ------------------------------------------------------------------ */
/*  Small helpers + icons                                             */
/* ------------------------------------------------------------------ */

const randomId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

const ArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TrophyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 3h10v6a5 5 0 0 1-10 0V3Z" fill="currentColor" />
    <path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="10.8" y="14" width="2.4" height="4" fill="currentColor" />
    <rect x="7.5" y="18" width="9" height="2.8" rx="1.2" fill="currentColor" />
  </svg>
);

const BoltIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M13.2 2 4.5 13.6h6L9.4 22l9.1-11.9h-6.1L13.2 2Z" fill="currentColor" />
  </svg>
);

const PieIconSvg = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3v9h9a9 9 0 0 0-9-9Z" fill="currentColor" />
    <path d="M10.5 4.2A8.5 8.5 0 1 0 19.8 13.5H10.5V4.2Z" fill="currentColor" opacity=".45" />
  </svg>
);

const GrowthArrow = ({ up }) => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    style={{ transform: up ? "none" : "rotate(180deg)" }}
  >
    <path d="M12 20V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ACTIVITY_ICONS = {
  order: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.5 4h2.7l2.4 11.2h10.6l2-8H6.3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.5" cy="19.5" r="1.6" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.6" fill="currentColor" />
    </svg>
  ),
  wallet: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="3" fill="currentColor" />
      <path d="M6 6V5a2 2 0 0 1 2-2h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16.5" cy="13" r="1.3" fill="#fff" />
    </svg>
  ),
  refund: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.2-4.6M4 13a8 8 0 0 0 14.2 4.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M5.5 3v4.2h4.2M18.5 21v-4.2h-4.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  delivered: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5.5 12.5 4.2 4.2L18.5 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

/* ------------------------------------------------------------------ */
/*  Dropdown                                                          */
/* ------------------------------------------------------------------ */

const AnalyticsThreeDropdown = ({ value, options, onChange, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [placement, setPlacement] = useState("bottom");
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const listId = useRef(randomId("AnalyticsThreeList")).current;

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
    <div className="AnalyticsThreeDropdown" ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        className={`AnalyticsThreeDropdown__trigger${open ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${ariaLabel}: ${selected.label}`}
        aria-activedescendant={open ? `${listId}-${hi}` : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <svg className="AnalyticsThreeDropdown__calendar" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="7" y="13" width="3" height="3" rx=".8" fill="currentColor" />
        </svg>
        <span className="AnalyticsThreeDropdown__value">{selected.short || selected.label}</span>
        <svg className="AnalyticsThreeDropdown__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          ref={menuRef}
          role="listbox"
          className={`AnalyticsThreeDropdown__menu${placement === "top" ? " is-top" : ""}`}
          tabIndex={-1}
        >
          <li className="AnalyticsThreeDropdown__menuHead" role="presentation">
            Select period
          </li>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={`AnalyticsThreeDropdown__option${i === hi ? " is-highlighted" : ""}${
                o.value === value ? " is-selected" : ""
              }`}
              onMouseEnter={() => setHi(i)}
              onClick={() => choose(o.value)}
            >
              <span className="AnalyticsThreeDropdown__optionBody">
                <span className="AnalyticsThreeDropdown__optionLabel">{o.label}</span>
                {o.hint && <span className="AnalyticsThreeDropdown__optionHint">{o.hint}</span>}
              </span>
              {o.value === value && (
                <span className="AnalyticsThreeDropdown__optionCheck">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
/*  Avatar                                                            */
/* ------------------------------------------------------------------ */

const AnalyticsThreeAvatar = ({ name, emoji, image }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span className="AnalyticsThreeAvatar" aria-hidden="true">
      {image && !failed ? (
        <img
          className="AnalyticsThreeAvatar__img"
          src={image}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="AnalyticsThreeAvatar__emoji">{emoji}</span>
      )}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  Pie chart                                                         */
/* ------------------------------------------------------------------ */

const PIE_CX = 100;
const PIE_CY = 100;
const PIE_R = 86;

const polar = (angle, r) => [PIE_CX + r * Math.cos(angle), PIE_CY + r * Math.sin(angle)];

const AnalyticsThreePie = ({ values }) => {
  const [hover, setHover] = useState(null);
  const total = values.reduce((a, b) => a + b, 0);

  let cursor = -Math.PI / 2;
  const slices = CATEGORY_META.map((meta, i) => {
    const sweep = (values[i] / total) * Math.PI * 2;
    const start = cursor;
    const end = cursor + sweep;
    cursor = end;
    const mid = (start + end) / 2;
    const [x1, y1] = polar(start, PIE_R);
    const [x2, y2] = polar(end, PIE_R);
    const large = sweep > Math.PI ? 1 : 0;
    const d = `M${PIE_CX},${PIE_CY} L${x1.toFixed(2)},${y1.toFixed(2)} A${PIE_R},${PIE_R} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
    return { ...meta, value: values[i], d, mid };
  });

  const active = hover === null ? null : slices[hover];
  let tip = null;
  if (active) {
    const [tx, ty] = polar(active.mid, PIE_R * 0.62);
    tip = { left: `${(tx / 200) * 100}%`, top: `${(ty / 200) * 100}%` };
  }

  return (
    <div className="AnalyticsThreePie">
      <div className="AnalyticsThreePie__chart">
        <svg
          className="AnalyticsThreePie__svg"
          viewBox="0 0 200 200"
          role="img"
          aria-label="Sales by category pie chart"
        >
          {slices.map((s, i) => {
            const isHover = hover === i;
            const shift = isHover ? 7 : 0;
            return (
              <g
                key={`${s.key}-${s.value}`}
                className="AnalyticsThreePie__sliceWrap"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <path
                  className={`AnalyticsThreePie__slice${hover !== null && !isHover ? " is-dim" : ""}`}
                  d={s.d}
                  fill={s.color}
                  style={{
                    transform: `translate(${(Math.cos(s.mid) * shift).toFixed(2)}px, ${(
                      Math.sin(s.mid) * shift
                    ).toFixed(2)}px)`,
                  }}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onTouchStart={() => setHover(i)}
                />
              </g>
            );
          })}
        </svg>

        {active && tip && (
          <div className="AnalyticsThreePie__tooltip" style={tip}>
            <span>{active.label}</span>
            <strong>{active.value.toFixed(1)}%</strong>
          </div>
        )}
      </div>

      <ul className="AnalyticsThreePie__legend">
        {slices.map((s, i) => (
          <li
            key={s.key}
            className={`AnalyticsThreePie__legendItem${hover === i ? " is-active" : ""}`}
            tabIndex={0}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          >
            <span className="AnalyticsThreePie__dot" style={{ background: s.color }} />
            <span className="AnalyticsThreePie__name">{s.label}</span>
            <span className="AnalyticsThreePie__percent">{s.value.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main component                                                    */
/* ------------------------------------------------------------------ */

/**
 * Optional props:
 *  - onViewAllRestaurants / onViewAllActivity: if given, the "View All" buttons
 *    call them (e.g. to navigate). If not, the lists expand and collapse in place.
 */
const AnalyticsThree = ({ onViewAllRestaurants, onViewAllActivity }) => {
  const [period, setPeriod] = useState("7D");
  const [showAllRestaurants, setShowAllRestaurants] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const maxOrders = Math.max(...RESTAURANTS.map((r) => r.orders));
  const restaurants = showAllRestaurants ? RESTAURANTS : RESTAURANTS.slice(0, COLLAPSED_RESTAURANTS);
  const activities = showAllActivity ? ACTIVITIES : ACTIVITIES.slice(0, COLLAPSED_ACTIVITIES);

  const handleRestaurants = () =>
    onViewAllRestaurants ? onViewAllRestaurants() : setShowAllRestaurants((v) => !v);
  const handleActivity = () =>
    onViewAllActivity ? onViewAllActivity() : setShowAllActivity((v) => !v);

  return (
    <section className="AnalyticsThree" aria-label="Restaurants, categories and activity">
      <div className="AnalyticsThree__grid">
        {/* Top restaurants */}
        <article className="AnalyticsThree__card AnalyticsThree__card--restaurants">
          <header className="AnalyticsThree__header">
            <div className="AnalyticsThree__heading">
              <span className="AnalyticsThree__icon AnalyticsThree__icon--trophy" aria-hidden="true">
                <TrophyIcon />
              </span>
              <h3 className="AnalyticsThree__title">Top Restaurants</h3>
            </div>
            <button type="button" className="AnalyticsThree__viewAll" onClick={handleRestaurants}>
              {!onViewAllRestaurants && showAllRestaurants ? "Show Less" : "View All"}
              <ArrowRight />
            </button>
          </header>

          <ol className="AnalyticsThree__restaurants">
            {restaurants.map((r, i) => {
              const up = r.growth >= 0;
              const fill = (r.orders / maxOrders) * BAR_SCALE * 100;
              return (
                <li key={r.id} className="AnalyticsThree__restaurant">
                  <span className="AnalyticsThree__rank">{i + 1}</span>
                  <AnalyticsThreeAvatar name={r.name} emoji={r.emoji} image={r.image} />
                  <div className="AnalyticsThree__restaurantBody">
                    <div className="AnalyticsThree__restaurantTop">
                      <span className="AnalyticsThree__restaurantName">{r.name}</span>
                      <span className="AnalyticsThree__restaurantOrders">{r.orders} Orders</span>
                      <span className={`AnalyticsThree__growth ${up ? "is-up" : "is-down"}`}>
                        <GrowthArrow up={up} />
                        {up ? "+" : ""}
                        {r.growth}%
                      </span>
                    </div>
                    <div
                      className="AnalyticsThree__bar"
                      role="progressbar"
                      aria-label={`${r.name} orders`}
                      aria-valuemin={0}
                      aria-valuemax={maxOrders}
                      aria-valuenow={r.orders}
                    >
                      <span
                        className="AnalyticsThree__barFill"
                        style={{
                          width: ready ? `${fill}%` : "0%",
                          transitionDelay: `${i * 0.08}s`,
                        }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </article>

        {/* Sales by category */}
        <article className="AnalyticsThree__card AnalyticsThree__card--category">
          <header className="AnalyticsThree__header">
            <div className="AnalyticsThree__heading">
              <span className="AnalyticsThree__icon AnalyticsThree__icon--pie" aria-hidden="true">
                <PieIconSvg />
              </span>
              <h3 className="AnalyticsThree__title">Sales by Category</h3>
            </div>
            <AnalyticsThreeDropdown
              value={period}
              options={PERIOD_OPTIONS}
              onChange={setPeriod}
              ariaLabel="Sales by category period"
            />
          </header>
          <AnalyticsThreePie values={CATEGORY_DATA[period]} />
        </article>

        {/* Recent activity */}
        <article className="AnalyticsThree__card AnalyticsThree__card--activity">
          <header className="AnalyticsThree__header">
            <div className="AnalyticsThree__heading">
              <span className="AnalyticsThree__icon AnalyticsThree__icon--bolt" aria-hidden="true">
                <BoltIcon />
              </span>
              <h3 className="AnalyticsThree__title">Recent Activity</h3>
            </div>
            <button type="button" className="AnalyticsThree__viewAll" onClick={handleActivity}>
              {!onViewAllActivity && showAllActivity ? "Show Less" : "View All"}
              <ArrowRight />
            </button>
          </header>

          <ul className="AnalyticsThree__activities">
            {activities.map((a) => (
              <li key={a.id} className="AnalyticsThree__activity">
                <span className={`AnalyticsThree__activityIcon AnalyticsThree__activityIcon--${a.type}`}>
                  {ACTIVITY_ICONS[a.type]}
                </span>
                <span className="AnalyticsThree__activityText">
                  {a.parts.map((p, i) =>
                    p.b ? <strong key={i}>{p.b}</strong> : <React.Fragment key={i}>{p.t}</React.Fragment>
                  )}
                </span>
                <time className="AnalyticsThree__activityTime">{a.time}</time>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
};

export default AnalyticsThree;