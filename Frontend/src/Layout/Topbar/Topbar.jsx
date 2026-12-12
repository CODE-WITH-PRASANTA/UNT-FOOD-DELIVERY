import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { Menu, ChevronDown, Bell, Search, LogOut, X, User, KeyRound } from "lucide-react";

import "./Topbar.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveAvatarUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed) {
      return {
        name: parsed.name || "User",
        email: parsed.email || "",
        role: parsed.role || "Member",
        avatar: resolveAvatarUrl(parsed.picture || parsed.avatar),
      };
    }
  } catch {
    /* ignore */
  }
  return {
    name: "User",
    email: "",
    role: "Member",
    avatar: "",
  };
};

const notifications = [];

const Topbar = ({ toggleSidebar, isMobileOpen = false }) => {
  const navigate = useNavigate();
  const [currentProfile, setCurrentProfile] = useState(getStoredUser);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const rightRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  useEffect(() => {
    const syncProfile = () => setCurrentProfile(getStoredUser());
    window.addEventListener("unt-profile-updated", syncProfile);
    return () => window.removeEventListener("unt-profile-updated", syncProfile);
  }, []);

  const closeAllMenus = useCallback(() => {
    setDropdownOpen(false);
    setNotificationsOpen(false);
  }, []);

  const toggleMenu = (name) => {
    if (name === "notifications") {
      setDropdownOpen(false);
      setNotificationsOpen((prev) => !prev);
    } else {
      setNotificationsOpen(false);
      setDropdownOpen((prev) => !prev);
    }
  };

  const handleLogout = async () => {
    closeAllMenus();
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      /* ignore */
    }
    sessionStorage.removeItem("account_session");
    localStorage.removeItem("account_session");
    sessionStorage.removeItem("unt_user_token");
    localStorage.removeItem("unt_user_token");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (rightRef.current && !rightRef.current.contains(event.target)) {
        closeAllMenus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closeAllMenus]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeAllMenus();
        setMobileSearchOpen(false);
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeAllMenus]);

  useEffect(() => {
    if (mobileSearchOpen) mobileSearchInputRef.current?.focus();
  }, [mobileSearchOpen]);

  return (
    <>
      <header className="Topbar">
        <div className={`Topbar-inner ${mobileSearchOpen ? "is-hidden" : ""}`}>
          {/* LEFT */}
          <div className="Topbar-left">
            <button
              type="button"
              className="Topbar-toggle-btn"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              aria-expanded={isMobileOpen}
            >
              <Menu size={20} />
            </button>

            {/* Desktop search */}
            <div className="Topbar-search-box">
              <Search size={16} className="Topbar-search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search orders, restaurants..."
                className="Topbar-search-input"
                aria-label="Search"
              />
              <kbd className="Topbar-search-shortcut">Ctrl /</kbd>
            </div>
          </div>

          {/* RIGHT */}
          <div className="Topbar-right" ref={rightRef}>
            {/* Mobile search button */}
            <button
              type="button"
              className="Topbar-action-btn Topbar-mobile-search-btn"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={18} />
            </button>

            {/* Notifications */}
            <div className="Topbar-action-wrapper">
              <button
                type="button"
                className={`Topbar-action-btn ${notificationsOpen ? "active" : ""}`}
                onClick={() => toggleMenu("notifications")}
                aria-label="Notifications"
                aria-haspopup="true"
                aria-expanded={notificationsOpen}
              >
                <Bell size={18} />
                <span className="Topbar-badge">{notifications.length}</span>
              </button>

              {notificationsOpen && (
                <div className="Topbar-dropdown Topbar-notifications-dropdown">
                  <div className="Topbar-dropdown-header">
                    <span className="Topbar-dropdown-title">Notifications</span>
                    <span className="Topbar-dropdown-badge">
                      {notifications.length} New
                    </span>
                  </div>

                  <div className="Topbar-notification-list">
                    {notifications.map((n) => (
                      <div className="Topbar-notification-item" key={n.id}>
                        <div className="Topbar-notification-dot" />
                        <div>
                          <p className="Topbar-notification-text">
                            {n.text}
                            {n.highlight && (
                              <>
                                {" "}
                                <strong>{n.highlight}</strong> {n.suffix}
                              </>
                            )}
                          </p>
                          <span className="Topbar-notification-time">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User profile dropdown */}
            <div
              className={`Topbar-user ${dropdownOpen ? "active" : ""}`}
              onClick={() => toggleMenu("user")}
              role="button"
              tabIndex={0}
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleMenu("user");
                }
              }}
            >
              <div className="Topbar-avatar-wrapper">
                {currentProfile.avatar ? (
                  <img
                    src={currentProfile.avatar}
                    alt="Profile"
                    className="Topbar-avatar"
                  />
                ) : (
                  <div
                    className="Topbar-avatar"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      background: "linear-gradient(135deg, #ff7a00, #ea580c)",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: "14px",
                    }}
                  >
                    {(currentProfile.name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="Topbar-status-indicator" />
              </div>

              <div className="Topbar-user-info">
                <span className="Topbar-username">{currentProfile.name}</span>
                <span className="Topbar-role">{currentProfile.role}</span>
              </div>

              <ChevronDown
                size={15}
                className={`Topbar-chevron ${dropdownOpen ? "open" : ""}`}
              />

              {dropdownOpen && (
                <div
                  className="Topbar-dropdown Topbar-user-dropdown"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="Topbar-user-card">
                    <p className="Topbar-card-name">{currentProfile.name}</p>
                    <p className="Topbar-card-email">{currentProfile.email}</p>
                  </div>

                  <div className="Topbar-dropdown-divider" />

                  <button
                    type="button"
                    className="Topbar-dropdown-item"
                    onClick={() => {
                      closeAllMenus();
                      navigate("/my-profile");
                    }}
                  >
                    <User size={16} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    className="Topbar-dropdown-item"
                    onClick={() => {
                      closeAllMenus();
                      navigate("/forgot-password");
                    }}
                  >
                    <KeyRound size={16} />
                    Forgot Password
                  </button>

                  <div className="Topbar-dropdown-divider" />

                  <button
                    type="button"
                    className="Topbar-dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile search overlay */}
        {mobileSearchOpen && (
          <div className="Topbar-mobile-search-overlay">
            <Search size={16} className="Topbar-search-icon" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              placeholder="Search orders, restaurants..."
              className="Topbar-mobile-search-input"
              aria-label="Search"
            />
            <button
              type="button"
              className="Topbar-mobile-search-close"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
            >
              <X size={18} />
            </button>
          </div>
        )}
      </header>

      {/* Reserves the space taken by the fixed topbar */}
      <div className="Topbar-spacer" aria-hidden="true" />
    </>
  );
};

export default Topbar;
