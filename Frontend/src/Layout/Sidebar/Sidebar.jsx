import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FiGrid,
  FiBookOpen,
  FiTag,
  FiCoffee,
  FiPlusCircle,
  FiPackage,
  FiShoppingBag,
  FiRotateCcw,
  FiBell,
  FiBarChart2,
  FiUsers,
  FiCreditCard,
  FiChevronDown,
  FiX,
  FiUser,
  FiMapPin,
  FiLock,
  FiStar,
} from "react-icons/fi";

import logo from "../../assets/footer.png";
import "./Sidebar.css";

const restaurantMenuItems = [
  {
    text: "Dashboard",
    path: "/dashboard",
    icon: <FiGrid size={19} />,
  },
  {
    type: "dropdown",
    text: "Menu",
    icon: <FiBookOpen size={19} />,
    children: [
      { text: "Add New Food", path: "/food-add", icon: <FiPlusCircle size={15} /> },
      { text: "Food Manage", path: "/food-management", icon: <FiCoffee size={15} /> },
      { text: "Food Reviews", path: "/food-reviews", icon: <FiStar size={15} /> },
      { text: "Add Combo Pack", path: "/combopack-add", icon: <FiPlusCircle size={15} /> },
      { text: "Combo Pack Manage", path: "/combopack-management", icon: <FiPackage size={15} /> },
    ],
  },
  {
    type: "dropdown",
    text: "Order",
    icon: <FiShoppingBag size={19} />,
    children: [
      { text: "All Orders", path: "/all-orders", icon: <FiShoppingBag size={15} /> },
      { text: "Refund Order", path: "/refund-orders", icon: <FiRotateCcw size={15} /> },
    ],
  },
  {
    text: "Notification",
    path: "/notifications",
    icon: <FiBell size={19} />,
  },
  {
    text: "Analytics",
    path: "/analytics",
    icon: <FiBarChart2 size={19} />,
  },
  {
    text: "Customers",
    path: "/customers",
    icon: <FiUsers size={19} />,
  },
  {
    text: "My Wallet",
    path: "/my-wallet",
    icon: <FiCreditCard size={19} />,
  },
  {
    text: "Promo Codes",
    path: "/promo-codes",
    icon: <FiTag size={19} />,
  },
];

const userMenuItems = [
  {
    text: "Dashboard",
    path: "/my-dashboard",
    icon: <FiGrid size={19} />,
  },
  {
    text: "My Profile",
    path: "/my-profile",
    icon: <FiUser size={19} />,
  },
  {
    text: "Saved Address",
    path: "/saved-address",
    icon: <FiMapPin size={19} />,
  },
  {
    text: "My Orders",
    path: "/my-orders",
    icon: <FiShoppingBag size={19} />,
  },
  {
    text: "Reset Password",
    path: "/forgot-password",
    icon: <FiLock size={19} />,
  },
];

const isPathActive = (pathname, path) => {
  const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
  const normalizedPathname = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  if (normalizedPath === "/") {
    return normalizedPathname === "/";
  }

  return (
    normalizedPathname === normalizedPath ||
    normalizedPathname.startsWith(`${normalizedPath}/`)
  );
};

const Sidebar = ({ isCollapsed, isMobileOpen, onClose }) => {
  const location = useLocation();

  const userRole = useMemo(() => {
    try {
      const raw =
        localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      return raw ? JSON.parse(raw)?.role || "user" : "user";
    } catch {
      return "user";
    }
  }, [location.pathname]);

  const menuItems = useMemo(
    () =>
      userRole === "restaurant" || userRole === "partner" || userRole === "admin"
        ? restaurantMenuItems
        : userMenuItems,
    [userRole]
  );

  // Dropdown that contains the current page (auto-opened on navigation)
  const matchedDropdown = useMemo(() => {
    const active = menuItems.find(
      (item) =>
        item.type === "dropdown" &&
        item.children?.some((child) => isPathActive(location.pathname, child.path))
    );
    return active?.text || "";
  }, [location.pathname, menuItems]);

  // Manual open/close — remembered only for the current route
  const [manualDropdown, setManualDropdown] = useState({
    path: null,
    name: "",
  });

  const openDropdown =
    manualDropdown.path === location.pathname
      ? manualDropdown.name
      : matchedDropdown;

  const showText = !isCollapsed || isMobileOpen;

  const handleNavClick = () => {
    if (isMobileOpen && onClose) onClose();
  };

  const handleDropdownToggle = (text) => {
    if (isCollapsed && !isMobileOpen) return;
    setManualDropdown((prev) => {
      const current =
        prev.path === location.pathname ? prev.name : matchedDropdown;
      return {
        path: location.pathname,
        name: current === text ? "" : text,
      };
    });
  };

  const isChildActive = (children) =>
    children?.some((child) => isPathActive(location.pathname, child.path));

  return (
    <aside
      className={`Sidebar ${isCollapsed ? "collapsed" : ""} ${
        isMobileOpen ? "mobile-open" : ""
      }`}
      aria-label="Primary Sidebar Navigation"
    >
      <div className="Sidebar-sheen" />

      {/* BRAND HEADER */}
      <div className="Sidebar-logo">
        <div className="Sidebar-logo-iconWrap">
          <img
            src={logo}
            alt="UNT — Delivering Deliciousness logo"
            className="Sidebar-logo-img"
          />
        </div>

        {showText && (
          <div className="Sidebar-logo-text-group">
            <span className="Sidebar-logo-text">UNT</span>
            <span className="Sidebar-logo-tagline">Delivering Deliciousness</span>
          </div>
        )}

        {isMobileOpen && (
          <button
            type="button"
            className="Sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FiX size={20} />
          </button>
        )}
      </div>

      {/* NAVIGATION */}
      <nav className="Sidebar-nav">
        {showText && <span className="Sidebar-section-label">Main Menu</span>}

        {menuItems.map((item) => {
          if (item.type === "dropdown") {
            const isOpen = showText && openDropdown === item.text;
            const isActive = isChildActive(item.children);
            const submenuId = `submenu-${item.text.replace(/\s+/g, "-").toLowerCase()}`;

            return (
              <div
                key={item.text}
                className={`Sidebar-dropdown-wrapper ${isOpen ? "is-open" : ""}`}
              >
                <button
                  type="button"
                  className={`Sidebar-link Sidebar-dropdown-toggle ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => handleDropdownToggle(item.text)}
                  title={!showText ? item.text : undefined}
                  aria-expanded={isOpen}
                  aria-controls={submenuId}
                >
                  <span className="Sidebar-icon">{item.icon}</span>

                  {showText && (
                    <>
                      <span className="Sidebar-text">{item.text}</span>
                      <FiChevronDown
                        size={16}
                        className={`Sidebar-chevron ${isOpen ? "rotated" : ""}`}
                      />
                    </>
                  )}
                </button>

                {/* Always rendered so the open/close can be animated with CSS */}
                {showText && (
                  <div
                    id={submenuId}
                    className={`Sidebar-submenu-wrap ${isOpen ? "open" : ""}`}
                    aria-hidden={!isOpen}
                  >
                    <div className="Sidebar-submenu-clip">
                      <div className="Sidebar-submenu">
                        {item.children.map((child) => (
                          <NavLink
                            key={child.path}
                            to={child.path}
                            end
                            tabIndex={isOpen ? 0 : -1}
                            onClick={handleNavClick}
                            className={({ isActive: childIsActive }) =>
                              `Sidebar-submenu-link ${childIsActive ? "active" : ""}`
                            }
                          >
                            {child.icon}
                            <span>{child.text}</span>
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.text}
              to={item.path}
              end={item.path === "/"}
              title={!showText ? item.text : undefined}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `Sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="Sidebar-icon">{item.icon}</span>
              {showText && <span className="Sidebar-text">{item.text}</span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;