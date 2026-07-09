export const categories = ['Infrastruktur', 'Kesehatan', 'Keamanan', 'Lingkungan', 'Administrasi', 'Lainnya']
export const priorities = ['rendah', 'normal', 'tinggi']
export const statuses = ['diajukan', 'diproses', 'selesai', 'ditolak']

export function sanitizeInput(value) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .trim()
}

export function validatePassword(password) {
  const errors = []
  if (password.length < 8) errors.push('minimal 8 karakter')
  if (!/[A-Z]/.test(password)) errors.push('memiliki huruf besar')
  if (!/[a-z]/.test(password)) errors.push('memiliki huruf kecil')
  if (!/[0-9]/.test(password)) errors.push('memiliki angka')
  return errors
}

export function validateComplaint({ title, description, category, priority }) {
  const errors = []
  const cleanTitle = sanitizeInput(title)
  const cleanDescription = sanitizeInput(description)

  if (cleanTitle.length < 5 || cleanTitle.length > 150) {
    errors.push('Judul wajib 5–150 karakter.')
  }
  if (cleanDescription.length < 20 || cleanDescription.length > 2000) {
    errors.push('Deskripsi wajib 20–2000 karakter.')
  }
  if (!categories.includes(category)) errors.push('Kategori tidak valid.')
  if (!priorities.includes(priority)) errors.push('Prioritas tidak valid.')

  return errors
}

export function validateAttachment(file) {
  if (!file) return []
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  const maxSize = 5 * 1024 * 1024
  const errors = []
  if (!allowedTypes.includes(file.type)) errors.push('File hanya boleh JPG, PNG, WEBP, atau PDF.')
  if (file.size > maxSize) errors.push('Ukuran file maksimal 5 MB.')
  return errors
}

export function safeFileName(name) {
  const extension = name.includes('.') ? name.substring(name.lastIndexOf('.')) : ''
  const base = name.replace(extension, '').replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 50)
  return `${base || 'lampiran'}${extension.toLowerCase()}`
}

export function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}
