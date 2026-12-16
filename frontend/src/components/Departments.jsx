
import { useEffect, useState } from 'react'
import { getDepartments } from '../services/api'

function Departments({ token }) {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDepartments() {
      try {
        setLoading(true)
        setError('')

        const data = await getDepartments(token)

        // Sort departments by ID in ascending order
        const sortedDepartments = [...data].sort(
          (a, b) => a.id - b.id
        )

        setDepartments(sortedDepartments)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDepartments()
  }, [token])

  if (loading) {
    return (
      <section className="content-card">
        <p>Loading departments...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="content-card">
        <p className="login-error">{error}</p>
      </section>
    )
  }

  return (
    <section className="departments-page">
      <div className="section-heading">
        <div>
          <h2>Government Departments</h2>
          <p>
            View the departments responsible for resolving civic issues.
          </p>
        </div>
      </div>

      <div className="departments-grid">
        {departments.map(department => (
          <div className="department-card" key={department.id}>
            <div className="department-icon">🏢</div>

            <h3>{department.name}</h3>

            <p className="department-description">
              {department.description || 'No description available.'}
            </p>

            <div className="department-details">
              <p>
                <strong>Department ID:</strong> {department.id}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {department.contact_email || 'Contact information unavailable'}
              </p>

              <p>
                <strong>Phone:</strong>{' '}
                {department.contact_phone || 'Contact information unavailable'}
              </p>
            </div>

            <span className="department-status">
              {department.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        ))}

        {departments.length === 0 && (
          <p>No departments found.</p>
        )}
      </div>
    </section>
  )
}

export default Departments
