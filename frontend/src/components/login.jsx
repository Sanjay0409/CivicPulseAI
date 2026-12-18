
import { useState } from 'react'
import { loginUser, registerUser } from '../services/api'

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function switchMode(registering) {
    setIsRegistering(registering)
    setName('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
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
      <form className="login-card" onSubmit={handleSubmit}>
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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          autoComplete={isRegistering ? 'new-password' : 'current-password'}
          minLength={isRegistering ? 8 : undefined}
          required
        />

        {isRegistering && (
          <>
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              minLength={8}
              required
            />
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
