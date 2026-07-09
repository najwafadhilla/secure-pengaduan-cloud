import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import EmptyState from '../components/EmptyState'
import { formatDate } from '../lib/validators'

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchLogs() {
      setLoading(true)
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, profiles(full_name, role)')
        .order('created_at', { ascending: false })
        .limit(100)

      if (!error) setLogs(data || [])
      setLoading(false)
    }

    fetchLogs()
  }, [])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Audit Log</p>
          <h1>Log Aktivitas Keamanan</h1>
          <p className="muted">Digunakan untuk mendukung analisis aktivitas pengguna pada laporan keamanan.</p>
        </div>
      </header>

      <section className="card">
        {loading && <p className="muted">Memuat log...</p>}
        {!loading && logs.length === 0 && <EmptyState title="Belum ada log" description="Aktivitas login, pembuatan pengaduan, dan tanggapan admin akan tampil di sini." />}
        {!loading && logs.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aktor</th>
                  <th>Aksi</th>
                  <th>Target</th>
                  <th>Metadata</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(item => (
                  <tr key={item.id}>
                    <td>{formatDate(item.created_at)}</td>
                    <td>{item.profiles?.full_name || 'System'} <small>({item.profiles?.role || '-'})</small></td>
                    <td>{item.action}</td>
                    <td>{item.target_table}</td>
                    <td><code>{JSON.stringify(item.metadata)}</code></td>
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
