import { useEffect, useState, useCallback } from 'react'
import { getActivityLogs } from '../services/reportService'
import LoadingSpinner from '../components/LoadingSpinner'
import Pagination from '../components/Pagination'
import { FiRefreshCw } from 'react-icons/fi'

const METHOD_COLORS = { GET: '#388e3c', POST: '#1976d2', PUT: '#f57c00', PATCH: '#7b1fa2', DELETE: '#d32f2f' }

export default function ActivityLogs() {
  const [logs, setLogs] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ method: '', search: '' })

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: 20 }
      if (filters.method) params.method = filters.method
      if (filters.search) params.search = filters.search
      const { data } = await getActivityLogs(params)
      setLogs(data.results || data)
      setCount(data.count || 0)
    } catch { setLogs([]) }
    finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { fetch() }, [fetch])

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>Activity Logs</h4>
          <p style={{ color: '#888', fontSize: 13, margin: 0 }}>{count} total log entries</p>
        </div>
        <button className="btn btn-sm btn-outline-primary" onClick={fetch} style={{ borderRadius: 8 }}>
          <FiRefreshCw size={14} className="me-1" />Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
        <div className="row g-2">
          <div className="col-md-3 col-6">
            <select className="form-select form-select-sm" value={filters.method}
              onChange={e => { setFilters(f => ({ ...f, method: e.target.value })); setPage(1) }}>
              <option value="">All Methods</option>
              {['GET','POST','PUT','PATCH','DELETE'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="col-md-5">
            <input className="form-control form-control-sm" placeholder="Search by path or username..."
              value={filters.search}
              onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }} />
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        {loading ? <LoadingSpinner /> : (
          <>
            <div className="table-responsive">
              <table className="table table-hover table-sm mb-0">
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['Time','User','Method','Path','Status','IP','Response (ms)'].map(h => (
                      <th key={h} style={{ fontSize: 12, fontWeight: 700, padding: '10px 14px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-4 text-muted">No logs found.</td></tr>
                  ) : logs.map(log => (
                    <tr key={log.id} style={{ fontSize: 12 }}>
                      <td style={{ padding: '8px 14px', whiteSpace: 'nowrap', color: '#666' }}>
                        {new Date(log.timestamp).toLocaleString('en-IN', { hour12: false })}
                      </td>
                      <td style={{ padding: '8px 14px', fontWeight: 600 }}>{log.username}</td>
                      <td style={{ padding: '8px 14px' }}>
                        <span style={{
                          background: `${METHOD_COLORS[log.method] || '#888'}20`,
                          color: METHOD_COLORS[log.method] || '#888',
                          padding: '2px 8px', borderRadius: 6, fontWeight: 700, fontSize: 11,
                        }}>{log.method}</span>
                      </td>
                      <td style={{ padding: '8px 14px', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <code style={{ fontSize: 11 }}>{log.path}</code>
                      </td>
                      <td style={{ padding: '8px 14px' }}>
                        <span style={{
                          background: log.status_code < 300 ? '#e8f5e9' : log.status_code < 400 ? '#fff3e0' : '#ffebee',
                          color: log.status_code < 300 ? '#2e7d32' : log.status_code < 400 ? '#e65100' : '#c62828',
                          padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                        }}>{log.status_code}</span>
                      </td>
                      <td style={{ padding: '8px 14px', color: '#888' }}>{log.ip_address || '—'}</td>
                      <td style={{ padding: '8px 14px', color: log.response_time_ms > 500 ? '#d32f2f' : '#666' }}>
                        {log.response_time_ms?.toFixed(1)}ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '10px 14px', borderTop: '1px solid #f0f0f0' }}>
              <Pagination page={page} totalPages={Math.ceil(count / 20)} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
