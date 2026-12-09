export default function StatCard({ label, value, detail, icon: Icon, tone='blue' }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{Icon && <Icon size={19}/>}</div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>
}
