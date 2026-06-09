import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { changePassword } from '../services/authService'
import { toast } from 'react-toastify'
import { FiLock, FiUser, FiSave } from 'react-icons/fi'

export default function Settings() {
  const { user } = useAuth()
  const [form, setForm] = useState({ old_password: '', new_password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.old_password) e.old_password = 'Current password is required'
    if (!form.new_password || form.new_password.length < 8) e.new_password = 'Minimum 8 characters'
    if (form.new_password !== form.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await changePassword({ old_password: form.old_password, new_password: form.new_password })
      toast.success('Password changed successfully!')
      setForm({ old_password: '', new_password: '', confirm: '' })
      setErrors({})
    } catch (err) {
      const errs = err.response?.data
      if (errs?.old_password) setErrors(prev => ({ ...prev, old_password: errs.old_password[0] }))
      else toast.error('Failed to change password.')
    } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="mb-4">
        <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>Settings</h4>
        <p style={{ color: '#888', fontSize: 13, margin: 0 }}>Manage your account settings</p>
      </div>

      <div className="row g-3">
        {/* Profile Card */}
        <div className="col-lg-4">
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', textAlign: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, #1a237e, #1976d2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontWeight: 700, color: '#fff',
              margin: '0 auto 16px',
            }}>
              {user?.full_name?.[0] || user?.username?.[0]?.toUpperCase()}
            </div>
            <h5 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 4 }}>{user?.full_name || user?.username}</h5>
            <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>{user?.email}</div>
            <span style={{
              background: '#e8f5e9', color: '#2e7d32',
              padding: '4px 14px', borderRadius: 20,
              fontSize: 12, fontWeight: 600, textTransform: 'capitalize',
            }}>
              {user?.role}
            </span>
            <div style={{ marginTop: 20, padding: '16px', background: '#f8f9fa', borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#666', marginBottom: 8 }}>
                <span>Username</span><span style={{ fontWeight: 600, color: '#1a237e' }}>{user?.username}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#666' }}>
                <span>Role</span><span style={{ fontWeight: 600, color: '#1a237e', textTransform: 'capitalize' }}>{user?.role}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="col-lg-8">
          <div style={{ background: '#fff', borderRadius: 16, padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20, paddingBottom: 10, borderBottom: '2px solid #e3f2fd' }}>
              <FiLock className="me-2" />Change Password
            </h6>
            <form onSubmit={handleSubmit} noValidate>
              {[
                { key: 'old_password', label: 'Current Password', placeholder: 'Enter current password' },
                { key: 'new_password', label: 'New Password', placeholder: 'Minimum 8 characters' },
                { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
              ].map(({ key, label, placeholder }) => (
                <div className="mb-3" key={key}>
                  <label className="form-label" style={{ fontSize: 13, fontWeight: 600 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <FiLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
                    <input
                      type="password"
                      className={`form-control ${errors[key] ? 'is-invalid' : ''}`}
                      style={{ paddingLeft: 36, borderRadius: 10 }}
                      placeholder={placeholder}
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      autoComplete="new-password"
                    />
                    {errors[key] && <div className="invalid-feedback">{errors[key]}</div>}
                  </div>
                </div>
              ))}
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ borderRadius: 10, fontWeight: 700, minWidth: 180 }}>
                {saving ? <span className="spinner-border spinner-border-sm me-2" /> : <FiSave className="me-2" />}
                {saving ? 'Saving...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
