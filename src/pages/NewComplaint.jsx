import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { categories, priorities, safeFileName, sanitizeInput, validateAttachment, validateComplaint } from '../lib/validators'
import { logActivity } from '../lib/audit'

export default function NewComplaint() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    category: 'Infrastruktur',
    priority: 'normal',
    location: '',
    description: ''
  })
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function uploadAttachment() {
    if (!file) return null
    const cleanedName = safeFileName(file.name)
    const path = `${user.id}/${Date.now()}-${cleanedName}`

    const { error: uploadError } = await supabase.storage
      .from('complaint-files')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type
      })

    if (uploadError) throw uploadError
    return path
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const validationErrors = [
      ...validateComplaint(form),
      ...validateAttachment(file)
    ]

    if (validationErrors.length) {
      setError(validationErrors.join(' '))
      return
    }

    setSubmitting(true)

    try {
      const attachmentPath = await uploadAttachment()
      const payload = {
        user_id: user.id,
        title: sanitizeInput(form.title),
        category: form.category,
        priority: form.priority,
        location: sanitizeInput(form.location) || null,
        description: sanitizeInput(form.description),
        attachment_path: attachmentPath
      }

      const { data, error: insertError } = await supabase
        .from('complaints')
        .insert(payload)
        .select()
        .single()

      if (insertError) throw insertError

      await logActivity('create_complaint', 'complaints', data.id, { category: data.category, priority: data.priority })
      navigate(`/pengaduan/${data.id}`)
    } catch (err) {
      setError(err.message || 'Pengaduan gagal dikirim.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Form Pengaduan</p>
          <h1>Buat Pengaduan Baru</h1>
          <p className="muted">Input divalidasi di sisi aplikasi dan dibatasi lagi oleh constraint database.</p>
        </div>
      </header>

      <section className="card">
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <label className="span-2">Judul pengaduan
            <input name="title" value={form.title} onChange={updateField} maxLength="150" required />
          </label>
          <label>Kategori
            <select name="category" value={form.category} onChange={updateField}>
              {categories.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Prioritas
            <select name="priority" value={form.priority} onChange={updateField}>
              {priorities.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="span-2">Lokasi kejadian
            <input name="location" value={form.location} onChange={updateField} maxLength="200" />
          </label>
          <label className="span-2">Deskripsi
            <textarea name="description" value={form.description} onChange={updateField} rows="8" maxLength="2000" required />
          </label>
          <label className="span-2">Lampiran bukti <small>(JPG, PNG, WEBP, PDF. Maksimal 5 MB)</small>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={event => setFile(event.target.files?.[0] || null)} />
          </label>
          <div className="form-actions span-2">
            <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Mengirim...' : 'Kirim Pengaduan'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
