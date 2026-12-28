import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { DEMO_CREDENTIALS } from '../context/AuthContext.js'
import useAuth from '../hooks/useAuth.js'
import { getSafeRedirectPath } from '../utils/safeRedirect.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = getSafeRedirectPath(location.state, '/students')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')

  // Redirect authenticated users away from /login
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleUseDemo = () => {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
    setFieldErrors({})
    setAuthError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const errors = {}
    const trimmedEmail = email.trim()

    if (trimmedEmail === '') {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    if (password === '') {
      errors.password = 'Password is required.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setAuthError('')
      return
    }

    setFieldErrors({})
    const result = login(trimmedEmail, password)

    if (!result.success) {
      setAuthError(result.error)
      return
    }

    setAuthError('')
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="login-page" data-testid="login-page">
      <article className="panel-card login-card">
        <div className="login-header">
          <p className="section-eyebrow">EduManage · Simulated Demo Authentication</p>
          <h1 className="login-title">Sign in to EduManage</h1>
          <p className="login-subtitle">
            {location.state?.from?.pathname
              ? `Please sign in to access ${location.state.from.pathname}.`
              : 'Enter the fictional demo credentials below to unlock the Student Dashboard.'}
          </p>
        </div>

        {authError && (
          <div className="validation-banner" role="alert" data-testid="login-auth-error">
            <p className="validation-title">{authError}</p>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className={`field-group ${fieldErrors.email ? 'field-group--invalid' : ''}`}>
            <label htmlFor="login-email">
              Email Address <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="student@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
                setAuthError('')
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            />
            {fieldErrors.email && (
              <p id="login-email-error" className="field-error" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className={`field-group ${fieldErrors.password ? 'field-group--invalid' : ''}`}>
            <label htmlFor="login-password">
              Password <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <div className="password-input-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter demo password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }))
                  }
                  setAuthError('')
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="btn btn-outline btn--sm password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="login-password-error" className="field-error" role="alert">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="login-actions">
            <button type="submit" className="btn btn-primary">
              Login
            </button>
            <button type="button" className="btn btn-outline" onClick={handleUseDemo}>
              Use Demo Credentials
            </button>
          </div>
        </form>

        <div className="demo-creds-box">
          <p className="demo-creds-title">Fictional Demo Credentials (Learning Use Only)</p>
          <p className="demo-creds-line">
            Email: <code>{DEMO_CREDENTIALS.email}</code>
          </p>
          <p className="demo-creds-line">
            Password: <code>{DEMO_CREDENTIALS.password}</code>
          </p>
          <p className="demo-creds-note">
            No passwords or fake tokens are saved to <code>sessionStorage</code>. This demo does
            not provide real production security.
          </p>
        </div>
      </article>
    </div>
  )
}

export default LoginPage
