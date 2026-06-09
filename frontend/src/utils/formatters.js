export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const cgpaColor = (cgpa) => {
  if (cgpa >= 9) return 'success'
  if (cgpa >= 7.5) return 'primary'
  if (cgpa >= 6) return 'warning'
  return 'danger'
}

export const attendanceColor = (pct) => {
  if (pct >= 85) return 'success'
  if (pct >= 75) return 'warning'
  return 'danger'
}

export const feeStatusColor = (status) => {
  if (status === 'Paid') return 'success'
  if (status === 'Partial') return 'warning'
  return 'danger'
}

export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

export const DEPARTMENTS = [
  'Computer Science', 'Information Science',
  'Electronics', 'Mechanical', 'Civil', 'MBA',
]

export const DEPT_COLORS = {
  'Computer Science': '#1976D2',
  'Information Science': '#388E3C',
  'Electronics': '#F57C00',
  'Mechanical': '#7B1FA2',
  'Civil': '#D32F2F',
  'MBA': '#0288D1',
}
