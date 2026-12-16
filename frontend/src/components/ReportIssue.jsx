
import { useState } from 'react'
import { createIssue } from '../services/api'

function ReportIssue({ token, onIssueCreated, onCancel }) {
  const initialForm = {
    title: '',
    description: '',
    category: 'road_damage',
    location: '',
    latitude: '',
    longitude: '',
  }

  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const issueData = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      }

      await createIssue(issueData, token)

      setSuccess('Your civic issue has been submitted successfully!')
      setForm(initialForm)
      onIssueCreated()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="content-card report-card">
      <div className="section-heading">
        <div>
          <h2>Report a Civic Issue</h2>
          <p>Help us make your city better by reporting an issue.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="report-form">
        <label>Issue Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Road damage near main street"
          required
        />

        <label>Issue Category</label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          <option value="road_damage">Road Damage</option>
          <option value="garbage">Garbage</option>
          <option value="water_leakage">Water Leakage</option>
          <option value="streetlight">Streetlight</option>
          <option value="drainage">Drainage</option>
          <option value="other">Other</option>
        </select>

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the issue in detail..."
          rows="5"
          required
        />

        <label>Location</label>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="e.g. Ameerpet, Hyderabad"
          required
        />

        <label>Latitude</label>
        <input
          type="number"
          name="latitude"
          value={form.latitude}
          onChange={handleChange}
          placeholder="e.g. 17.4375"
          step="any"
          required
        />

        <label>Longitude</label>
        <input
          type="number"
          name="longitude"
          value={form.longitude}
          onChange={handleChange}
          placeholder="e.g. 78.4483"
          step="any"
          required
        />

        {error && <p className="login-error">{error}</p>}
        {success && <p className="report-success">{success}</p>}

        <div className="report-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Issue'}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  )
}

export default ReportIssue
