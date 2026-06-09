import { useState } from 'react'
import { FiSearch, FiFilter, FiX } from 'react-icons/fi'
import { DEPARTMENTS } from '../utils/formatters'

export default function SearchFilter({ onFilter }) {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [feeStatus, setFeeStatus] = useState('')
  const [year, setYear] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const apply = () => {
    const p = {}
    if (search) p.search = search
    if (dept) p.department = dept
    if (feeStatus) p.fee_status = feeStatus
    if (year) p.year = year
    onFilter(p)
  }

  const reset = () => {
    setSearch(''); setDept(''); setFeeStatus(''); setYear('')
    onFilter({})
  }

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div className="d-flex gap-2 flex-wrap">
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
          <input
            className="form-control form-control-sm"
            style={{ paddingLeft: 32 }}
            placeholder="Search by name, email, ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && apply()}
          />
        </div>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowFilters(f => !f)}>
          <FiFilter size={14} className="me-1" />Filters
        </button>
        <button className="btn btn-sm btn-primary" onClick={apply}>
          <FiSearch size={14} className="me-1" />Search
        </button>
        <button className="btn btn-sm btn-outline-danger" onClick={reset}>
          <FiX size={14} />
        </button>
      </div>

      {showFilters && (
        <div className="row g-2 mt-2">
          <div className="col-md-3 col-6">
            <select className="form-select form-select-sm" value={dept} onChange={e => setDept(e.target.value)}>
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="col-md-3 col-6">
            <select className="form-select form-select-sm" value={feeStatus} onChange={e => setFeeStatus(e.target.value)}>
              <option value="">All Fee Status</option>
              <option>Paid</option><option>Pending</option><option>Partial</option>
            </select>
          </div>
          <div className="col-md-3 col-6">
            <select className="form-select form-select-sm" value={year} onChange={e => setYear(e.target.value)}>
              <option value="">All Years</option>
              <option value="1">1st Year</option><option value="2">2nd Year</option>
              <option value="3">3rd Year</option><option value="4">4th Year</option>
            </select>
          </div>
        </div>
      )}
    </div>
  )
}
