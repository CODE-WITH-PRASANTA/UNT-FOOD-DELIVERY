import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiKey, FiMail, FiLock, FiCheck, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import "./ForgotPassword.css";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("send"); // 'send' | 'verify' | 'reset'
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("account_session") || sessionStorage.getItem("account_session");
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed?.email) setEmail(parsed.email);
    } catch {
      /* ignore */
    }
  }, []);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setAlert(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setAlert({ type: "error", text: "Please enter your registered email address." });
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not send OTP");
      setStep("verify");
      setAlert({ type: "success", text: json.message || `6-digit OTP sent to ${cleanEmail}` });
    } catch (err) {
      setAlert({ type: "error", text: err.message || "Could not send OTP" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAlert(null);
    if (!otp.trim() || otp.trim().length !== 6) {
      setAlert({ type: "error", text: "Please enter the 6-digit OTP." });
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Invalid OTP");
      setStep("reset");
      setAlert({ type: "success", text: "OTP verified! Now set your new password." });
    } catch (err) {
      setAlert({ type: "error", text: err.message || "OTP verification failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setAlert(null);
    if (!newPassword || newPassword.length < 6) {
      setAlert({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setAlert({ type: "error", text: "Passwords do not match." });
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/verify-otp-reset`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update password");
      setAlert({ type: "success", text: "Password updated successfully!" });
      setTimeout(() => navigate("/my-profile"), 1000);
    } catch (err) {
      setAlert({ type: "error", text: err.message || "Could not update password" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ForgotPw">
      <header className="ForgotPw__header">
        <div className="ForgotPw__icon">
          <FiKey />
        </div>
        <div>
          <h1 className="ForgotPw__title">Forgot / Reset Password</h1>
          <p className="ForgotPw__subtitle">Verify your email with a 6-digit OTP to set a new password</p>
        </div>
      </header>

      <div className="ForgotPw__card">
        <div className="ForgotPw__steps">
          <span className={`ForgotPw__step ${step === "send" ? "is-active" : "is-done"}`}>
            1. Send OTP
          </span>
          <span className={`ForgotPw__step ${step === "verify" ? "is-active" : step === "reset" ? "is-done" : ""}`}>
            2. Verify OTP
          </span>
          <span className={`ForgotPw__step ${step === "reset" ? "is-active" : ""}`}>
            3. New Password
          </span>
        </div>

        {alert && <div className={`ForgotPw__alert is-${alert.type}`}>{alert.text}</div>}

        {step === "send" && (
          <form className="ForgotPw__form" onSubmit={handleSendOtp}>
            <div className="ForgotPw__field">
              <label className="ForgotPw__label" htmlFor="fp-email">
                Registered Email Address
              </label>
              <div className="ForgotPw__inputWrap">
                <FiMail className="ForgotPw__fieldIcon" />
                <input
                  id="fp-email"
                  type="email"
                  className="ForgotPw__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                />
              </div>
            </div>
            <button type="submit" className="ForgotPw__btn" disabled={loading}>
              <span>{loading ? "Sending OTP..." : "Send OTP"}</span>
              <FiArrowRight />
            </button>
          </form>
        )}

        {step === "verify" && (
          <form className="ForgotPw__form" onSubmit={handleVerifyOtp}>
            <div className="ForgotPw__field">
              <label className="ForgotPw__label" htmlFor="fp-otp">
                6-Digit OTP sent to {email}
              </label>
              <div className="ForgotPw__inputWrap">
                <FiKey className="ForgotPw__fieldIcon" />
                <input
                  id="fp-otp"
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  className="ForgotPw__input ForgotPw__otpInput"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                />
              </div>
            </div>
            <div className="ForgotPw__actions">
              <button
                type="button"
                className="ForgotPw__btnGhost"
                onClick={handleSendOtp}
                disabled={loading}
              >
                Resend OTP
              </button>
              <button type="submit" className="ForgotPw__btn" disabled={loading}>
                <span>{loading ? "Verifying..." : "Verify OTP"}</span>
                <FiCheck />
              </button>
            </div>
          </form>
        )}

        {step === "reset" && (
          <form className="ForgotPw__form" onSubmit={handleResetPassword}>
            <div className="ForgotPw__field">
              <label className="ForgotPw__label" htmlFor="fp-new-pw">
                New Password
              </label>
              <div className="ForgotPw__inputWrap">
                <FiLock className="ForgotPw__fieldIcon" />
                <input
                  id="fp-new-pw"
                  type={showPw ? "text" : "password"}
                  className="ForgotPw__input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  className="ForgotPw__eye"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label="Toggle password"
                >
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            <div className="ForgotPw__field">
              <label className="ForgotPw__label" htmlFor="fp-confirm-pw">
                Confirm New Password
              </label>
              <div className="ForgotPw__inputWrap">
                <FiLock className="ForgotPw__fieldIcon" />
                <input
                  id="fp-confirm-pw"
                  type={showPw ? "text" : "password"}
                  className="ForgotPw__input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </div>
            </div>
            <button type="submit" className="ForgotPw__btn" disabled={loading}>
              <span>{loading ? "Updating..." : "Update Password"}</span>
              <FiCheck />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
