import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiShoppingBag, FiClock, FiChevronRight, FiCreditCard } from "react-icons/fi";
import { loadRazorpayScript } from "../../utils/razorpay";
import "./MyOrders.css";

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingOrderId, setPayingOrderId] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });

  const currentUser = useMemo(() => {
    try {
      const raw =
        localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const loadOrders = async () => {
    if (!currentUser?.email) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/orders?email=${encodeURIComponent(currentUser.email)}`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(Array.isArray(data.data) ? data.data : []);
      }
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    if (!toast.text) return undefined;
    const t = setTimeout(() => setToast({ type: "", text: "" }), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleRetryPay = async (e, order) => {
    e.preventDefault();
    e.stopPropagation();
    if (payingOrderId) return;

    setPayingOrderId(order._id);
    setToast({ type: "", text: "" });
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay checkout.");
      }

      const token =
        localStorage.getItem("unt_user_token") || sessionStorage.getItem("unt_user_token");

      const createRes = await fetch(`${API_URL}/orders/razorpay/create-order`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ amount: order.totalAmount }),
      });
      const createData = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !createData.success || !createData.razorpayOrder?.id) {
        throw new Error(createData.message || "Could not initiate payment.");
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.razorpayOrder.amount,
        currency: createData.razorpayOrder.currency || "INR",
        name: "UNT Food Delivery",
        description: `Retry payment for #${order.orderNumber || order._id.slice(-6).toUpperCase()}`,
        order_id: createData.razorpayOrder.id,
        prefill: {
          name: order.customerName || currentUser?.name || "",
          email: order.customerEmail || currentUser?.email || "",
          contact: order.customerPhone || currentUser?.phone || "",
        },
        theme: { color: "#ff6a00" },
        modal: {
          ondismiss: () => {
            setPayingOrderId("");
            setToast({ type: "error", text: "Payment cancelled." });
          },
        },
        handler: async (rzpResponse) => {
          try {
            const verifyRes = await fetch(`${API_URL}/orders/${order._id}/razorpay/verify`, {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify({
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || "Payment verification failed.");
            }
            setToast({ type: "success", text: "Payment successful! Order confirmed." });
            loadOrders();
          } catch (err) {
            setToast({ type: "error", text: err.message || "Payment verification failed." });
          } finally {
            setPayingOrderId("");
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPayingOrderId("");
        setToast({
          type: "error",
          text: resp?.error?.description || "Payment failed. Please try again.",
        });
      });
      rzp.open();
    } catch (err) {
      setPayingOrderId("");
      setToast({ type: "error", text: err.message || "Could not start payment." });
    }
  };

  return (
    <div className="MyOrders">
      <div className="MyOrders__header">
        <div>
          <h1 className="MyOrders__title">My Orders</h1>
          <p className="MyOrders__subtitle">Click any order to view complete details.</p>
        </div>
      </div>

      {toast.text && (
        <div className={`MyOrders__toast is-${toast.type || "success"}`} role="status">
          {toast.text}
        </div>
      )}

      {loading ? (
        <div className="MyOrders__empty">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="MyOrders__empty">
          <FiShoppingBag size={32} />
          <h3>No orders found</h3>
          <p>You haven&apos;t placed any orders yet.</p>
        </div>
      ) : (
        <div className="MyOrders__list">
          {orders.map((order) => {
            const itemsSummary = (order.items || [])
              .map((i) => `${i.qty} × ${i.name}`)
              .join(", ");
            const st = (order.status || "pending").toLowerCase();
            const isPayFailed =
              order.paymentStatus === "failed" ||
              (order.paymentStatus === "pending" && order.paymentMethod !== "COD");

            return (
              <Link to={`/my-orders/${order._id}`} className="MyOrders__card" key={order._id}>
                <div className="MyOrders__rowTop">
                  <div className="MyOrders__idWrap">
                    <span className="MyOrders__orderNo">
                      #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className="MyOrders__date">
                      <FiClock size={12} />{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="MyOrders__badges">
                    {order.paymentStatus === "failed" && (
                      <span className="MyOrders__payFailedBadge">Payment Failed</span>
                    )}
                    <span className={`MyOrders__status is-${st}`}>
                      {STATUS_LABELS[st] || st}
                    </span>
                  </div>
                </div>

                <div className="MyOrders__rowBottom">
                  <span className="MyOrders__summaryText">{itemsSummary}</span>
                  <div className="MyOrders__right">
                    {isPayFailed && (
                      <button
                        type="button"
                        className="MyOrders__payBtn"
                        onClick={(e) => handleRetryPay(e, order)}
                        disabled={payingOrderId === order._id}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M12 2L4 5.5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5.5L12 2z" fill="rgba(255,255,255,0.24)" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
                          <path d="M13 7l-4 5h3.5l-1 5 4.5-6h-3.5l.5-4z" fill="#ffffff" />
                        </svg>
                        {payingOrderId === order._id
                          ? "Opening..."
                          : `Pay ₹${Number(order.totalAmount || 0).toLocaleString("en-IN")}`}
                      </button>
                    )}
                    <strong className="MyOrders__amount">
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </strong>
                    <FiChevronRight size={16} className="MyOrders__arrow" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
