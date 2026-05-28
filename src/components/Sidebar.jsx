export default function Sidebar({ page, onNavigate, onLogout }) {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'records', label: 'Emission Records', icon: '📋' },
    { id: 'upload', label: 'Upload Data', icon: '📤' },
    { id: 'audit', label: 'Audit Trail', icon: '📜' },
  ]

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>Breathe ESG</h1>
        <div className="subtitle">Carbon Analytics</div>
      </div>
      <div className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div className="sidebar-footer">
        <button className="nav-item logout" onClick={onLogout}>
          <span className="nav-icon">🚪</span>
          Sign out
        </button>
      </div>
    </div>
  )
}
