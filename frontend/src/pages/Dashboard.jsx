import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts'
import { getDashboardStats } from '../services/dashboardService'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatDate, DEPT_COLORS } from '../utils/formatters'

const COLORS = ['#1976d2','#388e3c','#f57c00','#7b1fa2','#d32f2f','#0288d1']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading dashboard..." />
  if (!stats) return <div className="alert alert-danger">Failed to load stats.</div>

  const deptData = stats.department_stats.map(d => ({
    name: d.department.replace(' Science','').replace('Information','Info'),
    students: d.count,
    cgpa: parseFloat(d.avg_cgpa?.toFixed(2) || 0),
  }))

  const pieData = stats.gender_stats.map(g => ({ name: g.gender, value: g.count }))
  const feeData = stats.fee_stats.map(f => ({ name: f.fee_status, value: f.count }))

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 style={{ fontWeight: 800, color: '#1a237e', margin: 0 }}>Dashboard</h4>
          <p style={{ color: '#888', fontSize: 13, margin: 0 }}>Welcome back! Here's an overview.</p>
        </div>
        <Link to="/students/add" className="btn btn-primary btn-sm" style={{ borderRadius: 8, fontWeight: 600 }}>
          + Add Student
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {[
          { title: 'Total Students', value: stats.total_students, icon: '🎓', color: '#1976d2', bg: '#e3f2fd' },
          { title: 'Active Students', value: stats.active_students, icon: '✅', color: '#388e3c', bg: '#e8f5e9' },
          { title: 'Average CGPA', value: stats.avg_cgpa?.toFixed(2), icon: '📊', color: '#f57c00', bg: '#fff3e0' },
          { title: 'Avg Attendance', value: `${stats.avg_attendance?.toFixed(1)}%`, icon: '📅', color: '#7b1fa2', bg: '#f3e5f5' },
          { title: 'Low Attendance', value: stats.low_attendance_count, subtitle: 'Below 75%', icon: '⚠️', color: '#d32f2f', bg: '#ffebee' },
          { title: 'Recent Admissions', value: stats.recent_admissions, subtitle: 'Last 30 days', icon: '🆕', color: '#0288d1', bg: '#e1f5fe' },
        ].map(card => (
          <div key={card.title} className="col-xl-2 col-lg-4 col-md-4 col-sm-6">
            <StatCard {...card} />
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="row g-3 mb-3">
        {/* Dept Bar Chart */}
        <div className="col-lg-8">
          <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20 }}>Students per Department</h6>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="students" name="Students" radius={[6,6,0,0]}>
                  {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Pie */}
        <div className="col-lg-4">
          <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', height: '100%' }}>
            <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20 }}>Gender Distribution</h6>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={12}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="row g-3 mb-3">
        {/* CGPA by Dept */}
        <div className="col-lg-6">
          <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20 }}>Average CGPA by Department</h6>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => v.toFixed(2)} />
                <Bar dataKey="cgpa" name="Avg CGPA" fill="#1976d2" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Pie */}
        <div className="col-lg-6">
          <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
            <h6 style={{ fontWeight: 700, color: '#1a237e', marginBottom: 20 }}>Fee Status Distribution</h6>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={feeData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                  {feeData.map((entry) => (
                    <Cell key={entry.name} fill={entry.name==='Paid'?'#388e3c':entry.name==='Pending'?'#d32f2f':'#f57c00'} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Students */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 style={{ fontWeight: 700, color: '#1a237e', margin: 0 }}>Recent Admissions</h6>
          <Link to="/students" style={{ fontSize: 13, color: '#1976d2', fontWeight: 600 }}>View All →</Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover table-sm mb-0">
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th style={{ fontSize: 12, fontWeight: 700 }}>Student ID</th>
                <th style={{ fontSize: 12, fontWeight: 700 }}>Name</th>
                <th style={{ fontSize: 12, fontWeight: 700 }}>Department</th>
                <th style={{ fontSize: 12, fontWeight: 700 }}>Admission Date</th>
                <th style={{ fontSize: 12, fontWeight: 700 }}>CGPA</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_students.map(s => (
                <tr key={s.student_id}>
                  <td style={{ fontSize: 13 }}><code>{s.student_id}</code></td>
                  <td style={{ fontSize: 13, fontWeight: 600 }}>{s.full_name}</td>
                  <td><span className="badge" style={{ background: '#e3f2fd', color: '#1976d2', fontSize: 11 }}>{s.department}</span></td>
                  <td style={{ fontSize: 13 }}>{formatDate(s.admission_date)}</td>
                  <td>
                    <span className={`badge bg-${s.cgpa>=8?'success':s.cgpa>=6?'warning':'danger'}`}>{s.cgpa?.toFixed(2)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
