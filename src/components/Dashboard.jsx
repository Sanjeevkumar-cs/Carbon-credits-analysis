import { useState, useEffect } from 'react'
import { getDashboardStats } from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="empty-state"><h3>Loading dashboard...</h3></div>
  if (!stats) return <div className="empty-state"><h3>No data available</h3></div>

  const formatCO2 = (kg) => {
    if (!kg) return '0'
    if (kg > 1000000) return `${(kg / 1000000).toFixed(1)}t`
    return `${Math.round(kg).toLocaleString()} kg`
  }

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Records</div>
          <div className="stat-value">{stats.total_records}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Review</div>
          <div className="stat-value pending">{stats.pending_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Approved</div>
          <div className="stat-value approved">{stats.approved_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Flagged</div>
          <div className="stat-value flagged">{stats.flagged_count}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total CO₂</div>
          <div className="stat-value co2">{formatCO2(stats.total_co2_kg)}</div>
          <div className="stat-sub">CO₂ equivalent</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Scope Breakdown</div>
          <div style={{ marginTop: 8, fontSize: 13 }}>
            <div>Scope 1: {formatCO2(stats.scope1_kg)}</div>
            <div>Scope 2: {formatCO2(stats.scope2_kg)}</div>
            <div>Scope 3: {formatCO2(stats.scope3_kg)}</div>
          </div>
        </div>
      </div>

      <div className="data-card">
        <div className="data-card-header">
          <h3>Recent Uploads</h3>
        </div>
        <div className="data-card-body">
          {stats.recent_uploads?.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Source</th>
                  <th>File</th>
                  <th>Status</th>
                  <th>Success</th>
                  <th>Failed</th>
                  <th>Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_uploads.map((u) => (
                  <tr key={u.id}>
                    <td><span className="badge badge-pending">{u.source_type}</span></td>
                    <td>{u.filename}</td>
                    <td><span className={`badge badge-${u.status === 'COMPLETED' ? 'approved' : 'pending'}`}>{u.status}</span></td>
                    <td>{u.success_rows}</td>
                    <td>{u.failed_rows}</td>
                    <td>{new Date(u.uploaded_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state"><p>No uploads yet</p></div>
          )}
        </div>
      </div>
    </div>
  )
}
