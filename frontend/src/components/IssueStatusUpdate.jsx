
import { useState } from 'react'
import { updateIssueStatus } from '../services/api'

function IssueStatusUpdate({ issue, token, user, onUpdated }) {
  const [newStatus, setNewStatus] = useState('')
  const [remarks, setRemarks] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const adminTransitions = {
    reported: ['assigned'],
    assigned: ['in_progress'],
    in_progress: ['resolved'],
    resolved: ['closed'],
    closed: [],
  }

  const staffTransitions = {
    assigned: ['in_progress'],
    in_progress: ['resolved'],
  }

  const allowedStatuses =
    user.role === 'admin'
      ? adminTransitions[issue.status] || []
      : user.role === 'department_staff'
        ? staffTransitions[issue.status] || []
        : []

  async function handleSubmit(event) {
    event.preventDefault()

    if (!newStatus) {
      setError('Please select a new status.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      await updateIssueStatus(
        issue.id,
        newStatus,
        remarks,
        token
      )

      setSuccess('Issue status updated successfully!')
      setNewStatus('')
      setRemarks('')

      if (onUpdated) {
        onUpdated()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (allowedStatuses.length === 0) {
    return null
  }

  return (
    <section className="content-card status-update-card">
      <div className="section-heading">
        <div>
          <h2>Update Issue Status</h2>
          <p>Move this complaint to its next workflow stage.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="status-update-form">
        <label>New Status</label>

        <select
          value={newStatus}
          onChange={event => setNewStatus(event.target.value)}
          required
        >
          <option value="">Select new status</option>

          {allowedStatuses.map(status => (
            <option key={status} value={status}>
              {status.replaceAll('_', ' ')}
            </option>
          ))}
        </select>

        <label>Remarks</label>

        <textarea
          value={remarks}
          onChange={event => setRemarks(event.target.value)}
          placeholder="Enter remarks about this status update..."
          rows="4"
        />

        {error && <p className="login-error">{error}</p>}
        {success && <p className="report-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update Status'}
        </button>
      </form>
    </section>
  )
}

export default IssueStatusUpdate
