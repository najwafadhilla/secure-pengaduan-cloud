import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { sanitizeInput } from '../lib/validators'
import { logActivity } from '../lib/audit'

export default function Login() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const email = sanitizeInput(form.email).toLowerCase()
    const password = form.password

    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)

    if (loginError) {
      setError('Email atau kata sandi tidak valid.')
      return
    }

    await logActivity('login', 'auth')
    navigate('/')
  }

  return (
    <div className="auth-page">
      <section className="auth-panel auth-copy">
        <div className="brand big"><span className="brand-mark">S</span><strong>SIPMAS Cloud Secure</strong></div>
        <h1>Portal pengaduan masyarakat berbasis cloud.</h1>
        <p>Aplikasi ini dibuat untuk studi kasus Keamanan Informasi: autentikasi, RBAC, RLS, audit log, upload aman, security headers, dan pengujian OWASP ZAP.</p>
        <div className="security-pills">
          <span>Supabase Auth</span><span>RLS</span><span>RBAC</span><span>Audit Log</span><span>Netlify Headers</span>
        </div>
      </section>

      <section className="auth-panel auth-form-card">
        <h2>Masuk</h2>
        <p className="muted">Gunakan akun masyarakat atau admin.</p>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <label>Email
            <input type="email" name="email" value={form.email} onChange={updateField} required autoComplete="email" />
          </label>
          <label>Kata sandi
            <input type="password" name="password" value={form.password} onChange={updateField} required autoComplete="current-password" />
          </label>
          <button className="btn btn-primary full" disabled={submitting}>{submitting ? 'Memproses...' : 'Masuk'}</button>
        </form>
        <p className="muted center">Belum punya akun? <Link to="/register">Daftar</Link></p>
      </section>
    </div>
  )
}
