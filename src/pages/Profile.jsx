import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { sanitizeInput } from "../lib/validators";
import { logActivity } from "../lib/audit";

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanName = sanitizeInput(fullName);
    const cleanPhone = sanitizeInput(phone);
    if (cleanName.length < 3) {
      setError("Nama lengkap minimal 3 karakter.");
      return;
    }

    setSaving(true);
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ full_name: cleanName, phone: cleanPhone })
      .eq("id", profile.id);

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    await logActivity("update_profile", "profiles", profile.id);
    await refreshProfile();
    setMessage("Profil berhasil diperbarui.");
  }

  return (
    <div className="page narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Profil</p>
          <h1>Data Akun</h1>
          <p className="muted">
            Role tidak dapat diubah dari halaman profil pengguna.
          </p>
        </div>
      </header>

      <section className="card">
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Email
            <input value={profile?.email || ""} disabled />
          </label>
          <label>
            Role
            <input value={profile?.role || ""} disabled />
          </label>
          <label>
            Nama lengkap
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength="120"
              required
            />
          </label>
          <label>
            No. HP
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength="20"
            />
          </label>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </section>
    </div>
  );
}
