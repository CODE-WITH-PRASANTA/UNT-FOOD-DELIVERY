import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { FiGrid, FiUser, FiMapPin, FiShoppingBag, FiLock, FiLogOut } from "react-icons/fi";
import "./UserAccountLayout.css";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const resolveAvatarUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const readSession = () => {
  try {
    const raw =
      localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const UserAccountLayout = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => readSession());

  useEffect(() => {
    const sync = () => setCurrentUser(readSession());
    window.addEventListener("unt-profile-updated", sync);
    window.addEventListener("account-session-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("unt-profile-updated", sync);
      window.removeEventListener("account-session-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const avatarUrl = resolveAvatarUrl(currentUser?.avatar || currentUser?.picture);

  const handleLogout = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    localStorage.removeItem("account_session");
    sessionStorage.removeItem("account_session");
    localStorage.removeItem("unt_user_token");
    sessionStorage.removeItem("unt_user_token");
    window.dispatchEvent(new Event("account-session-changed"));
    navigate("/login", { replace: true });
  };

  const navItems = [
    { to: "/my-dashboard", label: "Dashboard", icon: <FiGrid size={17} /> },
    { to: "/my-profile", label: "My Profile", icon: <FiUser size={17} /> },
    { to: "/saved-address", label: "Saved Address", icon: <FiMapPin size={17} /> },
    { to: "/my-orders", label: "My Orders", icon: <FiShoppingBag size={17} /> },
    { to: "/forgot-password", label: "Reset Password", icon: <FiLock size={17} /> },
  ];

  return (
    <section className="UserAccLayout">
      <div className="UserAccLayout__container">
        <aside className="UserAccLayout__sidebar">
          <div className="UserAccLayout__userCard">
            <div className="UserAccLayout__avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt={currentUser?.name || "User"} />
              ) : (
                (currentUser?.name || "U").charAt(0).toUpperCase()
              )}
            </div>
            <div className="UserAccLayout__userInfo">
              <strong>{currentUser?.name || "Customer"}</strong>
              <span>{currentUser?.email || ""}</span>
            </div>
          </div>

          <nav className="UserAccLayout__nav" aria-label="Account navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `UserAccLayout__link ${isActive ? "is-active" : ""}`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}

            <button
              type="button"
              className="UserAccLayout__logout"
              onClick={handleLogout}
            >
              <FiLogOut size={17} />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <main className="UserAccLayout__content">
          <Outlet />
        </main>
      </div>
    </section>
  );
};

export default UserAccountLayout;
