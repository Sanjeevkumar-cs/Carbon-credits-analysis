const PAGE_NAMES = {
  dashboard: 'Dashboard',
  records: 'Emission Records',
  upload: 'Upload Data',
  audit: 'Audit Trail',
}

export default function Header({ user, page }) {
  return (
    <div className="header">
      <h2>{PAGE_NAMES[page] || 'Dashboard'}</h2>
      <div className="header-user">
        <div className="header-avatar">
          {user?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <span>{user?.username || 'Analyst'}</span>
      </div>
    </div>
  )
}
