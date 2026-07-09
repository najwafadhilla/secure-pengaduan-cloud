export default function SecurityCenter() {
  const controls = [
    ['Autentikasi', 'Supabase Auth email dan password.'],
    ['Authorization', 'Role-Based Access Control: citizen dan admin.'],
    ['Database Security', 'Row Level Security membatasi akses baris berdasarkan auth.uid() dan role.'],
    ['Input Validation', 'Validasi panjang, kategori, prioritas, dan sanitasi karakter berisiko.'],
    ['Upload Security', 'Lampiran dibatasi tipe MIME dan ukuran maksimal 5 MB.'],
    ['Audit Logging', 'Aktivitas penting dicatat pada tabel audit_logs.'],
    ['Security Headers', 'HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, dan Permissions-Policy.'],
    ['Backup', 'Backup dapat dilakukan melalui fitur backup Supabase atau ekspor database.']
  ]

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Security Center</p>
          <h1>Kontrol Keamanan Sistem</h1>
          <p className="muted">Halaman ini membantu demonstrasi fitur keamanan saat presentasi dan video demo.</p>
        </div>
      </header>

      <section className="security-grid">
        {controls.map(([title, description]) => (
          <article className="security-card" key={title}>
            <div className="check-icon">✓</div>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>Checklist Uji OWASP ZAP</h2>
        <div className="checklist">
          <label><input type="checkbox" readOnly /> Passive scan halaman publik dan halaman setelah login.</label>
          <label><input type="checkbox" readOnly /> Cek security headers pada hasil scan.</label>
          <label><input type="checkbox" readOnly /> Cek indikasi XSS dari input judul/deskripsi.</label>
          <label><input type="checkbox" readOnly /> Cek session/authentication issue.</label>
          <label><input type="checkbox" readOnly /> Dokumentasikan risiko dan mitigasi di laporan teknis.</label>
        </div>
      </section>
    </div>
  )
}
