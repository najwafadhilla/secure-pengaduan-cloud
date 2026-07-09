import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import { formatDate, sanitizeInput, statuses } from '../lib/validators'
import { logActivity } from '../lib/audit'

export default function ComplaintDetail() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const [complaint, setComplaint] = useState(null)
  const [responses, setResponses] = useState([])
  const [signedUrl, setSignedUrl] = useState('')
  const [status, setStatus] = useState('diajukan')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function loadDetail() {
    setLoading(true)
    setError('')

    const { data, error: complaintError } = await supabase
      .from('complaints')
      .select('*, profiles(full_name, phone, email)')
      .eq('id', id)
      .single()

    if (complaintError) {
      setError('Data pengaduan tidak ditemukan atau akses ditolak.')
      setLoading(false)
      return
    }

    setComplaint(data)
    setStatus(data.status)

    const { data: responseData } = await supabase
      .from('responses')
      .select('*, profiles(full_name)')
      .eq('complaint_id', id)
      .order('created_at', { ascending: true })

    setResponses(responseData || [])

    if (data.attachment_path) {
      const { data: urlData } = await supabase.storage
        .from('complaint-files')
        .createSignedUrl(data.attachment_path, 60 * 15)
      setSignedUrl(urlData?.signedUrl || '')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadDetail()
  }, [id])

  async function handleAdminAction(event) {
    event.preventDefault()
    setError('')
    const cleanMessage = sanitizeInput(message)

    if (cleanMessage.length < 5) {
      setError('Tanggapan minimal 5 karakter.')
      return
    }

    setSaving(true)
    try {
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ status })
        .eq('id', id)

      if (updateError) throw updateError

      const { error: responseError } = await supabase
        .from('responses')
        .insert({
          complaint_id: id,
          admin_id: user.id,
          message: cleanMessage
        })

      if (responseError) throw responseError

      await logActivity('admin_response', 'complaints', id, { status })
      setMessage('')
      await loadDetail()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan tanggapan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page"><p className="muted">Memuat detail...</p></div>
  if (error && !complaint) return <div className="page"><div className="alert alert-danger">{error}</div></div>

  return (
    <div className="page narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Detail Pengaduan</p>
          <h1>{complaint.title}</h1>
          <p className="muted">Dibuat pada {formatDate(complaint.created_at)}</p>
        </div>
        <StatusBadge status={complaint.status} />
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      <section className="card detail-card">
        <div className="detail-grid">
          <div><small>Kategori</small><strong>{complaint.category}</strong></div>
          <div><small>Prioritas</small><strong>{complaint.priority}</strong></div>
          <div><small>Lokasi</small><strong>{complaint.location || '-'}</strong></div>
          {isAdmin && <div><small>Pelapor</small><strong>{complaint.profiles?.full_name || '-'}</strong></div>}
        </div>
        <hr />
        <h3>Deskripsi</h3>
        <p className="pre-line">{complaint.description}</p>
        {signedUrl && (
          <p><a className="btn btn-outline" href={signedUrl} target="_blank" rel="noreferrer">Lihat Lampiran</a></p>
        )}
      </section>

      <section className="card">
        <div className="section-title"><h2>Tanggapan</h2></div>
        {responses.length === 0 && <p className="muted">Belum ada tanggapan admin.</p>}
        <div className="timeline">
          {responses.map(item => (
            <article className="timeline-item" key={item.id}>
              <strong>{item.profiles?.full_name || 'Admin'}</strong>
              <small>{formatDate(item.created_at)}</small>
              <p>{item.message}</p>
            </article>
          ))}
        </div>
      </section>

      {isAdmin && (
        <section className="card">
          <h2>Form Tanggapan Admin</h2>
          <form onSubmit={handleAdminAction} className="form-stack">
            <label>Status
              <select value={status} onChange={event => setStatus(event.target.value)}>
                {statuses.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>Tanggapan
              <textarea rows="5" value={message} onChange={event => setMessage(event.target.value)} maxLength="1200" required />
            </label>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Tanggapan'}</button>
          </form>
        </section>
      )}

      <p><Link to={isAdmin ? '/admin' : '/'}>← Kembali</Link></p>
    </div>
  )
}
