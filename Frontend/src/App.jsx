
import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

// Components
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Loader from "./Components/Loader/Loader";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons";

// Pages
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Contact from "./Pages/Contact/Contact";
import Blog from "./Pages/Blog/Blog";
import Restaurantsearch from "./Pages/Restaurantsearch/Restaurantsearch";
import Partnerwithus from "./Pages/Partnerwithus/Partnerwithus";
import Privicypolicy from "./Pages/Privicypolicy/Privicypolicy";
import Termandcondition from "./Pages/Termandcondition/Termandcondition";
import Cart from "./Pages/Cart/Cart";
import Wishlist from "./Components/Wishlist/Wishlist";
import Account from "./Components/Account/Account";
import RestaurantList from "./Components/RestaurantList/RestaurantList";
// import ResturantDetails from "./Pages/ResturantDetails/ResturantDetails";

// Scroll to top on route change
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

const AppContent = () => {
  const [loading, setLoading] = useState(() => {
    return !sessionStorage.getItem("website_loader_shown");
  });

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

      {/* Loader */}
      {loading && <Loader />}

      {/* Website Content */}
      <div
        style={{
          visibility: loading ? "hidden" : "visible",
          minHeight: "100vh",
        }}
      >
        {/* Navbar */}
        <Navbar />

        {/* All Website Routes */}
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/blog" element={<Blog />} />

          <Route path="/wishlist" element={<Wishlist/>} />

          <Route path="/account" element={<Account/>} />

          <Route path="/restaurant-list" element={<RestaurantList/>} />

          {/* <Route path="/restaurant-details" element={<ResturantDetails/>} /> */}

          <Route
            path="/restaurant-search"
            element={<Restaurantsearch />}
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

          {/* Add your Account and Wishlist routes here
              when their page components are available */}
        </Routes>

        {/* Footer */}
        <Footer />

        {/* Floating Contact Icons */}
        <FloatingIcons />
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
