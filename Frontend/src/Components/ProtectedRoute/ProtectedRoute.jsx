import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = () => {
  const location = useLocation();
  const [status, setStatus] = useState("checking"); // 'checking' | 'authenticated' | 'unauthenticated'

  useEffect(() => {
    let cancelled = false;
    const verifySession = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.success && data.user) {
          const storage = localStorage.getItem("account_session") ? localStorage : sessionStorage;
          storage.setItem("account_session", JSON.stringify(data.user));
          setStatus("authenticated");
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
  }, [location.pathname]);

  if (status === "checking") {
    return null;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/account" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
