
import { useMemo } from 'react'

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from 'react-leaflet'

import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'

import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'

// Priority colours
const PRIORITY_COLORS = {
  critical: '#dc2626',
  high: '#f97316',
  medium: '#2563eb',
  low: '#16a34a',
}

// Create a custom coloured complaint marker
function createComplaintIcon(count, priority) {
  const color =
    PRIORITY_COLORS[priority] || '#64748b'

  return L.divIcon({
    className: 'complaint-map-marker',
    html: `
      <div style="
        width: ${count > 1 ? '34px' : '22px'};
        height: ${count > 1 ? '34px' : '22px'};
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
        font-weight: 700;
        box-shadow: 0 2px 7px rgba(0,0,0,0.35);
      ">
        ${count > 1 ? count : ''}
      </div>
    `,
    iconSize: count > 1 ? [34, 34] : [22, 22],
    iconAnchor: count > 1 ? [17, 17] : [11, 11],
  })
}

function IssuesMap({ issues = [], onViewDetails }) {

  // Keep complaints with valid GPS coordinates
  const validIssues = useMemo(() => {
    return issues.filter(issue => {
      if (
        issue.latitude == null ||
        issue.longitude == null
      ) {
        return false
      }

      const latitude = Number(issue.latitude)
      const longitude = Number(issue.longitude)

      return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180
      )
    })
  }, [issues])

  // Group complaints having identical GPS coordinates
  const groupedIssues = useMemo(() => {
    const groups = {}

    validIssues.forEach(issue => {
      const latitude = Number(issue.latitude)
      const longitude = Number(issue.longitude)

      const key =
        `${latitude.toFixed(6)},${longitude.toFixed(6)}`

      if (!groups[key]) {
        groups[key] = {
          latitude,
          longitude,
          issues: [],
        }
      }

      groups[key].issues.push(issue)
    })

    return Object.values(groups)
  }, [validIssues])

  // Determine the highest priority in each group
  const priorityOrder = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  }

  function getHighestPriority(groupIssues) {
    return groupIssues.reduce((highest, issue) => {
      const current =
        (issue.priority || 'medium').toLowerCase()

      return (
        (priorityOrder[current] || 0) >
        (priorityOrder[highest] || 0)
      )
        ? current
        : highest
    }, 'low')
  }

  // Calculate map centre
  const center = useMemo(() => {
    if (validIssues.length === 0) {
      return [17.385, 78.4867]
    }

    const latitude =
      validIssues.reduce(
        (sum, issue) => sum + Number(issue.latitude),
        0
      ) / validIssues.length

    const longitude =
      validIssues.reduce(
        (sum, issue) => sum + Number(issue.longitude),
        0
      ) / validIssues.length

    return [latitude, longitude]
  }, [validIssues])

  // Open the existing full issue details page
  function handleViewFullDetails(issueId) {
    if (typeof onViewDetails === 'function') {
      onViewDetails(issueId)
    } else {
      console.error(
        'onViewDetails callback is missing. Check App.jsx.'
      )
    }
  }

  return (
    <section className="content-card issues-map-page">

      <div className="section-heading">
        <div>
          <h2>Civic Complaint Map</h2>
          <p>
            Explore civic complaints across geographical locations.
          </p>
        </div>
      </div>

      {/* Priority legend */}
      <div className="map-legend">
        <span>
          <i className="legend-dot critical" />
          Critical
        </span>

        <span>
          <i className="legend-dot high" />
          High
        </span>

        <span>
          <i className="legend-dot medium" />
          Medium
        </span>

        <span>
          <i className="legend-dot low" />
          Low
        </span>
      </div>

      {validIssues.length === 0 ? (
        <p className="analytics-note">
          No complaints with valid GPS coordinates are available yet.
        </p>
      ) : (

        <MapContainer
          center={center}
          zoom={15}
          scrollWheelZoom={true}
          style={{
            height: '480px',
            width: '100%',
            borderRadius: '12px',
            zIndex: 1,
          }}
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Cluster nearby complaint locations */}
          <MarkerClusterGroup
            chunkedLoading
            showCoverageOnHover={false}
            spiderfyOnMaxZoom={true}
            maxClusterRadius={45}
          >

            {groupedIssues.map((group, index) => {
              const highestPriority =
                getHighestPriority(group.issues)

              const icon = createComplaintIcon(
                group.issues.length,
                highestPriority
              )

              return (
                <Marker
                  key={`${group.latitude}-${group.longitude}-${index}`}
                  position={[
                    group.latitude,
                    group.longitude,
                  ]}
                  icon={icon}
                >

                  <Popup
                    maxWidth={320}
                    minWidth={260}
                  >

                    <div className="complaint-map-popup">

                      <h3>
                        {group.issues.length} Complaint
                        {group.issues.length > 1 ? 's' : ''}
                        {' '}at this location
                      </h3>

                      <div className="complaint-popup-list">

                        {group.issues.map(issue => (
                          <div
                            key={issue.id}
                            className="complaint-popup-item"
                          >

                            <strong>
                              Issue #{issue.id}
                            </strong>

                            <p>
                              {issue.title || 'Untitled complaint'}
                            </p>

                            <p>
                              <strong>Category:</strong>{' '}
                              {(issue.category || 'other')
                                .replaceAll('_', ' ')}
                            </p>

                            <p>
                              <strong>Priority:</strong>{' '}
                              <span
                                style={{
                                  color:
                                    PRIORITY_COLORS[
                                      (issue.priority || 'medium')
                                        .toLowerCase()
                                    ] || '#64748b',
                                  fontWeight: 700,
                                }}
                              >
                                {issue.priority || 'medium'}
                              </span>
                            </p>

                            <p>
                              <strong>Status:</strong>{' '}
                              {(issue.status || 'reported')
                                .replaceAll('_', ' ')}
                            </p>

                            <p>
                              <strong>Location:</strong>{' '}
                              {issue.location || 'Not provided'}
                            </p>

                            <button
                              type="button"
                              className="view-details-button"
                              onClick={() =>
                                handleViewFullDetails(issue.id)
                              }
                            >
                              View Full Details
                            </button>

                          </div>
                        ))}

                      </div>

                    </div>

                  </Popup>

                </Marker>
              )
            })}

          </MarkerClusterGroup>

        </MapContainer>
      )}

      <p className="analytics-note">
        Showing {validIssues.length} mapped complaints
        across {groupedIssues.length} GPS locations,
        out of {issues.length} total complaints.
        Click a marker or cluster to explore complaints.
      </p>

    </section>
  )
}

export default IssuesMap
