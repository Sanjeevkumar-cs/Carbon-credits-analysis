import { useState } from 'react'
import Dashboard from './components/Dashboard'
import RecordsTable from './components/RecordsTable'
import Upload from './components/Upload'
import AuditLog from './components/AuditLog'
import './App.css'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'records', label: 'Emission Records', icon: '📋' },
  { id: 'upload', label: 'Upload Data', icon: '📤' },
  { id: 'audit', label: 'Audit Trail', icon: '📜' },
]

const PAGE_NAMES = {
  dashboard: 'Dashboard',
  records: 'Emission Records',
  upload: 'Upload Data',
  audit: 'Audit Trail',
}

function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <div className="app-layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Breathe ESG</h1>
          <div className="subtitle">Carbon Analytics</div>
        </div>
        <div className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="main-area">
        <div className="header">
          <h2>{PAGE_NAMES[page] || 'Dashboard'}</h2>
        </div>
        <div className="content">
          {page === 'dashboard' && <Dashboard />}
          {page === 'records' && <RecordsTable />}
          {page === 'upload' && <Upload />}
          {page === 'audit' && <AuditLog />}
        </div>
      </div>
    </div>
  )
}

export default App
