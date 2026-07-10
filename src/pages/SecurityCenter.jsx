export default function SecurityCenter() {
  const controls = [
    {
      title: "Keamanan Akun",
      description:
        "Sistem menggunakan autentikasi aman dengan email dan password untuk melindungi akun pengguna.",
    },
    {
      title: "Kontrol Akses",
      description:
        "Hak akses pengguna diatur berdasarkan peran untuk memastikan setiap fitur hanya dapat digunakan oleh pihak yang berwenang.",
    },
    {
      title: "Perlindungan Data",
      description:
        "Data pengaduan dan informasi pengguna dilindungi dengan mekanisme keamanan database dan pembatasan akses.",
    },
    {
      title: "Validasi Input",
      description:
        "Setiap data yang dikirim pengguna melalui formulir pengaduan diperiksa untuk mencegah input berbahaya.",
    },
    {
      title: "Keamanan Lampiran",
      description:
        "File pendukung pengaduan diperiksa berdasarkan format dan ukuran untuk menjaga keamanan sistem.",
    },
    {
      title: "Riwayat Aktivitas",
      description:
        "Aktivitas penting sistem dicatat untuk membantu pemantauan dan penelusuran keamanan.",
    },
    {
      title: "Perlindungan Sistem",
      description:
        "Sistem menerapkan konfigurasi keamanan web untuk mengurangi risiko serangan.",
    },
    {
      title: "Pencadangan Data",
      description:
        "Data sistem dapat dicadangkan secara berkala untuk menjaga ketersediaan informasi.",
    },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Security Center</p>
          <h1>Pusat Keamanan Sistem</h1>
          <p className="muted">
            Informasi mengenai perlindungan akun, data, dan aktivitas pada
            aplikasi pengaduan masyarakat.
          </p>
        </div>
      </header>

      <section className="security-grid">
        {controls.map((item) => (
          <article className="security-card" key={item.title}>
            <div className="check-icon">✓</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>Tips Keamanan Pengguna</h2>

        <div className="checklist">
          <label>
            <input type="checkbox" readOnly />
            Gunakan password yang kuat dan tidak mudah ditebak.
          </label>

          <label>
            <input type="checkbox" readOnly />
            Jangan membagikan informasi akun kepada orang lain.
          </label>

          <label>
            <input type="checkbox" readOnly />
            Pastikan informasi pengaduan yang dikirim sudah benar.
          </label>

          <label>
            <input type="checkbox" readOnly />
            Hindari mengunggah file yang mengandung informasi pribadi sensitif.
          </label>

          <label>
            <input type="checkbox" readOnly />
            Selalu keluar dari akun setelah selesai menggunakan aplikasi.
          </label>
        </div>
      </section>
    </div>
  );
}
