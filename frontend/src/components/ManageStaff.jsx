
import { useEffect, useState } from 'react'
import { getDepartments } from '../services/api'

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

function ManageStaff({ token }) {
  const [departments, setDepartments] = useState([])
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [editingStaff, setEditingStaff] = useState(null)

  const [resettingStaff, setResettingStaff] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [resetting, setResetting] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department_id: ''
  })

  async function loadData() {
    try {
      setError('')

      const [departmentData, staffResponse] = await Promise.all([
        getDepartments(token),
        fetch(`${API_URL}/departments/staff`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      ])

      const staffData = await staffResponse.json()

      if (!staffResponse.ok) {
        throw new Error(
          staffData.detail || 'Unable to load department staff.'
        )
      }

      setDepartments(departmentData)
      setStaff(staffData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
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
        `${API_URL}/departments/${form.department_id}/staff`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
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

      await loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function startEditing(member) {
    setEditingStaff({
      id: member.id,
      name: member.name,
      email: member.email
    })

    setResettingStaff(null)
    setError('')
    setSuccess('')
  }

  async function handleUpdate(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/departments/staff/${editingStaff.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: editingStaff.name.trim(),
            email: editingStaff.email.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update staff.')
      }

      setEditingStaff(null)
      setSuccess('Staff details updated successfully!')
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  function startPasswordReset(member) {
    setResettingStaff(member)
    setNewPassword('')
    setEditingStaff(null)
    setError('')
    setSuccess('')
  }

  async function handlePasswordReset(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    if (!window.confirm(
      `Are you sure you want to reset the password for ${resettingStaff.name}?`
    )) {
      return
    }

    setResetting(true)

    try {
      const response = await fetch(
        `${API_URL}/departments/staff/${resettingStaff.id}/password`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            new_password: newPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to reset staff password.')
      }

      setSuccess(
        `Password reset successfully for ${resettingStaff.name}!`
      )

      setResettingStaff(null)
      setNewPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setResetting(false)
    }
  }

  async function toggleStaffStatus(member) {
    const action = member.is_active ? 'deactivate' : 'activate'

    if (!window.confirm(
      `Are you sure you want to ${action} ${member.name}?`
    )) {
      return
    }

    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/departments/staff/${member.id}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Unable to ${action} staff account.`)
      }

      setSuccess(`Staff account ${action}d successfully!`)
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredStaff = staff.filter(member => {
    const query = search.toLowerCase()

    return (
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query)
    )
  })

  function getDepartmentName(departmentId) {
    const department = departments.find(
      item => item.id === departmentId
    )

    return department ? department.name : 'Department unavailable'
  }

  return (
    <section className="staff-page">
      <div className="section-heading">
        <div>
          <h2>Department Staff Management</h2>
          <p>Create, search, update and manage department staff accounts.</p>
        </div>
      </div>

      {error && <p className="login-error">{error}</p>}
      {success && <p className="staff-success">{success}</p>}

      <div className="staff-form-card">
        <div className="staff-form-heading">
          <h3>Create Department Staff Account</h3>
          <p>Enter the staff member's details below.</p>
        </div>

        {loading ? (
          <p>Loading departments...</p>
        ) : (
          <form
            className="staff-form"
            onSubmit={handleSubmit}
            autoComplete="on"
          >
            <div className="staff-form-group">
              <label htmlFor="staff-name">Staff Name</label>
              <input
                id="staff-name"
                type="text"
                name="name"
                placeholder="Enter staff member's name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
                minLength={2}
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="staff-email">Email Address</label>
              <input
                id="staff-email"
                type="email"
                name="username"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="staff-password">Password</label>
              <input
                id="staff-password"
                type="password"
                name="new-password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                minLength={12}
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

      <div className="staff-form-card">
        <div className="staff-form-heading">
          <h3>All Department Staff</h3>
          <p>Manage existing department staff accounts.</p>
        </div>

        <div className="staff-form-group">
          <label htmlFor="staff-search">Search Staff</label>
          <input
            id="staff-search"
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading staff...</p>
        ) : filteredStaff.length === 0 ? (
          <p>No staff members found.</p>
        ) : (
          <div className="staff-list">
            {filteredStaff.map(member => (
              <div className="staff-member-card" key={member.id}>
                <div className="staff-member-details">
                  <h4>{member.name}</h4>
                  <p>{member.email}</p>
                  <p>{getDepartmentName(member.department_id)}</p>

                  <span
                    className={
                      member.is_active
                        ? 'staff-status active'
                        : 'staff-status inactive'
                    }
                  >
                    {member.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="staff-member-actions">
                  <button
                    type="button"
                    onClick={() => startEditing(member)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => startPasswordReset(member)}
                  >
                    Reset Password
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleStaffStatus(member)}
                  >
                    {member.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>

                {resettingStaff?.id === member.id && (
                  <div className="staff-form-card">
                    <div className="staff-form-heading">
                      <h3>Reset Password</h3>
                      <p>
                        Set a new password for {member.name}.
                      </p>
                    </div>

                    <form
                      className="staff-form"
                      onSubmit={handlePasswordReset}
                      autoComplete="on"
                    >
                      <div className="staff-form-group">
                        <label htmlFor={`reset-password-${member.id}`}>
                          New Password
                        </label>

                        <input
                          id={`reset-password-${member.id}`}
                          type="password"
                          name="new-password"
                          placeholder="Enter new password"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          required
                          minLength={12}
                          autoComplete="new-password"
                        />

                        <small>
                          Password must contain at least 12 characters.
                        </small>
                      </div>

                      <button
                        type="submit"
                        className="staff-submit-button"
                        disabled={resetting}
                      >
                        {resetting ? 'Resetting...' : 'Save New Password'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setResettingStaff(null)
                          setNewPassword('')
                          setError('')
                        }}
                        disabled={resetting}
                      >
                        Cancel
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {editingStaff && (
        <div className="staff-form-card">
          <div className="staff-form-heading">
            <h3>Edit Staff Details</h3>
          </div>

          <form className="staff-form" onSubmit={handleUpdate}>
            <div className="staff-form-group">
              <label htmlFor="edit-staff-name">Staff Name</label>
              <input
                id="edit-staff-name"
                value={editingStaff.name}
                onChange={e =>
                  setEditingStaff({
                    ...editingStaff,
                    name: e.target.value
                  })
                }
                required
                minLength={2}
              />
            </div>

            <div className="staff-form-group">
              <label htmlFor="edit-staff-email">Email Address</label>
              <input
                id="edit-staff-email"
                type="email"
                value={editingStaff.email}
                onChange={e =>
                  setEditingStaff({
                    ...editingStaff,
                    email: e.target.value
                  })
                }
                required
              />
            </div>

            <button type="submit" className="staff-submit-button">
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => setEditingStaff(null)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </section>
  )
}

export default ManageStaff
