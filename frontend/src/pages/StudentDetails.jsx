import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getStudent } from '../services/studentService'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate, cgpaColor, attendanceColor, feeStatusColor } from '../utils/formatters'
import { FiEdit2, FiArrowLeft, FiUser, FiMail, FiPhone, FiMapPin, FiCalendar } from 'react-icons/fi'

const InfoRow = ({ label, value, badge, badgeColor }) => (
  <div style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
    <span style={{ fontSize: 12, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</span>
    {badge ? (
      <span className={`badge bg-${badgeColor}`} style={{ fontSize: 12 }}>{value}</span>
    ) : (
      <span style={{ fontSize: 13, fontWeight: 600, color: '#1a237e', textAlign: 'right' }}>{value || '—'}</span>
    )}
  </div>
)

const Section = ({ title, children }) => (
  <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
    <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 16, paddingBottom: 10, borderBottom: '2px solid #e3f2fd' }}>{title}</h6>
    {children}
  </div>
)

export default function StudentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudent(id).then(({ data }) => setStudent(data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!student) return <div className="alert alert-danger">Student not found.</div>

  const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:8000'

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)} style={{ borderRadius: 8 }}>
          <FiArrowLeft className="me-1" />Back
        </button>
        <Link to={`/students/${id}/edit`} className="btn btn-primary btn-sm" style={{ borderRadius: 8, fontWeight: 600 }}>
          <FiEdit2 className="me-1" />Edit Student
        </Link>
      </div>

      {/* Profile Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1a237e, #1976d2)',
        borderRadius: 16, padding: '28px 32px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap',
        boxShadow: '0 4px 20px rgba(25,118,210,0.3)',
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)',
          border: '3px solid rgba(255,255,255,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, fontWeight: 700, color: '#fff', overflow: 'hidden', flexShrink: 0,
        }}>
          {student.profile_picture
            ? <img src={`${API_BASE}${student.profile_picture}`} alt={student.full_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : student.full_name[0]
          }
        </div>
        <div>
          <h4 style={{ color: '#fff', fontWeight: 800, margin: 0 }}>{student.full_name}</h4>
          <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 }}>
            <code style={{ background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: 6, color: '#fff' }}>
              {student.student_id}
            </code>
            <span className="ms-2">{student.department}</span>
          </div>
          <div className="d-flex gap-2 mt-2 flex-wrap">
            <span className={`badge bg-${student.is_active ? 'success' : 'secondary'}`}>{student.is_active ? 'Active' : 'Inactive'}</span>
            <span className={`badge bg-${feeStatusColor(student.fee_status)}`}>{student.fee_status}</span>
          </div>
        </div>
        <div className="ms-auto d-flex gap-4 flex-wrap">
          {[
            { label: 'CGPA', value: student.cgpa?.toFixed(2), color: cgpaColor(student.cgpa) },
            { label: 'Attendance', value: `${student.attendance_percentage?.toFixed(1)}%`, color: attendanceColor(student.attendance_percentage) },
          ].map(m => (
            <div key={m.label} className="text-center">
              <div style={{ fontSize: 24, fontWeight: 800, color: '#fff' }}>{m.value}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <Section title="📋 Personal Information">
            <InfoRow label="Full Name" value={student.full_name} />
            <InfoRow label="Email" value={student.email} />
            <InfoRow label="Phone" value={student.phone_number} />
            <InfoRow label="Gender" value={student.gender} />
            <InfoRow label="Date of Birth" value={formatDate(student.date_of_birth)} />
            <InfoRow label="Address" value={student.address} />
          </Section>

          <Section title="👨‍👩‍👦 Parent / Guardian">
            <InfoRow label="Parent Name" value={student.parent_name} />
            <InfoRow label="Parent Contact" value={student.parent_contact} />
          </Section>
        </div>

        <div className="col-lg-6">
          <Section title="🎓 Academic Information">
            <InfoRow label="Department" value={student.department} />
            <InfoRow label="Course" value={student.course} />
            <InfoRow label="Year" value={`Year ${student.year}`} />
            <InfoRow label="Semester" value={`Semester ${student.semester}`} />
            <InfoRow label="Admission Date" value={formatDate(student.admission_date)} />
            <InfoRow label="CGPA" value={student.cgpa?.toFixed(2)} badge badgeColor={cgpaColor(student.cgpa)} />
            <InfoRow label="Attendance" value={`${student.attendance_percentage?.toFixed(1)}%`} badge badgeColor={attendanceColor(student.attendance_percentage)} />
            <InfoRow label="Fee Status" value={student.fee_status} badge badgeColor={feeStatusColor(student.fee_status)} />
          </Section>
        </div>
      </div>
    </div>
  )
}
