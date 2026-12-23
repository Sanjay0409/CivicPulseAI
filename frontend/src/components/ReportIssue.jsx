import { useEffect, useState } from 'react'
import { createIssue, uploadIssueImage } from '../services/api'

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
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!image) {
      setImagePreview('')
      return
    }

    const previewUrl = URL.createObjectURL(image)
    setImagePreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [image])

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  function handleImageChange(event) {
    const selectedImage = event.target.files?.[0]

    if (!selectedImage) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(selectedImage.type)) {
      setError('Please select a JPEG, PNG or WebP image.')
      event.target.value = ''
      return
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setError('')
    setImage(selectedImage)
  }

  function removeImage() {
    setImage(null)

    const fileInput = document.getElementById('issue-image')
    if (fileInput) fileInput.value = ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      let imageUrl = null

      if (image) {
        setSuccess('Uploading your issue photo...')

        imageUrl = await uploadIssueImage(image, token)
      }

      const issueData = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        image_url: imageUrl,
      }

      await createIssue(issueData, token)

      setSuccess('Your civic issue has been submitted successfully!')
      setForm(initialForm)
      setImage(null)

      const fileInput = document.getElementById('issue-image')
      if (fileInput) fileInput.value = ''

      onIssueCreated()
    } catch (err) {
      setSuccess('')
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

        <div className="issue-image-section">
          <label htmlFor="issue-image">Issue Photo (Optional)</label>

          <p className="image-upload-help">
            Take a photo or choose an image showing the civic issue.
            JPEG, PNG and WebP formats, maximum 5 MB.
          </p>

          <input
            id="issue-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handleImageChange}
            disabled={loading}
          />

          {imagePreview && (
            <div className="issue-image-preview">
              <img src={imagePreview} alt="Selected civic issue" />

              <button
                type="button"
                className="remove-image-button"
                onClick={removeImage}
                disabled={loading}
              >
                Remove Photo
              </button>
            </div>
          )}
        </div>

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
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  )
}

export default ReportIssue