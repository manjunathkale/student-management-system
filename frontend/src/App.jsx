import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import MainLayout from './layouts/MainLayout'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import StudentList from './pages/StudentList'
import StudentDetails from './pages/StudentDetails'
import StudentForm from './pages/StudentForm'
import Reports from './pages/Reports'
import ActivityLogs from './pages/ActivityLogs'
import Settings from './pages/Settings'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'react-toastify/dist/ReactToastify.css'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout><Dashboard /></MainLayout>} path="/dashboard" />
        <Route element={<MainLayout><StudentList /></MainLayout>} path="/students" />
        <Route element={<MainLayout><StudentDetails /></MainLayout>} path="/students/:id" />
        <Route element={<MainLayout><StudentForm /></MainLayout>} path="/students/add" />
        <Route element={<MainLayout><StudentForm /></MainLayout>} path="/students/:id/edit" />
        <Route element={<MainLayout><Reports /></MainLayout>} path="/reports" />
        <Route element={<MainLayout><ActivityLogs /></MainLayout>} path="/logs" />
        <Route element={<MainLayout><Settings /></MainLayout>} path="/settings" />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          style={{ zIndex: 9999 }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
