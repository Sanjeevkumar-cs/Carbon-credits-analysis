const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };
  const res = await fetch(`${API_BASE}${endpoint}`, config);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

export function getDashboardStats() {
  return request('/dashboard/stats/');
}

export function getRecords(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/records/?${query}`);
}

export function reviewRecord(id, action, notes = '') {
  return request(`/records/${id}/review_action/`, {
    method: 'POST',
    body: JSON.stringify({ action, notes }),
  });
}

export function editRecord(id, data) {
  return request(`/records/${id}/edit/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function bulkAction(ids, action, notes = '') {
  return request('/records/bulk_action/', {
    method: 'POST',
    body: JSON.stringify({ ids, action, notes }),
  });
}

export async function uploadFile(sourceType, file) {
  const formData = new FormData();
  formData.append('source_type', sourceType);
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/records/upload/`, {
    method: 'POST',
    body: formData,
  });
  return res.json();
}

export function getAuditLogs(recordId = '') {
  const query = recordId ? `?record_id=${recordId}` : '';
  return request(`/audit-logs/${query}`);
}
