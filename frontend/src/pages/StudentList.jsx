import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiEye, FiEdit2, FiTrash2, FiUserCheck, FiUserX } from 'react-icons/fi'
import { useStudents } from '../hooks/useStudents'
import { deleteStudent, activateStudent } from '../services/studentService'
import SearchFilter from '../components/SearchFilter'
import Pagination from '../components/Pagination'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate, cgpaColor, attendanceColor, feeStatusColor } from '../utils/formatters'

export default function StudentList() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [filterParams, setFilterParams] = useState({})
  const [confirm, setConfirm] = useState(null)

  const { students, count, loading, params, setParams, refetch } = useStudents({ page, page_size: 10 })
  const totalPages = Math.ceil(count / 10)

  const handleFilter = (fp) => {
    setPage(1)
    setParams({ ...fp, page: 1, page_size: 10 })
    setFilterParams(fp)
  }

  const handlePageChange = (p) => {
    setPage(p)
    setParams(prev => ({ ...prev, page: p }))
  }

  const handleDeactivate = async (id) => {
    try {
      await deleteStudent(id)
      toast.success('Student deactivated')
      refetch()
    } catch { toast.error('Failed to deactivate') }
    setConfirm(null)
  }

  const handleActivate = async (id) => {
    try {
      await activateStudent(id)
      toast.success('Student activated')
      refetch()
    } catch { toast.error('Failed to activate') }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>Students</h4>
          <p style={{ color: '#888', fontSize: 13, margin: 0 }}>{count} total records</p>
        </div>
        <Link to="/students/add" className="btn btn-primary btn-sm" style={{ borderRadius: 8, fontWeight: 600 }}>
          + Add Student
        </Link>
      </div>

      <SearchFilter onFilter={handleFilter} />

      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        {loading ? <LoadingSpinner /> : (
          <>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['ID','Name','Department','Year/Sem','CGPA','Attendance','Fee','Status','Actions'].map(h => (
                      <th key={h} style={{ fontSize: 12, fontWeight: 700, padding: '12px 16px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr><td colSpan={9} className="text-center py-4 text-muted">No students found.</td></tr>
                  ) : students.map(s => (
                    <tr key={s.id} style={{ fontSize: 13 }}>
                      <td style={{ padding: '12px 16px' }}>
                        <code style={{ fontSize: 12, background: '#f0f4ff', padding: '2px 6px', borderRadius: 4 }}>{s.student_id}</code>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: '#e3f2fd', color: '#1976d2',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 13, flexShrink: 0,
                          }}>
                            {s.full_name[0]}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                            <div style={{ fontSize: 11, color: '#888' }}>{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className="badge" style={{ background: '#e8f5e9', color: '#2e7d32', fontSize: 11 }}>
                          {s.department}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        Year {s.year} / Sem {s.semester}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge bg-${cgpaColor(s.cgpa)}`}>{s.cgpa?.toFixed(2)}</span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge bg-${attendanceColor(s.attendance_percentage)}`}>
                          {s.attendance_percentage?.toFixed(1)}%
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge bg-${feeStatusColor(s.fee_status)}`}>{s.fee_status}</span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span className={`badge bg-${s.is_active ? 'success' : 'secondary'}`}>
                          {s.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div className="d-flex gap-1">
                          <button className="btn btn-xs btn-outline-primary" style={{ padding: '3px 7px' }}
                            onClick={() => navigate(`/students/${s.id}`)}>
                            <FiEye size={13} />
                          </button>
                          <button className="btn btn-xs btn-outline-warning" style={{ padding: '3px 7px' }}
                            onClick={() => navigate(`/students/${s.id}/edit`)}>
                            <FiEdit2 size={13} />
                          </button>
                          {s.is_active ? (
                            <button className="btn btn-xs btn-outline-danger" style={{ padding: '3px 7px' }}
                              onClick={() => setConfirm({ id: s.id, name: s.full_name })}>
                              <FiUserX size={13} />
                            </button>
                          ) : (
                            <button className="btn btn-xs btn-outline-success" style={{ padding: '3px 7px' }}
                              onClick={() => handleActivate(s.id)}>
                              <FiUserCheck size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 16px', borderTop: '1px solid #f0f0f0' }}>
              <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        show={!!confirm}
        title="Deactivate Student"
        message={`Deactivate ${confirm?.name}? They can be reactivated later.`}
        onConfirm={() => handleDeactivate(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </div>
  )
}
