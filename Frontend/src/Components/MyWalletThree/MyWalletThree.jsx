import React, { useState, useRef, useEffect } from "react";
import "./MyWalletThree.css";

const AMOUNTS = [100, 500, 1000, 2000];
const MAX_AMOUNT = 100000;

const BoltIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M13.5 2 5 13.5h6L9.5 22 19 9.8h-6.2L13.5 2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

const StarIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

const WalletIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17a1 1 0 0 1 0 2H6.5a.5.5 0 0 0 0 1H18a2 2 0 0 1 2 2v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7.5Z" stroke="currentColor" strokeWidth="2" />
    <circle cx="16.5" cy="13.5" r="1.4" fill="currentColor" />
  </svg>
);

const HistoryIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4.2 12a8 8 0 1 0 2.5-5.8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M3 3.5v4.8h4.8" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 8v4.4l3 1.8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GiftIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" fill="currentColor" />
    <rect x="4.5" y="12" width="15" height="9" rx="1.5" fill="currentColor" />
    <rect x="10.8" y="8" width="2.4" height="13" fill="#e8fbee" />
    <path d="M12 8c-1-3-4.5-4-5.2-2.2C6.1 7.5 8.5 8 12 8Zm0 0c1-3 4.5-4 5.2-2.2C17.9 7.5 15.5 8 12 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

const HeadsetIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="2.5" y="13" width="4.5" height="6.5" rx="2" fill="currentColor" />
    <rect x="17" y="13" width="4.5" height="6.5" rx="2" fill="currentColor" />
    <path d="M19.5 19.5c0 1.4-1.6 2.3-4 2.3h-2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12.5" cy="21.8" r="1.3" fill="currentColor" />
  </svg>
);

const ChevronIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChatIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5v-8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6.6 3h3l1.4 4.2-2 1.4a11 11 0 0 0 5.4 5.4l1.4-2L20 13.4v3A2.6 2.6 0 0 1 17.4 19C10.6 19 5 13.4 5 6.6A2.6 2.6 0 0 1 6.6 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="m4 7.5 8 6 8-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SUPPORT_OPTIONS = [
  { id: "chat", label: "Live Chat", hint: "Reply in ~2 min", icon: <ChatIcon /> },
  { id: "call", label: "Call Us", hint: "10 AM - 7 PM", icon: <PhoneIcon /> },
  { id: "email", label: "Email Support", hint: "Reply in 24 hrs", icon: <MailIcon /> },
];

/**
 * Optional props (all callbacks are optional):
 *  onAddMoney(amount)  -> called after a valid recharge
 *  onViewHistory()     -> Transaction History click
 *  onViewCashback()    -> View Cashback click
 *  onContactSupport(optionId) -> "chat" | "call" | "email"
 */
const MyWalletThree = ({ onAddMoney, onViewHistory, onViewCashback, onContactSupport }) => {
  const [selected, setSelected] = useState(500);
  const [amount, setAmount] = useState("500");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
      clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const pickAmount = (value) => {
    setSelected(value);
    setAmount(String(value));
    setError("");
  };

  const handleInput = (e) => {
    const val = e.target.value.replace(/[^\d]/g, "");
    setAmount(val);
    setSelected(AMOUNTS.includes(Number(val)) ? Number(val) : null);
    setError("");
  };

  const handleAdd = () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      setError("Please enter an amount");
      return;
    }
    if (value < 10) {
      setError("Minimum amount is ₹10");
      return;
    }
    if (value > MAX_AMOUNT) {
      setError("Maximum amount is ₹1,00,000");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (onAddMoney) onAddMoney(value);
      showToast(`₹${value.toLocaleString("en-IN")} added to your wallet`);
      setAmount("");
      setSelected(null);
    }, 700);
  };

  const handleSupport = (id) => {
    setMenuOpen(false);
    if (onContactSupport) onContactSupport(id);
    const msg = { chat: "Starting live chat...", call: "Support: 1800-123-4567", email: "Opening email support..." }[id];
    showToast(msg, "info");
  };

  return (
    <div className="MyWalletThree">
      {/* ---------- Wallet Recharge ---------- */}
      <section className="MyWalletThree__panel MyWalletThree__recharge">
        <h2 className="MyWalletThree__title">
          <span className="MyWalletThree__titleIcon">
            <BoltIcon />
          </span>
          Wallet Recharge
        </h2>
        <p className="MyWalletThree__subtitle">Add money to your wallet for faster payments</p>

        <div className="MyWalletThree__rechargeRow">
          <div className="MyWalletThree__chips">
            {AMOUNTS.map((a) => (
              <button
                type="button"
                key={a}
                className={`MyWalletThree__chip ${selected === a ? "is-active" : ""}`}
                onClick={() => pickAmount(a)}
                aria-pressed={selected === a}
              >
                ₹{a.toLocaleString("en-IN")}
              </button>
            ))}
          </div>

          <div className={`MyWalletThree__inputWrap ${error ? "has-error" : ""}`}>
            <span className="MyWalletThree__inputPrefix">₹</span>
            <input
              type="text"
              inputMode="numeric"
              className="MyWalletThree__input"
              placeholder="Enter Amount"
              value={amount}
              onChange={handleInput}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              aria-label="Enter amount"
            />
          </div>

          <button type="button" className="MyWalletThree__addBtn" onClick={handleAdd} disabled={loading}>
            {loading ? (
              <span className="MyWalletThree__spinner" />
            ) : (
              <>
                <WalletIcon /> Add Money
              </>
            )}
          </button>
        </div>

        {error && <span className="MyWalletThree__error">{error}</span>}
      </section>

      {/* ---------- Quick Actions ---------- */}
      <section className="MyWalletThree__panel MyWalletThree__actions">
        <h2 className="MyWalletThree__title">
          <span className="MyWalletThree__titleIcon">
            <StarIcon />
          </span>
          Quick Actions
        </h2>
        <p className="MyWalletThree__subtitle MyWalletThree__subtitle--small">Manage your wallet easily</p>

        <div className="MyWalletThree__actionGrid">
          <button
            type="button"
            className="MyWalletThree__action MyWalletThree__action--purple"
            onClick={() => (onViewHistory ? onViewHistory() : showToast("Opening transaction history...", "info"))}
          >
            <span className="MyWalletThree__actionIcon">
              <HistoryIcon />
            </span>
            <span className="MyWalletThree__actionLabel">Transaction History</span>
          </button>

          <button
            type="button"
            className="MyWalletThree__action MyWalletThree__action--green"
            onClick={() => (onViewCashback ? onViewCashback() : showToast("Opening cashback...", "info"))}
          >
            <span className="MyWalletThree__actionIcon">
              <GiftIcon />
            </span>
            <span className="MyWalletThree__actionLabel">View Cashback</span>
          </button>

          <div className="MyWalletThree__supportWrap" ref={menuRef}>
            <button
              type="button"
              className={`MyWalletThree__action MyWalletThree__action--blue ${menuOpen ? "is-open" : ""}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="MyWalletThree__actionIcon">
                <HeadsetIcon />
              </span>
              <span className="MyWalletThree__actionLabel">
                Contact Support
                <span className="MyWalletThree__actionChevron">
                  <ChevronIcon />
                </span>
              </span>
            </button>

            <div className={`MyWalletThree__menu ${menuOpen ? "is-open" : ""}`} role="menu">
              <div className="MyWalletThree__menuHead">How can we help?</div>
              {SUPPORT_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o.id}
                  role="menuitem"
                  className="MyWalletThree__option"
                  onClick={() => handleSupport(o.id)}
                >
                  <span className="MyWalletThree__optionIcon">{o.icon}</span>
                  <span className="MyWalletThree__optionBody">
                    <span className="MyWalletThree__optionLabel">{o.label}</span>
                    <span className="MyWalletThree__optionHint">{o.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className={`MyWalletThree__toast MyWalletThree__toast--${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default MyWalletThree;