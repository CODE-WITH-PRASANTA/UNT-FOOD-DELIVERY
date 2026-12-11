import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const getHomeForRole = (role) =>
  role === "restaurant" || role === "partner" || role === "admin"
    ? "/dashboard"
    : "/my-profile";

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();
  const [status, setStatus] = useState("checking"); // 'checking' | 'authenticated' | 'unauthenticated' | 'forbidden'
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    let cancelled = false;
    const verifySession = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/session`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.success && data.user) {
          const storage = localStorage.getItem("account_session") ? localStorage : sessionStorage;
          storage.setItem("account_session", JSON.stringify(data.user));
          setUserRole(data.user.role || "user");
          if (data.user.mustResetPassword) {
            setStatus("unauthenticated");
          } else if (
            Array.isArray(allowedRoles) &&
            allowedRoles.length > 0 &&
            !allowedRoles.includes(data.user.role)
          ) {
            setStatus("forbidden");
          } else {
            setStatus("authenticated");
          }
        } else {
          localStorage.removeItem("account_session");
          sessionStorage.removeItem("account_session");
          setStatus("unauthenticated");
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem("account_session");
          sessionStorage.removeItem("account_session");
          setStatus("unauthenticated");
        }
      }
    };
    verifySession();
    return () => {
      cancelled = true;
    };
  }, [location.pathname, allowedRoles]);

  if (status === "checking") {
    return null;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (status === "forbidden") {
    return <Navigate to={getHomeForRole(userRole)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
