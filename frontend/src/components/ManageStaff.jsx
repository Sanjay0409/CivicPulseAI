
import { useEffect, useState } from 'react'
import { getDepartments } from '../services/api'

function ManageStaff({ token }) {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department_id: ''
  })

  useEffect(() => {
    async function loadDepartments() {
      try {
        const data = await getDepartments(token)
        setDepartments(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDepartments()
  }, [token])

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.department_id) {
      setError('Please select a department.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/departments/${form.department_id}/staff`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to create staff account.')
      }

      setSuccess('Department staff account created successfully!')

      setForm({
        name: '',
        email: '',
        password: '',
        department_id: ''
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="staff-page">
      <div className="section-heading">
        <div>
          <h2>Department Staff Management</h2>
          <p>Create staff accounts and assign them to responsible departments.</p>
        </div>
      </div>

      <div className="staff-form-card">
        <div className="staff-form-heading">
          <h3>Create Department Staff Account</h3>
          <p>Enter the staff member's details below.</p>
        </div>

        {loading ? (
          <p>Loading departments...</p>
        ) : (
          <form className="staff-form" onSubmit={handleSubmit}>
            <div className="staff-form-group">
              <label htmlFor="staff-name">Staff Name</label>
              <input
                id="staff-name"
                type="text"
                name="name"
                placeholder="Enter staff member's name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="staff-email">Email Address</label>
              <input
                id="staff-email"
                type="email"
                name="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="staff-password">Password</label>
              <input
                id="staff-password"
                type="password"
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="staff-department">Assign Department</label>
              <select
                id="staff-department"
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                {departments.map(department => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="login-error">{error}</p>}
            {success && <p className="staff-success">{success}</p>}

            <button
              type="submit"
              className="staff-submit-button"
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Staff Account'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

export default ManageStaff
