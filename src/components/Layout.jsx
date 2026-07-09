import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { logActivity } from '../lib/audit'

export default function Layout() {
  const { profile, isAdmin } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logActivity('logout', 'auth')
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand-mark">S</span>
          <span>
            <strong>SIPMAS</strong>
            <small>Cloud Secure</small>
          </span>
        </Link>

        <nav className="nav-list">
          <NavLink to="/">Dashboard</NavLink>
          {!isAdmin && <NavLink to="/pengaduan/baru">Buat Pengaduan</NavLink>}
          {isAdmin && <NavLink to="/admin">Panel Admin</NavLink>}
          {isAdmin && <NavLink to="/audit-log">Audit Log</NavLink>}
          <NavLink to="/security">Security Center</NavLink>
          <NavLink to="/profil">Profil</NavLink>
        </nav>

        <div className="user-card">
          <strong>{profile?.full_name || 'Pengguna'}</strong>
          <small>{profile?.role === 'admin' ? 'Administrator' : 'Masyarakat'}</small>
          <button className="btn btn-outline full" onClick={handleLogout}>Keluar</button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
