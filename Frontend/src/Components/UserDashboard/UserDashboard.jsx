import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiClock,
  FiLock,
  FiMapPin,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import "./UserDashboard.css";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const profRes = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
          credentials: "include",
        });
        const profJson = await profRes.json().catch(() => ({}));
        const user = profJson?.data || null;
        const userId = user?._id || "";

        const [ordJson, addrJson] = await Promise.all([
          userId
            ? fetch(`${import.meta.env.VITE_API_URL}/orders?user=${encodeURIComponent(userId)}`, {
                credentials: "include",
              })
                .then((r) => r.json())
                .catch(() => ({}))
            : Promise.resolve({ data: [] }),
          fetch(`${import.meta.env.VITE_API_URL}/saved-addresses`, {
            credentials: "include",
          })
            .then((r) => r.json())
            .catch(() => ({})),
        ]);

        if (!active) return;
        setProfile(user);
        setOrders(Array.isArray(ordJson.data) ? ordJson.data : []);
        setAddresses(Array.isArray(addrJson.data) ? addrJson.data : []);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter(
      (o) => !["delivered", "cancelled"].includes(o.status)
    ).length;
    const totalSpent = orders
      .filter((o) => o.status !== "cancelled" && o.paymentStatus === "paid")
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    return {
      totalOrders,
      activeOrders,
      totalSpent,
      savedAddresses: addresses.length,
    };
  }, [orders, addresses]);

  const defaultAddr = useMemo(
    () => addresses.find((a) => a.isDefault) || addresses[0] || null,
    [addresses]
  );

  return (
    <section className="UserDashboard">
      <header className="UserDashboard-banner">
        <div>
          <span className="UserDashboard-eyebrow">Customer Account</span>
          <h1 className="UserDashboard-title">
            Welcome back, {profile?.name || "Foodie"}!
          </h1>
          <p className="UserDashboard-sub">
            Track your recent orders, manage delivery addresses, and reorder your favourites.
          </p>
        </div>
        <Link to="/restaurant-list" className="UserDashboard-orderBtn">
          Browse Restaurants <FiArrowRight />
        </Link>
      </header>

      <div className="UserDashboard-kpis">
        <article className="UserDashboard-kpi">
          <span className="UserDashboard-kpiIcon is-orange">
            <FiShoppingBag size={20} />
          </span>
          <div>
            <span className="UserDashboard-kpiLabel">Total Orders</span>
            <strong className="UserDashboard-kpiVal">{stats.totalOrders}</strong>
          </div>
        </article>

        <article className="UserDashboard-kpi">
          <span className="UserDashboard-kpiIcon is-blue">
            <FiClock size={20} />
          </span>
          <div>
            <span className="UserDashboard-kpiLabel">Active Orders</span>
            <strong className="UserDashboard-kpiVal">{stats.activeOrders}</strong>
          </div>
        </article>

        <article className="UserDashboard-kpi">
          <span className="UserDashboard-kpiIcon is-green">
            <FaRupeeSign size={18} />
          </span>
          <div>
            <span className="UserDashboard-kpiLabel">Total Spent</span>
            <strong className="UserDashboard-kpiVal">
              ₹{Math.round(stats.totalSpent).toLocaleString("en-IN")}
            </strong>
          </div>
        </article>

        <article className="UserDashboard-kpi">
          <span className="UserDashboard-kpiIcon is-purple">
            <FiMapPin size={20} />
          </span>
          <div>
            <span className="UserDashboard-kpiLabel">Saved Addresses</span>
            <strong className="UserDashboard-kpiVal">{stats.savedAddresses}</strong>
          </div>
        </article>
      </div>

      <div className="UserDashboard-grid">
        <article className="UserDashboard-card">
          <div className="UserDashboard-cardHead">
            <h2>Recent Orders</h2>
            <Link to="/my-orders" className="UserDashboard-link">
              View All <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <p className="UserDashboard-muted">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <div className="UserDashboard-empty">
              <p>You haven&apos;t placed any orders yet.</p>
              <Link to="/restaurant-list" className="UserDashboard-orderBtn">
                Order Now
              </Link>
            </div>
          ) : (
            <div className="UserDashboard-orderList">
              {orders.slice(0, 5).map((o) => (
                <button
                  key={o._id}
                  type="button"
                  className="UserDashboard-orderRow"
                  onClick={() => navigate(`/my-orders/${o._id}`)}
                >
                  <div>
                    <strong className="UserDashboard-orderNum">
                      {o.orderNumber || `#${String(o._id).slice(-6).toUpperCase()}`}
                    </strong>
                    <span className="UserDashboard-orderMeta">
                      {(o.items || []).length} item{(o.items || []).length === 1 ? "" : "s"} •{" "}
                      {new Date(o.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="UserDashboard-orderRight">
                    <strong>₹{Number(o.totalAmount || 0).toLocaleString("en-IN")}</strong>
                    <span className={`UserDashboard-status is-${o.status || "pending"}`}>
                      {String(o.status || "pending").replace(/_/g, " ")}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </article>

        <div className="UserDashboard-side">
          <article className="UserDashboard-card">
            <div className="UserDashboard-cardHead">
              <h2>Default Address</h2>
              <Link to="/saved-address" className="UserDashboard-link">
                Manage
              </Link>
            </div>
            {defaultAddr ? (
              <div className="UserDashboard-addr">
                <span className="UserDashboard-addrBadge">{defaultAddr.label || "Home"}</span>
                <strong>{defaultAddr.fullName}</strong>
                <p>
                  {defaultAddr.address}, {defaultAddr.city}, {defaultAddr.pinCode}
                </p>
                <small>{defaultAddr.phone}</small>
              </div>
            ) : (
              <p className="UserDashboard-muted">
                No saved address yet.{" "}
                <Link to="/saved-address" className="UserDashboard-linkInline">
                  Add one now
                </Link>
              </p>
            )}
          </article>

          <article className="UserDashboard-card">
            <div className="UserDashboard-cardHead">
              <h2>Quick Links</h2>
            </div>
            <div className="UserDashboard-quickLinks">
              <Link to="/my-profile" className="UserDashboard-quickLink">
                <FiUser /> My Profile
              </Link>
              <Link to="/saved-address" className="UserDashboard-quickLink">
                <FiMapPin /> Saved Address
              </Link>
              <Link to="/my-orders" className="UserDashboard-quickLink">
                <FiShoppingBag /> My Orders
              </Link>
              <Link to="/forgot-password" className="UserDashboard-quickLink">
                <FiLock /> Reset Password
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default UserDashboard;
