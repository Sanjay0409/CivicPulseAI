
import { useEffect, useState } from 'react'
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from '../services/api'

const SETTINGS_SECTIONS = [
  { id: 'profile', icon: '👤', title: 'Profile Settings', description: 'Manage your personal information' },
  { id: 'appearance', icon: '🎨', title: 'Appearance', description: 'Customize your display preferences' },
  { id: 'security', icon: '🔒', title: 'Security', description: 'Manage your password and account security' },
  { id: 'notifications', icon: '🔔', title: 'Notifications', description: 'Manage notification preferences' },
  { id: 'region', icon: '🌐', title: 'Language & Region', description: 'Configure regional preferences' },
  { id: 'about', icon: 'ℹ️', title: 'About CivicPulse AI', description: 'Project and application information' },
]

function Settings({ user, token, theme, onThemeChange, onProfileUpdated }) {
  const [activeSection, setActiveSection] = useState('profile')
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('civicpulse_notifications')) || {
        issueUpdates: true,
        resolutionUpdates: true,
        productUpdates: false,
      }
    } catch {
      return {
        issueUpdates: true,
        resolutionUpdates: true,
        productUpdates: false,
      }
    }
  })

  const [dateFormat, setDateFormat] = useState(
    () => localStorage.getItem('civicpulse_date_format') || 'DD/MM/YYYY'
  )

  useEffect(() => {
    async function loadProfile() {
      setLoading(true)
      setError('')

      try {
        const data = await getMyProfile(token)
        setProfile({
          name: data.name,
          email: data.email,
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [token])

  function showMessage(text) {
    setMessage(text)
    setError('')
  }

  function showError(text) {
    setError(text)
    setMessage('')
  }

  async function handleProfileSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const updated = await updateMyProfile(profile, token)

      setProfile({
        name: updated.name,
        email: updated.email,
      })

      if (onProfileUpdated) {
        onProfileUpdated(updated)
      }

      showMessage('Your profile has been updated successfully.')
    } catch (err) {
      showError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    setMessage('')
    setError('')

    if (newPassword.length < 12) {
      showError('Your new password must contain at least 12 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      showError('New password and confirmation do not match.')
      return
    }

    setSaving(true)

    try {
      const result = await changeMyPassword(
        currentPassword,
        newPassword,
        token
      )

      showMessage(result.message || 'Password changed successfully.')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      showError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleNotificationChange(key) {
    const updated = {
      ...notifications,
      [key]: !notifications[key],
    }

    setNotifications(updated)
    localStorage.setItem(
      'civicpulse_notifications',
      JSON.stringify(updated)
    )

    showMessage('Notification preferences saved.')
  }

  function handleDateFormatChange(value) {
    setDateFormat(value)
    localStorage.setItem('civicpulse_date_format', value)
    showMessage('Regional preferences saved.')
  }

  function renderProfile() {
    return (
      <form className="settings-form" onSubmit={handleProfileSave}>
        <div className="settings-section-heading">
          <h2>Profile Information</h2>
          <p>Update the personal information associated with your account.</p>
        </div>

        {loading ? (
          <p>Loading your profile...</p>
        ) : (
          <>
            <div className="settings-avatar">
              {profile.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="settings-field">
              <label>Full Name</label>
              <input
                type="text"
                value={profile.name}
                minLength={2}
                maxLength={100}
                required
                onChange={e =>
                  setProfile({ ...profile, name: e.target.value })
                }
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                required
                onChange={e =>
                  setProfile({ ...profile, email: e.target.value })
                }
              />
            </div>

            <div className="settings-field">
              <label>Account Role</label>
              <input
                type="text"
                value={user?.role?.replaceAll('_', ' ')}
                disabled
              />
              <small>Your account role cannot be changed from profile settings.</small>
            </div>

            <button className="settings-primary-button" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        )}
      </form>
    )
  }

  function renderAppearance() {
    return (
      <div>
        <div className="settings-section-heading">
          <h2>Appearance</h2>
          <p>Choose how CivicPulse AI looks on your device.</p>
        </div>

        <div className="settings-option">
          <div>
            <h3>Display Theme</h3>
            <p>Select your preferred visual appearance.</p>
          </div>

          <div className="settings-theme-options">
            <button
              type="button"
              className={theme === 'light' ? 'selected' : ''}
              onClick={() => onThemeChange('light')}
            >
              ☀️ Light
            </button>

            <button
              type="button"
              className={theme === 'dark' ? 'selected' : ''}
              onClick={() => onThemeChange('dark')}
            >
              🌙 Dark
            </button>
          </div>
        </div>

        <p className="settings-info">
          Your theme preference is saved on this device.
        </p>
      </div>
    )
  }

  function renderSecurity() {
    return (
      <form className="settings-form" onSubmit={handlePasswordChange}>
        <div className="settings-section-heading">
          <h2>Password & Security</h2>
          <p>Change your account password securely.</p>
        </div>

        <div className="settings-security-notice">
          <span>🔐</span>
          <p>
            Your current password must be verified before a new password
            can be saved.
          </p>
        </div>

        <div className="settings-field">
          <label>Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <div className="settings-field">
          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            minLength={12}
            maxLength={128}
            required
            autoComplete="new-password"
          />
          <small>Use at least 12 characters.</small>
        </div>

        <div className="settings-field">
          <label>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <button className="settings-primary-button" disabled={saving}>
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    )
  }

  function renderNotifications() {
    const options = [
      {
        key: 'issueUpdates',
        title: 'Complaint Updates',
        description: 'Preferences for changes to complaint status.',
      },
      {
        key: 'resolutionUpdates',
        title: 'Resolution Updates',
        description: 'Preferences for complaint resolution updates.',
      },
      {
        key: 'productUpdates',
        title: 'Product Announcements',
        description: 'Preferences for CivicPulse AI announcements.',
      },
    ]

    return (
      <div>
        <div className="settings-section-heading">
          <h2>Notification Preferences</h2>
          <p>Choose which types of updates you would like to enable.</p>
        </div>

        {options.map(option => (
          <div className="settings-option" key={option.key}>
            <div>
              <h3>{option.title}</h3>
              <p>{option.description}</p>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications[option.key]}
                onChange={() => handleNotificationChange(option.key)}
              />
              <span />
            </label>
          </div>
        ))}

        <p className="settings-info">
          These preferences are currently stored on this device.
          Email and push notification delivery is not yet integrated.
        </p>
      </div>
    )
  }

  function renderRegion() {
    return (
      <div>
        <div className="settings-section-heading">
          <h2>Language & Region</h2>
          <p>Configure your regional display preferences.</p>
        </div>

        <div className="settings-field">
          <label>Application Language</label>
          <input type="text" value="English" disabled />
          <small>English is currently the supported application language.</small>
        </div>

        <div className="settings-field">
          <label>Date Format</label>
          <select
            value={dateFormat}
            onChange={e => handleDateFormatChange(e.target.value)}
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>

        <div className="settings-field">
          <label>Regional Time Zone</label>
          <input type="text" value="Asia/Kolkata (IST)" disabled />
        </div>

        <p className="settings-info">
          Date format preference is saved locally. It will be applied
          to date displays as those displays are connected to this setting.
        </p>
      </div>
    )
  }

  function renderAbout() {
    return (
      <div>
        <div className="settings-section-heading">
          <h2>About CivicPulse AI</h2>
          <p>Learn more about the platform.</p>
        </div>

        <div className="settings-about-brand">
          <span>🏙️</span>
          <h2>CivicPulse <strong>AI</strong></h2>
          <p>Intelligent Civic Infrastructure Monitoring Platform</p>
        </div>

        <div className="settings-about-details">
          <div>
            <span>Application</span>
            <strong>CivicPulse AI</strong>
          </div>

          <div>
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>

          <div>
            <span>Technology</span>
            <strong>React, FastAPI, PostgreSQL</strong>
          </div>

          <div>
            <span>AI Technology</span>
            <strong>Machine Learning</strong>
          </div>

          <div>
            <span>Purpose</span>
            <strong>Smart City & Civic Management</strong>
          </div>
        </div>

        <p className="settings-about-description">
          CivicPulse AI helps citizens report public infrastructure
          problems and enables administrators and government departments
          to track, prioritize and resolve complaints efficiently.
        </p>

        <a
          className="settings-github-link"
          href="https://github.com/Sanjay0409/CivicPulseAI"
          target="_blank"
          rel="noreferrer"
        >
          View Project on GitHub ↗
        </a>
      </div>
    )
  }

  const renderContent = {
    profile: renderProfile,
    appearance: renderAppearance,
    security: renderSecurity,
    notifications: renderNotifications,
    region: renderRegion,
    about: renderAbout,
  }

  const activeItem = SETTINGS_SECTIONS.find(
    section => section.id === activeSection
  )

  return (
    <div className="settings-page">
      <div className="settings-intro">
        <h2>Account Settings</h2>
        <p>Manage your account, preferences and security.</p>
      </div>

      <div className="settings-layout">
        <aside className="settings-navigation">
          {SETTINGS_SECTIONS.map(section => (
            <button
              type="button"
              key={section.id}
              className={`settings-nav-item ${
                activeSection === section.id ? 'active' : ''
              }`}
              onClick={() => {
                setActiveSection(section.id)
                setMessage('')
                setError('')
              }}
            >
              <span className="settings-nav-icon">{section.icon}</span>

              <span className="settings-nav-text">
                <strong>{section.title}</strong>
                <small>{section.description}</small>
              </span>

              <span className="settings-nav-arrow">›</span>
            </button>
          ))}
        </aside>

        <section className="settings-content">
          <div className="settings-content-heading">
            <span>{activeItem.icon}</span>
            <div>
              <h2>{activeItem.title}</h2>
              <p>{activeItem.description}</p>
            </div>
          </div>

          {message && (
            <div className="settings-success">{message}</div>
          )}

          {error && (
            <div className="settings-error">{error}</div>
          )}

          <div className="settings-panel">
            {renderContent[activeSection]()}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Settings
