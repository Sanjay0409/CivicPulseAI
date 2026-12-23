
import { useEffect, useState } from 'react'
import {
  getIssueDetails,
  getIssueHistory,
  getDepartments
} from '../services/api'
import IssueStatusUpdate from './IssueStatusUpdate'

const workflowStages = [
  'reported',
  'assigned',
  'in_progress',
  'resolved',
  'closed'
]

function IssueDetails({ issueId, token, user, onBack }) {
  const [issue, setIssue] = useState(null)
  const [history, setHistory] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    async function loadDetails() {
      try {
        setLoading(true)
        setError('')

        const [issueData, historyData] = await Promise.all([
          getIssueDetails(issueId, token),
          getIssueHistory(issueId, token),
        ])

        setIssue(issueData)
        setHistory(historyData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDetails()
  }, [issueId, token, refreshKey])

  useEffect(() => {
    async function loadDepartments() {
      try {
        const data = await getDepartments(token)
        setDepartments(data)
      } catch (err) {
        console.error('Failed to load departments:', err)
      }
    }

    loadDepartments()
  }, [token])

  const departmentName = departments.find(
    department => department.id === issue?.department_id
  )?.name || (issue?.department_id ? 'Loading department...' : 'Unassigned')

  if (loading) {
    return (
      <section className="content-card">
        <p>Loading issue details...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="content-card">
        <p className="login-error">{error}</p>
        <button className="back-button" onClick={onBack}>
          Back to Issues
        </button>
      </section>
    )
  }

  if (!issue) return null

  const currentStage = workflowStages.indexOf(issue.status)

  return (
    <div className="issue-details-page">
      <button className="back-button" onClick={onBack}>
        ← Back to Issues
      </button>

      {/* Complaint Progress Tracker */}
      <section className="content-card progress-tracker-card">
        <div className="section-heading">
          <div>
            <h2>Complaint Progress</h2>
            <p>Track the progress of this civic complaint.</p>
          </div>
        </div>

        <div className="progress-tracker">
          {workflowStages.map((stage, index) => {
            const completed = currentStage >= index
            const current = currentStage === index

            return (
              <div
                className={`progress-step ${completed ? 'completed' : ''} ${current ? 'current' : ''}`}
                key={stage}
              >
                <div className="progress-step-indicator">
                  {completed ? '✓' : index + 1}
                </div>

                <span>
                  {stage.replaceAll('_', ' ')}
                </span>

                {index !== workflowStages.length - 1 && (
                  <div className={`progress-connector ${currentStage > index ? 'completed' : ''}`} />
                )}
              </div>
            )
          })}
        </div>

        <p className="progress-current-status">
          Current Status: <strong>{issue.status.replaceAll('_', ' ')}</strong>
        </p>
      </section>

      {/* Issue Information */}
      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Issue #{issue.id}: {issue.title}</h2>
            <p>Complete civic complaint information</p>
          </div>
        </div>

        <div className="issue-information">
          <p><strong>Description:</strong> {issue.description}</p>
          <p><strong>Category:</strong> {issue.category?.replaceAll('_', ' ')}</p>
          <p><strong>Location:</strong> {issue.location}</p>

          <p>
            <strong>Priority:</strong>{' '}
            <span className={`priority ${issue.priority}`}>
              {issue.priority}
            </span>
          </p>

          <p>
            <strong>Status:</strong>{' '}
            {issue.status?.replaceAll('_', ' ')}
          </p>

          <p><strong>Department:</strong> {departmentName}</p>
        </div>
      </section>

      {/* Complaint Photo */}
      {issue.image_url && (
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Complaint Photo</h2>
              <p>Photographic evidence submitted with this complaint.</p>
            </div>
          </div>

          <div className="issue-photo-container">
            <a
              href={issue.image_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open complaint photo in a new tab"
            >
              <img
                src={issue.image_url}
                alt={`Photo evidence for complaint ${issue.id}: ${issue.title}`}
                className="issue-detail-photo"
                loading="lazy"
              />
            </a>
            <p>Click the photo to view its full size.</p>
          </div>
        </section>
      )}

      {(user.role === 'admin' || user.role === 'department_staff') && (
        <IssueStatusUpdate
          issue={issue}
          token={token}
          user={user}
          onUpdated={() => setRefreshKey(previous => previous + 1)}
        />
      )}

      {/* Status History */}
      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Issue Status History</h2>
            <p>Track the progress of this complaint.</p>
          </div>
        </div>

        {history.length === 0 ? (
          <p>No status history available.</p>
        ) : (
          <div className="history-list">
            {history.map((entry, index) => (
              <div className="history-item" key={entry.id ?? index}>
                <div className="history-marker">●</div>

                <div>
                  <h3>
                    {entry.old_status
                      ? `${entry.old_status.replaceAll('_', ' ')} → ${entry.new_status.replaceAll('_', ' ')}`
                      : entry.new_status?.replaceAll('_', ' ') || 'Status updated'}
                  </h3>

                  <p>{entry.remarks || 'No remarks provided.'}</p>

                  <small>
                    Updated by User #{entry.changed_by}
                    {entry.changed_at
                      ? ` · ${new Date(entry.changed_at).toLocaleString()}`
                      : ''}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default IssueDetails
