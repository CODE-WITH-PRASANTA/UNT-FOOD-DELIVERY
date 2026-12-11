import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiMapPin,
  FiPhone,
  FiClock,
  FiCreditCard,
  FiShoppingBag,
  FiCheckCircle,
  FiAlertCircle,
  FiShield,
} from "react-icons/fi";
import { loadRazorpayScript } from "../../utils/razorpay";
import "./OrderDetails.css";

const API_URL = import.meta.env.VITE_API_URL;
const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const STEPS = ["confirmed", "preparing", "out_for_delivery", "delivered"];

const OrderDetails = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [payToast, setPayToast] = useState({ type: "", text: "" });

  const userRole = useMemo(() => {
    try {
      const raw =
        localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      return raw ? JSON.parse(raw)?.role || "user" : "user";
    } catch {
      return "user";
    }
  }, []);

  const isRestaurant =
    userRole === "restaurant" || userRole === "partner" || userRole === "admin";
  const backPath = isRestaurant ? "/all-orders" : "/my-orders";

  const fetchOrder = () => {
    setLoading(true);
    setError("");
    fetch(`${API_URL}/orders/${orderId}`, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data) {
          setOrder(json.data);
        } else {
          setError(json?.message || "Order not found");
        }
      })
      .catch(() => {
        setError("Could not load order details.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  useEffect(() => {
    if (!payToast.text) return undefined;
    const t = setTimeout(() => setPayToast({ type: "", text: "" }), 3200);
    return () => clearTimeout(t);
  }, [payToast]);

  const handlePayNow = async () => {
    if (!order || paying) return;
    setPaying(true);
    setPayToast({ type: "", text: "" });
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay payment gateway.");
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
        description: `Payment for Order #${order.orderNumber || order._id.slice(-6).toUpperCase()}`,
        order_id: createData.razorpayOrder.id,
        prefill: {
          name: order.customerName || "",
          email: order.customerEmail || "",
          contact: order.customerPhone || "",
        },
        theme: { color: "#ff6a00" },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setPayToast({ type: "error", text: "Payment cancelled." });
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
            setOrder(verifyData.data);
            setPayToast({ type: "success", text: "Payment successful! Your order is confirmed." });
          } catch (err) {
            setPayToast({ type: "error", text: err.message || "Payment verification failed." });
          } finally {
            setPaying(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPaying(false);
        setPayToast({
          type: "error",
          text: resp?.error?.description || "Payment failed. Please try again.",
        });
      });
      rzp.open();
    } catch (err) {
      setPaying(false);
      setPayToast({ type: "error", text: err.message || "Could not start payment." });
    }
  };

  if (loading) {
    return <div className="OrderDet__state">Loading order details...</div>;
  }

  if (error || !order) {
    return (
      <div className="OrderDet__state">
        <h2>{error || "Order not found"}</h2>
        <Link to={backPath} className="OrderDet__backBtn">
          <FiArrowLeft /> Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <div className="OrderDet">
      <div className="OrderDet__topBar">
        <Link to={backPath} className="OrderDet__backLink">
          <FiArrowLeft size={16} /> Back to Orders
        </Link>
        <span className={`OrderDet__statusPill is-${order.status || "pending"}`}>
          {STATUS_LABELS[order.status] || order.status || "Pending"}
        </span>
      </div>

      <div className="OrderDet__header">
        <div>
          <h1 className="OrderDet__title">
            Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
          </h1>
          <p className="OrderDet__date">
            <FiClock size={14} /> Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="OrderDet__totalHero">
          <small>Total Amount</small>
          <strong>{money(order.totalAmount)}</strong>
        </div>
      </div>

      {payToast.text && (
        <div className={`OrderDet__toast is-${payToast.type || "success"}`} role="status">
          {payToast.type === "error" ? <FiAlertCircle size={16} /> : <FiCheckCircle size={16} />}
          <span>{payToast.text}</span>
        </div>
      )}

      {!isRestaurant &&
        (order.paymentStatus === "failed" ||
          (order.paymentStatus === "pending" && order.paymentMethod !== "COD")) && (
          <div className="OrderDet__payBanner">
            <div className="OrderDet__payBannerLeft">
              <span className="OrderDet__payBannerIcon">
                <FiAlertCircle size={22} />
              </span>
              <div>
                <strong>
                  {order.paymentStatus === "failed"
                    ? "Payment Failed — Action Required"
                    : "Payment Pending"}
                </strong>
                <p>
                  Complete your secure Razorpay payment of {money(order.totalAmount)} to confirm
                  this order.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="OrderDet__payBtn"
              onClick={handlePayNow}
              disabled={paying}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L4 5.5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5.5L12 2z" fill="rgba(255,255,255,0.22)" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M13 7l-4 5h3.5l-1 5 4.5-6h-3.5l.5-4z" fill="#ffffff" />
              </svg>
              <span>{paying ? "Opening Razorpay..." : `Pay ${money(order.totalAmount)} Now`}</span>
            </button>
          </div>
        )}

      {/* Progress Tracker */}
      {order.status !== "cancelled" && order.status !== "refunded" && (
        <div className="OrderDet__tracker">
          {STEPS.map((st, idx) => {
            const done = currentStepIdx >= idx;
            return (
              <div key={st} className={`OrderDet__step ${done ? "is-done" : ""}`}>
                <span className="OrderDet__stepDot">
                  {done ? <FiCheckCircle size={15} /> : idx + 1}
                </span>
                <span className="OrderDet__stepLabel">{STATUS_LABELS[st]}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="OrderDet__grid">
        <div className="OrderDet__card">
          <h3>Delivery &amp; Customer</h3>
          <p className="OrderDet__strong">{order.customerName}</p>
          {order.customerPhone && (
            <p className="OrderDet__meta">
              <FiPhone size={14} /> {order.customerPhone}
            </p>
          )}
          {order.customerEmail && <p className="OrderDet__meta">{order.customerEmail}</p>}
          <p className="OrderDet__meta">
            <FiMapPin size={14} /> {order.deliveryAddress}
          </p>
        </div>

        <div className="OrderDet__card">
          <h3>Payment &amp; Restaurant</h3>
          <p className="OrderDet__strong">
            {order.restaurant?.restaurantName || "UNT Partner Kitchen"}
          </p>
          <p className="OrderDet__meta">
            <FiCreditCard size={14} /> {order.paymentMethod || "RAZORPAY"} &bull;{" "}
            <strong style={{ color: order.paymentStatus === "paid" ? "#15803d" : "#ea580c" }}>
              {(order.paymentStatus || "pending").toUpperCase()}
            </strong>
          </p>
          {order.razorpayPaymentId && (
            <p className="OrderDet__meta">Payment ID: {order.razorpayPaymentId}</p>
          )}
          {isRestaurant && (
            <div className="OrderDet__splitBox">
              <span>
                UNT Share ({order.commissionPercent || 0}%):{" "}
                <strong>{money(order.commissionAmount)}</strong>
              </span>
              <span>
                Your Earning: <strong className="is-green">{money(order.restaurantEarning)}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Items & Bill */}
      <div className="OrderDet__billCard">
        <h3>
          <FiShoppingBag size={17} /> Ordered Items
        </h3>
        <div className="OrderDet__itemsList">
          {(order.items || []).map((item, idx) => (
            <div className="OrderDet__itemRow" key={idx}>
              <div className="OrderDet__itemLeft">
                <strong>{item.name}</strong>
                <span>
                  {item.qty} × {money(item.price)}
                </span>
              </div>
              <strong>{money((item.price || 0) * (item.qty || 1))}</strong>
            </div>
          ))}
        </div>

        <div className="OrderDet__summary">
          <div>
            <span>Subtotal</span>
            <span>{money(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="is-discount">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
              <span>- {money(order.discount)}</span>
            </div>
          )}
          <div>
            <span>Delivery Fee</span>
            <span>{order.deliveryFee === 0 ? "FREE" : money(order.deliveryFee)}</span>
          </div>
          <div>
            <span>Taxes &amp; Charges</span>
            <span>{money(order.tax)}</span>
          </div>
          <div className="OrderDet__summaryTotal">
            <span>Total Paid</span>
            <strong>{money(order.totalAmount)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
