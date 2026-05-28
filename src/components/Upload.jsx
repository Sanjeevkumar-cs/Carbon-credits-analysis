import { useState, useRef } from 'react'
import { uploadFile } from '../api'

export default function Upload() {
  const [sourceType, setSourceType] = useState('SAP')
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const data = await uploadFile(sourceType, file)
      setResult({ type: 'success', data })
    } catch (err) {
      setResult({ type: 'error', message: err.message || 'Upload failed' })
    }
    setLoading(false)
  }

  const sampleFiles = {
    SAP: 'sap_procurement_export.csv',
    UTILITY: 'utility_bills.csv',
    TRAVEL: 'corporate_travel.csv',
  }

  return (
    <div>
      <div className="data-card">
        <div className="data-card-header">
          <h3>Upload Emission Data</h3>
        </div>
        <div className="data-card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Data Source</label>
              <select value={sourceType} onChange={(e) => setSourceType(e.target.value)}>
                <option value="SAP">SAP Procurement (Fuel)</option>
                <option value="UTILITY">Utility Bill (Electricity)</option>
                <option value="TRAVEL">Corporate Travel</option>
              </select>
            </div>

            <div
              className={`upload-zone ${file ? 'has-file' : ''}`}
              onClick={() => fileRef.current?.click()}
            >
              <div className="upload-icon">{file ? '📄' : '📁'}</div>
              {file ? (
                <p><strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)</p>
              ) : (
                <p>Click to select a CSV file or drag it here</p>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.txt"
                hidden
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>

            <div style={{ marginTop: 12 }}>
              <p style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                Sample format: <code>data/{sampleFiles[sourceType]}</code>
              </p>
            </div>

            <div style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primary" disabled={!file || loading}>
                {loading ? 'Uploading & Processing...' : 'Upload & Normalize'}
              </button>
            </div>
          </form>

          {result && (
            <div className={`upload-result ${result.type}`}>
              {result.type === 'success' ? (
                <div>
                  <strong>Upload completed!</strong>
                  <p>Success: {result.data.success} | Failed: {result.data.failed} | Total: {result.data.total}</p>
                  <p>Status: {result.data.status}</p>
                  <p style={{ fontSize: 12, marginTop: 8 }}>Job ID: {result.data.job_id}</p>
                </div>
              ) : (
                <div>
                  <strong>Upload failed:</strong>
                  <p>{result.message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
