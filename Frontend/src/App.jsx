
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
import RestaurantDetails from "./Pages/RestaurantDetails/RestaurantDetails";
import FoodReviews from "./Components/FoodReviews/FoodReviews";
import PromoCodes from "./Components/PromoCodes/PromoCodes";
import UserDashboard from "./Components/UserDashboard/UserDashboard";

// Dashboard Layout
import MainLayout from "./Layout/MainLayout/MainLayout";
import UserAccountLayout from "./Layout/UserAccountLayout/UserAccountLayout";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";
import Dashboard from "./Pages/Dashboard/Dashboard";
import FoodManagement from "./Components/FoodManagement/FoodManagement";
import FoodAdd from "./Components/FoodAdd/FoodAdd";
import CombopackManagement from "./Components/CombopackManagement/CombopackManagement";
import CombopackAdd from "./Components/CombopackAdd/CombopackAdd";
import AllOrders from "./Components/AllOrders/AllOrders";
import RefundOrders from "./Components/RefundOrders/RefundOrders";
import Notifications from "./Components/Notifications/Notifications";
import Analytics from "./Pages/Analytics/Analytics";
import Customers from "./Components/Customers/Customers";
import MyWallet from "./Pages/MyWallet/MyWallet";
import MyProfile from "./Components/MyProfile/MyProfile";
import ForgotPassword from "./Components/ForgotPassword/ForgotPassword";
import SavedAddress from "./Components/SavedAddress/SavedAddress";
import MyOrders from "./Components/MyOrders/MyOrders";
import OrderDetails from "./Components/OrderDetails/OrderDetails";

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
  "/food-management",
  "/food-reviews",
  "/food-add",
  "/combopack-add",
  "/combopack-management",
  "/all-orders",
  "/refund-orders",
  "/notifications",
  "/analytics",
  "/customers",
  "/my-wallet",
  "/promo-codes",
];

const AppContent = () => {
  const location = useLocation();

  const [loading, setLoading] = useState(() => {
    return !sessionStorage.getItem("website_loader_shown");
  });

  let sessionRole = "user";
  try {
    const raw =
      localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
    sessionRole = raw ? JSON.parse(raw)?.role || "user" : "user";
  } catch {
    sessionRole = "user";
  }
  const isRestaurantSession =
    sessionRole === "restaurant" || sessionRole === "partner" || sessionRole === "admin";

  // Check dashboard route (restaurant/admin layout hides public Navbar/Footer)
  const isDashboard =
    DASHBOARD_ROUTES.some(
      (route) => location.pathname === route || location.pathname.startsWith(`${route}/`)
    ) ||
    (isRestaurantSession &&
      (location.pathname === "/my-profile" || location.pathname === "/forgot-password"));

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

          {/* DASHBOARD LAYOUT (Protected by JWT httpOnly cookie + RBAC) */}
          <Route element={<ProtectedRoute allowedRoles={["restaurant", "partner", "admin"]} />}>
            <Route element={<MainLayout />}>
              <Route path="/mainlayout/*" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/food-management" element={<FoodManagement />} />
              <Route path="/food-reviews" element={<FoodReviews />} />
              <Route path="/food-add" element={<FoodAdd />} />
              <Route path="/combopack-add" element={<CombopackAdd />} />
              <Route path="/combopack-management" element={<CombopackManagement />} />
              <Route path="/all-orders" element={<AllOrders />} />
              <Route path="/all-orders/:orderId" element={<OrderDetails />} />
              <Route path="/refund-orders" element={<RefundOrders />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/my-wallet" element={<MyWallet />} />
              <Route path="/promo-codes" element={<PromoCodes />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["user", "customer"]} />}>
            <Route element={<UserAccountLayout />}>
              <Route path="/my-dashboard" element={<UserDashboard />} />
              <Route path="/saved-address" element={<SavedAddress />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/my-orders/:orderId" element={<OrderDetails />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={isRestaurantSession ? <MainLayout /> : <UserAccountLayout />}>
              <Route path="/my-profile" element={<MyProfile />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>
          </Route>

          {/* PUBLIC WEBSITE ROUTES */}
          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/blog" element={<Blog />} />
          <Route path="/blogs/:slug" element={<BlogDetails />} />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/login" element={<Account />} />

          <Route
            path="/super-delicious"
            element={<DeliciousDetails />}
          />

          <Route
            path="/restaurant-list"
            element={<RestaurantList />}
          />

          <Route
            path="/:categorySlug/:foodSlug"
            element={<DeliciousDetails />}
          />

          <Route
            path="/:restaurantSlug"
            element={<RestaurantDetails />}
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
