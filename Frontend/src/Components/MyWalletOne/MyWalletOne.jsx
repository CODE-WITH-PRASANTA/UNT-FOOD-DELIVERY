import React, { useState, useRef, useEffect, useMemo } from "react";
import "./MyWalletOne.css";

const fmtDate = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const buildPresets = () => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
  return [
    { id: "today", label: "Today", start: today, end: today },
    { id: "yesterday", label: "Yesterday", start: addDays(today, -1), end: addDays(today, -1) },
    { id: "week", label: "This Week", start: today, end: addDays(today, 6) },
    { id: "last30", label: "Last 30 Days", start: addDays(today, -29), end: today },
    { id: "month", label: "This Month", start: startOfMonth, end: today },
    { id: "lastMonth", label: "Last Month", start: lastMonthStart, end: lastMonthEnd },
  ];
};

const SPARK = {
  blue: [8, 14, 11, 18, 15, 22, 19, 27, 24, 32, 30, 40],
  green: [6, 10, 9, 15, 12, 18, 17, 24, 21, 28, 27, 36],
  red: [10, 8, 14, 12, 18, 15, 22, 20, 26, 24, 31, 38],
  purple: [12, 9, 15, 13, 11, 18, 16, 24, 20, 28, 26, 38],
};

const Sparkline = ({ data, color, id }) => {
  const w = 120;
  const h = 48;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => [i * step, h - 4 - ((v - min) / (max - min || 1)) * (h - 10)]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg className="MyWalletOne__spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`MyWalletOne-grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#MyWalletOne-grad-${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const WalletIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17a1 1 0 0 1 0 2H6.5a.5.5 0 0 0 0 1H18a2 2 0 0 1 2 2v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7.5Z" fill="currentColor" />
    <circle cx="16.5" cy="13.5" r="1.4" fill="#fff" />
  </svg>
);

const ArrowIcon = ({ dir }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d={dir === "up" ? "M12 19V5M5 12l7-7 7 7" : "M12 5v14M5 12l7 7 7-7"}
      stroke="#fff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GiftIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" fill="currentColor" />
    <rect x="4.5" y="12" width="15" height="9" rx="1.5" fill="currentColor" />
    <rect x="10.8" y="8" width="2.4" height="13" fill="#e9dcff" />
    <path d="M12 8c-1-3-4.5-4-5.2-2.2C6.1 7.5 8.5 8 12 8Zm0 0c1-3 4.5-4 5.2-2.2C17.9 7.5 15.5 8 12 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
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

const TrendUp = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 20V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MyWalletOne = () => {
  const presets = useMemo(buildPresets, []);
  const [selected, setSelected] = useState("week");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const current = presets.find((p) => p.id === selected);
  const rangeText =
    current.start.toDateString() === current.end.toDateString()
      ? fmtDate(current.start)
      : `${fmtDate(current.start)} - ${fmtDate(current.end)}`;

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
    { id: "balance", label: "Total Balance", value: "₹12,450.00", tone: "blue", color: "#2f6df6", icon: <WalletIcon size={34} /> },
    { id: "added", label: "Total Added", value: "₹8,750.00", tone: "green", color: "#22c55e", trend: "+12.5%", icon: <ArrowIcon dir="up" /> },
    { id: "spent", label: "Total Spent", value: "₹6,320.00", tone: "red", color: "#f04a55", trend: "+8.2%", icon: <ArrowIcon dir="down" /> },
    { id: "cashback", label: "Total Cashback", value: "₹750.00", tone: "purple", color: "#9b5cf6", trend: "+15.5%", icon: <GiftIcon /> },
  ];

  return (
    <div className="MyWalletOne">
      <div className="MyWalletOne__header">
        <div className="MyWalletOne__heading">
          <h1 className="MyWalletOne__title">
            <span className="MyWalletOne__titleIcon">
              <WalletIcon size={30} />
            </span>
            My Wallet
          </h1>
          <p className="MyWalletOne__subtitle">Manage wallet transactions and user balances</p>
        </div>

        <div className="MyWalletOne__dropdown" ref={wrapRef}>
          <button
            type="button"
            className={`MyWalletOne__dropdownBtn ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span className="MyWalletOne__dropdownCal">
              <CalendarIcon />
            </span>
            <span className="MyWalletOne__dropdownText">{rangeText}</span>
            <span className="MyWalletOne__dropdownChevron">
              <ChevronIcon />
            </span>
          </button>

          <div className={`MyWalletOne__menu ${open ? "is-open" : ""}`} role="listbox">
            <div className="MyWalletOne__menuHead">Select period</div>
            {presets.map((p) => (
              <button
                type="button"
                key={p.id}
                role="option"
                aria-selected={p.id === selected}
                className={`MyWalletOne__option ${p.id === selected ? "is-active" : ""}`}
                onClick={() => {
                  setSelected(p.id);
                  setOpen(false);
                }}
              >
                <span className="MyWalletOne__optionBody">
                  <span className="MyWalletOne__optionLabel">{p.label}</span>
                  <span className="MyWalletOne__optionRange">
                    {p.start.toDateString() === p.end.toDateString()
                      ? fmtDate(p.start)
                      : `${fmtDate(p.start)} - ${fmtDate(p.end)}`}
                  </span>
                </span>
                {p.id === selected && (
                  <span className="MyWalletOne__optionCheck">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="MyWalletOne__cards">
        {cards.map((c) => (
          <div key={c.id} className={`MyWalletOne__card MyWalletOne__card--${c.tone}`}>
            <div className="MyWalletOne__cardIcon">{c.icon}</div>
            <div className="MyWalletOne__cardInfo">
              <span className="MyWalletOne__cardLabel">{c.label}</span>
              <span className="MyWalletOne__cardValue">{c.value}</span>
              {c.trend && (
                <span className="MyWalletOne__cardTrend">
                  <TrendUp /> {c.trend}
                </span>
              )}
            </div>
            <Sparkline data={SPARK[c.tone]} color={c.color} id={c.id} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyWalletOne;