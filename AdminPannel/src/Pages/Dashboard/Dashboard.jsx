import React, { useEffect, useMemo, useState } from "react";
import { FiBarChart2, FiBox, FiMapPin, FiPlus, FiShoppingBag, FiUsers } from "react-icons/fi";
import { FaRupeeSign, FaStore } from "react-icons/fa";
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
    if (bucket) bucket.sales += Number(o.totalAmount || 0);
  }
  return buckets;
};

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/orders`).then((r) => r.json()).catch(() => ({})),
      fetch(`${import.meta.env.VITE_API_URL}/restaurants`).then((r) => r.json()).catch(() => ({})),
      fetch(`${import.meta.env.VITE_API_URL}/foods`).then((r) => r.json()).catch(() => ({})),
    ]).then(([ordJson, restJson, foodJson]) => {
      if (!active) return;
      setOrders(Array.isArray(ordJson.data) ? ordJson.data : []);
      setRestaurants(Array.isArray(restJson.data) ? restJson.data : []);
      setFoods(Array.isArray(foodJson.data) ? foodJson.data : []);
    });
    return () => {
      active = false;
    };
  }, []);

  const computed = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status !== "cancelled");
    const totalRevenue = activeOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    const totalCommission = activeOrders.reduce((s, o) => s + Number(o.commissionAmount || 0), 0);
    const approvedRestaurants = restaurants.filter((r) => r.status === "Approved").length;
    const activeFoods = foods.filter((f) => f.status === "Active").length;

    const stats = [
      {
        id: 1,
        title: "Total Orders",
        value: totalOrders,
        growth: totalOrders > 0 ? Math.round((activeOrders.length / totalOrders) * 100) : 0,
        subLabel: "completion & active rate",
        icon: <FiShoppingBag />,
        theme: "orange",
      },
      {
        id: 2,
        title: "Restaurants",
        value: restaurants.length,
        growth: restaurants.length > 0 ? Math.round((approvedRestaurants / restaurants.length) * 100) : 0,
        subLabel: `${approvedRestaurants} approved`,
        icon: <FaStore />,
        theme: "blue",
      },
      {
        id: 3,
        title: "Total Revenue",
        value: Math.round(totalRevenue),
        prefix: "₹",
        growth: totalRevenue > 0 ? Math.round((totalCommission / totalRevenue) * 100) : 0,
        subLabel: `UNT fee ₹${Math.round(totalCommission).toLocaleString("en-IN")}`,
        icon: <FaRupeeSign />,
        theme: "green",
      },
      {
        id: 4,
        title: "Menu Foods",
        value: foods.length,
        growth: foods.length > 0 ? Math.round((activeFoods / foods.length) * 100) : 0,
        subLabel: `${activeFoods} active dishes`,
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

    const avgOrderValue = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;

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
      to: "/orders",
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
      { id: 1, label: "Hire Restaurant", icon: <FiPlus />, theme: "orange", path: "/restaurants/hire" },
      { id: 2, label: "Manage Orders", icon: <FiBox />, theme: "peach", path: "/orders" },
      { id: 3, label: "Restaurants", icon: <FiUsers />, theme: "cream", path: "/restaurants" },
      { id: 4, label: "Locations", icon: <FiMapPin />, theme: "apricot", path: "/locations" },
    ];

    return {
      stats,
      salesData,
      orderBreakdown,
      totalRevenue,
      avgOrderValue,
      totalOrders,
      totalCommission,
      recentOrders,
      topProducts,
      quickActions,
    };
  }, [orders, restaurants, foods]);

  return (
    <div>
      <DashboardOne stats={computed.stats} />
      <DashboardTwo
        salesData={computed.salesData}
        orderBreakdown={computed.orderBreakdown}
        totalRevenue={computed.totalRevenue}
        avgOrderValue={computed.avgOrderValue}
        totalOrdersCount={computed.totalOrders}
        revenueBadgeText={`UNT Commission: ₹${Math.round(computed.totalCommission).toLocaleString("en-IN")}`}
      />
      <DashboardThree
        recentOrders={computed.recentOrders}
        topProducts={computed.topProducts}
        quickActions={computed.quickActions}
        ordersPath="/orders"
        productsPath="/restaurants"
      />
    </div>
  );
};

export default Dashboard;
