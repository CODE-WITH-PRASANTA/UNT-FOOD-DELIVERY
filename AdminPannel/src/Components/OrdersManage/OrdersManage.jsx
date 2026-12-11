import React, { useEffect, useMemo, useState } from "react";
import { FiShoppingBag, FiEye, FiX, FiSearch, FiCreditCard, FiTrendingUp } from "react-icons/fi";
import "./OrdersManage.css";

const API_URL = import.meta.env.VITE_API_URL;
const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const OrdersManage = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/orders`, { credentials: "include" }),
        fetch(`${API_URL}/orders/stats`, { credentials: "include" }),
      ]);
      const ordersJson = await ordersRes.json();
      const statsJson = await statsRes.json();
      if (ordersRes.ok && ordersJson.success) {
        setOrders(Array.isArray(ordersJson.data) ? ordersJson.data : []);
      }
      if (statsRes.ok && statsJson.success) {
        setStats(statsJson.data || null);
      }
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${o.orderNumber || ""} ${o.customerName || ""} ${o.customerEmail || ""} ${
        o.customerPhone || ""
      } ${o.restaurant?.restaurantName || ""} ${o.razorpayPaymentId || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="OrdersAdmin">
      <div className="OrdersAdmin__header">
        <div>
          <h1 className="OrdersAdmin__title">Orders Management</h1>
          <p className="OrdersAdmin__subtitle">
            Monitor customer orders, Razorpay payments, and restaurant partnership splits.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="OrdersAdmin__stats">
        <div className="OrdersAdmin__statCard">
          <span className="OrdersAdmin__statIcon is-blue"><FiShoppingBag size={20} /></span>
          <div>
            <small>Total Orders</small>
            <strong>{stats?.totalOrders ?? orders.length}</strong>
          </div>
        </div>
        <div className="OrdersAdmin__statCard">
          <span className="OrdersAdmin__statIcon is-green"><FiCreditCard size={20} /></span>
          <div>
            <small>Total Revenue</small>
            <strong>{money(stats?.totalRevenue ?? 0)}</strong>
          </div>
        </div>
        <div className="OrdersAdmin__statCard">
          <span className="OrdersAdmin__statIcon is-orange"><FiTrendingUp size={20} /></span>
          <div>
            <small>UNT Commission Share</small>
            <strong>{money(stats?.totalCommissionRevenue ?? 0)}</strong>
          </div>
        </div>
        <div className="OrdersAdmin__statCard">
          <span className="OrdersAdmin__statIcon is-purple"><FiTrendingUp size={20} /></span>
          <div>
            <small>Restaurant Partner Share</small>
            <strong>{money(stats?.totalRestaurantEarnings ?? 0)}</strong>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="OrdersAdmin__toolbar">
        <div className="OrdersAdmin__search">
          <FiSearch size={16} />
          <input
            type="search"
            placeholder="Search by Order #, Customer, Restaurant, Payment ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="OrdersAdmin__select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="OrdersAdmin__tableWrap">
        {loading ? (
          <div className="OrdersAdmin__empty">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="OrdersAdmin__empty">No orders found.</div>
        ) : (
          <table className="OrdersAdmin__table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Restaurant Partner</th>
                <th>Total</th>
                <th>Partnership Split</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o._id}>
                  <td>
                    <strong className="OrdersAdmin__orderId">
                      {o.orderNumber || o._id.slice(-6).toUpperCase()}
                    </strong>
                    <div className="OrdersAdmin__muted">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </td>
                  <td>
                    <strong>{o.customerName}</strong>
                    <div className="OrdersAdmin__muted">{o.customerPhone || o.customerEmail || "—"}</div>
                  </td>
                  <td>
                    <strong>{o.restaurant?.restaurantName || "Direct / Unassigned"}</strong>
                    {o.restaurant?.city && (
                      <div className="OrdersAdmin__muted">{o.restaurant.city}</div>
                    )}
                  </td>
                  <td>
                    <strong>{money(o.totalAmount)}</strong>
                    <div className="OrdersAdmin__muted">
                      {(o.items || []).reduce((s, i) => s + (i.qty || 1), 0)} items
                    </div>
                  </td>
                  <td>
                    <div className="OrdersAdmin__split">
                      <span className="OrdersAdmin__splitUnt">
                        UNT: {money(o.commissionAmount)} ({o.commissionPercent || 0}%)
                      </span>
                      <span className="OrdersAdmin__splitRest">
                        Partner: {money(o.restaurantEarning)}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`OrdersAdmin__payBadge is-${o.paymentStatus || "pending"}`}>
                      {o.paymentMethod || "RAZORPAY"} • {(o.paymentStatus || "pending").toUpperCase()}
                    </span>
                    {o.razorpayPaymentId && (
                      <div className="OrdersAdmin__muted">{o.razorpayPaymentId}</div>
                    )}
                  </td>
                  <td>
                    <span className={`OrdersAdmin__statusBadge is-${o.status || "pending"}`}>
                      {STATUS_LABELS[o.status] || o.status || "Pending"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="OrdersAdmin__viewBtn"
                      onClick={() => setSelectedOrder(o)}
                    >
                      <FiEye size={15} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Details Modal */}
      {selectedOrder && (
        <div className="OrdersAdmin__overlay" onClick={() => setSelectedOrder(null)}>
          <div className="OrdersAdmin__modal" onClick={(e) => e.stopPropagation()}>
            <div className="OrdersAdmin__modalHead">
              <h2>
                Order {selectedOrder.orderNumber || selectedOrder._id.slice(-6).toUpperCase()}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <FiX size={18} />
              </button>
            </div>

            <div className="OrdersAdmin__modalGrid">
              <div>
                <small>Customer</small>
                <strong>{selectedOrder.customerName}</strong>
                <p>{selectedOrder.customerEmail || "—"} • {selectedOrder.customerPhone || "—"}</p>
                <p>{selectedOrder.deliveryAddress}</p>
              </div>
              <div>
                <small>Restaurant &amp; Partnership Split</small>
                <strong>{selectedOrder.restaurant?.restaurantName || "Direct / Unassigned"}</strong>
                <p>
                  UNT Share ({selectedOrder.commissionPercent || 0}%):{" "}
                  <strong>{money(selectedOrder.commissionAmount)}</strong>
                </p>
                <p>
                  Restaurant Earning: <strong>{money(selectedOrder.restaurantEarning)}</strong>
                </p>
              </div>
            </div>

            <div className="OrdersAdmin__modalItems">
              <h4>Ordered Items</h4>
              {(selectedOrder.items || []).map((item, idx) => (
                <div className="OrdersAdmin__modalItemRow" key={idx}>
                  <span>{item.qty} × {item.name}</span>
                  <strong>{money((item.price || 0) * (item.qty || 1))}</strong>
                </div>
              ))}
              <div className="OrdersAdmin__modalTotal">
                <span>Total Paid ({selectedOrder.paymentMethod})</span>
                <strong>{money(selectedOrder.totalAmount)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersManage;
