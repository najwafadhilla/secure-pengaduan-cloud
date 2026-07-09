import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import { formatDate, statuses } from '../lib/validators'

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [filter, setFilter] = useState('semua')
  const [loading, setLoading] = useState(true)

  async function fetchComplaints() {
    setLoading(true)
    const { data, error } = await supabase
      .from('complaints')
      .select('*, profiles(full_name, phone, email)')
      .order('created_at', { ascending: false })

    if (!error) setComplaints(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'semua') return complaints
    return complaints.filter(item => item.status === filter)
  }, [complaints, filter])

  const stat = useMemo(() => ({
    total: complaints.length,
    diajukan: complaints.filter(item => item.status === 'diajukan').length,
    diproses: complaints.filter(item => item.status === 'diproses').length,
    selesai: complaints.filter(item => item.status === 'selesai').length
  }), [complaints])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Panel Admin</p>
          <h1>Manajemen Pengaduan</h1>
          <p className="muted">Admin dapat melihat seluruh pengaduan karena akses dibatasi melalui role dan RLS.</p>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card"><small>Total</small><strong>{stat.total}</strong><span>Semua pengaduan</span></div>
        <div className="stat-card"><small>Diajukan</small><strong>{stat.diajukan}</strong><span>Baru masuk</span></div>
        <div className="stat-card"><small>Diproses</small><strong>{stat.diproses}</strong><span>Sedang ditangani</span></div>
        <div className="stat-card"><small>Selesai</small><strong>{stat.selesai}</strong><span>Sudah selesai</span></div>
      </section>

      <section className="card">
        <div className="section-title">
          <h2>Daftar Pengaduan</h2>
          <select className="small-select" value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="semua">Semua status</option>
            {statuses.map(item => <option key={item}>{item}</option>)}
          </select>
        </div>

        {loading && <p className="muted">Memuat data...</p>}
        {!loading && filtered.length === 0 && <EmptyState title="Tidak ada data" description="Tidak ada pengaduan pada filter ini." />}
        {!loading && filtered.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Pelapor</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.profiles?.full_name || '-'}</td>
                    <td>{item.category}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>{formatDate(item.created_at)}</td>
                    <td><Link to={`/pengaduan/${item.id}`}>Tanggapi</Link></td>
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
