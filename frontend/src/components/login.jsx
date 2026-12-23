
import { useState } from 'react'
import { loginUser, registerUser } from '../services/api'

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function switchMode(registering) {
    setIsRegistering(registering)
    setName('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (isRegistering && password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      if (isRegistering) {
        await registerUser(name.trim(), email.trim(), password)

        setSuccess('Account created successfully! You can now sign in.')
        setIsRegistering(false)
        setName('')
        setPassword('')
        setConfirmPassword('')
      } else {
        const data = await loginUser(email.trim(), password)
        onLogin(data)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <form
        className="login-card"
        onSubmit={handleSubmit}
        autoComplete="on"
      >
        <div className="login-brand">
          🏙️ CivicPulse <span>AI</span>
        </div>

        <h1>{isRegistering ? 'Create Account' : 'Welcome Back'}</h1>

        <p className="login-subtitle">
          {isRegistering
            ? 'Join CivicPulse AI and help improve your city'
            : 'Sign in to your CivicPulse AI account'}
        </p>

        {isRegistering && (
          <>
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </>
        )}

        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          type="email"
          name="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          autoComplete="username"
          required
        />

        <label htmlFor="password">Password</label>

        <div className="login-password-wrapper">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            minLength={isRegistering ? 8 : undefined}
            required
          />

          <button
            type="button"
            className="login-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.3 2.4-2.4 3.4" />
                <path d="M6.2 6.2C3.9 7.5 2.5 9.5 2 12c1 3 5 7 10 7 1 0 2-.2 2.9-.5" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {isRegistering && (
          <>
            <label htmlFor="confirm-password">Confirm Password</label>

            <div className="login-password-wrapper">
              <input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirm-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </>
        )}

        {error && <div className="login-error">{error}</div>}

        {success && (
          <div className="login-success">{success}</div>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? isRegistering
              ? 'Creating Account...'
              : 'Signing in...'
            : isRegistering
              ? 'Create Account'
              : 'Sign In'}
        </button>

        <p className="login-switch">
          {isRegistering
            ? 'Already have an account? '
            : "Don't have an account? "}

          <button
            type="button"
            className="login-switch-button"
            onClick={() => switchMode(!isRegistering)}
          >
            {isRegistering ? 'Sign In' : 'Register'}
          </button>
        </p>

        <p className="login-footer">
          AI-powered civic infrastructure management
        </p>
      </form>
    </div>
  )
}

export default Login
