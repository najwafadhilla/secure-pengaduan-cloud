import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { sanitizeInput, validatePassword } from '../lib/validators'

export default function Register() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    const fullName = sanitizeInput(form.fullName)
    const phone = sanitizeInput(form.phone)
    const email = sanitizeInput(form.email).toLowerCase()
    const passwordErrors = validatePassword(form.password)

    if (fullName.length < 3) {
      setError('Nama lengkap minimal 3 karakter.')
      return
    }

    if (passwordErrors.length) {
      setError(`Kata sandi harus ${passwordErrors.join(', ')}.`)
      return
    }

    setSubmitting(true)
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password: form.password,
      options: {
        data: { full_name: fullName, phone }
      }
    })
    setSubmitting(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    setMessage('Registrasi berhasil. Cek email konfirmasi jika fitur konfirmasi email aktif di Supabase.')
    setTimeout(() => navigate('/login'), 1200)
  }

  return (
    <div className="auth-page compact">
      <section className="auth-panel auth-form-card wide">
        <h2>Daftar Akun Masyarakat</h2>
        <p className="muted">Akun baru otomatis memiliki role masyarakat/citizen.</p>
        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <label>Nama lengkap
            <input name="fullName" value={form.fullName} onChange={updateField} required maxLength="120" />
          </label>
          <label>No. HP
            <input name="phone" value={form.phone} onChange={updateField} maxLength="20" />
          </label>
          <label>Email
            <input type="email" name="email" value={form.email} onChange={updateField} required autoComplete="email" />
          </label>
          <label>Kata sandi
            <input type="password" name="password" value={form.password} onChange={updateField} required autoComplete="new-password" />
          </label>
          <small className="hint">Minimal 8 karakter, huruf besar, huruf kecil, dan angka.</small>
          <button className="btn btn-primary full" disabled={submitting}>{submitting ? 'Mendaftarkan...' : 'Daftar'}</button>
        </form>
        <p className="muted center">Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </section>
    </div>
  )
}
