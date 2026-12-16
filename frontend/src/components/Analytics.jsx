
import { useEffect, useMemo, useState } from 'react'
import { getAverageResolutionTime } from '../services/api'

function Analytics({ issues = [], departments = [], token }) {
  const [trendPeriod, setTrendPeriod] = useState('weekly')
  const [resolutionData, setResolutionData] = useState(null)
  const [resolutionLoading, setResolutionLoading] = useState(true)
  const [resolutionError, setResolutionError] = useState('')

  // Fetch average resolution time from backend
  useEffect(() => {
    async function loadResolutionTime() {
      try {
        setResolutionLoading(true)
        setResolutionError('')

        const data = await getAverageResolutionTime(token)
        setResolutionData(data)
      } catch (err) {
        setResolutionError(err.message)
      } finally {
        setResolutionLoading(false)
      }
    }

    if (token) {
      loadResolutionTime()
    }
  }, [token])

  const total = issues.length

  const categories = [
    { key: 'road_damage', label: 'Road Damage' },
    { key: 'garbage', label: 'Garbage' },
    { key: 'water_leakage', label: 'Water Leakage' },
    { key: 'streetlight', label: 'Streetlight' },
    { key: 'drainage', label: 'Drainage' },
    { key: 'other', label: 'Other' },
  ]

  const priorities = ['critical', 'high', 'medium', 'low']
  const statuses = ['reported', 'assigned', 'in_progress', 'resolved', 'closed']

  function countBy(field, value) {
    return issues.filter(issue => issue[field] === value).length
  }

  const pending = issues.filter(issue =>
    ['reported', 'assigned'].includes(issue.status)
  ).length

  const inProgress = countBy('status', 'in_progress')

  const resolved = issues.filter(issue =>
    ['resolved', 'closed'].includes(issue.status)
  ).length

  const unassigned = issues.filter(
    issue => issue.department_id == null
  ).length

  const resolutionRate = total
    ? ((resolved / total) * 100).toFixed(1)
    : '0.0'

  // Format resolution time
  function formatResolutionTime(hours) {
    if (hours == null) return 'N/A'

    const wholeHours = Math.floor(hours)
    const minutes = Math.round((hours - wholeHours) * 60)

    if (wholeHours === 0) {
      return `${minutes} min`
    }

    if (minutes === 0) {
      return `${wholeHours} hrs`
    }

    return `${wholeHours} hrs ${minutes} min`
  }

  // Render percentage bars
  function renderBars(items, getCount, getLabel, denominator = total) {
    return (
      <div className="analytics-bars">
        {items.map((item, index) => {
          const count = getCount(item)
          const percentage = denominator
            ? (count / denominator) * 100
            : 0

          return (
            <div className="analytics-bar-row" key={getLabel(item) + index}>
              <div className="analytics-bar-label">
                <span>{getLabel(item)}</span>
                <strong>
                  {count} <small>({percentage.toFixed(1)}%)</small>
                </strong>
              </div>

              <div className="analytics-bar-track">
                <div
                  className="analytics-bar-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // Weekly and monthly complaint trends using created_at
  const trendData = useMemo(() => {
    const now = new Date()

    if (trendPeriod === 'weekly') {
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(now)
        date.setHours(0, 0, 0, 0)
        date.setDate(now.getDate() - (6 - index))

        const nextDate = new Date(date)
        nextDate.setDate(date.getDate() + 1)

        const count = issues.filter(issue => {
          if (!issue.created_at) return false

          const created = new Date(issue.created_at)
          return created >= date && created < nextDate
        }).length

        return {
          label: date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
          }),
          count,
        }
      })
    }

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      )

      const nextDate = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        1
      )

      const count = issues.filter(issue => {
        if (!issue.created_at) return false

        const created = new Date(issue.created_at)
        return created >= date && created < nextDate
      }).length

      return {
        label: date.toLocaleDateString('en-IN', { month: 'short' }),
        count,
      }
    })
  }, [issues, trendPeriod])

  const maxTrendCount = Math.max(
    ...trendData.map(item => item.count),
    1
  )

  const assignedTotal = total - unassigned

  return (
    <div className="analytics-page">

      {/* KPI Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <span>Total Complaints</span>
          <h2>{total}</h2>
          <p>All complaints visible to admin</p>
        </div>

        <div className="stat-card">
          <span>Pending Complaints</span>
          <h2>{pending}</h2>
          <p>Awaiting action</p>
        </div>

        <div className="stat-card">
          <span>In Progress</span>
          <h2>{inProgress}</h2>
          <p>Currently being addressed</p>
        </div>

        <div className="stat-card">
          <span>Resolved / Closed</span>
          <h2>{resolved}</h2>
          <p>Completed complaints</p>
        </div>

        <div className="stat-card">
          <span>Unassigned Complaints</span>
          <h2>{unassigned}</h2>
          <p>Not assigned to a department</p>
        </div>

        <div className="stat-card">
          <span>Resolution Rate</span>
          <h2>{resolutionRate}%</h2>
          <p>Resolved or closed complaints</p>
        </div>

        {/* Average Resolution Time */}
        <div className="stat-card">
          <span>Average Resolution Time</span>

          <h2>
            {resolutionLoading
              ? '...'
              : resolutionError
                ? '--'
                : formatResolutionTime(
                    resolutionData?.average_resolution_hours
                  )}
          </h2>

          <p>
            {resolutionLoading
              ? 'Calculating resolution time'
              : resolutionError
                ? 'Unable to load data'
                : resolutionData?.resolved_complaints === 0
                  ? 'No resolved complaints yet'
                  : `Based on ${resolutionData?.resolved_complaints} resolved complaints`}
          </p>

          {resolutionError && (
            <small className="login-error">
              {resolutionError}
            </small>
          )}
        </div>
      </section>

      {/* Complaint Trends */}
      <section className="content-card analytics-card trend-card">
        <div className="section-heading trend-heading">
          <div>
            <h2>Complaint Reporting Trends</h2>
            <p>Number of complaints submitted over time</p>
          </div>

          <select
            value={trendPeriod}
            onChange={event => setTrendPeriod(event.target.value)}
            className="trend-select"
            aria-label="Select trend period"
          >
            <option value="weekly">Last 7 Days</option>
            <option value="monthly">Last 6 Months</option>
          </select>
        </div>

        <div className="trend-chart">
          {trendData.map(item => (
            <div className="trend-column" key={item.label}>
              <strong>{item.count}</strong>

              <div className="trend-column-track">
                <div
                  className="trend-column-fill"
                  style={{
                    height: `${(item.count / maxTrendCount) * 100}%`,
                  }}
                />
              </div>

              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics Charts */}
      <div className="analytics-grid">

        <section className="content-card analytics-card">
          <div className="section-heading">
            <div>
              <h2>Complaints by Category</h2>
              <p>Distribution of reported civic problems</p>
            </div>
          </div>

          {renderBars(
            categories,
            item => countBy('category', item.key),
            item => item.label
          )}
        </section>

        <section className="content-card analytics-card">
          <div className="section-heading">
            <div>
              <h2>Priority Distribution</h2>
              <p>Complaints classified by ML priority</p>
            </div>
          </div>

          {renderBars(
            priorities,
            value => countBy('priority', value),
            value => value.charAt(0).toUpperCase() + value.slice(1)
          )}
        </section>

        <section className="content-card analytics-card">
          <div className="section-heading">
            <div>
              <h2>Complaint Status</h2>
              <p>Current workflow status of complaints</p>
            </div>
          </div>

          {renderBars(
            statuses,
            value => countBy('status', value),
            value => value.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
          )}
        </section>

        <section className="content-card analytics-card">
          <div className="section-heading">
            <div>
              <h2>Department Performance</h2>
              <p>Complaints assigned to each department</p>
            </div>
          </div>

          {renderBars(
            departments,
            department =>
              issues.filter(
                issue => issue.department_id === department.id
              ).length,
            department => department.name,
            assignedTotal
          )}

          <p className="analytics-note">
            {unassigned} complaints are currently unassigned.
          </p>
        </section>
      </div>

      <p className="analytics-note">
        Analytics are calculated from the complaints currently available
        to the administrator. Average resolution time is calculated
        using actual complaint and status-history timestamps.
      </p>
    </div>
  )
}

export default Analytics
