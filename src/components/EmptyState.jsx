export default function EmptyState({ title = 'Data belum tersedia', description = 'Belum ada data yang dapat ditampilkan.' }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">□</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}
