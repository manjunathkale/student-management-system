import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import { FiUser, FiLock, FiLogIn } from 'react-icons/fi'
import AuthLayout from '../layouts/AuthLayout'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.username) e.username = 'Username is required'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await login(form.username, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid credentials. Please try again.'
      toast.error(msg)
      setErrors({ general: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Card */}
        <div style={{
          background: '#fff', borderRadius: 20, padding: '40px 36px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}>
          {/* Header */}
          <div className="text-center mb-4">
            <div style={{
              width: 64, height: 64, borderRadius: 18, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #1a237e, #1976d2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#fff', fontSize: 28, fontWeight: 800 }}>S</span>
            </div>
            <h4 style={{ fontWeight: 800, color: '#1a237e', marginBottom: 4 }}>Student Management</h4>
            <p style={{ color: '#888', fontSize: 14, marginBottom: 0 }}>Sign in to your account</p>
          </div>

          {errors.general && (
            <div className="alert alert-danger py-2 px-3 mb-3" style={{ borderRadius: 10, fontSize: 13 }}>
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label fw-600" style={{ fontSize: 13, fontWeight: 600 }}>Username</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
                <input
                  className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                  style={{ paddingLeft: 36, borderRadius: 10, height: 44 }}
                  placeholder="Enter username"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  autoComplete="username"
                />
                {errors.username && <div className="invalid-feedback">{errors.username}</div>}
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label" style={{ fontSize: 13, fontWeight: 600 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
                <input
                  type="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  style={{ paddingLeft: 36, borderRadius: 10, height: 44 }}
                  placeholder="Enter password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="current-password"
                />
                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
              </div>
            </div>

            <button
              type="submit"
              className="btn w-100"
              disabled={loading}
              style={{
                height: 46, borderRadius: 10, fontWeight: 700, fontSize: 15,
                background: 'linear-gradient(135deg, #1a237e, #1976d2)',
                color: '#fff', border: 'none',
              }}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" />
              ) : (
                <FiLogIn className="me-2" />
              )}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{
            marginTop: 24, padding: '12px 16px', background: '#f8f9fa',
            borderRadius: 10, fontSize: 12, color: '#666'
          }}>
            <div className="fw-bold mb-1" style={{ color: '#1a237e' }}>Demo Credentials</div>
            <div>Admin: <code>admin</code> / <code>Admin@1234</code></div>
            <div>Staff: <code>staff</code> / <code>Staff@1234</code></div>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
