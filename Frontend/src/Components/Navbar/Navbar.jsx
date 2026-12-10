
import React, { useState, useEffect, useRef } from "react";
import {
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";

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
  wishlistCount = 0,
  cartCount = 0,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openLocation, setOpenLocation] = useState(false);
  const [locations, setLocations] = useState([]);
  const [location, setLocation] = useState(() => localStorage.getItem("unt_selected_location") || "Select Location");
  const [scrolled, setScrolled] = useState(false);

  const navbarRef = useRef(null);
  const locationRef = useRef(null);

  const currentLocation = useLocation();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/locations`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const activeNames = [
            ...new Set(
              json.data
                .filter((l) => l.status !== "Inactive" && (l.name || l.city))
                .map((l) => l.name || l.city)
            ),
          ];
          setLocations(activeNames);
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

  const selectLocation = (city) => {
    setLocation(city);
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
                      locations.map((city) => (
                        <li key={city}>
                          <button
                            type="button"
                            className={`navbar-dropdown-option ${
                              location === city
                                ? "navbar-dropdown-option-active"
                                : ""
                            }`}
                            onClick={() => {
                              localStorage.setItem("unt_selected_location", city);
                              selectLocation(city);
                            }}
                          >
                            {city}
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </div>

              <span className="navbar-divider navbar-divider-small" />

              {/* SINGLE MY ACCOUNT BUTTON */}
              <Link
                to="/account"
                className={`navbar-account-link ${
                  currentLocation.pathname === "/account"
                    ? "navbar-account-active"
                    : ""
                }`}
                onClick={closeMenu}
              >
                <FiUser className="navbar-link-icon" />

                <span>My Account</span>
              </Link>

            </div>
          </nav>

          <span className="navbar-divider navbar-divider-actions" />

          {/* WISHLIST AND CART */}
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
