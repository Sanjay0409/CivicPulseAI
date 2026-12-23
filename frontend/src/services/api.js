const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

// Login
export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Login failed')
  }

  return data
}

// Register a new citizen
export async function registerUser(name, email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Registration failed')
  }

  return data
}

// Get current user's profile
export async function getMyProfile(token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch profile')
  }

  return data
}

// Update current user's profile
export async function updateMyProfile(profileData, token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update profile')
  }

  return data
}

// Change current user's password
export async function changeMyPassword(
  currentPassword,
  newPassword,
  token
) {
  const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to change password')
  }

  return data
}

// Get issues
export async function getIssues(token, role) {
  const endpoint = role === 'citizen' ? '/issues/my' : '/issues/'

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch issues')
  }

  return data
}

// Get departments
export async function getDepartments(token) {
  const response = await fetch(`${API_BASE_URL}/departments/`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch departments')
  }

  return data
}

// Upload a complaint image
export async function uploadIssueImage(imageFile, token) {
  const formData = new FormData()
  formData.append('file', imageFile)

  const response = await fetch(`${API_BASE_URL}/issues/upload-image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to upload issue image')
  }

  return data.image_url
}

// Create a new civic issue
export async function createIssue(issueData, token) {
  const response = await fetch(`${API_BASE_URL}/issues/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(issueData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to submit issue')
  }

  return data
}

// Get issue details
export async function getIssueDetails(issueId, token) {
  const response = await fetch(`${API_BASE_URL}/issues/${issueId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch issue details')
  }

  return data
}

// Get issue history
export async function getIssueHistory(issueId, token) {
  const response = await fetch(
    `${API_BASE_URL}/issues/${issueId}/history`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch issue history')
  }

  return data
}

// Update issue status
export async function updateIssueStatus(issueId, newStatus, remarks, token) {
  const response = await fetch(
    `${API_BASE_URL}/issues/${issueId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        new_status: newStatus,
        remarks: remarks,
      }),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to update issue status')
  }

  return data
}

// Get average resolution time (Admin only)
export async function getAverageResolutionTime(token) {
  const response = await fetch(
    `${API_BASE_URL}/issues/analytics/resolution-time`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.detail || 'Failed to fetch average resolution time'
    )
  }

  return data
}