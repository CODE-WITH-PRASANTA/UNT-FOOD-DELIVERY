import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiArrowRight,
  FiShield,
} from "react-icons/fi";
import { MdDeliveryDining } from "react-icons/md";

import "./Login.css";
import brandLogo from "../../assets/footer.png";

const AUTH_KEY = "isAdminAuthenticated";
const ADMIN_TOKEN_KEY = "unt_admin_token";
const BRAND_NAME = "UNT";
const BRAND_TAGLINE = "Delivering Deliciousness";

const authenticate = async (identifier, password) => {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: identifier.trim(), password }),
  });
  const res = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(res.message || "Incorrect username or password.");
  }
  if (!res.user || res.user.role !== "admin") {
    throw new Error("Admin access required.");
  }
  return res;
};

const Login = () => {
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    rememberMe: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTimer = useRef(null);

  const destination =
    location.state?.from?.pathname && location.state.from.pathname !== "/login"
      ? location.state.from.pathname
      : "/";

  // Skip login if already authenticated
  useEffect(() => {
    const remembered = localStorage.getItem(AUTH_KEY) === "true";
    if (remembered) sessionStorage.setItem(AUTH_KEY, "true");

    if (sessionStorage.getItem(AUTH_KEY) === "true") {
      navigate(destination, { replace: true });
    }
  }, [navigate, destination]);

  useEffect(() => {
    return () => clearTimeout(redirectTimer.current);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errorMessage) setErrorMessage("");
    if (infoMessage) setInfoMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || isSuccess) return;

    setIsLoading(true);
    setErrorMessage("");
    setInfoMessage("");

    try {
      const res = await authenticate(formData.identifier, formData.password);

      sessionStorage.setItem(AUTH_KEY, "true");
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      if (formData.rememberMe) {
        localStorage.setItem(AUTH_KEY, "true");
        localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      } else {
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(ADMIN_TOKEN_KEY);
      }

      setIsSuccess(true);
      redirectTimer.current = setTimeout(() => {
        navigate(destination, { replace: true });
      }, 1200);
    } catch (err) {
      setErrorMessage(err.message || "Incorrect username or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage(
      "Please contact the kitchen & dispatch administrator to reset your password."
    );
  };

  return (
    <div className="Login-container">
      {isSuccess && (
        <div className="Login-success-overlay" role="status" aria-live="polite">
          <div className="Login-success-card">
            <div className="Login-success-icon-wrapper">
              <FiCheckCircle size={74} className="Login-success-icon" />
            </div>
            <h2 className="Login-success-title">Welcome back, {formData.identifier || "Admin"}</h2>
            <p className="Login-success-subtitle">
              Opening {BRAND_NAME} Kitchen &amp; Dispatch Hub
            </p>
            <div className="Login-success-loader" />
          </div>
        </div>
      )}

      <div className={`Login-card-wrapper ${isSuccess ? "Login-blur" : ""}`}>
        {/* LEFT BRANDING SECTION */}
        <div className="Login-brand-section">
          <img src={brandLogo} alt="" aria-hidden="true" className="Login-brand-watermark" />

          <div className="Login-brand-header">
            <div className="Login-logo-container">
              <div className="Login-logo-badge">
                <img
                  src={brandLogo}
                  alt={`${BRAND_NAME} logo`}
                  className="Login-logo-img"
                />
              </div>
              <div className="Login-logo-text-group">
                <h2 className="Login-brand-title">{BRAND_NAME}</h2>
                <span className="Login-brand-subtitle">{BRAND_TAGLINE}</span>
              </div>
            </div>
          </div>

          <div className="Login-hero-content">
            <span className="Login-hero-tagline">
              <MdDeliveryDining className="Login-tagline-icon" />
              Hot, fresh &amp; fast to every door
            </span>
            <h1 className="Login-hero-heading">
              Craving-worthy meals, <br />
              <span className="Login-hero-highlight">effortlessly delivered.</span>
            </h1>
            <p className="Login-hero-description">
              Track live food orders, manage restaurant menus, coordinate delivery
              riders, and monitor customer reviews from one real-time dashboard.
            </p>
          </div>

          <div className="Login-hero-footer">
            <p className="Login-secure-note">
              <FiShield className="Login-secure-icon" />
              Authorized dispatch &amp; kitchen staff only
            </p>
          </div>
        </div>

        {/* RIGHT LOGIN FORM SECTION */}
        <div className="Login-form-section">
          <div className="Login-avatar-container">
            <div className="Login-avatar">
              <MdDeliveryDining size={28} />
            </div>
          </div>

          <div className="Login-form-header">
            <h2>Kitchen &amp; Dispatch Login</h2>
            <p>Sign in to manage live orders, menus, and delivery riders</p>
          </div>

          {errorMessage && (
            <div className="Login-error-badge" role="alert">
              {errorMessage}
            </div>
          )}

          {infoMessage && (
            <div className="Login-info-badge" role="status">
              {infoMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="Login-form">
            <div className="Login-input-group">
              <FiUser className="Login-input-icon" size={18} />
              <input
                type="text"
                name="identifier"
                placeholder="Username (Admin)"
                aria-label="Username"
                value={formData.identifier}
                onChange={handleChange}
                autoComplete="username"
                autoFocus
                disabled={isLoading}
                required
              />
            </div>

            <div className="Login-input-group">
              <FiLock className="Login-input-icon" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                aria-label="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                disabled={isLoading}
                required
              />
              <button
                type="button"
                className="Login-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            <div className="Login-form-options">
              <label className="Login-checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="Login-forgot-link" onClick={handleForgot}>
                Forgot password?
              </a>
            </div>

            <button type="submit" className="Login-submit-btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="Login-spinner" aria-hidden="true" />
                  <span>Opening kitchen…</span>
                </>
              ) : (
                <>
                  <span>Enter Delivery Dashboard</span>
                  <FiArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;