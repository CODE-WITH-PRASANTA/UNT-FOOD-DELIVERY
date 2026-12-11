import React, { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './Account.css'
import leftImage from '../../assets/delicious-4.png'
import logo from '../../assets/footer.png'

/* ---------------------------------------------------------------
   CONFIG
   - Put your Google OAuth Web Client ID here (or in your .env file)
     Vite : VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
     CRA  : REACT_APP_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
---------------------------------------------------------------- */
const GOOGLE_CLIENT_ID =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GOOGLE_CLIENT_ID) ||
  (typeof process !== 'undefined' && process.env && process.env.REACT_APP_GOOGLE_CLIENT_ID) ||
  ''

// Set to false if your leftimage.jpg already contains the "Welcome Back" text
const SHOW_WELCOME_TEXT = true

const SESSION_KEY = 'account_session'
const REMEMBER_KEY = 'account_remember_email'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/* ---------------------------- helpers ---------------------------- */
const saveSession = (user, remember) => {
  const data = JSON.stringify(user)
  if (remember) {
    localStorage.setItem(SESSION_KEY, data)
    sessionStorage.removeItem(SESSION_KEY)
  } else {
    sessionStorage.setItem(SESSION_KEY, data)
    localStorage.removeItem(SESSION_KEY)
  }
}

const loadGoogleScript = () =>
  new Promise((resolve, reject) => {
    if (window.google && window.google.accounts) return resolve()
    const existing = document.getElementById('account-google-script')
    if (existing) {
      existing.addEventListener('load', resolve)
      existing.addEventListener('error', reject)
      return
    }
    const script = document.createElement('script')
    script.id = 'account-google-script'
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = resolve
    script.onerror = reject
    document.body.appendChild(script)
  })

/* ----------------------------- icons ----------------------------- */
const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
)

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
)

const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <circle cx="12" cy="15.5" r="1" fill="currentColor" />
  </svg>
)

const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
)

const LoginIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    <path d="M10 8l-4 4 4 4" transform="rotate(180 12 12)" />
    <path d="M4 12h11" />
  </svg>
)

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
    <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
)

const Spinner = () => <span className="account-spinner" aria-hidden="true" />

/* --------------------------- component --------------------------- */
const getDefaultRouteForUser = (userObj) => {
  const role = userObj?.role
  if (role === 'restaurant' || role === 'partner' || role === 'admin') {
    return '/dashboard'
  }
  return '/my-profile'
}

const Account = ({ onAuthSuccess }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const requestedRedirect = location.state?.from?.pathname || ''
  // mode: 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [alert, setAlert] = useState(null) // { type: 'error' | 'success', text }
  const [user, setUser] = useState(null)
  const [resetModal, setResetModal] = useState(false)
  const [resetForm, setResetForm] = useState({ newPassword: '', confirmPassword: '' })
  const [resetError, setResetError] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [showResetPw, setShowResetPw] = useState(false)
  const [forgotOtpSent, setForgotOtpSent] = useState(false)
  const [forgotOtp, setForgotOtp] = useState('')
  const tokenClientRef = useRef(null)

  /* restore session + remembered email; redirect to dashboard if already authenticated */
  useEffect(() => {
    let cancelled = false
    try {
      const rememberedEmail = localStorage.getItem(REMEMBER_KEY)
      if (rememberedEmail) setForm((f) => ({ ...f, email: rememberedEmail }))
    } catch {
      /* ignore */
    }

    fetch(`${import.meta.env.VITE_API_URL}/auth/session`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return
        if (data?.success && data?.user) {
          saveSession(data.user, true)
          if (data.user.mustResetPassword) {
            setUser(data.user)
            setResetModal(true)
          } else {
            navigate(getDefaultRouteForUser(data.user), { replace: true })
          }
        } else {
          localStorage.removeItem(SESSION_KEY)
          sessionStorage.removeItem(SESSION_KEY)
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [navigate])

  /* prepare Google token client */
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    let cancelled = false
    loadGoogleScript()
      .then(() => {
        if (cancelled || !window.google) return
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: async (response) => {
            if (response.error || !response.access_token) {
              setGoogleLoading(false)
              setAlert({ type: 'error', text: 'Google sign in was cancelled or failed.' })
              return
            }
            try {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${response.access_token}` },
              })
              const profile = await res.json()
              const authRes = await fetch(`${import.meta.env.VITE_API_URL}/auth/google`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: profile.name,
                  email: profile.email,
                  picture: profile.picture,
                }),
              })
              const authJson = await authRes.json().catch(() => ({}))
              if (!authRes.ok) throw new Error(authJson.message || 'Google sign in failed.')
              if (authJson.token) localStorage.setItem('unt_user_token', authJson.token)
              finishAuth(
                {
                  ...(authJson.user || {}),
                  picture: profile.picture,
                  provider: 'google',
                },
                true,
                `Welcome, ${profile.given_name || profile.name}!`
              )
            } catch (err) {
              setAlert({ type: 'error', text: err.message || 'Could not read your Google profile. Try again.' })
            } finally {
              setGoogleLoading(false)
            }
          },
          error_callback: () => {
            setGoogleLoading(false)
          },
        })
      })
      .catch(() => {
        /* script blocked/offline - handled on click */
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ------------------------- handlers ------------------------- */
  const finishAuth = (userData, rememberMe, message) => {
    saveSession(userData, rememberMe)
    setUser(userData)
    setAlert({ type: 'success', text: message })
    if (typeof onAuthSuccess === 'function') onAuthSuccess(userData)
    const target = requestedRedirect || getDefaultRouteForUser(userData)
    navigate(target, { replace: true })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
    if (alert) setAlert(null)
  }

  const switchMode = (next) => {
    setMode(next)
    setErrors({})
    setAlert(null)
    setShowPassword(false)
    setShowConfirm(false)
    setForgotOtpSent(false)
    setForgotOtp('')
    setForm((f) => ({ ...f, password: '', confirm: '' }))
  }

  const validate = () => {
    const e = {}
    if (mode === 'register' && form.name.trim().length < 2) {
      e.name = 'Please enter your full name.'
    }
    if (!form.email.trim()) {
      e.email = mode === 'login' ? 'Email or Login ID is required.' : 'Email address is required.'
    } else if (mode !== 'login' && !EMAIL_REGEX.test(form.email.trim())) {
      e.email = 'Enter a valid email address.'
    }

    if (mode !== 'forgot') {
      if (!form.password) e.password = 'Password is required.'
      else if (mode === 'register' && form.password.length < 6)
        e.password = 'Use at least 6 characters.'
    }
    if (mode === 'register') {
      if (!form.confirm) e.confirm = 'Please confirm your password.'
      else if (form.confirm !== form.password) e.confirm = 'Passwords do not match.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAlert(null)
    if (!validate()) return

    setLoading(true)
    const email = form.email.trim().toLowerCase()

    try {
      if (mode === 'register') {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name.trim(),
            email,
            password: form.password,
          }),
        })
        const res = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(res.message || 'Registration failed.')
        finishAuth(
          { ...res.user, provider: 'email' },
          true,
          'Account created successfully!'
        )
      } else if (mode === 'login') {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: form.email.trim(), email, password: form.password, remember }),
        })
        const res = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(res.message || 'Login failed.')
        if (remember) localStorage.setItem(REMEMBER_KEY, form.email.trim())
        else localStorage.removeItem(REMEMBER_KEY)
        if (res.user?.mustResetPassword) {
          saveSession({ ...res.user, provider: 'email' }, remember)
          setUser({ ...res.user, provider: 'email' })
          setResetModal(true)
        } else {
          finishAuth(
            { ...res.user, provider: 'email' },
            remember,
            `Welcome back, ${res.user.name}!`
          )
        }
      } else {
        if (!forgotOtpSent) {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          })
          const res = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(res.message || 'No account found with this email.')
          setForgotOtpSent(true)
          setAlert({
            type: 'success',
            text: res.message || `A 6-digit OTP has been sent to ${email}.`,
          })
        } else {
          if (!forgotOtp.trim() || forgotOtp.trim().length !== 6) {
            throw new Error('Please enter the 6-digit OTP.')
          }
          if (!form.password || form.password.length < 6) {
            throw new Error('New password must be at least 6 characters.')
          }
          if (form.password !== form.confirm) {
            throw new Error('Passwords do not match.')
          }
          const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/verify-otp-reset`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              otp: forgotOtp.trim(),
              newPassword: form.password,
              confirmPassword: form.confirm,
            }),
          })
          const res = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(res.message || 'Could not reset password.')
          switchMode('login')
          setAlert({ type: 'success', text: 'Password reset successfully! Please log in.' })
        }
      }
    } catch (err) {
      setAlert({ type: 'error', text: err.message || 'Authentication failed. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setAlert(null)
    if (!GOOGLE_CLIENT_ID) {
      setAlert({
        type: 'error',
        text: 'Google login is not configured. Add your Google Client ID in Account.jsx.',
      })
      return
    }
    try {
      await loadGoogleScript()
    } catch {
      setAlert({ type: 'error', text: 'Could not load Google. Check your connection.' })
      return
    }
    if (!tokenClientRef.current) {
      setAlert({ type: 'error', text: 'Google is still loading. Try again in a moment.' })
      return
    }
    setGoogleLoading(true)
    tokenClientRef.current.requestAccessToken({ prompt: 'select_account' })
  }

  const handleLogout = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      /* ignore */
    }
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem('unt_user_token')
    sessionStorage.removeItem('unt_user_token')
    setUser(null)
    setAlert(null)
    setForm((f) => ({ ...f, password: '', confirm: '' }))
    setMode('login')
  }

  /* --------------------------- copy --------------------------- */
  const copy = {
    login: { title: 'Login', sub: 'Sign in to your account', button: 'Login' },
    register: { title: 'Register', sub: 'Create your account to get started', button: 'Create Account' },
    forgot: { title: 'Forgot Password', sub: 'Enter your email to receive a reset link', button: 'Send Reset Link' },
  }[mode]

  const welcome =
    mode === 'register'
      ? { a: 'Join', b: 'Us!', text: 'Create your account and start\nyour delicious journey!' }
      : { a: 'Welcome', b: 'Back!', text: 'Sign in to your account and\ncontinue your delicious journey!' }

  /* --------------------------- render --------------------------- */
  return (
    <div className="account">
      <div className="account-doodles" aria-hidden="true" />
      <span className="account-leaf account-leaf-1" aria-hidden="true" />
      <span className="account-leaf account-leaf-2" aria-hidden="true" />
      <span className="account-leaf account-leaf-3" aria-hidden="true" />

      <div className="account-card">
        {/* ---------------- left side ---------------- */}
        <div className="account-left">
          <img className="account-left-image" src={leftImage} alt="Delicious pizza" />
          {SHOW_WELCOME_TEXT && (
            <div className="account-welcome">
              <h2 className="account-welcome-title">
                <span className="account-welcome-a">{welcome.a}</span>{' '}
                <span className="account-welcome-b">{welcome.b}</span>
              </h2>
              <p className="account-welcome-text">{welcome.text}</p>
            </div>
          )}
        </div>

        {/* ---------------- right side ---------------- */}
        <div className="account-right">
          <div className="account-logo-row">
            <span className="account-logo-line" />
            <img className="account-logo" src={logo} alt="Logo" />
            <span className="account-logo-line" />
          </div>

          <>
              <h1 className="account-title">{copy.title}</h1>
              <p className="account-subtitle">{copy.sub}</p>

              {alert && (
                <div
                  className={`account-alert account-alert-${alert.type}`}
                  role={alert.type === 'error' ? 'alert' : 'status'}
                >
                  {alert.text}
                </div>
              )}

              <form className="account-form" onSubmit={handleSubmit} noValidate>
                {mode === 'register' && (
                  <div className="account-field">
                    <div className={`account-input-wrap ${errors.name ? 'account-input-error' : ''}`}>
                      <span className="account-input-icon"><UserIcon /></span>
                      <input
                        className="account-input"
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        aria-invalid={!!errors.name}
                      />
                    </div>
                    {errors.name && <p className="account-error">{errors.name}</p>}
                  </div>
                )}

                <div className="account-field">
                  <div className={`account-input-wrap ${errors.email ? 'account-input-error' : ''}`}>
                    <span className="account-input-icon">
                      {mode === 'login' ? <UserIcon /> : <MailIcon />}
                    </span>
                    <input
                      className="account-input"
                      type={mode === 'login' ? 'text' : 'email'}
                      name="email"
                      placeholder={mode === 'login' ? 'Email Address or Login ID' : 'Email Address'}
                      autoComplete={mode === 'login' ? 'username' : 'email'}
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={!!errors.email}
                    />
                  </div>
                  {errors.email && <p className="account-error">{errors.email}</p>}
                </div>

                {(mode !== 'forgot' || forgotOtpSent) && (
                  <div className="account-field">
                    <div className={`account-input-wrap ${errors.password ? 'account-input-error' : ''}`}>
                      <span className="account-input-icon"><LockIcon /></span>
                      <input
                        className="account-input"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder={mode === 'forgot' ? 'New Password (min 6 chars)' : 'Password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={form.password}
                        onChange={handleChange}
                        aria-invalid={!!errors.password}
                      />
                      <button
                        type="button"
                        className="account-eye"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <EyeIcon off={!showPassword} />
                      </button>
                    </div>
                    {errors.password && <p className="account-error">{errors.password}</p>}
                  </div>
                )}

                {mode === 'forgot' && forgotOtpSent && (
                  <div className="account-field">
                    <div className="account-input-wrap">
                      <span className="account-input-icon"><LockIcon /></span>
                      <input
                        className="account-input"
                        type="text"
                        maxLength={6}
                        inputMode="numeric"
                        placeholder="Enter 6-digit OTP"
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      />
                    </div>
                  </div>
                )}

                {(mode === 'register' || (mode === 'forgot' && forgotOtpSent)) && (
                  <div className="account-field">
                    <div className={`account-input-wrap ${errors.confirm ? 'account-input-error' : ''}`}>
                      <span className="account-input-icon"><LockIcon /></span>
                      <input
                        className="account-input"
                        type={showConfirm ? 'text' : 'password'}
                        name="confirm"
                        placeholder="Confirm Password"
                        autoComplete="new-password"
                        value={form.confirm}
                        onChange={handleChange}
                        aria-invalid={!!errors.confirm}
                      />
                      <button
                        type="button"
                        className="account-eye"
                        onClick={() => setShowConfirm((s) => !s)}
                        aria-label={showConfirm ? 'Hide password' : 'Show password'}
                      >
                        <EyeIcon off={!showConfirm} />
                      </button>
                    </div>
                    {errors.confirm && <p className="account-error">{errors.confirm}</p>}
                  </div>
                )}

                {mode === 'login' && (
                  <div className="account-options">
                    <label className="account-remember">
                      <input
                        className="account-checkbox"
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                      <span className="account-checkmark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                      <span className="account-remember-text">Remember Me</span>
                    </label>
                    <button type="button" className="account-link account-forgot" onClick={() => switchMode('forgot')}>
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button type="submit" className="account-button" disabled={loading}>
                  {loading ? <Spinner /> : mode === 'login' && <LoginIcon />}
                  <span>
                    {loading
                      ? 'Please wait...'
                      : mode === 'forgot'
                        ? forgotOtpSent
                          ? 'Verify OTP & Reset Password'
                          : 'Send OTP'
                        : copy.button}
                  </span>
                </button>
              </form>

              {mode !== 'forgot' && (
                <>
                  <div className="account-divider">
                    <span className="account-divider-line" />
                    <span className="account-divider-text">or</span>
                    <span className="account-divider-line" />
                  </div>

                  <button
                    type="button"
                    className="account-google"
                    onClick={handleGoogle}
                    disabled={googleLoading}
                  >
                    {googleLoading ? <Spinner /> : <GoogleIcon />}
                    <span>Continue with Google</span>
                  </button>
                </>
              )}

              <p className="account-switch">
                {mode === 'login' && (
                  <>
                    Don't have an account?{' '}
                    <button type="button" className="account-link" onClick={() => switchMode('register')}>
                      Sign Up
                    </button>
                  </>
                )}
                {mode === 'register' && (
                  <>
                    Already have an account?{' '}
                    <button type="button" className="account-link" onClick={() => switchMode('login')}>
                      Login
                    </button>
                  </>
                )}
                {mode === 'forgot' && (
                  <>
                    Remembered your password?{' '}
                    <button type="button" className="account-link" onClick={() => switchMode('login')}>
                      Back to Login
                    </button>
                  </>
                )}
              </p>
            </>
        </div>
      </div>

      {resetModal && (
        <div className="account-resetOverlay" role="dialog" aria-modal="true" aria-labelledby="account-reset-title">
          <div className="account-resetModal">
            <div className="account-resetBadge">
              <LockIcon />
            </div>
            <h3 id="account-reset-title" className="account-resetTitle">Reset Temporary Password</h3>
            <p className="account-resetSub">
              This is your first login. Please set a new password to secure your restaurant account.
            </p>
            {resetError && <div className="account-alert account-alert-error">{resetError}</div>}
            <form
              className="account-resetForm"
              onSubmit={async (ev) => {
                ev.preventDefault()
                setResetError('')
                if (!resetForm.newPassword || resetForm.newPassword.length < 6) {
                  setResetError('New password must be at least 6 characters.')
                  return
                }
                if (resetForm.newPassword !== resetForm.confirmPassword) {
                  setResetError('Passwords do not match.')
                  return
                }
                try {
                  setResetLoading(true)
                  const r = await fetch(`${import.meta.env.VITE_API_URL}/auth/reset-first-password`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(resetForm),
                  })
                  const j = await r.json().catch(() => ({}))
                  if (!r.ok) throw new Error(j.message || 'Failed to reset password')
                  setResetModal(false)
                  finishAuth(
                    { ...j.user, provider: 'email' },
                    remember,
                    'Password updated! Welcome to your dashboard.'
                  )
                } catch (err) {
                  setResetError(err.message || 'Could not reset password')
                } finally {
                  setResetLoading(false)
                }
              }}
            >
              <div className="account-field">
                <div className="account-input-wrap">
                  <span className="account-input-icon"><LockIcon /></span>
                  <input
                    className="account-input"
                    type={showResetPw ? 'text' : 'password'}
                    placeholder="New Password (min 6 chars)"
                    value={resetForm.newPassword}
                    onChange={(ev) => setResetForm((p) => ({ ...p, newPassword: ev.target.value }))}
                  />
                  <button
                    type="button"
                    className="account-eye"
                    onClick={() => setShowResetPw((s) => !s)}
                    aria-label={showResetPw ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon off={!showResetPw} />
                  </button>
                </div>
              </div>
              <div className="account-field">
                <div className="account-input-wrap">
                  <span className="account-input-icon"><LockIcon /></span>
                  <input
                    className="account-input"
                    type={showResetPw ? 'text' : 'password'}
                    placeholder="Confirm New Password"
                    value={resetForm.confirmPassword}
                    onChange={(ev) => setResetForm((p) => ({ ...p, confirmPassword: ev.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="account-resetBtn" disabled={resetLoading}>
                {resetLoading ? 'Updating...' : 'Update Password & Continue'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Account