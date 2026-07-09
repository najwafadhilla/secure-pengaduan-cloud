import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { formatDate } from '../lib/validators'

export default function Dashboard() {
  const { user, profile, isAdmin } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchComplaints() {
      setLoading(true)
      const query = supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8)

      const { data, error } = isAdmin ? await query : await query.eq('user_id', user.id)
      if (!error) setComplaints(data || [])
      setLoading(false)
    }

    fetchComplaints()
  }, [user?.id, isAdmin])

  const stats = useMemo(() => {
    return {
      total: complaints.length,
      proses: complaints.filter(item => item.status === 'diproses').length,
      selesai: complaints.filter(item => item.status === 'selesai').length,
      ditolak: complaints.filter(item => item.status === 'ditolak').length
    }
  }, [complaints])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Halo, {profile?.full_name || 'Pengguna'}</h1>
          <p className="muted">Pantau status pengaduan dan aktivitas sistem secara aman.</p>
        </div>
        {!isAdmin && <Link className="btn btn-primary" to="/pengaduan/baru">Buat Pengaduan</Link>}
        {isAdmin && <Link className="btn btn-primary" to="/admin">Buka Panel Admin</Link>}
      </header>

      <section className="stats-grid">
        <div className="stat-card"><small>Total</small><strong>{stats.total}</strong><span>Pengaduan terbaru</span></div>
        <div className="stat-card"><small>Diproses</small><strong>{stats.proses}</strong><span>Menunggu tindak lanjut</span></div>
        <div className="stat-card"><small>Selesai</small><strong>{stats.selesai}</strong><span>Sudah ditanggapi</span></div>
        <div className="stat-card"><small>Ditolak</small><strong>{stats.ditolak}</strong><span>Tidak memenuhi syarat</span></div>
      </section>

      <section className="card">
        <div className="section-title">
          <h2>{isAdmin ? 'Pengaduan Terbaru' : 'Riwayat Pengaduan Saya'}</h2>
          {isAdmin && <Link to="/admin">Lihat semua</Link>}
        </div>

        {loading && <p className="muted">Memuat data...</p>}
        {!loading && complaints.length === 0 && <EmptyState title="Belum ada pengaduan" description="Data pengaduan akan tampil setelah dibuat." />}
        {!loading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(item => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>{formatDate(item.created_at)}</td>
                    <td><Link to={`/pengaduan/${item.id}`}>Detail</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
