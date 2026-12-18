import React, { useEffect, useMemo, useState } from "react";
import { FiBox, FiPlus, FiShoppingBag, FiStar, FiTag, FiUsers } from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import DashboardOne from "../../Components/DashboardOne/DashboardOne";
import DashboardTwo from "../../Components/DashboardTwo/DashboardTwo";
import DashboardThree from "../../Components/DashboardThree/DashboardThree";

const buildMonthlySeries = (orders, monthsCount) => {
  const now = new Date();
  const buckets = [];
  const map = new Map();
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    const entry = { month: label, sales: 0 };
    buckets.push(entry);
    map.set(key, entry);
  }
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const d = new Date(o.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = map.get(key);
    if (bucket) bucket.sales += Number(o.restaurantEarning || o.totalAmount || 0);
  }
  return buckets;
};

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      let restId = "";
      try {
        const raw =
          localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
        const parsed = raw ? JSON.parse(raw) : null;
        restId = parsed?.restaurant || "";
      } catch {
        restId = "";
      }

      if (!restId) {
        const prof = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
          credentials: "include",
        })
          .then((r) => r.json())
          .catch(() => ({}));
        restId = prof?.data?.restaurant?._id || prof?.data?.restaurant || "";
      }

      const q = restId ? `?restaurant=${encodeURIComponent(restId)}` : "";
      const [ordJson, foodJson, revJson] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/orders${q}`).then((r) => r.json()).catch(() => ({})),
        fetch(`${import.meta.env.VITE_API_URL}/foods${q}`).then((r) => r.json()).catch(() => ({})),
        fetch(`${import.meta.env.VITE_API_URL}/food-reviews/my`, { credentials: "include" })
          .then((r) => r.json())
          .catch(() => ({})),
      ]);

      if (!active) return;
      setOrders(Array.isArray(ordJson.data) ? ordJson.data : []);
      setFoods(Array.isArray(foodJson.data) ? foodJson.data : []);
      setReviews(Array.isArray(revJson.data) ? revJson.data : []);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const computed = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status !== "cancelled");
    const netEarnings = activeOrders.reduce(
      (s, o) => s + Number(o.restaurantEarning || o.totalAmount || 0),
      0
    );
    const uniqueCustomers = new Set(
      orders.map((o) => o.customerEmail || o.customerPhone || o.customerName).filter(Boolean)
    ).size;
    const activeFoods = foods.filter((f) => f.status === "Active").length;
    const publishedReviews = reviews.filter((r) => r.isPublished).length;

    const stats = [
      {
        id: 1,
        title: "Restaurant Orders",
        value: totalOrders,
        growth: totalOrders > 0 ? Math.round((activeOrders.length / totalOrders) * 100) : 0,
        icon: <FiShoppingBag />,
        theme: "orange",
      },
      {
        id: 2,
        title: "Customers",
        value: uniqueCustomers,
        growth: reviews.length > 0 ? Math.round((publishedReviews / reviews.length) * 100) : 0,
        icon: <FiUsers />,
        theme: "blue",
      },
      {
        id: 3,
        title: "Net Earnings",
        value: Math.round(netEarnings),
        prefix: "₹",
        growth: totalOrders > 0 ? 100 : 0,
        icon: <FaRupeeSign />,
        theme: "green",
      },
      {
        id: 4,
        title: "Menu Foods",
        value: foods.length,
        growth: foods.length > 0 ? Math.round((activeFoods / foods.length) * 100) : 0,
        icon: <FiBox />,
        theme: "purple",
      },
    ];

    const salesData = {
      "3 Months": buildMonthlySeries(orders, 3),
      "6 Months": buildMonthlySeries(orders, 6),
      "12 Months": buildMonthlySeries(orders, 12),
    };

    const deliveredCount = orders.filter((o) => o.status === "delivered").length;
    const processingCount = orders.filter((o) =>
      ["confirmed", "preparing", "out_for_delivery"].includes(o.status)
    ).length;
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const cancelledCount = orders.filter((o) => o.status === "cancelled").length;
    const pct = (n) => (totalOrders > 0 ? `${Math.round((n / totalOrders) * 100)}%` : "0%");

    const orderBreakdown = [
      { name: "Delivered", value: deliveredCount, percent: pct(deliveredCount), color: "#1d4ed8", rowBg: "#fff7ed" },
      { name: "In Progress", value: processingCount, percent: pct(processingCount), color: "#ff8a14", rowBg: "#fff2e2" },
      { name: "Pending", value: pendingCount, percent: pct(pendingCount), color: "#22a052", rowBg: "#fff8ef" },
      { name: "Cancelled", value: cancelledCount, percent: pct(cancelledCount), color: "#dc2626", rowBg: "#fef2f2" },
    ];

    const avgOrderValue = activeOrders.length > 0 ? netEarnings / activeOrders.length : 0;

    const recentOrders = orders.slice(0, 5).map((o) => ({
      id: o._id,
      orderNumber: o.orderNumber || `#${String(o._id).slice(-6).toUpperCase()}`,
      customer: o.customerName || "Customer",
      amount: `₹${Number(o.totalAmount || 0).toLocaleString("en-IN")}`,
      status: String(o.status || "pending").replace(/_/g, " "),
      date: new Date(o.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      to: `/all-orders/${o._id}`,
    }));

    const productSales = new Map();
    for (const o of activeOrders) {
      for (const item of o.items || []) {
        const key = item.name || "Food Item";
        const prev = productSales.get(key) || { name: key, qty: 0, rev: 0 };
        prev.qty += Number(item.quantity || 1);
        prev.rev += Number(item.price || 0) * Number(item.quantity || 1);
        productSales.set(key, prev);
      }
    }
    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5)
      .map((p, idx) => ({
        id: idx + 1,
        name: p.name,
        sold: `${p.qty} Sold`,
        revenue: `₹${Math.round(p.rev).toLocaleString("en-IN")}`,
      }));

    const quickActions = [
      { id: 1, label: "Add New Food", icon: <FiPlus />, theme: "orange", path: "/food-add" },
      { id: 2, label: "All Orders", icon: <FiBox />, theme: "peach", path: "/all-orders" },
      { id: 3, label: "Food Reviews", icon: <FiStar />, theme: "cream", path: "/food-reviews" },
      { id: 4, label: "Promo Codes", icon: <FiTag />, theme: "apricot", path: "/promo-codes" },
    ];

    return {
      stats,
      salesData,
      orderBreakdown,
      netEarnings,
      avgOrderValue,
      totalOrders,
      recentOrders,
      topProducts,
      quickActions,
      publishedReviews,
      reviewsCount: reviews.length,
    };
  }, [orders, foods, reviews]);

  return (
    <div>
      <DashboardOne stats={computed.stats} />
      <DashboardTwo
        salesData={computed.salesData}
        orderBreakdown={computed.orderBreakdown}
        totalRevenue={computed.netEarnings}
        avgOrderValue={computed.avgOrderValue}
        totalOrdersCount={computed.totalOrders}
        revenueBadgeText={`${computed.publishedReviews}/${computed.reviewsCount} reviews published`}
      />
      <DashboardThree
        recentOrders={computed.recentOrders}
        topProducts={computed.topProducts}
        quickActions={computed.quickActions}
        ordersPath="/all-orders"
        productsPath="/food-management"
      />
    </div>
  );
};

export default Dashboard;
