import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { toast } from 'react-toastify'
import { createStudent, updateStudent, getStudent } from '../services/studentService'
import { studentSchema } from '../utils/validators'
import { DEPARTMENTS } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import { FiSave, FiArrowLeft } from 'react-icons/fi'

const COURSES = {
  'Computer Science': ['B.Tech CSE', 'B.Tech CSE (AI&ML)', 'B.Tech CSE (Data Science)', 'M.Tech CSE'],
  'Information Science': ['B.Tech ISE', 'B.Tech ISE (Cyber Security)', 'M.Tech ISE'],
  'Electronics': ['B.Tech ECE', 'B.Tech EEE', 'M.Tech VLSI'],
  'Mechanical': ['B.Tech Mechanical', 'B.Tech Mechatronics', 'M.Tech Thermal'],
  'Civil': ['B.Tech Civil', 'B.Tech Environmental', 'M.Tech Structural'],
  'MBA': ['MBA (Finance)', 'MBA (HR)', 'MBA (Marketing)', 'MBA (Operations)'],
}

const Field = ({ label, error, required, children }) => (
  <div className="mb-3">
    <label className="form-label" style={{ fontSize: 12, fontWeight: 600, color: '#444', textTransform: 'uppercase', letterSpacing: 0.3 }}>
      {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
    </label>
    {children}
    {error && <div style={{ fontSize: 12, color: '#d32f2f', marginTop: 3 }}>{error}</div>}
  </div>
)

export default function StudentForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [picPreview, setPicPreview] = useState(null)
  const [availableCourses, setAvailableCourses] = useState([])

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(studentSchema),
    defaultValues: { fee_status: 'Pending', gender: 'Male', semester: '1', year: '1' }
  })

  const watchDept = watch('department')

  useEffect(() => {
    if (watchDept) setAvailableCourses(COURSES[watchDept] || [])
  }, [watchDept])

  useEffect(() => {
    if (!isEdit) return
    getStudent(id).then(({ data }) => {
      const fields = { ...data }
      if (data.date_of_birth) fields.date_of_birth = data.date_of_birth
      if (data.admission_date) fields.admission_date = data.admission_date
      reset(fields)
      if (data.profile_picture) setPicPreview(`http://127.0.0.1:8000${data.profile_picture}`)
      setAvailableCourses(COURSES[data.department] || [])
    }).finally(() => setLoading(false))
  }, [id, isEdit, reset])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => {
        if (k === 'profile_picture') return
        if (v !== null && v !== undefined) fd.append(k, v)
      })
      const pic = data.profile_picture?.[0]
      if (pic) fd.append('profile_picture', pic)

      if (isEdit) {
        await updateStudent(id, fd)
        toast.success('Student updated successfully!')
      } else {
        await createStudent(fd)
        toast.success('Student added successfully!')
      }
      navigate('/students')
    } catch (err) {
      const errs = err.response?.data
      if (errs) {
        Object.entries(errs).forEach(([k, v]) => toast.error(`${k}: ${Array.isArray(v) ? v[0] : v}`))
      } else {
        toast.error('Failed to save student.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>
            {isEdit ? '✏️ Edit Student' : '➕ Add New Student'}
          </h4>
          <p style={{ color: '#888', fontSize: 13, margin: 0 }}>
            {isEdit ? 'Update student information' : 'Fill in the details to add a new student'}
          </p>
        </div>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)} style={{ borderRadius: 8 }}>
          <FiArrowLeft className="me-1" />Back
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Personal Info */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
          <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20, paddingBottom: 10, borderBottom: '2px solid #e3f2fd' }}>
            👤 Personal Information
          </h6>
          <div className="row g-3">
            <div className="col-md-6">
              <Field label="Full Name" error={errors.full_name?.message} required>
                <input className={`form-control ${errors.full_name ? 'is-invalid' : ''}`} placeholder="e.g. Aarav Sharma" {...register('full_name')} />
              </Field>
            </div>
            <div className="col-md-6">
              <Field label="Email Address" error={errors.email?.message} required>
                <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} placeholder="student@college.edu" {...register('email')} />
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Phone Number" error={errors.phone_number?.message} required>
                <input className={`form-control ${errors.phone_number ? 'is-invalid' : ''}`} placeholder="10-digit mobile" {...register('phone_number')} />
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Gender" error={errors.gender?.message} required>
                <select className={`form-select ${errors.gender ? 'is-invalid' : ''}`} {...register('gender')}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Date of Birth" error={errors.date_of_birth?.message} required>
                <input type="date" className={`form-control ${errors.date_of_birth ? 'is-invalid' : ''}`} {...register('date_of_birth')} />
              </Field>
            </div>
            <div className="col-12">
              <Field label="Address" error={errors.address?.message} required>
                <textarea className={`form-control ${errors.address ? 'is-invalid' : ''}`} rows={2} placeholder="Full address..." {...register('address')} />
              </Field>
            </div>
            <div className="col-md-6">
              <Field label="Profile Picture" error={errors.profile_picture?.message}>
                {picPreview && (
                  <div className="mb-2">
                    <img src={picPreview} alt="Preview" style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e3f2fd' }} />
                  </div>
                )}
                <input type="file" className="form-control" accept="image/*"
                  {...register('profile_picture')}
                  onChange={e => {
                    const f = e.target.files[0]
                    if (f) setPicPreview(URL.createObjectURL(f))
                    register('profile_picture').onChange(e)
                  }}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* Academic Info */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
          <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20, paddingBottom: 10, borderBottom: '2px solid #e3f2fd' }}>
            🎓 Academic Information
          </h6>
          <div className="row g-3">
            <div className="col-md-4">
              <Field label="Department" error={errors.department?.message} required>
                <select className={`form-select ${errors.department ? 'is-invalid' : ''}`} {...register('department')}>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Course" error={errors.course?.message} required>
                <select className={`form-select ${errors.course ? 'is-invalid' : ''}`} {...register('course')} disabled={!watchDept}>
                  <option value="">Select Course</option>
                  {availableCourses.map(c => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-2">
              <Field label="Year" error={errors.year?.message} required>
                <select className={`form-select ${errors.year ? 'is-invalid' : ''}`} {...register('year')}>
                  {[1,2,3,4].map(y => <option key={y} value={String(y)}>{y}{['st','nd','rd','th'][y-1]} Year</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-2">
              <Field label="Semester" error={errors.semester?.message} required>
                <select className={`form-select ${errors.semester ? 'is-invalid' : ''}`} {...register('semester')}>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={String(s)}>Sem {s}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-3">
              <Field label="Admission Date" error={errors.admission_date?.message} required>
                <input type="date" className={`form-control ${errors.admission_date ? 'is-invalid' : ''}`} {...register('admission_date')} />
              </Field>
            </div>
            <div className="col-md-3">
              <Field label="CGPA (0.0 – 10.0)" error={errors.cgpa?.message} required>
                <input type="number" step="0.01" min="0" max="10" className={`form-control ${errors.cgpa ? 'is-invalid' : ''}`} placeholder="e.g. 8.50" {...register('cgpa', { valueAsNumber: true })} />
              </Field>
            </div>
            <div className="col-md-3">
              <Field label="Attendance %" error={errors.attendance_percentage?.message} required>
                <input type="number" step="0.1" min="0" max="100" className={`form-control ${errors.attendance_percentage ? 'is-invalid' : ''}`} placeholder="e.g. 87.5" {...register('attendance_percentage', { valueAsNumber: true })} />
              </Field>
            </div>
            <div className="col-md-3">
              <Field label="Fee Status" error={errors.fee_status?.message} required>
                <select className={`form-select ${errors.fee_status ? 'is-invalid' : ''}`} {...register('fee_status')}>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                </select>
              </Field>
            </div>
          </div>
        </div>

        {/* Parent Info */}
        <div style={{ background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
          <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20, paddingBottom: 10, borderBottom: '2px solid #e3f2fd' }}>
            👨‍👩‍👦 Parent / Guardian
          </h6>
          <div className="row g-3">
            <div className="col-md-6">
              <Field label="Parent Name" error={errors.parent_name?.message} required>
                <input className={`form-control ${errors.parent_name ? 'is-invalid' : ''}`} placeholder="Parent full name" {...register('parent_name')} />
              </Field>
            </div>
            <div className="col-md-6">
              <Field label="Parent Contact" error={errors.parent_contact?.message} required>
                <input className={`form-control ${errors.parent_contact ? 'is-invalid' : ''}`} placeholder="10-digit mobile" {...register('parent_contact')} />
              </Field>
            </div>
          </div>
        </div>

        <div className="d-flex gap-3 justify-content-end">
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/students')} style={{ borderRadius: 10, minWidth: 100 }}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ borderRadius: 10, minWidth: 140, fontWeight: 700 }}>
            {saving ? <span className="spinner-border spinner-border-sm me-2" /> : <FiSave className="me-2" />}
            {saving ? 'Saving...' : (isEdit ? 'Update Student' : 'Add Student')}
          </button>
        </div>
      </form>
    </div>
  )
}
