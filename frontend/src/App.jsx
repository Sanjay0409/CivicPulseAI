
import { useEffect, useState } from 'react'
import './App.css'

import Login from "./components/login.jsx";
import ReportIssue from './components/ReportIssue'
import Departments from './components/Departments'
import IssueDetails from './components/IssueDetails'
import ManageStaff from './components/ManageStaff'
import Analytics from './components/Analytics'
import IssuesMap from './components/IssuesMap'
import Settings from './components/Settings'

import { getIssues, getDepartments } from './services/api'

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [issues, setIssues] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('dashboard')
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedIssueId, setSelectedIssueId] = useState(null)
  const [detailsReturnPage, setDetailsReturnPage] = useState('issues')

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('civicpulse-theme')
    return savedTheme === 'dark' ? 'dark' : 'light'
  })

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Apply and save the selected theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('civicpulse-theme', theme)
  }, [theme])

  async function handleLogin(data) {
    setToken(data.access_token)
    setUser(data.user)
    setActivePage('dashboard')
    setSelectedIssueId(null)
  }

  function handleLogout() {
    setUser(null)
    setToken(null)
    setIssues([])
    setDepartments([])
    setActivePage('dashboard')
    setSelectedIssueId(null)
    setDetailsReturnPage('issues')

    setSearchTerm('')
    setCategoryFilter('')
    setPriorityFilter('')
    setStatusFilter('')
  }

  function navigateTo(page) {
    setActivePage(page)
    setSelectedIssueId(null)
  }

  function handleViewDetails(issueId, returnTo = activePage) {
    setDetailsReturnPage(returnTo)
    setSelectedIssueId(issueId)
    setActivePage('issues')
  }

  const handleBackFromDetails = () => {
    setSelectedIssueId(null)
    setActivePage(detailsReturnPage)
  }

  // Load civic issues
  useEffect(() => {
    if (!user || !token) return

    async function loadIssues() {
      setLoading(true)
      setError('')

      try {
        const data = await getIssues(token, user.role)
        setIssues(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadIssues()
  }, [user, token, refreshKey])

  // Load departments
  useEffect(() => {
    if (!user || !token) return

    async function loadDepartments() {
      try {
        const data = await getDepartments(token)
        setDepartments(data)
      } catch (err) {
        console.error('Failed to load departments:', err)
      }
    }

    loadDepartments()
  }, [user, token])

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  const isCitizen = user.role === 'citizen'
  const isAdmin = user.role === 'admin'
  const isDepartmentStaff = user.role === 'department_staff'
  const canViewMap = isAdmin || isDepartmentStaff

  function getDepartmentName(departmentId) {
    const department = departments.find(
      department => department.id === departmentId
    )

    return department?.name || 'Unassigned'
  }

  const filteredIssues = issues.filter(issue => {
    const search = searchTerm.trim().toLowerCase()

    const matchesSearch =
      !search ||
      String(issue.id).includes(search.replace('#', '')) ||
      issue.title?.toLowerCase().includes(search)

    const matchesCategory =
      !categoryFilter || issue.category === categoryFilter

    const matchesPriority =
      !priorityFilter || issue.priority === priorityFilter

    const matchesStatus =
      !statusFilter || issue.status === statusFilter

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    )
  })

  function clearFilters() {
    setSearchTerm('')
    setCategoryFilter('')
    setPriorityFilter('')
    setStatusFilter('')
  }

  const hasActiveFilters =
    searchTerm || categoryFilter || priorityFilter || statusFilter

  const pendingCount = issues.filter(
    issue => ['reported', 'assigned'].includes(issue.status)
  ).length

  const progressCount = issues.filter(
    issue => issue.status === 'in_progress'
  ).length

  const resolvedCount = issues.filter(
    issue => ['resolved', 'closed'].includes(issue.status)
  ).length

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🏙️</span>
          <h2>CivicPulse <span>AI</span></h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <button
            className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => navigateTo('dashboard')}
          >
            ▦ Dashboard
          </button>

          <button
            className={`nav-link ${activePage === 'issues' ? 'active' : ''}`}
            onClick={() => navigateTo('issues')}
          >
            📋 {isCitizen ? 'My Complaints' : 'All Issues'}
          </button>

          <button
            className={`nav-link ${activePage === 'report' ? 'active' : ''}`}
            onClick={() => navigateTo('report')}
          >
            ➕ Report an Issue
          </button>

          <button
            className={`nav-link ${activePage === 'departments' ? 'active' : ''}`}
            onClick={() => navigateTo('departments')}
          >
            🏢 Departments
          </button>

          {canViewMap && (
            <button
              className={`nav-link ${activePage === 'map' ? 'active' : ''}`}
              onClick={() => navigateTo('map')}
            >
              🗺️ Complaint Map
            </button>
          )}

          {isAdmin && (
            <>
              <button
                className={`nav-link ${activePage === 'staff' ? 'active' : ''}`}
                onClick={() => navigateTo('staff')}
              >
                👥 Manage Staff
              </button>

              <button
                className={`nav-link ${activePage === 'analytics' ? 'active' : ''}`}
                onClick={() => navigateTo('analytics')}
              >
                📊 Analytics
              </button>
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-link ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => navigateTo('settings')}
          >
            ⚙️ Settings
          </button>

          <button className="nav-link logout-button" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>
              {activePage === 'dashboard' &&
                (isCitizen ? 'Citizen Dashboard' : 'Dashboard')}

              {activePage === 'issues' && (
                selectedIssueId !== null
                  ? `Issue #${selectedIssueId} Details`
                  : isCitizen ? 'My Complaints' : 'All Civic Issues'
              )}

              {activePage === 'report' && 'Report an Issue'}

              {activePage === 'departments' && 'Departments'}

              {activePage === 'staff' && 'Manage Department Staff'}

              {activePage === 'analytics' && 'Admin Analytics Dashboard'}

              {activePage === 'map' && 'Civic Complaint Map'}

              {activePage === 'settings' && 'Settings'}
            </h1>

            <p>
              {activePage === 'settings'
                ? 'Manage your account, preferences and security.'
                : activePage === 'analytics'
                  ? 'Monitor civic complaints, priorities and department performance.'
                  : activePage === 'map'
                    ? 'Explore civic complaints across geographical locations.'
                    : isCitizen
                      ? 'Welcome to CivicPulse AI — track your complaints and help improve your city.'
                      : 'Welcome to CivicPulse AI — smarter cities, better living.'}
            </p>
          </div>

          <div className="profile">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name}</strong>
              <small>{user.role.replace('_', ' ')}</small>
            </div>
          </div>
        </header>

        {activePage === 'settings' ? (
          <Settings
            user={user}
            token={token}
            theme={theme}
            onThemeChange={setTheme}
            onProfileUpdated={setUser}
          />
        ) : activePage === 'report' ? (
          <ReportIssue
            token={token}
            onIssueCreated={() => {
              setRefreshKey(previous => previous + 1)
              navigateTo('dashboard')
            }}
            onCancel={() => navigateTo('dashboard')}
          />
        ) : activePage === 'departments' ? (
          <Departments token={token} />
        ) : activePage === 'staff' ? (
          isAdmin ? (
            <ManageStaff token={token} />
          ) : (
            <section className="content-card">
              <p>You are not authorized to manage department staff.</p>
            </section>
          )
        ) : activePage === 'analytics' ? (
          isAdmin ? (
            <Analytics
              issues={issues}
              departments={departments}
              token={token}
            />
          ) : (
            <section className="content-card">
              <p>You are not authorized to access analytics.</p>
            </section>
          )
        ) : activePage === 'map' ? (
          canViewMap ? (
            <IssuesMap
              issues={issues}
              onViewDetails={issueId => handleViewDetails(issueId, 'map')}
            />
          ) : (
            <section className="content-card">
              <p>You are not authorized to access the complaint map.</p>
            </section>
          )
        ) : activePage === 'issues' && selectedIssueId !== null ? (
          <IssueDetails
            issueId={selectedIssueId}
            token={token}
            user={user}
            onBack={handleBackFromDetails}
          />
        ) : (
          <>
            {activePage === 'dashboard' && (
              <section className="stats-grid">
                <div className="stat-card">
                  <span>Total Issues</span>
                  <h2>{issues.length}</h2>
                  <p>Issues visible to your account</p>
                </div>

                <div className="stat-card">
                  <span>Pending Issues</span>
                  <h2>{pendingCount}</h2>
                  <p>Awaiting action</p>
                </div>

                <div className="stat-card">
                  <span>In Progress</span>
                  <h2>{progressCount}</h2>
                  <p>Currently being addressed</p>
                </div>

                <div className="stat-card">
                  <span>Resolved Issues</span>
                  <h2>{resolvedCount}</h2>
                  <p>Resolved or closed</p>
                </div>
              </section>
            )}

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>
                    {activePage === 'dashboard'
                      ? isCitizen
                        ? 'My Recent Complaints'
                        : 'Recent Civic Issues'
                      : isCitizen
                        ? 'My Complaints'
                        : 'All Civic Issues'}
                  </h2>

                  <p>
                    {isCitizen
                      ? 'Track the complaints you have submitted.'
                      : 'Live complaints from your CivicPulse AI database'}
                  </p>
                </div>
              </div>

              <div className="issue-filters">
                <div className="filter-search">
                  <label htmlFor="issue-search">Search Issues</label>
                  <input
                    id="issue-search"
                    type="text"
                    placeholder="Search by issue title or ID..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="category-filter">Category</label>
                  <select
                    id="category-filter"
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    <option value="road_damage">Road Damage</option>
                    <option value="garbage">Garbage</option>
                    <option value="water_leakage">Water Leakage</option>
                    <option value="streetlight">Streetlight</option>
                    <option value="drainage">Drainage</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="priority-filter">Priority</label>
                  <select
                    id="priority-filter"
                    value={priorityFilter}
                    onChange={e => setPriorityFilter(e.target.value)}
                  >
                    <option value="">All Priorities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="status-filter">Status</label>
                  <select
                    id="status-filter"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="reported">Reported</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="clear-filters-button"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                >
                  Clear Filters
                </button>
              </div>

              {loading && <p>Loading civic issues...</p>}
              {error && <p className="login-error">{error}</p>}

              {!loading && !error && (
                <>
                  <p className="filter-results-count">
                    Showing {filteredIssues.length} of {issues.length} issues
                  </p>

                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Issue</th>
                          <th>Category</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Department Name</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredIssues.map(issue => (
                          <tr key={issue.id}>
                            <td>#{issue.id}</td>
                            <td>{issue.title}</td>
                            <td>{issue.category?.replaceAll('_', ' ')}</td>

                            <td>
                              <span className={`priority ${issue.priority}`}>
                                {issue.priority}
                              </span>
                            </td>

                            <td>
                              <span className={`status ${issue.status}`}>
                                {issue.status?.replaceAll('_', ' ')}
                              </span>
                            </td>

                            <td>
                              {getDepartmentName(issue.department_id)}
                            </td>

                            <td>
                              <button
                                className="view-details-button"
                                onClick={() => handleViewDetails(issue.id)}
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}

                        {filteredIssues.length === 0 && (
                          <tr>
                            <td colSpan="7">
                              No matching civic issues found. Try changing your search or filters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            {activePage === 'dashboard' && (
              <section className="ai-card">
                <div>
                  <span className="ai-label">✦ AI POWERED</span>

                  <h2>
                    {isCitizen
                      ? 'Your Voice Matters'
                      : 'Intelligent Issue Prioritization'}
                  </h2>

                  <p>
                    {isCitizen
                      ? 'Report civic problems, track their progress and help make your city cleaner, safer and better.'
                      : 'CivicPulse AI uses machine learning to predict complaint urgency and automatically assign the responsible department.'}
                  </p>
                </div>

                <div className="ai-symbol">✦</div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
