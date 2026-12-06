import React, { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../Sidebar/Sidebar";
import Topbar from "../Topbar/Topbar";

import "./MainLayout.css";

const MOBILE_MAX = 768;
const TABLET_MAX = 1024;

const isTabletWidth = () =>
  window.innerWidth > MOBILE_MAX && window.innerWidth <= TABLET_MAX;

const MainLayout = () => {
  // Tablets start with the icon-only sidebar
  const [isCollapsed, setIsCollapsed] = useState(isTabletWidth);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Hamburger button: drawer on mobile, collapse/expand on desktop & tablet
  const toggleSidebar = useCallback(() => {
    if (window.innerWidth <= MOBILE_MAX) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  // Keep sidebar state in sync when the window is resized
  useEffect(() => {
    const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_MAX}px)`);
    const tabletQuery = window.matchMedia(
      `(min-width: ${MOBILE_MAX + 1}px) and (max-width: ${TABLET_MAX}px)`
    );

    const handleMobileChange = (e) => {
      if (!e.matches) setIsMobileOpen(false);
    };
    const handleTabletChange = (e) => setIsCollapsed(e.matches);

    mobileQuery.addEventListener("change", handleMobileChange);
    tabletQuery.addEventListener("change", handleTabletChange);

    return () => {
      mobileQuery.removeEventListener("change", handleMobileChange);
      tabletQuery.removeEventListener("change", handleTabletChange);
    };
  }, []);

  // Mobile drawer: lock page scroll + close on Escape
  useEffect(() => {
    if (!isMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileOpen]);

  return (
    <div className={`MainLayout ${isCollapsed ? "sidebar-collapsed" : ""}`}>
      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onClose={closeMobileSidebar}
      />

      {/* Dark overlay behind the mobile drawer */}
      {isMobileOpen && (
        <div
          className="MainLayout-overlay"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <div className="MainLayout-container">
        <Topbar toggleSidebar={toggleSidebar} isMobileOpen={isMobileOpen} />

        <main className="MainLayout-content" id="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;