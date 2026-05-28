import { useState, useEffect } from 'react'
import { getAuditLogs, getRecords } from '../api'

export default function AuditLog() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterAction, setFilterAction] = useState('')

  useEffect(() => {
    getAuditLogs()
      .then((data) => {
        setLogs(data.results || data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = filterAction
    ? logs.filter((l) => l.action === filterAction)
    : logs

  return (
    <div className="data-card">
      <div className="data-card-header">
        <h3>Audit Trail</h3>
        <div className="table-controls">
          <select className="filter-select" value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
            <option value="">All Actions</option>
            <option value="CREATED">Created</option>
            <option value="APPROVED">Approved</option>
            <option value="FLAGGED">Flagged</option>
            <option value="REJECTED">Rejected</option>
            <option value="UPDATED">Updated</option>
            <option value="NOTE_ADDED">Note Added</option>
          </select>
        </div>
      </div>
      <div className="data-card-body">
        {loading ? (
          <div className="empty-state"><h3>Loading...</h3></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><h3>No audit logs</h3></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Record ID</th>
                <th>Old Value</th>
                <th>New Value</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(log.created_at).toLocaleString()}</td>
                  <td>{log.user_name || '-'}</td>
                  <td><span className={`badge badge-${log.action === 'APPROVED' ? 'approved' : log.action === 'FLAGGED' || log.action === 'REJECTED' ? 'flagged' : 'pending'}`}>{log.action}</span></td>
                  <td>{log.emission_record ? `#${log.emission_record}` : '-'}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.old_value || '-'}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.new_value || '-'}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
