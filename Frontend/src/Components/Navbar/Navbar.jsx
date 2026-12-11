
import React, { useState, useEffect, useRef } from "react";
import {
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";
import { getWishlistIds, getCartTotalCount } from "../../utils/shopStorage";

import {
  FiHome,
  FiUsers,
  FiFileText,
  FiMapPin,
  FiChevronDown,
  FiUser,
  FiHeart,
  FiShoppingCart,
  FiMenu,
  FiX,
} from "react-icons/fi";

import { FaRegHandshake } from "react-icons/fa";

import "./Navbar.css";
import navLogo from "../../assets/footer.png";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const resolveAvatarUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const NAV_LINKS = [
  { id: "home", label: "Home", href: "/", icon: FiHome },
  { id: "about", label: "About", href: "/about", icon: FiUsers },
  {
    id: "partner",
    label: "Partner With Us",
    href: "/partner",
    icon: FaRegHandshake,
  },
  { id: "blog", label: "Blog", href: "/blog", icon: FiFileText },
];

const Navbar = ({
  wishlistCount: propWishlistCount,
  cartCount: propCartCount,
}) => {
  const [liveWishlistCount, setLiveWishlistCount] = useState(() => getWishlistIds().length);
  const [liveCartCount, setLiveCartCount] = useState(() => getCartTotalCount());
  const wishlistCount = propWishlistCount !== undefined ? propWishlistCount : liveWishlistCount;
  const cartCount = propCartCount !== undefined ? propCartCount : liveCartCount;
  const [menuOpen, setMenuOpen] = useState(false);
  const [openLocation, setOpenLocation] = useState(false);
  const [locations, setLocations] = useState([]);
  const [location, setLocation] = useState(() => localStorage.getItem("unt_selected_location") || "Select Location");
  const [scrolled, setScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const navbarRef = useRef(null);
  const locationRef = useRef(null);

  const currentLocation = useLocation();

  useEffect(() => {
    const syncCounts = () => {
      setLiveWishlistCount(getWishlistIds().length);
      setLiveCartCount(getCartTotalCount());
    };
    const syncUser = () => {
      try {
        const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
        setCurrentUser(raw ? JSON.parse(raw) : null);
      } catch {
        setCurrentUser(null);
      }
    };
    window.addEventListener("unt-wishlist-changed", syncCounts);
    window.addEventListener("unt-cart-changed", syncCounts);
    window.addEventListener("unt-profile-updated", syncUser);
    window.addEventListener("account-session-changed", syncUser);
    window.addEventListener("storage", syncCounts);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("unt-wishlist-changed", syncCounts);
      window.removeEventListener("unt-cart-changed", syncCounts);
      window.removeEventListener("unt-profile-updated", syncUser);
      window.removeEventListener("account-session-changed", syncUser);
      window.removeEventListener("storage", syncCounts);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_URL}/auth/session`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.success && data?.user) {
          setCurrentUser(data.user);
        } else {
          setCurrentUser(null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentLocation.pathname]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/locations`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const activeCities = [
            ...new Set(
              json.data
                .filter((l) => l.status !== "Inactive" && l.city)
                .map((l) => l.city.trim())
            ),
          ];
          setLocations(activeCities);
          const stored = localStorage.getItem("unt_selected_location");
          if (stored && !activeCities.some((c) => c.toLowerCase() === stored.toLowerCase())) {
            localStorage.removeItem("unt_selected_location");
            setLocation("Select Location");
            window.dispatchEvent(new CustomEvent("unt-location-changed", { detail: "Select Location" }));
          }
        }
      })
      .catch(() => setLocations([]));
  }, []);

  // Close mobile menu after route changes
  useEffect(() => {
    setMenuOpen(false);
    setOpenLocation(false);
  }, [currentLocation.pathname]);

  // Close menu on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
        setOpenLocation(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setOpenLocation(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close location dropdown on outside click
  useEffect(() => {
    const handleLocationOutside = (event) => {
      if (
        locationRef.current &&
        !locationRef.current.contains(event.target)
      ) {
        setOpenLocation(false);
      }
    };

    document.addEventListener("mousedown", handleLocationOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleLocationOutside
      );
    };
  }, []);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Lock body scrolling when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
    setOpenLocation(false);
  };

  useEffect(() => {
    const onLocChange = (e) => {
      const next = e.detail || localStorage.getItem("unt_selected_location") || "Select Location";
      setLocation(next);
    };
    window.addEventListener("unt-location-changed", onLocChange);
    return () => window.removeEventListener("unt-location-changed", onLocChange);
  }, []);

  const selectLocation = (city) => {
    if (!city || city === "All Locations" || city === "Select Location") {
      localStorage.removeItem("unt_selected_location");
      setLocation("Select Location");
      window.dispatchEvent(new CustomEvent("unt-location-changed", { detail: "Select Location" }));
    } else {
      localStorage.setItem("unt_selected_location", city);
      setLocation(city);
      window.dispatchEvent(new CustomEvent("unt-location-changed", { detail: city }));
    }
    setOpenLocation(false);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setOpenLocation(false);
  };

  return (
    <>
      <header
        className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}
        ref={navbarRef}
      >
        <div className="navbar-container">

          {/* LOGO */}
          <Link
            to="/"
            className="navbar-logo"
            onClick={closeMenu}
          >
            <img
              src={navLogo}
              alt="UNT Delivering Deliciousness"
              className="navbar-logo-img"
            />
          </Link>

          <span className="navbar-divider navbar-divider-main" />

          {/* NAVIGATION */}
          <nav
            className={`navbar-menu ${
              menuOpen ? "navbar-menu-open" : ""
            }`}
            aria-label="Main Navigation"
            id="main-navigation"
          >
            <div className="mobile-menu-heading">
              <div className="mobile-menu-brand">
                <img src={navLogo} alt="UNT Logo" />
                <span>Delivering Deliciousness</span>
              </div>

              <button
                type="button"
                className="mobile-close-btn"
                onClick={closeMenu}
                aria-label="Close navigation menu"
              >
                <FiX />
              </button>
            </div>

            {/* NAV LINKS */}
            <ul className="navbar-links">
              {NAV_LINKS.map(
                ({ id, label, href, icon: Icon }) => (
                  <li
                    className="navbar-links-item"
                    key={id}
                  >
                    <NavLink
                      to={href}
                      end={href === "/"}
                      className={({ isActive }) =>
                        `navbar-link ${
                          isActive ? "navbar-link-active" : ""
                        }`
                      }
                      onClick={closeMenu}
                    >
                      <Icon className="navbar-link-icon" />

                      <span className="navbar-link-text">
                        {label}
                      </span>
                    </NavLink>
                  </li>
                )
              )}
            </ul>

            {/* LOCATION AND ACCOUNT */}
            <div className="navbar-selectors">

              {/* LOCATION DROPDOWN */}
              <div
                className="navbar-dropdown"
                ref={locationRef}
              >
                <button
                  type="button"
                  className={`navbar-dropdown-btn navbar-selector-pill ${
                    location !== "Select Location"
                      ? "navbar-selector-selected"
                      : ""
                  }`}
                  onClick={() =>
                    setOpenLocation((previous) => !previous)
                  }
                  aria-expanded={openLocation}
                >
                  <FiMapPin className="navbar-link-icon navbar-pin-icon" />

                  <span className="navbar-link-text">
                    {location}
                  </span>

                  <FiChevronDown
                    className={`navbar-chevron ${
                      openLocation ? "navbar-chevron-open" : ""
                    }`}
                  />
                </button>

                {openLocation && (
                  <ul className="navbar-dropdown-list">
                    {locations.length === 0 ? (
                      <li className="navbar-dropdown-empty" style={{ padding: "10px 14px", color: "#64748b", fontSize: "13px" }}>
                        No locations available
                      </li>
                    ) : (
                      <>
                        <li>
                          <button
                            type="button"
                            className={`navbar-dropdown-option ${
                              location === "Select Location" ? "navbar-dropdown-option-active" : ""
                            }`}
                            onClick={() => selectLocation("All Locations")}
                          >
                            All Locations
                          </button>
                        </li>
                        {locations.map((city) => (
                          <li key={city}>
                            <button
                              type="button"
                              className={`navbar-dropdown-option ${
                                location === city
                                  ? "navbar-dropdown-option-active"
                                  : ""
                              }`}
                              onClick={() => selectLocation(city)}
                            >
                              {city}
                            </button>
                          </li>
                        ))}
                      </>
                    )}
                  </ul>
                )}
              </div>

            </div>
          </nav>

          <span className="navbar-divider navbar-divider-actions" />

          {/* WISHLIST, CART AND USER NAME */}
          <div className="navbar-actions">

            <Link
              to="/wishlist"
              className="navbar-action"
              aria-label={`Wishlist, ${wishlistCount} items`}
              onClick={closeMenu}
            >
              <span className="navbar-action-icon-wrap">
                <FiHeart className="navbar-action-icon" />

                <span className="navbar-badge">
                  {wishlistCount}
                </span>
              </span>

              <span className="navbar-action-text">
                Wishlist
              </span>
            </Link>

            <Link
              to="/cart"
              className="navbar-action"
              aria-label={`Cart, ${cartCount} items`}
              onClick={closeMenu}
            >
              <span className="navbar-action-icon-wrap">
                <FiShoppingCart className="navbar-action-icon" />

                <span className="navbar-badge">
                  {cartCount}
                </span>
              </span>

              <span className="navbar-action-text">
                Cart
              </span>
            </Link>

            <Link
              to={
                currentUser
                  ? currentUser.role === "restaurant" ||
                    currentUser.role === "partner" ||
                    currentUser.role === "admin"
                    ? "/dashboard"
                    : "/my-profile"
                  : "/login"
              }
              className={`navbar-account-link navbar-user-pill ${
                currentLocation.pathname === "/login" ||
                currentLocation.pathname === "/dashboard" ||
                currentLocation.pathname === "/my-profile"
                  ? "navbar-account-active"
                  : ""
              }`}
              onClick={closeMenu}
              title={currentUser ? `Go to ${currentUser.name}'s Account` : "Login"}
            >
              {currentUser ? (
                <>
                  <span className="navbar-user-avatar">
                    {resolveAvatarUrl(currentUser.avatar || currentUser.picture) ? (
                      <img
                        src={resolveAvatarUrl(currentUser.avatar || currentUser.picture)}
                        alt={currentUser.name || "User"}
                        className="navbar-user-avatar-img"
                      />
                    ) : (
                      (currentUser.name || "U").charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="navbar-user-name">{currentUser.name}</span>
                </>
              ) : (
                <>
                  <FiUser className="navbar-link-icon" />
                  <span>Login</span>
                </>
              )}
            </Link>

            {/* MOBILE HAMBURGER */}
            <button
              type="button"
              className={`navbar-toggle ${
                menuOpen ? "navbar-toggle-active" : ""
              }`}
              onClick={toggleMenu}
              aria-label={
                menuOpen ? "Close menu" : "Open menu"
              }
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
            >
              {menuOpen ? <FiX /> : <FiMenu />}
            </button>

          </div>
        </div>

        {/* MOBILE BACKDROP */}
        <div
          className={`navbar-overlay ${
            menuOpen ? "navbar-overlay-show" : ""
          }`}
          onClick={closeMenu}
          aria-hidden="true"
        />
      </header>

      {/* NAVBAR SPACER */}
      <div className="navbar-spacer" />
    </>
  );
};

export default Navbar;
