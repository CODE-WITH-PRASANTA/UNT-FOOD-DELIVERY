import React, { useState, useRef, useEffect, useMemo } from "react";
import "./MyWalletTwo.css";

const money = (n) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const INITIAL_TX = [
  { id: 1, type: "Credit", amount: 500, desc: "Wallet Recharge", date: "Dec 15, 2026", time: "11:30 AM" },
  { id: 2, type: "Debit", amount: 320, desc: "Order Payment (#ORD-1258)", date: "Dec 15, 2026", time: "10:45 AM" },
  { id: 3, type: "Cashback", amount: 100, desc: "Special Offer Cashback", date: "Dec 14, 2026", time: "08:20 PM" },
  { id: 4, type: "Debit", amount: 180, desc: "Order Payment (#ORD-1257)", date: "Dec 14, 2026", time: "07:15 PM" },
  { id: 5, type: "Credit", amount: 1000, desc: "Wallet Recharge", date: "Dec 13, 2026", time: "02:10 PM" },
  { id: 6, type: "Debit", amount: 450, desc: "Order Payment (#ORD-1250)", date: "Dec 12, 2026", time: "06:40 PM" },
  { id: 7, type: "Cashback", amount: 50, desc: "Referral Cashback", date: "Dec 11, 2026", time: "11:05 AM" },
  { id: 8, type: "Debit", amount: 210, desc: "Order Payment (#ORD-1244)", date: "Dec 10, 2026", time: "09:25 PM" },
];

const FILTERS = ["All", "Credit", "Debit", "Cashback"];
const QUICK = [500, 1000, 2000, 5000];

const BarsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="12" width="4.5" height="9" rx="1.2" fill="currentColor" />
    <rect x="9.8" y="4" width="4.5" height="17" rx="1.2" fill="currentColor" />
    <rect x="16.5" y="8" width="4.5" height="13" rx="1.2" fill="currentColor" />
  </svg>
);

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
    <path d="M12 7v5.3l3.4 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const WalletSmall = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17a1 1 0 0 1 0 2H6.5a.5.5 0 0 0 0 1H18a2 2 0 0 1 2 2v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7.5Z" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="16.5" cy="13.5" r="1.3" fill="currentColor" />
  </svg>
);

const TypeIcon = ({ type }) => {
  if (type === "Cashback") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="8" width="18" height="4" rx="1" fill="#16a34a" />
        <rect x="4.5" y="12" width="15" height="9" rx="1.5" fill="#16a34a" />
        <rect x="10.8" y="8" width="2.4" height="13" fill="#e8fbee" />
        <path d="M12 8c-1-3-4.5-4-5.2-2.2C6.1 7.5 8.5 8 12 8Zm0 0c1-3 4.5-4 5.2-2.2C17.9 7.5 15.5 8 12 8Z" stroke="#16a34a" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  const credit = type === "Credit";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={credit ? "#22c55e" : "#f97316"} />
      <path d={credit ? "M12 7v10M7 12h10" : "M7 12h10"} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
};

const Coins = () => (
  <svg className="MyWalletTwo__wallet3d" viewBox="0 0 140 120" aria-hidden="true">
    <defs>
      <linearGradient id="MyWalletTwo-wl" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4a74e8" />
        <stop offset="100%" stopColor="#2a4cb8" />
      </linearGradient>
      <linearGradient id="MyWalletTwo-coin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffd84d" />
        <stop offset="100%" stopColor="#f5a60b" />
      </linearGradient>
    </defs>
    <ellipse cx="70" cy="112" rx="46" ry="5" fill="#1b2a6b" opacity="0.12" />
    <circle cx="50" cy="26" r="17" fill="url(#MyWalletTwo-coin)" stroke="#e39200" strokeWidth="2" />
    <circle cx="82" cy="18" r="18" fill="url(#MyWalletTwo-coin)" stroke="#e39200" strokeWidth="2" />
    <circle cx="104" cy="34" r="15" fill="url(#MyWalletTwo-coin)" stroke="#e39200" strokeWidth="2" />
    <circle cx="82" cy="18" r="11" fill="none" stroke="#fff2b0" strokeWidth="2" />
    <rect x="14" y="36" width="96" height="70" rx="12" fill="url(#MyWalletTwo-wl)" />
    <rect x="22" y="44" width="80" height="54" rx="8" fill="none" stroke="#6d93f5" strokeWidth="1.5" strokeDasharray="3 3" />
    <rect x="86" y="58" width="42" height="28" rx="9" fill="#365fd0" />
    <circle cx="100" cy="72" r="5" fill="#ffc533" />
  </svg>
);

const MyWalletTwo = () => {
  const [transactions, setTransactions] = useState([]);
  const [totals, setTotals] = useState({ added: 0, spent: 0, cashback: 0 });
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    let active = true;
    let restId = "";
    try {
      const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      const u = raw ? JSON.parse(raw) : null;
      if (u?.role === "restaurant" && u?.restaurant) {
        restId = typeof u.restaurant === "object" ? u.restaurant._id : u.restaurant;
      }
    } catch {
      restId = "";
    }
    const url = restId
      ? `${import.meta.env.VITE_API_URL}/orders?restaurant=${encodeURIComponent(restId)}`
      : `${import.meta.env.VITE_API_URL}/orders`;
    fetch(url, { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return;
        const paidOrders = (Array.isArray(json.data) ? json.data : []).filter(
          (o) => o.paymentStatus === "paid"
        );
        const mapped = paidOrders.map((o) => ({
          id: o._id,
          type: "credit",
          title: `Order #${o.orderNumber || o._id.slice(-6).toUpperCase()}`,
          date: new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          amount: Number(o.restaurantEarning ?? o.totalAmount ?? 0),
          status: "Completed",
        }));
        const earned = mapped.reduce((s, t) => s + t.amount, 0);
        const commission = paidOrders.reduce((s, o) => s + Number(o.commissionAmount || 0), 0);
        setTransactions(mapped);
        setBalance(earned);
        setTotals({ added: earned, spent: commission, cashback: 0 });
      })
      .catch(() => {
        if (active) setTransactions([]);
      });
    return () => { active = false; };
  }, []);
  const [filter, setFilter] = useState("All");
  const [showAll, setShowAll] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const ddRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setDdOpen(false);
        setModalOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalOpen]);

  const segments = useMemo(() => {
    const items = [
      { key: "added", label: "Added Amount", value: totals.added, color: "#2f6df6" },
      { key: "spent", label: "Spent Amount", value: totals.spent, color: "#f97316" },
      { key: "cashback", label: "Cashback", value: totals.cashback, color: "#22c55e" },
    ];
    const sum = items.reduce((s, i) => s + i.value, 0) || 1;
    const R = 80;
    const C = 2 * Math.PI * R;
    const gap = 3;
    let offset = 0;
    return items.map((i) => {
      const len = (i.value / sum) * C;
      const seg = {
        ...i,
        percent: balance ? ((i.value / balance) * 100).toFixed(1) : "0.0",
        dash: `${Math.max(len - gap, 0)} ${C - Math.max(len - gap, 0)}`,
        offset: -offset,
      };
      offset += len;
      return seg;
    });
  }, [totals, balance]);

  const filtered = transactions.filter((t) => filter === "All" || t.type === filter);
  const visible = showAll ? filtered : filtered.slice(0, 4);

  const closeModal = () => {
    setModalOpen(false);
    setAmount("");
    setError("");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    const now = new Date();
    const tx = {
      id: Date.now(),
      type: "Credit",
      amount: value,
      desc: "Wallet Recharge",
      date: now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };
    setTransactions((p) => [tx, ...p]);
    setTotals((p) => ({ ...p, added: p.added + value }));
    setBalance((b) => b + value);
    closeModal();
  };

  return (
    <div className="MyWalletTwo">
      {/* ---------- Wallet Overview ---------- */}
      <section className="MyWalletTwo__panel MyWalletTwo__overview">
        <h2 className="MyWalletTwo__heading">
          <span className="MyWalletTwo__headingIcon MyWalletTwo__headingIcon--blue">
            <BarsIcon />
          </span>
          Wallet Overview
        </h2>

        <div className="MyWalletTwo__overviewBody">
          <div className="MyWalletTwo__chartWrap">
            <div className="MyWalletTwo__donut">
              <svg viewBox="0 0 200 200" className="MyWalletTwo__donutSvg" role="img" aria-label="Wallet distribution">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#eef2fb" strokeWidth="26" />
                {segments.map((s) => (
                  <circle
                    key={s.key}
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke={s.color}
                    strokeWidth="26"
                    strokeDasharray={s.dash}
                    strokeDashoffset={s.offset}
                    strokeLinecap="butt"
                    transform="rotate(-90 100 100)"
                    className="MyWalletTwo__donutSeg"
                  />
                ))}
              </svg>
              <div className="MyWalletTwo__donutCenter">
                <span className="MyWalletTwo__donutValue">₹{balance.toLocaleString("en-IN")}</span>
                <span className="MyWalletTwo__donutLabel">Balance</span>
              </div>
            </div>

            <ul className="MyWalletTwo__legend">
              {segments.map((s) => (
                <li key={s.key} className="MyWalletTwo__legendItem">
                  <span className="MyWalletTwo__legendName">
                    <i className="MyWalletTwo__dot" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span className="MyWalletTwo__legendAmount">₹{money(s.value)}</span>
                  <span className="MyWalletTwo__legendPercent">{s.percent}%</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="MyWalletTwo__balanceCard">
            <Coins />
            <span className="MyWalletTwo__balanceLabel">Available Balance</span>
            <strong className="MyWalletTwo__balanceValue">₹{money(balance)}</strong>
            <button type="button" className="MyWalletTwo__addBtn" onClick={() => setModalOpen(true)}>
              <WalletSmall /> Add Money
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Recent Transactions ---------- */}
      <section className="MyWalletTwo__panel MyWalletTwo__transactions">
        <div className="MyWalletTwo__txHead">
          <h2 className="MyWalletTwo__heading">
            <span className="MyWalletTwo__headingIcon MyWalletTwo__headingIcon--orange">
              <ClockIcon />
            </span>
            Recent Transactions
          </h2>

          <div className="MyWalletTwo__txActions">
            <div className="MyWalletTwo__dropdown" ref={ddRef}>
              <button
                type="button"
                className={`MyWalletTwo__dropdownBtn ${ddOpen ? "is-open" : ""}`}
                onClick={() => setDdOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={ddOpen}
              >
                {filter === "All" ? "All Types" : filter}
                <span className="MyWalletTwo__dropdownChevron">
                  <Chevron />
                </span>
              </button>
              <div className={`MyWalletTwo__menu ${ddOpen ? "is-open" : ""}`} role="listbox">
                {FILTERS.map((f) => (
                  <button
                    type="button"
                    key={f}
                    role="option"
                    aria-selected={f === filter}
                    className={`MyWalletTwo__option ${f === filter ? "is-active" : ""}`}
                    onClick={() => {
                      setFilter(f);
                      setDdOpen(false);
                    }}
                  >
                    <span>{f === "All" ? "All Types" : f}</span>
                    {f === filter && (
                      <span className="MyWalletTwo__optionCheck">
                        <CheckIcon />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="MyWalletTwo__viewAll" onClick={() => setShowAll((s) => !s)}>
              {showAll ? "Show Less" : "View All"} <ArrowRight />
            </button>
          </div>
        </div>

        <div className="MyWalletTwo__tableWrap">
          <div className="MyWalletTwo__table" role="table">
            <div className="MyWalletTwo__row MyWalletTwo__row--head" role="row">
              <span>#</span>
              <span>Type</span>
              <span>Amount</span>
              <span>Description</span>
              <span>Date &amp; Time</span>
            </div>

            <div className={`MyWalletTwo__body ${showAll ? "is-expanded" : ""}`}>
              {visible.length === 0 && <div className="MyWalletTwo__empty">No transactions found</div>}
              {visible.map((t, i) => (
                <div className="MyWalletTwo__row" role="row" key={t.id}>
                  <span className="MyWalletTwo__cellIndex">{i + 1}</span>
                  <span className="MyWalletTwo__cellType">
                    <TypeIcon type={t.type} /> {t.type}
                  </span>
                  <span
                    className={`MyWalletTwo__cellAmount ${
                      t.type === "Debit" ? "MyWalletTwo__cellAmount--debit" : "MyWalletTwo__cellAmount--credit"
                    }`}
                  >
                    {t.type === "Debit" ? "-" : "+"} ₹{money(t.amount)}
                  </span>
                  <span className="MyWalletTwo__cellDesc">{t.desc}</span>
                  <span className="MyWalletTwo__cellDate">
                    {t.date}
                    <br />
                    {t.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Add Money Modal ---------- */}
      {modalOpen && (
        <div className="MyWalletTwo__overlay" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
          <form className="MyWalletTwo__modal" onSubmit={handleAdd}>
            <h3 className="MyWalletTwo__modalTitle">Add Money</h3>
            <p className="MyWalletTwo__modalSub">Enter the amount you want to add to your wallet</p>

            <label className="MyWalletTwo__inputWrap">
              <span className="MyWalletTwo__inputPrefix">₹</span>
              <input
                type="number"
                min="1"
                inputMode="decimal"
                autoFocus
                className="MyWalletTwo__input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                }}
              />
            </label>
            {error && <span className="MyWalletTwo__error">{error}</span>}

            <div className="MyWalletTwo__chips">
              {QUICK.map((q) => (
                <button type="button" key={q} className="MyWalletTwo__chip" onClick={() => setAmount(String(q))}>
                  +₹{q.toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <div className="MyWalletTwo__modalActions">
              <button type="button" className="MyWalletTwo__cancelBtn" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="MyWalletTwo__addBtn MyWalletTwo__addBtn--inline">
                Add Money
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MyWalletTwo;