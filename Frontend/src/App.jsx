
import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

// Public Website Components
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Loader from "./Components/Loader/Loader";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons";

// Public Website Pages
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Contact from "./Pages/Contact/Contact";
import Blog from "./Pages/Blog/Blog";
import BlogDetails from "./Pages/BlogDetails/BlogDetails";
import Partnerwithus from "./Pages/Partnerwithus/Partnerwithus";
import Privicypolicy from "./Pages/Privicypolicy/Privicypolicy";
import Termandcondition from "./Pages/Termandcondition/Termandcondition";
import Cart from "./Pages/Cart/Cart";
import Wishlist from "./Components/Wishlist/Wishlist";
import Account from "./Components/Account/Account";
import RestaurantList from "./Components/RestaurantList/RestaurantList";
import DeliciousDetails from "./Components/DeliciousDetails/DeliciousDetails";
import FoodDetails from "./Pages/FoodDetails/FoodDetails";

// Dashboard Layout
import MainLayout from "./Layout/MainLayout/MainLayout";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";
import Dashboard from "./Pages/Dashboard/Dashboard";
import CatagoryManagement from "./Components/CatagoryManagement/CatagoryManagement";
import FoodManagement from "./Components/FoodManagement/FoodManagement";
import CombopackManagement from "./Components/CombopackManagement/CombopackManagement";
import AllOrders from "./Components/AllOrders/AllOrders";
import RefundOrders from "./Components/RefundOrders/RefundOrders";
import Notifications from "./Components/Notifications/Notifications";
import Analytics from "./Pages/Analytics/Analytics";
import Customers from "./Components/Customers/Customers";
import MyWallet from "./Pages/MyWallet/MyWallet";

// Scroll to top
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
};

const DASHBOARD_ROUTES = [
  "/mainlayout",
  "/dashboard",
  "/catagory-management",
  "/food-management",
  "/combopack-management",
  "/all-orders",
  "/refund-orders",
  "/notifications",
  "/analytics",
  "/customers",
  "/my-wallet",
  "/restaurant-list",
];

const AppContent = () => {
  const location = useLocation();

  const [loading, setLoading] = useState(() => {
    return !sessionStorage.getItem("website_loader_shown");
  });

  // Check dashboard route
  const isDashboard = DASHBOARD_ROUTES.some(
    (route) => location.pathname === route || location.pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    if (!loading) return;

    const timer = setTimeout(() => {
      setLoading(false);
      sessionStorage.setItem("website_loader_shown", "true");
    }, 1800);

    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <>
      <ScrollToTop />

      {/* Website Loader */}
      {loading && <Loader />}

      <div
        style={{
          visibility: loading ? "hidden" : "visible",
          minHeight: "100vh",
        }}
      >

        {/* PUBLIC WEBSITE LAYOUT */}
        {!isDashboard && <Navbar />}

        {/* ALL ROUTES */}
        <Routes>

          {/* DASHBOARD LAYOUT (Protected by JWT httpOnly cookie) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/mainlayout/*" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/catagory-management" element={<CatagoryManagement />} />
              <Route path="/food-management" element={<FoodManagement />} />
              <Route path="/combopack-management" element={<CombopackManagement />} />
              <Route path="/all-orders" element={<AllOrders />} />
              <Route path="/refund-orders" element={<RefundOrders />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/my-wallet" element={<MyWallet />} />
              <Route path="/restaurant-list" element={<RestaurantList />} />
            </Route>
          </Route>

          {/* PUBLIC WEBSITE ROUTES */}
          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/blog" element={<Blog />} />
          <Route path="/blogs/:slug" element={<BlogDetails />} />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/account" element={<Account />} />

          <Route
            path="/super-delicious"
            element={<DeliciousDetails />}
          />

          <Route
            path="/food-details"
            element={<FoodDetails />}
          />

          <Route
            path="/partner"
            element={<Partnerwithus />}
          />

          <Route path="/cart" element={<Cart />} />

          <Route
            path="/privacy"
            element={<Privicypolicy />}
          />

          <Route
            path="/terms"
            element={<Termandcondition />}
          />

        </Routes>

        {/* PUBLIC WEBSITE FOOTER */}
        {!isDashboard && <Footer />}

        {/* PUBLIC WEBSITE FLOATING ICONS */}
        {!isDashboard && <FloatingIcons />}

      </div>
    </>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
