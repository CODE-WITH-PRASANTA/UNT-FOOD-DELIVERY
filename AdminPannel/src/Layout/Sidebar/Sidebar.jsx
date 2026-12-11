import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FiGrid,
  FiMapPin,
  FiPlusCircle,
  FiList,
  FiTag,
  FiTruck,
  FiUserPlus,
  FiUsers,
  FiCoffee,
  FiCreditCard,
  FiBookOpen,
  FiEdit3,
  FiFileText,
  FiHeadphones,
  FiBriefcase,
  FiSettings,
  FiUser,
  FiChevronDown,
  FiX,
  FiShoppingBag,
} from "react-icons/fi";

import logo from "../../assets/footer.png";
import "./Sidebar.css";

const menuItems = [
  {
    text: "Dashboard",
    path: "/",
    icon: <FiGrid size={19} />,
  },
  {
    type: "dropdown",
    text: "Location Management",
    icon: <FiMapPin size={19} />,
    children: [
      { text: "Add Location", path: "/locations/add", icon: <FiPlusCircle size={15} /> },
      { text: "Manage Location", path: "/locations", icon: <FiList size={15} /> },
    ],
  },
  {
    type: "dropdown",
    text: "Hotel Type Management",
    icon: <FiTag size={19} />,
    children: [
      { text: "Hotel Type", path: "/categories", icon: <FiTag size={15} /> },
      { text: "Add Category", path: "/category-add", icon: <FiPlusCircle size={15} /> },
      { text: "Category Manage", path: "/category-manage", icon: <FiList size={15} /> },
    ],
  },

  {
    text: "Delivery Boy Management",
    path: "/delivery-boys",
    icon: <FiTruck size={19} />,
  },
 
  {
    type: "dropdown",
    text: "Restaurant Management",
    icon: <FiCoffee size={19} />,
    children: [
      { text: "Hire Restaurant", path: "/restaurants/hire", icon: <FiPlusCircle size={15} /> },
      { text: "Manage Restaurant", path: "/restaurants", icon: <FiList size={15} /> },
      { text: "Payment Request", path: "/restaurants/payment-requests", icon: <FiCreditCard size={15} /> },
      { text: "Food Request Support", path: "/restaurants/food-request-support", icon: <FiHeadphones size={15} /> },
    ],
  },
  {
    text: "Wallet Management",
    path: "/wallets",
    icon: <FiCreditCard size={19} />,
  },
  {
    text: "Orders",
    path: "/orders",
    icon: <FiShoppingBag size={19} />,
  },
  {
    type: "dropdown",
    text: "Blog Management",
    icon: <FiBookOpen size={19} />,
    children: [
      { text: "Blog Category", path: "/blogs/categories", icon: <FiTag size={15} /> },
      { text: "Add Blog", path: "/blogs/add", icon: <FiEdit3 size={15} /> },
      { text: "Manage Blog", path: "/blogs", icon: <FiFileText size={15} /> },
    ],
  },
  {
    text: "Testimonial",
    path: "/testimonials",
    icon: <FiBookOpen size={19} />,
  },
  {
    text: "Support System Management",
    path: "/support",
    icon: <FiHeadphones size={19} />,
  },
  {
    text: "Partner Management",
    path: "/partners",
    icon: <FiBriefcase size={19} />,
  },
  {
    text: "Settings",
    path: "/settings",
    icon: <FiSettings size={19} />,
  },
  {
    text: "Profile",
    path: "/profile",
    icon: <FiUser size={19} />,
  },
];

const isPathActive = (pathname, path) =>
  pathname === path || pathname.startsWith(path + "/");

const Sidebar = ({ isCollapsed, isMobileOpen, onClose }) => {
  const location = useLocation();

  // Dropdown that contains the current page (auto-opened on navigation)
  const matchedDropdown = useMemo(() => {
    const active = menuItems.find(
      (item) =>
        item.type === "dropdown" &&
        item.children?.some((child) => isPathActive(location.pathname, child.path))
    );
    return active?.text || "";
  }, [location.pathname]);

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