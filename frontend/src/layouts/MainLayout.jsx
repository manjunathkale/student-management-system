import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import {
  FiGrid, FiUsers, FiPlusCircle, FiFileText,
  FiActivity, FiSettings, FiLogOut, FiMenu, FiX,
  FiChevronRight, FiBell, FiUser
} from 'react-icons/fi'

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { path: '/students', label: 'Students', icon: FiUsers },
  { path: '/students/add', label: 'Add Student', icon: FiPlusCircle },
  { path: '/reports', label: 'Reports', icon: FiFileText },
  { path: '/logs', label: 'Activity Logs', icon: FiActivity },
  { path: '/settings', label: 'Settings', icon: FiSettings },
]

export default function MainLayout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  const sidebarWidth = collapsed ? 70 : 240

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="d-lg-none"
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: sidebarWidth,
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #1a237e 0%, #283593 60%, #1976d2 100%)',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 1000,
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
        transform: mobileOpen ? 'translateX(0)' : undefined,
      }}
        className={`d-none d-lg-flex ${mobileOpen ? 'd-flex' : ''}`}
      >
        {/* Logo */}
        <div style={{
          padding: collapsed ? '20px 14px' : '20px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, fontWeight: 700, fontSize: 18
          }}>S</div>
          {!collapsed && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>Student MS</div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>Management System</div>
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {NAV.map(({ path, label, icon: Icon }) => {
            const active = isActive(path)
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : ''}
                style={{
                  display: 'flex', alignItems: 'center',
                  gap: 14, padding: collapsed ? '12px 17px' : '12px 20px',
                  color: active ? '#fff' : 'rgba(255,255,255,0.7)',
                  textDecoration: 'none',
                  background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
                  borderLeft: active ? '3px solid #64b5f6' : '3px solid transparent',
                  transition: 'all 0.2s',
                  fontSize: 14, fontWeight: active ? 600 : 400,
                  margin: '2px 0',
                }}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
                {!collapsed && active && <FiChevronRight size={14} style={{ marginLeft: 'auto' }} />}
              </Link>
            )
          })}
        </nav>

        {/* User & Collapse */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '12px' }}>
          {!collapsed && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px', borderRadius: 8,
              background: 'rgba(255,255,255,0.1)', marginBottom: 10,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: '#64b5f6', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 14, flexShrink: 0,
              }}>
                {user?.full_name?.[0] || user?.username?.[0]?.toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.full_name || user?.username}
                </div>
                <div style={{ fontSize: 11, opacity: 0.7, textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '10px', border: 'none', borderRadius: 8,
              background: 'rgba(255,255,255,0.1)', color: '#ffcdd2',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              gap: 10, fontSize: 14, justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            <FiLogOut size={16} />{!collapsed && 'Logout'}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="d-none d-lg-flex"
          style={{
            position: 'absolute', top: 22, right: -13,
            width: 26, height: 26, borderRadius: '50%',
            background: '#1976d2', border: '2px solid #fff',
            cursor: 'pointer', alignItems: 'center', justifyContent: 'center',
            color: '#fff', padding: 0,
          }}
        >
          {collapsed ? <FiChevronRight size={12} /> : <FiX size={12} />}
        </button>
      </aside>

      {/* Main content */}
      <div style={{ marginLeft: sidebarWidth, flex: 1, display: 'flex', flexDirection: 'column', transition: 'margin-left 0.25s ease' }}
        className="main-content-shift">

        {/* Topbar */}
        <header style={{
          height: 60, background: '#fff', borderBottom: '1px solid #e0e0e0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', position: 'sticky', top: 0, zIndex: 100,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="d-lg-none btn btn-sm btn-outline-secondary"
              onClick={() => setMobileOpen(true)}
              style={{ padding: '4px 8px' }}
            >
              <FiMenu size={18} />
            </button>
            <div>
              <h6 style={{ margin: 0, fontWeight: 700, color: '#1a237e', fontSize: 15 }}>
                {NAV.find(n => isActive(n.path))?.label || 'Student Management'}
              </h6>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{
              padding: '3px 10px', borderRadius: 20,
              background: '#e8f5e9', color: '#2e7d32',
              fontSize: 12, fontWeight: 600, textTransform: 'capitalize'
            }}>
              {user?.role}
            </span>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: '#1976d2', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, cursor: 'pointer'
            }}>
              {user?.full_name?.[0] || user?.username?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
