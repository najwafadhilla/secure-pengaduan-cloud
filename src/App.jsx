import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NewComplaint from './pages/NewComplaint'
import ComplaintDetail from './pages/ComplaintDetail'
import AdminDashboard from './pages/AdminDashboard'
import AuditLogs from './pages/AuditLogs'
import Profile from './pages/Profile'
import SecurityCenter from './pages/SecurityCenter'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="/pengaduan/baru" element={<NewComplaint />} />
        <Route path="/pengaduan/:id" element={<ComplaintDetail />} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/audit-log" element={<ProtectedRoute adminOnly><AuditLogs /></ProtectedRoute>} />
        <Route path="/security" element={<SecurityCenter />} />
        <Route path="/profil" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
